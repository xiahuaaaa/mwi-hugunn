import { buildInventoryMap, createEl, escapeHtml, isFastVisible, resolveSpriteBase, walkReactFiber } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext, type PanelRoute } from "../../core/types";
import { readBuffValueFromItem } from "./action-time-math";
import { computeDrinkConcentrationScale } from "./material-limit";
import { setReactInputValue } from "./planner-utils";

const STORAGE_KEY_TARGETS = "calc_targets_v1";
const STORAGE_KEY_CATS = "calc_cats_v1";
const TAB_BTN_ID = "mwi-lite-calculator-tab";
const TAB_PANEL_ID = "mwi-lite-calculator-panel";
const IMPORT_BTN_CLASS = "mwi-lite-import-tasks-btn";
const ITEMS_SPRITE = "/static/media/items_sprite.9c39e2ec.svg";
const SKILLS_SPRITE = "/static/media/skills_sprite.3bb4d936.svg";

const ITEM_CATEGORIES = [
  "task", "house_rooms", "currency", "loot", "key", "labyrinth", "dungeon_key",
  "food", "tea", "coffee", "drink", "ability_book", "equipment", "materials", "resource",
].map((c) => `/item_categories/${c}`);

const PROCESSABLE_OUTPUTS = new Set(
  [
    "cheese", "verdant_cheese", "azure_cheese", "burble_cheese", "crimson_cheese", "rainbow_cheese", "holy_cheese", "eternal_cheese",
    "lumber", "birch_lumber", "cedar_lumber", "purpleheart_lumber", "ginkgo_lumber", "redwood_lumber", "arcane_lumber", "ancient_lumber",
    "cotton_fabric", "linen_fabric", "bamboo_fabric", "silk_fabric", "radiant_fabric", "ethereal_fabric",
    "rough_leather", "reptile_leather", "gobo_leather", "beast_leather", "umbral_leather", "dragon_leather",
  ].map((s) => `/items/${s}`)
);

interface TargetEntry {
  itemHrid: string; count: number; needCalc: boolean;
  categoryOverride?: string | null; taskRemaining?: number | null; ownedAtImport?: number | null;
  taskDone?: number | null; taskTotal?: number | null; maxCrafted?: number;
}

function formatNum(num: number): string {
  if (!Number.isFinite(num)) return "0";
  const abs = Math.abs(num);
  if (abs <= 999) { const f = num.toFixed(1); return f.endsWith(".0") ? String(Math.round(num)) : f; }
  if (abs <= 99999) return String(Math.ceil(num));
  if (abs <= 9999999) return `${Math.floor(num / 1e3)}K`;
  if (abs <= 9999999999) return `${Math.floor(num / 1e6)}M`;
  return `${Math.floor(num / 1e9)}B`;
}

function spriteSvgHtml(prefix: string, fallback: string, symbolId: string): string {
  const url = `${resolveSpriteBase(prefix, fallback)}#${escapeHtml(symbolId)}`;
  return `<svg width="18" height="18" style="display:block;flex-shrink:0"><use href="${url}" xlink:href="${url}"></use></svg>`;
}

function findMarketplaceComponent(el: Element): any | null {
  return walkReactFiber(el, (f) => (f.stateNode?.state && "showPostListing" in f.stateNode.state && typeof f.stateNode.handleQuantityInputChanged === "function" ? f.stateNode : null), 30);
}

export function createItemCalculatorModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let unsubs: Array<() => void> = [];
  let tabAbort: AbortController | null = null;
  let targets = new Map<string, TargetEntry>(), catEnabled = new Map<string, boolean>();
  let tabButton: HTMLButtonElement | null = null, tabPanel: HTMLDivElement | null = null, listHost: HTMLDivElement | null = null;
  let houseSelectEl: HTMLSelectElement | null = null, houseLvEl: HTMLInputElement | null = null;
  let cachedRecipeClient: any = null, cachedRecipeByOutput = new Map<string, { actType: string; action: any }>();
  let renderTimer: number | null = null, lastCharId: string | number | null = null;
  let pendingPrefill: { itemHrid: string; quantity: number; seen: boolean; filledInputs: WeakSet<HTMLInputElement>; expiresAt: number } | null = null;

  const getCharScope = () => String(ctx?.gameData.getCharacterId() ?? "default");

  const loadSaved = () => {
    if (!ctx) return;
    const scope = (lastCharId = getCharScope());
    const savedTargets = ctx.storage.get<TargetEntry[]>(`${STORAGE_KEY_TARGETS}_${scope}`, []);
    const savedCats = ctx.storage.get<Record<string, boolean>>(`${STORAGE_KEY_CATS}_${scope}`, {});
    targets = new Map(savedTargets.filter((t) => t?.itemHrid).map((t) => [t.itemHrid, t]));
    catEnabled = new Map(ITEM_CATEGORIES.map((c) => [c, typeof savedCats[c] === "boolean" ? savedCats[c] : true]));
  };

  const saveAll = () => {
    if (!ctx) return;
    const scope = getCharScope();
    ctx.storage.set(`${STORAGE_KEY_TARGETS}_${scope}`, Array.from(targets.values()));
    ctx.storage.set(`${STORAGE_KEY_CATS}_${scope}`, Object.fromEntries(catEnabled.entries()));
  };

  const saveAndRender = () => { saveAll(); renderCalculatorContent(); };

  const getItemCategory = (hrid: string, override?: string | null): string => {
    if (override) return override;
    if (hrid.startsWith("/house_rooms/")) return "/item_categories/house_rooms";
    if (PROCESSABLE_OUTPUTS.has(hrid)) return "/item_categories/materials";
    if (hrid.endsWith("_tea")) return "/item_categories/tea";
    if (hrid.endsWith("_coffee")) return "/item_categories/coffee";
    return ctx?.gameData.getClientData()?.itemDetailMap?.[hrid]?.categoryHrid || "/item_categories/materials";
  };

  const getDrinkConcentration = (): number => {
    const cd = ctx?.gameData.getClientData();
    if (!cd) return 1;
    const items = ctx?.gameData.getCharacterItems() || [];
    const talismans = ctx?.gameData.getCharacterTalismans() || [];
    const equippedConc = computeDrinkConcentrationScale(cd, items, null, talismans);
    if (equippedConc > 1) return equippedConc;
    const gp = cd.itemDetailMap?.["/items/guzzling_pouch"]?.equipmentDetail;
    const mult = cd.enhancementLevelTotalBonusMultiplierTable || [];
    let bestEnh = -1;
    for (const item of items) {
      if (item?.itemHrid === "/items/guzzling_pouch") bestEnh = Math.max(bestEnh, item.enhancementLevel || 0);
    }
    return bestEnh < 0 || !gp
      ? 1
      : 1 + (gp.noncombatStats?.drinkConcentration || 0) + (gp.noncombatEnhancementBonuses?.drinkConcentration || 0) * (mult[bestEnh] || 0);
  };

  const getProductionActionByOutput = (cd: any, itemHrid: string): { actType: string; action: any } | null => {
    if (cachedRecipeClient !== cd) {
      cachedRecipeClient = cd;
      cachedRecipeByOutput = new Map();
      for (const act of Object.values<any>(cd?.actionDetailMap || {})) {
        if (!act || act.function !== "/action_functions/production" || !Array.isArray(act.outputItems)) continue;
        const actType = typeof act.type === "string" ? act.type.split("/").pop() || "" : "";
        for (const out of act.outputItems) {
          if (typeof out?.itemHrid === "string" && out.itemHrid && !cachedRecipeByOutput.has(out.itemHrid)) {
            cachedRecipeByOutput.set(out.itemHrid, { actType, action: act });
          }
        }
      }
    }
    return cachedRecipeByOutput.get(itemHrid) || null;
  };

  const getHouseMaxLevel = (cd: any, roomHrid?: string): number => {
    const rooms = roomHrid
      ? [cd?.houseRoomDetailMap?.[roomHrid]]
      : Object.values<any>(cd?.houseRoomDetailMap || {});
    let maxLv = 8;
    for (const r of rooms) {
      if (!r?.upgradeCostsMap || typeof r.upgradeCostsMap !== "object") continue;
      for (const k of Object.keys(r.upgradeCostsMap)) {
        const n = Number(k);
        if (Number.isFinite(n) && n > maxLv) maxLv = Math.floor(n);
      }
    }
    return maxLv;
  };

  const tryGetRecipe = (itemHrid: string) => {
    const cd = ctx?.gameData.getClientData();
    if (!ctx || !cd) return null;
    const slug = itemHrid.split("/").pop() || "";
    const shop = cd.shopItemDetailMap?.[`/shop_items/${slug}`];
    if (shop?.category === "/shop_categories/dungeon" && Array.isArray(shop.costs)) {
      return { inputs: shop.costs.map((c: any) => ({ itemHrid: c.itemHrid, count: c.count })), outputCount: 1 };
    }
    let matchedActType = "", act: any = null;
    for (const actType of ["cheesesmithing", "crafting", "tailoring", "cooking", "brewing"]) {
      const candidate = cd.actionDetailMap?.[`/actions/${actType}/${slug}`];
      if (candidate) { matchedActType = actType; act = candidate; break; }
    }
    if (!act) {
      const fallback = getProductionActionByOutput(cd, itemHrid);
      if (fallback) { matchedActType = fallback.actType; act = fallback.action; }
    }
    if (!act) return null;
    const drinkSlots = ctx.gameData.getActionTypeDrinkSlots(), conc = getDrinkConcentration();
    const drinks = drinkSlots.get(`/action_types/${matchedActType}`) || [];
    const artisanRate = readBuffValueFromItem(cd, "/items/artisan_tea", "/buff_types/artisan") || 0.1;
    const gourmetRate = readBuffValueFromItem(cd, "/items/gourmet_tea", "/buff_types/gourmet") || 0.12;
    const artisan = drinks.some((d: any) => d?.itemHrid === "/items/artisan_tea") ? artisanRate * conc : 0;
    const gourmet = drinks.some((d: any) => d?.itemHrid === "/items/gourmet_tea") && (matchedActType === "cooking" || matchedActType === "brewing") ? gourmetRate * conc : 0;
    const inputs: Array<{ itemHrid: string; count: number }> = (act.inputItems || []).map((i: any) => ({ itemHrid: i.itemHrid, count: i.count * (1 - artisan) }));
    if (act.upgradeItemHrid) inputs.push({ itemHrid: act.upgradeItemHrid, count: 1 });
    const out = (act.outputItems || []).find((o: any) => o.itemHrid === itemHrid);
    return { inputs, outputCount: (out?.count || 1) * (1 + gourmet) };
  };

  const computeRequiredMap = (inventoryPool: Map<string, number>): Map<string, number> => {
    const result = new Map<string, number>(), queue = new Map<string, number>();
    const cd = ctx?.gameData.getClientData(), houseRooms = ctx?.gameData.getHouseRooms() || new Map();
    const enqueueRecipe = (hrid: string, amount: number) => {
      const recipe = tryGetRecipe(hrid);
      if (!recipe) return;
      const times = Math.ceil(amount / recipe.outputCount);
      for (const inp of recipe.inputs) queue.set(inp.itemHrid, (queue.get(inp.itemHrid) || 0) + inp.count * times);
    };

    for (const target of targets.values()) {
      if (!target.needCalc || catEnabled.get(getItemCategory(target.itemHrid, target.categoryOverride)) === false) continue;
      if (target.itemHrid.startsWith("/house_rooms/")) {
        const curLv = houseRooms.get(target.itemHrid)?.level || 0;
        const costsMap = cd?.houseRoomDetailMap?.[target.itemHrid]?.upgradeCostsMap;
        const maxLv = getHouseMaxLevel(cd, target.itemHrid);
        for (let lv = curLv + 1; costsMap && lv <= target.count && lv <= maxLv; lv++) {
          for (const c of Array.isArray(costsMap[lv]) ? costsMap[lv] : []) queue.set(c.itemHrid, (queue.get(c.itemHrid) || 0) + c.count);
        }
      } else if (target.count < 0) {
        inventoryPool.set(target.itemHrid, (inventoryPool.get(target.itemHrid) || 0) - target.count);
      } else if (target.categoryOverride === "/item_categories/task" && (target.taskRemaining || 0) > 0) {
        const crafted = Math.max(0, (inventoryPool.get(target.itemHrid) || 0) - (target.ownedAtImport || 0));
        if (crafted > (target.maxCrafted || 0)) target.maxCrafted = crafted;
        const remTask = Math.max(0, (target.taskRemaining || 0) - (target.maxCrafted || 0));
        if (remTask > 0) {
          result.set(target.itemHrid, (result.get(target.itemHrid) || 0) + remTask);
          inventoryPool.set(target.itemHrid, (inventoryPool.get(target.itemHrid) || 0) + remTask);
          enqueueRecipe(target.itemHrid, remTask);
        }
      } else {
        queue.set(target.itemHrid, (queue.get(target.itemHrid) || 0) + target.count);
      }
    }

    let guard = 0;
    while (queue.size > 0 && guard++ < 5000) {
      const [hrid, need] = queue.entries().next().value as [string, number];
      queue.delete(hrid);
      const have = inventoryPool.get(hrid) || 0, used = Math.min(have, need), remain = need - used;
      if (used > 0) inventoryPool.set(hrid, have - used);
      if (remain > 0) {
        result.set(hrid, (result.get(hrid) || 0) + remain);
        enqueueRecipe(hrid, remain);
      }
    }
    return result;
  };

  const tryApplyMarketPrefill = () => {
    if (!pendingPrefill) return;
    if (Date.now() > pendingPrefill.expiresAt && !pendingPrefill.seen) { pendingPrefill = null; return; }
    const matchingMarket = Array.from(document.querySelectorAll<HTMLElement>('[class*="MarketplacePanel_marketListings"]')).some((p) => {
      if (!isFastVisible(p)) return false;
      const comp = findMarketplaceComponent(p);
      return comp?.state?.itemHrid === pendingPrefill?.itemHrid && Number(comp?.state?.enhancementLevel || 0) === 0;
    });
    if (matchingMarket) pendingPrefill.seen = true;
    else if (pendingPrefill.seen) { pendingPrefill = null; return; }

    for (const input of document.querySelectorAll<HTMLInputElement>('[class*="MarketplacePanel_modalContent"] [class*="quantityInputs"] input')) {
      if (pendingPrefill.filledInputs.has(input) || input.disabled || input.readOnly || !isFastVisible(input)) continue;
      const comp = findMarketplaceComponent(input);
      if (!comp?.state?.showPostListing || comp.state.isSell !== false || comp.state.itemHrid !== pendingPrefill.itemHrid || Number(comp.state.enhancementLevelInput || 0) !== 0) continue;
      pendingPrefill.filledInputs.add(input);
      setReactInputValue(input, pendingPrefill.quantity, false);
    }
  };

  const openMarketAndPrefill = (itemHrid: string, qty: number) => {
    const count = Math.ceil(qty), core = ctx?.gameData.getReactGameCore();
    if (!ctx || !itemHrid.startsWith("/items/") || !Number.isSafeInteger(count) || count <= 0 || typeof core?.handleGoToMarketplace !== "function") return;
    pendingPrefill = { itemHrid, quantity: count, seen: false, filledInputs: new WeakSet(), expiresAt: Date.now() + 10_000 };
    try {
      core.handleGoToMarketplace(itemHrid, 0);
      tryApplyMarketPrefill();
    } catch {
      pendingPrefill = null;
    }
  };

  const importTasksToCalculator = (): number => {
    const actionDetailMap = ctx?.gameData.getClientData()?.actionDetailMap;
    if (!ctx || !actionDetailMap) return 0;
    const taskEls = (ctx.domScheduler.getActiveRouteElement() || document).querySelectorAll('[class*="RandomTask_randomTask"]');
    if (!taskEls.length) return 0;

    const inv = buildInventoryMap(ctx.gameData.getCharacterItems());
    const taskInfoMap = new Map<string, { done: number; total: number; remaining: number }>();

    for (const el of taskEls) {
      const actionHrid = walkReactFiber<string>(el, (f) => f.memoizedProps?.task?.actionHrid || f.memoizedProps?.randomTask?.actionHrid || f.memoizedProps?.actionHrid || null, 20);
      const info = actionHrid ? el.querySelector('[class*="RandomTask_taskInfo"]') : null;
      if (!actionHrid || !info) continue;
      let done = 0, total = 0;
      for (const div of info.querySelectorAll("div")) {
        const m = (div.textContent || "").match(/(\d[\d,]*)\s*\/\s*(\d[\d,]*)/);
        if (m) {
          done = parseInt(m[1].replace(/,/g, ""), 10) || 0;
          total = parseInt(m[2].replace(/,/g, ""), 10) || 0;
          break;
        }
      }
      const rem = Math.max(0, total - done), act = actionDetailMap[actionHrid];
      const outHrid = rem > 0 && act?.inputItems?.length && act?.outputItems?.length ? act.outputItems[0]?.itemHrid : "";
      if (!outHrid) continue;
      const prev = taskInfoMap.get(outHrid) || { done: 0, total: 0, remaining: 0 };
      taskInfoMap.set(outHrid, { done: prev.done + done, total: prev.total + total, remaining: prev.remaining + rem });
    }
    if (!taskInfoMap.size) return 0;

    for (const [k, v] of targets) if (v.categoryOverride === "/item_categories/task") targets.delete(k);
    for (const [outHrid, stat] of taskInfoMap) {
      targets.set(outHrid, {
        itemHrid: outHrid, count: stat.total, needCalc: true, categoryOverride: "/item_categories/task",
        taskRemaining: stat.remaining, taskDone: stat.done, taskTotal: stat.total, ownedAtImport: inv.get(outHrid) || 0, maxCrafted: 0,
      });
    }
    saveAll();
    scheduleRender();
    return taskInfoMap.size;
  };

  const itemIconHtml = (hrid: string, isHouse = false) =>
    isHouse
      ? spriteSvgHtml("skills_sprite", SKILLS_SPRITE, (ctx?.gameData.getClientData()?.houseRoomDetailMap?.[hrid]?.skillHrid || "").split("/").pop() || "house")
      : spriteSvgHtml("items_sprite", ITEMS_SPRITE, hrid.split("/").pop() || "");

  const renderCalculatorContent = () => {
    if (!ctx || !listHost || !tabPanel || tabPanel.style.display === "none") return;
    const { t } = ctx.i18n, inv = buildInventoryMap(ctx.gameData.getCharacterItems()), houseRooms = ctx.gameData.getHouseRooms();
    const totalNeeds = computeRequiredMap(new Map()), remainNeeds = computeRequiredMap(new Map(inv));
    const cd = ctx.gameData.getClientData(), sortIdx = (hrid: string) => cd?.itemDetailMap?.[hrid]?.sortIndex || 9999;

    const catRows = new Map<string, TargetEntry[]>();
    for (const entry of targets.values()) {
      const cat = getItemCategory(entry.itemHrid, entry.categoryOverride);
      let arr = catRows.get(cat);
      if (!arr) catRows.set(cat, (arr = []));
      arr.push(entry);
    }

    const leftEl = listHost.querySelector<HTMLElement>(".mwi-lite-calc-left");
    const rightEl = listHost.querySelector<HTMLElement>(".mwi-lite-calc-right");
    if (!leftEl || !rightEl) return;

    const buyTitle = escapeHtml(t("双击前往市场购买缺口", "Dbl-click to buy shortage in Market"));
    const orderedCats = [...ITEM_CATEGORIES, ...Array.from(catRows.keys()).filter((c) => !ITEM_CATEGORIES.includes(c))];
    const leftHtml: string[] = [];
    for (const cat of orderedCats) {
      const list = catRows.get(cat);
      if (!list?.length) continue;
      list.sort((a, b) => sortIdx(a.itemHrid) - sortIdx(b.itemHrid));
      const isCatOn = catEnabled.get(cat) !== false;
      const catTitle = cat === "/item_categories/task" ? t("任务", "Tasks") : cat === "/item_categories/house_rooms" ? t("房屋", "House") : ctx.i18n.getName(cat, "itemCategoryNames") || cat.split("/").pop() || "";

      const rowsHtml = list.map((item) => {
        const isHouse = item.itemHrid.startsWith("/house_rooms/"), isTask = item.categoryOverride === "/item_categories/task";
        const label = isHouse ? ctx!.i18n.getHouseRoomName(item.itemHrid) : ctx!.i18n.getItemName(item.itemHrid);
        const owned = isHouse ? houseRooms.get(item.itemHrid)?.level || 0 : isTask ? Math.min((item.taskDone || 0) + (item.maxCrafted || 0), item.taskTotal || item.count) : inv.get(item.itemHrid) || 0;
        const hEsc = escapeHtml(item.itemHrid);
        const buyAttrs = isHouse ? "" : ` title="${buyTitle}" data-buy-hrid="${hEsc}" data-buy-qty="${Math.max(1, item.count - (inv.get(item.itemHrid) || 0))}"`;
        return `<div class="mwi-lite-calc-row ${item.needCalc ? "" : "off"}"><input type="checkbox" data-act="item-toggle" data-hrid="${hEsc}"${item.needCalc ? " checked" : ""}/><div class="mwi-lite-calc-itemname"${buyAttrs}>${itemIconHtml(item.itemHrid, isHouse)}<span>${escapeHtml(label)}</span></div><div class="mwi-lite-calc-rightctrl"><span>${formatNum(owned)}</span>/<input type="text" class="mwi-px-input mwi-lite-calc-num" data-act="item-count" data-hrid="${hEsc}" value="${item.count}"${isTask ? " readonly" : ""}/><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-calc-del" data-act="item-del" data-hrid="${hEsc}">✕</button></div></div>`;
      }).join("");

      const cEsc = escapeHtml(cat);
      leftHtml.push(`<details class="mwi-px-card mwi-lite-calc-cat ${isCatOn ? "active" : "muted"}" open><summary><input type="checkbox" data-act="cat-toggle" data-cat="${cEsc}"${isCatOn ? " checked" : ""}/><span>${escapeHtml(catTitle)}</span><span class="mwi-lite-calc-x" data-act="cat-clear" data-cat="${cEsc}">✕</span></summary>${rowsHtml}</details>`);
    }
    leftEl.innerHTML = leftHtml.join("");

    let estTotalGold = 0;
    const shortageRows: string[] = [], reqRows: string[] = [];
    const shortTip = escapeHtml(t("双击前往市场自动填入缺口数量", "Dbl-click to open Market & prefill shortage"));
    for (const hrid of Array.from(totalNeeds.keys()).sort((a, b) => sortIdx(a) - sortIdx(b))) {
      const req = totalNeeds.get(hrid) || 0, short = remainNeeds.get(hrid) || 0, have = inv.get(hrid) || 0;
      const nameHtml = `<div class="mwi-lite-calc-itemname">${itemIconHtml(hrid)}<span>${escapeHtml(ctx.i18n.getItemName(hrid))}</span></div>`;
      const buyAttrs = short > 0 ? ` data-buy-hrid="${escapeHtml(hrid)}" data-buy-qty="${short}"` : "";
      if (short > 0) {
        const p = ctx.marketStore.getPrice(hrid, 0);
        estTotalGold += (p?.ask ?? p?.bid ?? 0) * short;
        shortageRows.push(`<div class="mwi-lite-calc-row" title="${shortTip}"${buyAttrs}>${nameHtml}<span class="mwi-lite-calc-short-badge">${formatNum(short)}</span></div>`);
      }
      reqRows.push(`<div class="mwi-lite-calc-row"${buyAttrs}>${nameHtml}<span style="color:${short > 0 ? "#f87171" : "#86efac"}">${formatNum(short > 0 ? -short : have)} / ${formatNum(req)}</span></div>`);
    }

    rightEl.innerHTML = `<details class="mwi-px-card mwi-lite-calc-shortages" open><summary>${escapeHtml(`${t("缺口", "Shortages")}${estTotalGold > 0 ? ` (≈ ${formatNum(estTotalGold)})` : ""}`)}</summary><div>${shortageRows.join("")}</div></details><details class="mwi-px-card mwi-lite-calc-required"><summary>${escapeHtml(t("详情 (净值/总需求)", "Details (Net/Required)"))}</summary><div>${reqRows.join("")}</div></details>`;
  };

  const scheduleRender = () => {
    if (!tabPanel || tabPanel.style.display === "none") return;
    if (renderTimer !== null) clearTimeout(renderTimer);
    renderTimer = window.setTimeout(() => { renderTimer = null; renderCalculatorContent(); }, 180);
  };

  const syncHouseSelectOptions = () => {
    if (!ctx || !houseSelectEl) return;
    const cd = ctx.gameData.getClientData();
    const rooms = Object.values<any>(cd?.houseRoomDetailMap || {}).sort((a, b) => (a.sortIndex ?? 99) - (b.sortIndex ?? 99));
    if (!rooms.length) return;
    const prevVal = houseSelectEl.value;
    const sig = `${ctx.i18n.getLang()}|${rooms.map((r) => r.hrid).join(",")}`;
    if (houseSelectEl.dataset.mwiHouseSig !== sig) {
      houseSelectEl.dataset.mwiHouseSig = sig;
      houseSelectEl.innerHTML = rooms
        .map((hr) => `<option value="${escapeHtml(hr.hrid)}">${escapeHtml(ctx!.i18n.getHouseRoomName(hr.hrid))}</option>`)
        .join("");
      if (prevVal && rooms.some((r) => r.hrid === prevVal)) houseSelectEl.value = prevVal;
    }
    if (houseLvEl) houseLvEl.max = String(getHouseMaxLevel(cd, houseSelectEl.value || undefined));
  };

  const buildCalculatorPanelDom = (): HTMLDivElement => {
    const { t } = ctx!.i18n;
    const cd = ctx!.gameData.getClientData();
    const maxLv = getHouseMaxLevel(cd);
    const houseOpts = Object.values<any>(cd?.houseRoomDetailMap || {})
      .sort((a, b) => (a.sortIndex ?? 99) - (b.sortIndex ?? 99))
      .map((hr) => `<option value="${escapeHtml(hr.hrid)}">${escapeHtml(ctx!.i18n.getHouseRoomName(hr.hrid))}</option>`)
      .join("");

    const root = createEl("div", {
      className: "mwi-px-panel mwi-lite-calc-root",
      "data-mwi-lite": "1",
      innerHTML: `<div class="mwi-lite-calc-topbar">
        <div class="mwi-lite-calc-searchbox"><input type="text" class="mwi-px-input mwi-lite-calc-search" placeholder="${escapeHtml(t("搜索物品名称...", "Search item..."))}"/>
          <input type="text" class="mwi-px-input mwi-lite-calc-qty" value="1"/><button type="button" class="mwi-px-btn mwi-px-btn-green mwi-lite-calc-add" data-act="add-item">${escapeHtml(t("添加", "Add"))}</button>
          <button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-calc-clear" data-act="clear-all">${escapeHtml(t("清空", "Clear"))}</button><div class="mwi-lite-calc-dropdown" style="display:none"></div></div>
        <div class="mwi-lite-calc-housebox"><select class="mwi-px-input mwi-lite-calc-house">${houseOpts}</select><input type="number" min="1" max="${maxLv}" value="1" class="mwi-px-input mwi-lite-calc-lv"/>
          <button type="button" class="mwi-px-btn mwi-px-btn-green mwi-lite-calc-add" data-act="add-house">${escapeHtml(t("房屋", "+Room"))}</button></div>
      </div><div class="mwi-lite-calc-columns"><div class="mwi-lite-calc-left"></div><div class="mwi-lite-calc-right"></div></div>`,
    });

    const searchInput = root.querySelector<HTMLInputElement>(".mwi-lite-calc-search")!;
    const qtyInput = root.querySelector<HTMLInputElement>(".mwi-lite-calc-qty")!;
    const dropdown = root.querySelector<HTMLDivElement>(".mwi-lite-calc-dropdown")!;
    const houseSelect = (houseSelectEl = root.querySelector<HTMLSelectElement>(".mwi-lite-calc-house")!);
    const houseLv = (houseLvEl = root.querySelector<HTMLInputElement>(".mwi-lite-calc-lv")!);
    listHost = root.querySelector<HTMLDivElement>(".mwi-lite-calc-columns")!;
    syncHouseSelectOptions();

    const commitItem = () => {
      const hrid = ctx!.i18n.getItemHridByName(searchInput.value.trim());
      if (!hrid) return;
      const cnt = parseInt(qtyInput.value, 10) || 1, existing = targets.get(hrid);
      if (existing) { if (existing.categoryOverride !== "/item_categories/task") existing.count += cnt; }
      else targets.set(hrid, { itemHrid: hrid, count: cnt, needCalc: true });
      searchInput.value = "";
      qtyInput.value = "1";
      dropdown.style.display = "none";
      saveAndRender();
    };

    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase(), itemMap = q ? ctx?.gameData.getClientData()?.itemDetailMap : null;
      const hits = itemMap ? Object.keys(itemMap).filter((h) => ctx!.i18n.getItemName(h).toLowerCase().includes(q)).slice(0, 30) : [];
      if (!hits.length) { dropdown.style.display = "none"; return; }
      dropdown.innerHTML = hits.map((h) => `<div class="mwi-lite-calc-opt" data-pick="${escapeHtml(ctx!.i18n.getItemName(h))}">${itemIconHtml(h)}<span>${escapeHtml(ctx!.i18n.getItemName(h))}</span></div>`).join("");
      dropdown.style.display = "block";
    });
    searchInput.addEventListener("keydown", (e) => { if (e.key === "Enter") commitItem(); else if (e.key === "Escape") dropdown.style.display = "none"; });

    root.addEventListener("click", (e) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-act],[data-pick]") : null;
      if (!el) return;
      if (el.dataset.pick !== undefined) { searchInput.value = el.dataset.pick; dropdown.style.display = "none"; return; }
      const act = el.dataset.act;
      if (act === "add-item") commitItem();
      else if (act === "clear-all") { targets.clear(); saveAndRender(); }
      else if (act === "add-house" && houseSelect.value) {
        const maxLv = getHouseMaxLevel(ctx!.gameData.getClientData(), houseSelect.value);
        targets.set(houseSelect.value, { itemHrid: houseSelect.value, count: Math.max(1, Math.min(maxLv, parseInt(houseLv.value, 10) || 1)), needCalc: true });
        saveAndRender();
      } else if (act === "cat-clear" && el.dataset.cat) {
        e.preventDefault();
        e.stopPropagation();
        for (const [k, v] of targets) if (getItemCategory(v.itemHrid, v.categoryOverride) === el.dataset.cat) targets.delete(k);
        saveAndRender();
      } else if (act === "item-del" && el.dataset.hrid) { targets.delete(el.dataset.hrid); saveAndRender(); }
    });

    listHost.addEventListener("change", (e) => {
      const inp = e.target instanceof HTMLInputElement ? e.target : null;
      if (!inp) return;
      const act = inp.dataset.act, entry = inp.dataset.hrid ? targets.get(inp.dataset.hrid) : undefined;
      if (act === "cat-toggle" && inp.dataset.cat) { catEnabled.set(inp.dataset.cat, inp.checked); saveAndRender(); }
      else if (act === "item-toggle" && entry) { entry.needCalc = inp.checked; saveAndRender(); }
      else if (act === "item-count" && entry && entry.categoryOverride !== "/item_categories/task") { entry.count = parseInt(inp.value, 10) || 0; saveAndRender(); }
    });
    listHost.addEventListener("dblclick", (e) => {
      const buyEl = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-buy-hrid]") : null;
      if (buyEl?.dataset.buyHrid) openMarketAndPrefill(buyEl.dataset.buyHrid, Number(buyEl.dataset.buyQty) || 1);
    });
    return root;
  };

  const toggleCalcTab = (panelsContainer: Element, gameButtons: HTMLButtonElement[], showMine: boolean) => {
    for (const p of Array.from(panelsContainer.children)) {
      if (p !== tabPanel) (p as HTMLElement).style.display = showMine ? "none" : (p as HTMLElement).style.display === "none" ? "" : (p as HTMLElement).style.display;
    }
    if (tabPanel) tabPanel.style.display = showMine ? "" : "none";
    if (showMine) gameButtons.forEach((b) => { b.classList.remove("Mui-selected"); b.tabIndex = -1; });
    if (tabButton) { tabButton.classList.toggle("Mui-selected", showMine); tabButton.tabIndex = showMine ? 0 : -1; }
    if (showMine) renderCalculatorContent();
    ctx?.domScheduler.scheduleRun(false);
  };

  let lastTabMissTs = 0;
  let lastTabMissRoute: PanelRoute | null = null;

  const ensureTabInjected = (route: PanelRoute) => {
    if (!ctx) return;
    if (lastTabMissTs > 0 && lastTabMissRoute === route && Date.now() - lastTabMissTs < 600) return;
    const container =
      document.querySelector('[class^="CharacterManagement_tabsComponentContainer"]') ||
      document.querySelector('[class*="CharacterManagement_tabsComponentContainer"]');
    if (!container) {
      lastTabMissTs = Date.now();
      lastTabMissRoute = route;
      return;
    }
    const tabs = container.querySelector('[class*="TabsComponent_tabsContainer"]');
    const panels = container.querySelector('[class*="TabsComponent_tabPanelsContainer"]');
    if (!tabs || !panels) {
      lastTabMissTs = Date.now();
      lastTabMissRoute = route;
      return;
    }
    lastTabMissTs = 0;
    if (lastCharId !== getCharScope()) loadSaved();

    if (document.getElementById(TAB_BTN_ID)) {
      const gBtns = Array.from(tabs.querySelectorAll<HTMLButtonElement>("button")).filter((b) => b.id !== TAB_BTN_ID);
      if (tabPanel && tabPanel.style.display !== "none" && gBtns.some((b) => b.classList.contains("Mui-selected"))) toggleCalcTab(panels, gBtns, false);
      return;
    }

    const gameButtons = Array.from(tabs.querySelectorAll<HTMLButtonElement>("button"));
    const samplePanel = panels.children[0] as HTMLElement | undefined;
    if (!gameButtons.length || !samplePanel) return;

    tabAbort?.abort();
    tabAbort = new AbortController();
    const { signal } = tabAbort;

    tabButton = gameButtons[gameButtons.length - 1].cloneNode(true) as HTMLButtonElement;
    tabButton.id = TAB_BTN_ID;
    tabButton.setAttribute("data-mwi-lite", "1");
    tabButton.classList.remove("Mui-selected");
    tabButton.tabIndex = -1;
    ((tabButton.children[0] as HTMLElement | undefined) || tabButton).textContent = ctx.i18n.t("MWI计算器", "Calculator");
    gameButtons[0].parentElement?.appendChild(tabButton);

    tabPanel = createEl("div", {
      id: TAB_PANEL_ID, "data-mwi-lite": "1",
      className: samplePanel.className.replace(/TabPanel_hidden__[A-Za-z0-9_-]+/g, "").trim(), style: "display:none",
    }, buildCalculatorPanelDom());
    panels.appendChild(tabPanel);

    gameButtons.forEach((b) => b.addEventListener("click", () => toggleCalcTab(panels, gameButtons, false), { capture: true, signal }));
    tabButton.addEventListener("click", () => toggleCalcTab(panels, gameButtons, true), { capture: true, signal });
  };

  const ensureImportTasksButton = () => {
    if (!ctx) return;
    const info = (ctx.domScheduler.getActiveRouteElement() || document).querySelector('[class*="TasksPanel_taskBoardInfo"]');
    if (!info || info.querySelector(`.${IMPORT_BTN_CLASS}`)) return;
    const btn = createEl("button", {
      type: "button", className: `mwi-px-btn ${IMPORT_BTN_CLASS}`, "data-mwi-lite": "1",
      textContent: ctx.i18n.t("导入计算器", "Import to Calc"),
      onClick: () => { if (importTasksToCalculator() === 0) alert(ctx!.i18n.t("未找到可导入的制造任务", "No crafting tasks found")); },
    });
    (info.querySelector('[class*="TasksPanel_taskSlotCount"]') || info).appendChild(btn);
  };

  return {
    id: "planner-item-calculator",
    nameZh: "物品规划计算器",
    nameEn: "Item Planner Calculator",
    descriptionZh: "目标物品/房屋材料递归计算、导入制造任务、库存抵扣与缺口双击跳市场自动填量",
    descriptionEn: "Recursive crafting & house material planner with task import and market shortage prefill",
    category: "planner",
    defaultEnabled: true,
    domScope: DOM_SCOPE.HEADER | DOM_SCOPE.ROUTE,

    init(context) {
      ctx = context;
      loadSaved();
      unregStyle = ctx.addStyle(
        "planner-item-calculator",
        `.${IMPORT_BTN_CLASS}{margin-left:8px}.mwi-lite-calc-root{display:flex;flex-direction:column;gap:8px;padding:8px;font-size:12px}
.mwi-lite-calc-topbar{display:flex;flex-wrap:wrap;gap:6px}.mwi-lite-calc-searchbox,.mwi-lite-calc-housebox{display:flex;align-items:center;gap:4px;background:#141f46;border:1px solid var(--mwi-px-border-inner,#4f6fc4);padding:4px;position:relative}
.mwi-lite-calc-searchbox{flex:1.4;min-width:240px}.mwi-lite-calc-housebox{flex:1;min-width:180px}.mwi-lite-calc-searchbox>input:first-child,.mwi-lite-calc-housebox select{flex:1;min-width:60px}
.mwi-lite-calc-qty{width:52px}.mwi-lite-calc-lv{width:42px}.mwi-lite-calc-columns{display:grid;grid-template-columns:1.3fr 1fr;gap:8px;align-items:start}
.mwi-lite-calc-dropdown{position:absolute;left:4px;top:34px;width:224px;max-height:280px;overflow-y:auto;background:#0e1634;border:2px solid var(--mwi-px-border,#9dbbff);box-shadow:0 0 0 2px #070b16;z-index:1200;padding:3px}
.mwi-lite-calc-opt{display:flex;align-items:center;gap:6px;padding:4px 6px;cursor:pointer}.mwi-lite-calc-opt:hover{background:#22356b}
.mwi-lite-calc-cat,.mwi-lite-calc-shortages,.mwi-lite-calc-required{border-width:1px;margin-bottom:6px;padding:3px}
.mwi-lite-calc-cat.active>summary{background:#165132;border-bottom:1px solid #4ade80}.mwi-lite-calc-cat.muted>summary{background:#1c284f}
.mwi-lite-calc-shortages>summary{background:#6b2416;border-bottom:1px solid #f87171}.mwi-lite-calc-required>summary{background:#22356b;border-bottom:1px solid #8eb1ff}
.mwi-lite-calc-root summary{display:flex;align-items:center;gap:5px;padding:3px 6px;cursor:pointer;font-weight:700}.mwi-lite-calc-x{margin-left:auto;color:#fca5a5;padding:0 4px;cursor:pointer}
.mwi-lite-calc-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 5px;border-bottom:1px dashed #223468}.mwi-lite-calc-row.off{opacity:.55}
.mwi-lite-calc-itemname{display:flex;align-items:center;gap:5px;cursor:pointer;min-width:0;overflow:hidden}.mwi-lite-calc-itemname span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwi-lite-calc-rightctrl{display:flex;align-items:center;gap:4px}.mwi-lite-calc-num{width:56px;padding:2px 4px;text-align:right}
.mwi-lite-calc-short-badge{background:#141f46;border:1px solid var(--mwi-px-gold,#fde047);color:var(--mwi-px-gold,#fde047);padding:1px 6px;font-weight:700}`
      );

      unsubs = [
        ctx.gameData.on("client_data_ready", () => { syncHouseSelectOptions(); scheduleRender(); }),
        ctx.gameData.on("character_initialized", () => { loadSaved(); syncHouseSelectOptions(); scheduleRender(); }),
        ctx.gameData.on("items_updated", scheduleRender),
        ctx.gameData.on("house_rooms_updated", () => { syncHouseSelectOptions(); scheduleRender(); }),
        ctx.marketStore.onPriceUpdate(scheduleRender),
      ];

      return () => {
        tabAbort?.abort();
        tabAbort = null;
        unsubs.forEach((u) => u());
        unsubs = [];
        unregStyle?.();
        unregStyle = null;
        if (renderTimer !== null) {
          clearTimeout(renderTimer);
          renderTimer = null;
        }
        pendingPrefill = null;
        document.getElementById(TAB_BTN_ID)?.remove();
        document.getElementById(TAB_PANEL_ID)?.remove();
        document.querySelectorAll(`.${IMPORT_BTN_CLASS}`).forEach((el) => el.remove());
        tabButton = null;
        tabPanel = null;
        listHost = null;
        houseSelectEl = null;
        houseLvEl = null;
        cachedRecipeClient = null;
        cachedRecipeByOutput.clear();
        ctx = null;
      };
    },

    onDom(_doc, route: PanelRoute) {
      if (!tabButton?.isConnected || !tabPanel?.isConnected) ensureTabInjected(route);
      if (route === "tasks") ensureImportTasksButton();
      if (pendingPrefill) tryApplyMarketPrefill();
    },
  };
}
