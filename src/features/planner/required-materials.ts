import { createEl, extractItemHridFromUse } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import { computeProductionMaterialRequirements, type MaterialRequirementEntry } from "./material-limit";
import { findSelectedLoadout, getLocalizedNameLookup, parsePositiveActionCount, resolveDetailAction } from "./planner-utils";

const BADGE_CLASS = "mwi-lite-req-mat";
const COUNT_BADGE_CLASS = "mwi-lite-req-count";
const UPGRADE_BADGE_CLASS = "mwi-lite-req-upgrade";
const HIDDEN_ATTR = "data-mwi-req-hidden";

function formatCompactOrExact(n: number): string {
  const v = Math.max(0, Math.round(n));
  if (v >= 1e9) return `${(v / 1e9).toFixed(2).replace(/\.?0+$/, "")}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(2).replace(/\.?0+$/, "")}M`;
  return v.toLocaleString("en-US");
}

function applyReqBadge(el: HTMLElement, entry: MaterialRequirementEntry, targetCount: number, ctx: KernelContext, isUpgrade: boolean): void {
  const reqFmt = formatCompactOrExact(entry.required);
  const missSuffix = entry.missing > 0 ? ` (${ctx.i18n.t(`缺${formatCompactOrExact(entry.missing)}`, `-${formatCompactOrExact(entry.missing)}`)})` : "";
  const perFmt = Math.abs(entry.perAction - Math.round(entry.perAction)) < 1e-9
    ? Math.round(entry.perAction).toLocaleString("en-US")
    : Number(entry.perAction.toFixed(2)).toLocaleString("en-US", { maximumFractionDigits: 2 });
  el.dataset.state = entry.missing > 0 ? "miss" : "ok";
  el.textContent = isUpgrade ? `${formatCompactOrExact(entry.available)} / ${reqFmt}${missSuffix}` : `\u00a0/ ${reqFmt}${missSuffix}\u00a0`;
  el.title = ctx.i18n.t(
    `单次: ${perFmt} × ${targetCount} · 共需: ${entry.required.toLocaleString("en-US")} · 库存: ${entry.available.toLocaleString("en-US")} · 缺口: ${entry.missing.toLocaleString("en-US")}`,
    `Per craft: ${perFmt} × ${targetCount} · Total: ${entry.required.toLocaleString("en-US")} · Have: ${entry.available.toLocaleString("en-US")} · Missing: ${entry.missing.toLocaleString("en-US")}`
  );
}

function clearBadges(root: ParentNode): void {
  root.querySelectorAll(`.${BADGE_CLASS}`).forEach((el) => el.remove());
  root.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach((el) => el.removeAttribute(HIDDEN_ATTR));
}

export function createRequiredMaterialsModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let abortController: AbortController | null = null;
  let refreshTimer: number | null = null;
  let boundInputs = new WeakSet<HTMLInputElement>();
  let boundDetails = new WeakSet<HTMLElement>();

  const scheduleRefresh = (delayMs = 50) => {
    if (refreshTimer !== null) return;
    refreshTimer = window.setTimeout(() => { refreshTimer = null; renderDetail(); }, delayMs);
  };

  const resetIfDirty = (detail: HTMLElement, emptySig: string) => {
    if (detail.dataset.mwiReqSig !== emptySig || detail.querySelector(`.${BADGE_CLASS}, [${HIDDEN_ATTR}]`)) {
      clearBadges(detail);
      detail.dataset.mwiReqSig = emptySig;
    }
  };

  const renderDetail = () => {
    if (!ctx) return;
    const detail = document.querySelector<HTMLElement>('[class*="SkillActionDetail_skillActionDetail"]');
    const mainInput = detail?.querySelector<HTMLInputElement>('[class*="maxActionCountInput"] input[class*="Input_input"]');
    if (!detail || !mainInput) return;

    if (abortController) {
      const { signal } = abortController;
      if (!boundInputs.has(mainInput)) {
        boundInputs.add(mainInput);
        mainInput.addEventListener("input", renderDetail, { signal });
        mainInput.addEventListener("change", renderDetail, { signal });
      }
      if (!boundDetails.has(detail)) {
        boundDetails.add(detail);
        detail.addEventListener("click", () => scheduleRefresh(40), { signal });
      }
    }

    const targetCount = parsePositiveActionCount(mainInput);
    const clientData = ctx.gameData.getClientData(), lookup = getLocalizedNameLookup(ctx);
    const resolved = clientData && lookup ? resolveDetailAction(detail, clientData, lookup) : null;
    const action = resolved?.action || null;
    if (targetCount === null || !action || action.function !== "/action_functions/production") {
      return resetIfDirty(detail, `empty|${resolved?.actionHrid || ""}|${targetCount ?? "none"}`);
    }

    const { loadoutId, loadout } = findSelectedLoadout(detail, action.type || "", ctx.gameData.getCharacterLoadouts());
    const upgradeContainer = detail.querySelector<HTMLElement>('[class*="SkillActionDetail_upgradeItemSelectorInput"]');
    const enhMatch = (upgradeContainer?.querySelector('[class*="Item_enhancementLevel"]')?.textContent || "").match(/\+(\d+)/);
    const upgradeEnh = enhMatch && Number.isInteger(Number(enhMatch[1])) && Number(enhMatch[1]) > 0 ? Number(enhMatch[1]) : 0;
    const upgradeItemHash = upgradeEnh > 0 && typeof action.upgradeItemHrid === "string" && action.upgradeItemHrid
      ? `::/item_locations/inventory::${action.upgradeItemHrid}::${upgradeEnh}`
      : undefined;

    const result = computeProductionMaterialRequirements(
      {
        actionDetail: action, clientData, characterItems: ctx.gameData.getCharacterItems(),
        drinkSlotsMap: ctx.gameData.getActionTypeDrinkSlots(), loadout, upgradeItemHash,
        activeConsumableBuffs: ctx.gameData.getActionTypeBuffSources().consumable?.[action.type || ""],
        characterTalismans: ctx.gameData.getCharacterTalismans(),
      },
      targetCount
    );
    if (!result.items.length) return resetIfDirty(detail, `none|${resolved?.actionHrid || ""}|${targetCount}`);

    const reqGrid = detail.querySelector<HTMLElement>('[class*="SkillActionDetail_itemRequirements"]');
    const regularEntries = result.items.filter((it) => !it.isUpgradeItem);
    const upgradeEntry = result.items.find((it) => it.isUpgradeItem) || null;
    const regularRows: Array<{ inputEl: HTMLElement; itemCell: HTMLElement }> = [];
    if (reqGrid) {
      const children = Array.from(reqGrid.children);
      for (let i = 0; i < children.length; i++) {
        const child = children[i];
        if (!(child instanceof HTMLElement) || child.hasAttribute("data-mwi-lite") || !child.className.includes("SkillActionDetail_inputCount")) continue;
        let j = i + 1;
        while (j < children.length && children[j] instanceof HTMLElement && children[j].hasAttribute("data-mwi-lite")) j++;
        if (children[j] instanceof HTMLElement) regularRows.push({ inputEl: child, itemCell: children[j] as HTMLElement });
      }
    }

    const expectedRegular = Math.min(regularRows.length, regularEntries.length);
    const expectedBadges = expectedRegular + (upgradeEntry && upgradeContainer ? 1 : 0);
    const itemsSig = result.items.map((it) => `${it.itemHrid}:${it.enhancementLevel}:${it.perAction.toFixed(4)}:${it.required}:${it.available}:${it.missing}`).join(",");
    const sig = `${resolved?.actionHrid || ""}|${targetCount}|${loadoutId ?? ""}|${upgradeEnh}|${ctx.i18n.getLang()}|${itemsSig}`;
    if (
      detail.dataset.mwiReqSig === sig &&
      detail.querySelectorAll(`.${BADGE_CLASS}`).length === expectedBadges &&
      detail.querySelectorAll(`[${HIDDEN_ATTR}="1"]`).length === expectedRegular
    ) return;
    detail.dataset.mwiReqSig = sig;

    const regularByHrid = new Map<string, MaterialRequirementEntry>();
    for (const e of regularEntries) if (!regularByHrid.has(e.itemHrid)) regularByHrid.set(e.itemHrid, e);

    const activeInputs = new Set<Element>(), activeSpans = new Set<Element>();
    for (let i = 0; i < regularRows.length; i++) {
      const { inputEl, itemCell } = regularRows[i];
      const cellHrid = extractItemHridFromUse(itemCell);
      const entry = (cellHrid ? regularByHrid.get(cellHrid) : undefined) || regularEntries[i];
      const next = inputEl.nextElementSibling;
      let span = next instanceof HTMLSpanElement && next.classList.contains(COUNT_BADGE_CLASS) ? next : null;
      if (!entry) {
        inputEl.removeAttribute(HIDDEN_ATTR);
        span?.remove();
        continue;
      }
      inputEl.setAttribute(HIDDEN_ATTR, "1");
      activeInputs.add(inputEl);
      if (!span) {
        span = createEl("span", { className: `${BADGE_CLASS} ${COUNT_BADGE_CLASS}`, "data-mwi-lite": "1" });
        inputEl.insertAdjacentElement("afterend", span);
      }
      applyReqBadge(span, entry, targetCount, ctx, false);
      activeSpans.add(span);
    }

    detail.querySelectorAll(`.${COUNT_BADGE_CLASS}`).forEach((el) => { if (!activeSpans.has(el)) el.remove(); });
    detail.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach((el) => { if (!activeInputs.has(el)) el.removeAttribute(HIDDEN_ATTR); });

    if (upgradeContainer) {
      let badge = upgradeContainer.querySelector<HTMLDivElement>(`:scope > .${UPGRADE_BADGE_CLASS}`);
      if (!upgradeEntry) badge?.remove();
      else {
        if (!badge) upgradeContainer.appendChild((badge = createEl("div", { className: `${BADGE_CLASS} ${UPGRADE_BADGE_CLASS}`, "data-mwi-lite": "1" })));
        applyReqBadge(badge, upgradeEntry, targetCount, ctx, true);
      }
    }
  };

  return {
    id: "planner-required-materials",
    nameZh: "制作材料总需求与缺口",
    nameEn: "Required Materials & Shortage",
    descriptionZh: "在生产动作详情中实时显示制作 X 次所需材料总量与当前库存缺口（含工匠茶减耗与升级基底物品）",
    descriptionEn: "Show total required materials and current inventory shortage for X crafts inside SkillActionDetail (with Artisan Tea and upgrade base)",
    category: "planner",
    defaultEnabled: true,
    routes: ["production", "tasks"],

    init(context) {
      ctx = context;
      abortController = new AbortController();
      boundInputs = new WeakSet();
      boundDetails = new WeakSet();

      const unregStyle = context.addStyle(
        "planner-required-materials-css",
        `[${HIDDEN_ATTR}="1"]{display:none!important}
.${BADGE_CLASS}[data-state="ok"]{color:var(--mwi-px-green,#4ade80)}
.${BADGE_CLASS}[data-state="miss"]{color:#f87171}
.${COUNT_BADGE_CLASS}{display:inline-flex;align-items:center;justify-content:flex-start;white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:700;cursor:help}
[class*="SkillActionDetail_upgradeItemSelectorInput"]:has(> .${UPGRADE_BADGE_CLASS}){flex-wrap:wrap}
.${UPGRADE_BADGE_CLASS}{display:block;flex:1 0 100%;width:100%;margin-top:3px;font:700 11px/1.3 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;white-space:nowrap;cursor:help}`
      );
      const trigger = () => scheduleRefresh();
      const unsubs = [
        ...["items_updated", "character_initialized", "consumables_updated", "buffs_updated"].map((ev) => context.gameData.on(ev, trigger)),
        context.wsBus.on("consumable_buffs_updated", trigger),
        context.wsBus.on("actions_updated", trigger),
      ];

      return () => {
        if (refreshTimer !== null) { window.clearTimeout(refreshTimer); refreshTimer = null; }
        abortController?.abort();
        abortController = null;
        unsubs.forEach((u) => u());
        unregStyle();
        clearBadges(document);
        document.querySelectorAll<HTMLElement>('[class*="SkillActionDetail_skillActionDetail"]').forEach((el) => delete el.dataset.mwiReqSig);
        boundInputs = new WeakSet();
        boundDetails = new WeakSet();
        ctx = null;
      };
    },

    onDom() { renderDetail(); },
  };
}
