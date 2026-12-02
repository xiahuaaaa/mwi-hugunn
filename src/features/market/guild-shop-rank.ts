import { createEl, escapeHtml, extractItemHridFromUse, resolveSpriteBase } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import {
  GUILD_CREDIT_META_MAP, GUILD_CREDIT_ORDER, buildGuildCreditCatalog, buildInventoryCountMap,
  evaluateGuildBuffUpgrade, formatCompactCoins as fmtCoins, parseCompactNumber, rankGuildCreditItems,
  type CreditNeedSpec, type CreditRankQuery, type CreditSortKey, type RankedCreditItem, type SortDirection,
} from "./guild-credit-math";
import { removeByIds, renderSpriteIcon, runCleanups } from "./market-dom";

const STYLE_ID = "market-guild-credit-rank";
const PREF_KEY = "guild_credit_rank_pref_v1";
const MAIN_PANEL_ID = "mwi-lite-guild-credit-rank";
const EXCHANGE_HINT_ID = "mwi-lite-guild-exchange-hint";
const BUFF_COST_ID = "mwi-lite-guild-buff-cost";

interface GuildRankPref {
  activeTab: string; sortBy: CreditSortKey; sortDir: SortDirection;
  ownedOnly: boolean; collapsed: boolean; buffSortMode: "ask" | "bid";
}

const SORT_COLS: ReadonlyArray<[CreditSortKey, string, string]> = [
  ["owned", "库存", "Own"], ["rate", "兑换比", "Rate"], ["askPrice", "Ask", "Ask"],
  ["bidPrice", "Bid", "Bid"], ["askPerCredit", "Ask/点", "Ask/pt"], ["bidPerCredit", "Bid/点", "Bid/pt"],
];

const iconSvg = (spriteUrl: string, hrid: string, size = 15) => renderSpriteIcon(spriteUrl, hrid, size, "mwi-lite-gcr-ico");
const fmtZero = (v: number): string => (v > 0 ? fmtCoins(v) : "0");

export function createGuildShopRankModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  const unsubs: Array<() => void> = [];
  const expandedBuffCredits = new Set<string>();
  const pref: GuildRankPref = { activeTab: "all", sortBy: "askPerCredit", sortDir: "asc", ownedOnly: false, collapsed: false, buffSortMode: "ask" };
  const st = { priceEpoch: 0, itemsEpoch: 0, invEpoch: -1, inv: new Map<string, number>(), ensurePending: false, showAll: false, query: "" };
  let copyNoticeTimer: number | null = null;
  const sigs = { main: "", exchange: "", buff: "" };

  const savePref = () => ctx?.storage.set<GuildRankPref>(PREF_KEY, pref);
  const tr = (zh: string, en: string) => escapeHtml(ctx!.i18n.t(zh, en));
  const nameOf = (hrid: string) => escapeHtml(ctx!.i18n.getItemName(hrid));

  const getInv = (): Map<string, number> => {
    if (!ctx) return new Map();
    if (st.invEpoch !== st.itemsEpoch) {
      st.inv = buildInventoryCountMap(ctx.gameData.getCharacterItems());
      st.invEpoch = st.itemsEpoch;
    }
    return st.inv;
  };

  const queryRanked = (creditItemHrid: string, overrides: Partial<CreditRankQuery> = {}): RankedCreditItem[] =>
    ctx
      ? rankGuildCreditItems(buildGuildCreditCatalog(ctx.gameData.getClientData()), ctx.marketStore, getInv(), {
          creditItemHrid,
          sortBy: pref.sortBy === "bidPerCredit" ? "bidPerCredit" : "askPerCredit",
          sortDir: "asc",
          tradableOnly: true,
          resolveName: (h) => ctx!.i18n.getItemName(h),
          ...overrides,
        })
      : [];

  const ensureMarketPrices = (force = false) => {
    if (!ctx || st.ensurePending || (!force && ctx.marketStore.isPricesLoaded())) return;
    st.ensurePending = true;
    void ctx.marketStore.ensurePricesLoaded(force)
      .then((ok) => { if (ok) st.priceEpoch++; })
      .finally(() => {
        st.ensurePending = false;
        ctx?.domScheduler.scheduleRun(false);
      });
  };

  const copyItemName = (itemHrid: string) => {
    if (!ctx) return;
    const name = ctx.i18n.getItemName(itemHrid);
    try {
      void navigator.clipboard?.writeText(name);
    } catch {}
    const statusEl = document.querySelector<HTMLElement>(`#${MAIN_PANEL_ID} .mwi-lite-gcr-status`);
    if (!statusEl) return;
    statusEl.textContent = ctx.i18n.t(`已复制: ${name}`, `Copied: ${name}`);
    if (copyNoticeTimer !== null) clearTimeout(copyNoticeTimer);
    copyNoticeTimer = window.setTimeout(() => {
      copyNoticeTimer = null;
      if (statusEl.isConnected) statusEl.textContent = "";
    }, 1800);
  };

  const requireVisibleHost = (root: ParentNode, sel: string, targetId: string, sigKey: keyof typeof sigs): HTMLElement | null => {
    const el = root.querySelector<HTMLElement>(sel);
    if (!el || el.offsetParent === null) {
      removeByIds(targetId);
      sigs[sigKey] = "";
      return null;
    }
    return el;
  };

  const renderMainPanel = () => {
    if (!ctx) return;
    const shopTab = requireVisibleHost(ctx.domScheduler.getActiveRouteElement() || document, '[class*="GuildPanel_shopTab__"]', MAIN_PANEL_ID, "main");
    if (!shopTab) return;
    ensureMarketPrices(false);
    const clientData = ctx.gameData.getClientData();
    const inv = getInv();
    const spriteUrl = resolveSpriteBase();
    const pricesLoaded = ctx.marketStore.isPricesLoaded();
    const t = ctx.i18n.t;

    let panel = document.getElementById(MAIN_PANEL_ID);
    if (!panel) {
      panel = createEl("div", {
        id: MAIN_PANEL_ID,
        className: "mwi-px-panel",
        "data-mwi-lite": "1",
        innerHTML: `<div class="mwi-px-head mwi-lite-gcr-head"><div class="mwi-lite-gcr-title-wrap"><span class="mwi-lite-gcr-title">${tr("信用点兑换性价比排序", "Guild Credit Exchange Ranking")}</span><span class="mwi-lite-gcr-sub">${tr("每点信用成本越低越划算", "Lower gold / credit = better value")}</span><span class="mwi-lite-gcr-status"></span></div><div class="mwi-lite-gcr-actions"><label class="mwi-lite-gcr-chk"><input type="checkbox" data-gcr-act="owned-only"${pref.ownedOnly ? " checked" : ""} /> <span>${tr("仅看库存", "Owned")}</span></label><input type="text" class="mwi-px-input mwi-lite-gcr-search" placeholder="${tr("搜索物品...", "Search item...")}" /><button type="button" class="mwi-px-btn mwi-px-btn-green mwi-lite-gcr-btn" data-gcr-act="sort-mode"></button><button type="button" class="mwi-px-btn mwi-lite-gcr-btn" data-gcr-act="refresh">${tr("刷新行情", "Refresh")}</button><button type="button" class="mwi-px-btn mwi-lite-gcr-btn" data-gcr-act="collapse"></button></div></div><div class="mwi-lite-gcr-tabs"></div><div class="mwi-lite-gcr-body"></div>`,
      });
      const firstGrid = shopTab.querySelector('[class*="GuildPanel_tileGrid__"]');
      if (firstGrid?.parentElement) firstGrid.parentElement.insertBefore(panel, firstGrid.nextSibling);
      else shopTab.appendChild(panel);

      panel.addEventListener("input", (e) => {
        const inp = e.target as HTMLInputElement;
        if (!inp.classList.contains("mwi-lite-gcr-search")) return;
        st.query = inp.value;
        st.showAll = false;
        renderMainPanel();
      });
      panel.addEventListener("change", (e) => {
        const chk = e.target as HTMLInputElement;
        if (chk.getAttribute("data-gcr-act") !== "owned-only") return;
        pref.ownedOnly = chk.checked;
        st.showAll = false;
        savePref();
        renderMainPanel();
      });
      panel.addEventListener("click", (e) => {
        const el = e.target as Element | null;
        const copyHrid = el?.closest<HTMLElement>("[data-gcr-copy]")?.getAttribute("data-gcr-copy");
        if (copyHrid) return copyItemName(copyHrid);
        const tab = el?.closest<HTMLElement>("[data-gcr-tab]")?.getAttribute("data-gcr-tab");
        if (tab) {
          pref.activeTab = tab;
          st.showAll = false;
          savePref();
          return renderMainPanel();
        }
        const sortKey = el?.closest<HTMLElement>("[data-gcr-sort]")?.getAttribute("data-gcr-sort") as CreditSortKey | null;
        if (sortKey) {
          pref.sortDir = pref.sortBy === sortKey ? (pref.sortDir === "asc" ? "desc" : "asc") : sortKey === "owned" || sortKey === "rate" ? "desc" : "asc";
          pref.sortBy = sortKey;
          savePref();
          return renderMainPanel();
        }
        const act = el?.closest<HTMLElement>("[data-gcr-act]")?.getAttribute("data-gcr-act");
        if (act === "refresh") return ensureMarketPrices(true);
        if (act === "show-all") {
          st.showAll = !st.showAll;
          return renderMainPanel();
        }
        if (act === "collapse") pref.collapsed = !pref.collapsed;
        else if (act === "sort-mode") {
          pref.sortBy = pref.sortBy === "bidPerCredit" ? "askPerCredit" : "bidPerCredit";
          pref.sortDir = "asc";
        } else return;
        savePref();
        renderMainPanel();
      });
      sigs.main = "";
    }

    const sig = `${st.priceEpoch}|${st.itemsEpoch}|${pricesLoaded ? 1 : 0}|${buildGuildCreditCatalog(clientData).size}|${pref.activeTab}|${pref.sortBy}|${pref.sortDir}|${pref.ownedOnly ? 1 : 0}|${pref.collapsed ? 1 : 0}|${st.showAll ? 1 : 0}|${st.query}`;
    if (sig === sigs.main) return;
    sigs.main = sig;

    const collapseBtn = panel.querySelector<HTMLButtonElement>('button[data-gcr-act="collapse"]');
    if (collapseBtn) collapseBtn.textContent = pref.collapsed ? t("展开", "Expand") : t("收起", "Hide");
    const sortModeBtn = panel.querySelector<HTMLButtonElement>('button[data-gcr-act="sort-mode"]');
    if (sortModeBtn) sortModeBtn.textContent = pref.sortBy === "bidPerCredit" ? t("基准: Bid", "Sort: Bid") : t("基准: Ask", "Sort: Ask");

    const tabsEl = panel.querySelector<HTMLElement>(".mwi-lite-gcr-tabs");
    const bodyEl = panel.querySelector<HTMLElement>(".mwi-lite-gcr-body");
    if (!tabsEl || !bodyEl) return;
    tabsEl.style.display = pref.collapsed ? "none" : "";
    bodyEl.style.display = pref.collapsed ? "none" : "";
    if (pref.collapsed) return;

    tabsEl.innerHTML =
      `<button type="button" class="mwi-lite-gcr-tab ${pref.activeTab === "all" ? "active" : ""}" data-gcr-tab="all">${tr("全部概览 (Top 3)", "All Top 3")}</button>` +
      GUILD_CREDIT_ORDER.map((m) => `<button type="button" class="mwi-lite-gcr-tab ${pref.activeTab === m.hrid ? "active" : ""}" data-gcr-tab="${escapeHtml(m.hrid)}" style="--gcr-accent:${m.color}">${iconSvg(spriteUrl, m.hrid, 13)}<span>${escapeHtml(ctx!.i18n.isZh() ? m.shortZh : m.shortEn)}</span><span class="mwi-lite-gcr-tab-cnt">${fmtZero(inv.get(m.hrid) || 0)}</span></button>`).join("");

    if (!clientData) {
      bodyEl.innerHTML = `<div class="mwi-lite-gcr-empty">${tr("正在等待游戏基础数据加载...", "Waiting for game item data...")}</div>`;
      return;
    }

    const primarySort: CreditSortKey = pref.sortBy === "bidPerCredit" ? "bidPerCredit" : "askPerCredit";
    if (pref.activeTab === "all") {
      const emptyMsg = pricesLoaded ? tr("无匹配可兑换物品", "No matching items") : tr("行情加载中...", "Loading market prices...");
      bodyEl.innerHTML = `<div class="mwi-lite-gcr-grid">${GUILD_CREDIT_ORDER.map((meta) => {
        const top3 = queryRanked(meta.hrid, { ownedOnly: pref.ownedOnly, searchText: st.query, limit: 3 });
        const rowsHtml = top3.length
          ? top3
              .map((r, idx) => {
                const ownTag = r.owned > 0 ? `<span class="mwi-lite-gcr-own" title="${tr("背包库存", "Inventory")}">${fmtCoins(r.owned)}</span>` : "";
                return `<div class="mwi-lite-gcr-card-row ${r.owned > 0 ? "has-own" : ""}"><span class="mwi-lite-gcr-rank">#${idx + 1}</span><span class="mwi-lite-gcr-item" data-gcr-copy="${escapeHtml(r.itemHrid)}" title="${tr("点击复制物品名", "Click to copy item name")}">${iconSvg(spriteUrl, r.itemHrid, 14)}<span class="mwi-lite-gcr-name">${nameOf(r.itemHrid)}</span>${ownTag}</span><span class="mwi-lite-gcr-rate">${r.itemCount}→${r.creditCount}</span><span class="mwi-lite-gcr-cost ${primarySort === "askPerCredit" ? "hi" : ""}">${fmtCoins(r.askPerCredit)}</span><span class="mwi-lite-gcr-cost ${primarySort === "bidPerCredit" ? "hi" : ""}">${fmtCoins(r.bidPerCredit)}</span></div>`;
              })
              .join("")
          : `<div class="mwi-lite-gcr-card-empty">${emptyMsg}</div>`;
        return `<div class="mwi-px-card mwi-lite-gcr-card" style="--gcr-accent:${meta.color}"><div class="mwi-lite-gcr-card-hd" data-gcr-tab="${escapeHtml(meta.hrid)}" title="${tr("点击查看完整排序", "Click to view full ranking")}"><span class="mwi-lite-gcr-card-title">${iconSvg(spriteUrl, meta.hrid, 15)} ${nameOf(meta.hrid)}</span><span class="mwi-lite-gcr-card-own">${tr("持有", "Own")} ${fmtZero(inv.get(meta.hrid) || 0)} ▸</span></div><div class="mwi-lite-gcr-card-cols"><span>#</span><span>${tr("物品", "Item")}</span><span>${tr("比例", "Rate")}</span><span>Ask/pt</span><span>Bid/pt</span></div>${rowsHtml}</div>`;
      }).join("")}</div>`;
      return;
    }

    const ranked = queryRanked(pref.activeTab, { sortBy: pref.sortBy, sortDir: pref.sortDir, ownedOnly: pref.ownedOnly, searchText: st.query });
    if (!ranked.length) {
      bodyEl.innerHTML = `<div class="mwi-lite-gcr-empty">${pricesLoaded ? tr("当前过滤条件下没有可兑换物品", "No matching convertible items") : tr("正在获取市场行情...", "Loading market prices...")}</div>`;
      return;
    }

    const MAX_PREVIEW = 40;
    const displayRows = st.showAll ? ranked : ranked.slice(0, MAX_PREVIEW);
    const ths = SORT_COLS.map(([k, zh, en]) =>
      `<th class="sortable${pref.sortBy === k ? " active" : ""}" data-gcr-sort="${k}">${escapeHtml(t(zh, en) + (pref.sortBy === k ? (pref.sortDir === "asc" ? " ▲" : " ▼") : ""))}</th>`
    ).join("");
    const trs = displayRows
      .map((r, i) => `<tr class="${r.owned > 0 ? "has-own" : ""}"><td>${i + 1}</td><td class="item-cell" data-gcr-copy="${escapeHtml(r.itemHrid)}">${iconSvg(spriteUrl, r.itemHrid, 15)}<span>${nameOf(r.itemHrid)}</span></td><td class="num ${r.owned > 0 ? "own-hi" : ""}">${r.owned > 0 ? fmtCoins(r.owned) : "-"}</td><td class="num">${r.itemCount} → ${r.creditCount}</td><td class="num">${fmtCoins(r.askPrice)}</td><td class="num">${fmtCoins(r.bidPrice)}</td><td class="num ${pref.sortBy === "askPerCredit" ? "cost-hi" : ""}">${fmtCoins(r.askPerCredit)}</td><td class="num ${pref.sortBy === "bidPerCredit" ? "cost-hi" : ""}">${fmtCoins(r.bidPerCredit)}</td></tr>`)
      .join("");
    const moreHtml =
      ranked.length > MAX_PREVIEW
        ? `<div class="mwi-lite-gcr-more"><button type="button" class="mwi-px-btn mwi-lite-gcr-btn" data-gcr-act="show-all">${st.showAll ? tr(`收起至前 ${MAX_PREVIEW} 项`, `Show top ${MAX_PREVIEW}`) : tr(`展开全部 ${ranked.length} 项`, `Show all ${ranked.length} items`)}</button></div>`
        : "";
    bodyEl.innerHTML = `<div class="mwi-lite-gcr-table-wrap"><table class="mwi-lite-gcr-table"><thead><tr><th>#</th><th>${tr("物品 (点击复制)", "Item (click copy)")}</th>${ths}</tr></thead><tbody>${trs}</tbody></table></div>${moreHtml}`;
  };

  const renderExchangeModalHint = () => {
    if (!ctx) return;
    const modal = requireVisibleHost(document, '[class*="GuildPanel_exchangeModalContent__"]', EXCHANGE_HINT_ID, "exchange");
    if (!modal) return;
    let creditHrid = "";
    for (const u of modal.querySelectorAll("use")) {
      const candidate = `/items/${(u.getAttribute("href") || u.getAttribute("xlink:href") || "").split("#")[1] || ""}`;
      if (GUILD_CREDIT_META_MAP.has(candidate)) {
        creditHrid = candidate;
        break;
      }
    }
    if (!creditHrid) return;
    const sig = `${creditHrid}|${st.priceEpoch}|${st.itemsEpoch}|${pref.sortBy}`;
    let hintEl = document.getElementById(EXCHANGE_HINT_ID);
    if (hintEl && sig === sigs.exchange) return;
    sigs.exchange = sig;
    if (!hintEl) modal.appendChild((hintEl = createEl("div", { id: EXCHANGE_HINT_ID, className: "mwi-px-panel", "data-mwi-lite": "1" })));

    const spriteUrl = resolveSpriteBase();
    const isBid = pref.sortBy === "bidPerCredit";
    const ownedBest = queryRanked(creditHrid, { tradableOnly: false, ownedOnly: true, limit: 5 });
    const marketBest = queryRanked(creditHrid, { limit: 5 });
    const miniRows = (list: RankedCreditItem[], showOwn: boolean) =>
      list
        .map((r, i) => `<div class="mwi-lite-gcr-mini-row"><span>#${i + 1}</span><span class="name">${iconSvg(spriteUrl, r.itemHrid, 13)} ${nameOf(r.itemHrid)}</span><span class="rate">${r.itemCount}→${r.creditCount}</span>${showOwn ? `<span class="own">x${fmtCoins(r.owned)}</span>` : ""}<span class="cost">${fmtCoins(isBid ? r.bidPerCredit : r.askPerCredit)}/pt</span></div>`)
        .join("");
    hintEl.innerHTML = `<div class="mwi-lite-gcr-mini-hd">${tr("性价比参考", "Value Reference")} (${isBid ? "Bid" : "Ask"})</div>${ownedBest.length ? `<div class="mwi-lite-gcr-mini-sec">${tr("背包已有最划算", "Best Owned in Inventory")}</div>${miniRows(ownedBest, true)}` : ""}<div class="mwi-lite-gcr-mini-sec">${tr("全市场最低单点成本", "Cheapest on Market")}</div>${marketBest.length ? miniRows(marketBest, false) : `<div class="mwi-lite-gcr-card-empty">-</div>`}`;
  };

  const renderBuffModalBreakdown = () => {
    if (!ctx) return;
    const clearBuff = () => {
      removeByIds(BUFF_COST_ID);
      sigs.buff = "";
    };
    const modal = requireVisibleHost(document, '[class*="GuildPanel_guildModalContent__"]', BUFF_COST_ID, "buff");
    const reqRoot = modal?.querySelector('[class*="GuildPanel_costs__"] [class*="GuildPanel_itemRequirements__"]');
    if (!modal || !reqRoot) return clearBuff();
    const needs: CreditNeedSpec[] = [];
    for (let i = 0; i < reqRoot.children.length; i++) {
      const hrid = extractItemHridFromUse(reqRoot.children[i]);
      if (hrid && GUILD_CREDIT_META_MAP.has(hrid)) {
        needs.push({
          creditItemHrid: hrid,
          owned: parseCompactNumber(i >= 2 ? reqRoot.children[i - 2].textContent : "0"),
          required: parseCompactNumber(i >= 1 ? reqRoot.children[i - 1].textContent : "0"),
        });
      }
    }
    if (!needs.length) return clearBuff();

    const sig = `${needs.map((n) => `${n.creditItemHrid}:${n.owned}:${n.required}`).join(",")}|${st.priceEpoch}|${st.itemsEpoch}|${pref.buffSortMode}|${Array.from(expandedBuffCredits).sort().join(",")}`;
    let box = document.getElementById(BUFF_COST_ID);
    if (box && sig === sigs.buff) return;
    sigs.buff = sig;
    if (!box) {
      box = createEl("div", { id: BUFF_COST_ID, className: "mwi-px-panel", "data-mwi-lite": "1" });
      modal.appendChild(box);
      box.addEventListener("click", (e) => {
        const el = e.target as Element | null;
        const mode = el?.closest<HTMLElement>("[data-gbuff-sort]")?.getAttribute("data-gbuff-sort") as "ask" | "bid" | null;
        if (mode) {
          pref.buffSortMode = mode;
          savePref();
          return renderBuffModalBreakdown();
        }
        const cid = el?.closest<HTMLElement>("[data-gbuff-credit]")?.getAttribute("data-gbuff-credit");
        if (cid) {
          if (expandedBuffCredits.has(cid)) expandedBuffCredits.delete(cid);
          else expandedBuffCredits.add(cid);
          renderBuffModalBreakdown();
        }
      });
    }

    const evalRes = evaluateGuildBuffUpgrade(needs, buildGuildCreditCatalog(ctx.gameData.getClientData()), ctx.marketStore, getInv(), pref.buffSortMode, 3);
    const spriteUrl = resolveSpriteBase();
    const bodyHtml = evalRes.rows
      .map((row) => {
        const best = row.topOptions[0];
        const summary = `<tr class="credit-summary" data-gbuff-credit="${escapeHtml(row.creditItemHrid)}"><td>${iconSvg(spriteUrl, row.creditItemHrid, 14)} <b>${nameOf(row.creditItemHrid)}</b></td><td class="num">${fmtZero(row.deficit)} <span class="muted">(own ${fmtZero(row.owned)})</span></td><td class="num">${fmtCoins(best?.askPerCredit)}</td><td class="num">${fmtCoins(best?.bidPerCredit)}</td><td class="num ${pref.buffSortMode === "ask" ? "cost-hi" : ""}">${fmtCoins(row.bestAskCost)}</td><td class="num ${pref.buffSortMode === "bid" ? "cost-hi" : ""}">${fmtCoins(row.bestBidCost)}</td></tr>`;
        const opts =
          row.deficit > 0 || expandedBuffCredits.has(row.creditItemHrid)
            ? row.topOptions
                .map((opt, idx) => `<tr class="credit-opt ${idx === 0 ? "best" : ""}"><td class="sub">↳ #${idx + 1} ${iconSvg(spriteUrl, opt.itemHrid, 13)} ${nameOf(opt.itemHrid)}</td><td class="num">${opt.neededItems > 0 ? opt.neededItems.toLocaleString() : "-"}</td><td class="num">${fmtCoins(opt.askPrice)}</td><td class="num">${fmtCoins(opt.bidPrice)}</td><td class="num">${fmtCoins(opt.askCost)}</td><td class="num">${fmtCoins(opt.bidCost)}</td></tr>`)
                .join("")
            : "";
        return summary + opts;
      })
      .join("");
    box.innerHTML = `<div class="mwi-lite-gcr-buff-hd">${tr("升级缺口兑换参考 — 点击列头切换排序", "Credit Deficit Cost — click Ask/Bid to sort")}</div><table class="mwi-lite-gcr-buff-tbl"><thead><tr><th>${tr("信用点 / Top 3 方案", "Credit / Top 3")}</th><th class="num">${tr("缺口/需购", "Qty")}</th><th class="num">Ask/pt</th><th class="num">Bid/pt</th><th class="num sortable ${pref.buffSortMode === "ask" ? "active" : ""}" data-gbuff-sort="ask">Ask cost${pref.buffSortMode === "ask" ? " ▲" : ""}</th><th class="num sortable ${pref.buffSortMode === "bid" ? "active" : ""}" data-gbuff-sort="bid">Bid cost${pref.buffSortMode === "bid" ? " ▲" : ""}</th></tr></thead><tbody>${bodyHtml}</tbody><tfoot><tr><td colspan="4"><b>${tr("缺口合计估值", "Total Deficit Est.")}</b></td><td class="num cost-hi"><b>${fmtCoins(evalRes.totalAsk)}</b></td><td class="num ${pref.buffSortMode === "bid" ? "cost-hi" : ""}"><b>${fmtCoins(evalRes.totalBid)}</b></td></tr></tfoot></table>`;
  };

  return {
    id: "market-guild-credit-rank",
    nameZh: "公会信用点兑换性价比排序",
    nameEn: "Guild Credit Exchange Ranking",
    descriptionZh: "在公会商店展示 8 种信用点兑换性价比排序（Ask/Bid 单点成本、库存匹配及增益升级缺口估算）",
    descriptionEn: "Rank Guild Credit conversion efficiency (Ask/Bid per credit) inside Guild Shop & upgrade modals",
    category: "market",
    defaultEnabled: true,
    routes: ["guild"],

    init(context) {
      ctx = context;
      const saved = ctx.storage.get<Partial<GuildRankPref> | null>(PREF_KEY, null);
      if (saved) Object.assign(pref, saved);
      unregStyle = ctx.addStyle(
        STYLE_ID,
        `#${MAIN_PANEL_ID}{margin:12px 2px 16px;font-size:12px}
.mwi-lite-gcr-head{flex-wrap:wrap;padding:9px 12px}
.mwi-lite-gcr-title-wrap,.mwi-lite-gcr-actions,.mwi-lite-gcr-chk,.mwi-lite-gcr-tab,.mwi-lite-gcr-card-title,.mwi-lite-gcr-item{display:inline-flex;align-items:center;gap:5px}
.mwi-lite-gcr-title-wrap,.mwi-lite-gcr-actions,.mwi-lite-gcr-tabs{flex-wrap:wrap;gap:6px}
.mwi-lite-gcr-title{font-size:13.5px;font-weight:800;color:#fff;text-shadow:2px 2px 0 #070b16;letter-spacing:.3px}
.mwi-lite-gcr-sub,.mwi-lite-gcr-empty,.mwi-lite-gcr-card-empty,.mwi-lite-gcr-mini-sec{color:var(--mwi-px-sub,#9dbbff)}
.mwi-lite-gcr-sub,.mwi-lite-gcr-status,.mwi-lite-gcr-chk,.mwi-lite-gcr-search,.mwi-lite-gcr-btn,.mwi-lite-gcr-card-own,.mwi-lite-gcr-card-cols,.mwi-lite-gcr-card-row{font-size:11px}
.mwi-lite-gcr-status,.mwi-lite-gcr-cost.hi,#${MAIN_PANEL_ID} .cost-hi,#${BUFF_COST_ID} .cost-hi,.mwi-lite-gcr-mini-row .cost{color:var(--mwi-px-green,#4ade80);font-weight:800}
.mwi-lite-gcr-chk{color:#dbeafe;cursor:pointer;user-select:none}.mwi-lite-gcr-chk input{accent-color:#4ade80;margin:0}
.mwi-lite-gcr-search{width:120px;outline:none}.mwi-lite-gcr-search:focus{border-color:var(--mwi-px-border-bright,#d5e5ff)}
.mwi-lite-gcr-tabs{display:flex;padding:8px 12px;background:#0e1634;border-bottom:1px solid #263970}
.mwi-lite-gcr-tab{padding:3px 8px;border:1px solid #354c8c;background:#141f46;box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #263970;color:#b4c6ef;font:700 11px inherit;cursor:pointer}
.mwi-lite-gcr-tab.active{border-color:var(--gcr-accent,#d5e5ff);background:var(--mwi-px-btn-bg);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #7ca1ff,inset 0 -2px 0 var(--gcr-accent,#facc15);color:#fff}
.mwi-lite-gcr-tab-cnt{color:#8fa6dc;font-size:10px}.mwi-lite-gcr-ico{vertical-align:middle;flex-shrink:0}
.mwi-lite-gcr-body{padding:10px 12px 12px}.mwi-lite-gcr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(295px,1fr));gap:10px}
.mwi-lite-gcr-card{border-color:#5c7cd4;padding:7px 9px;box-shadow:0 0 0 2px #070b16,inset 0 0 0 1px #24376d,inset 0 2px 0 0 var(--gcr-accent,#9dbbff)}
.mwi-lite-gcr-card-hd{display:flex;justify-content:space-between;align-items:center;padding-bottom:4px;margin-bottom:4px;border-bottom:1px solid #2b3f7d;cursor:pointer;font-weight:800;color:var(--gcr-accent,#93c5fd);text-shadow:1px 1px 0 #070b16}
.mwi-lite-gcr-card-hd:hover{text-decoration:underline}.mwi-lite-gcr-card-own{font-weight:600;color:#b4c6ef}
.mwi-lite-gcr-card-cols,.mwi-lite-gcr-card-row{display:grid;grid-template-columns:24px 1fr 48px 52px 52px;gap:4px;align-items:center;padding:2px 3px}
.mwi-lite-gcr-card-cols{color:var(--mwi-px-muted,#7f95cc);border-bottom:1px dashed #293d78;margin-bottom:2px}
.mwi-lite-gcr-card-cols span:nth-child(n+3),.mwi-lite-gcr-rate,.mwi-lite-gcr-cost,#${MAIN_PANEL_ID} .num,#${BUFF_COST_ID} .num{text-align:right}
.mwi-lite-gcr-card-row.has-own{background:rgba(74,222,128,.11);border-left:2px solid #4ade80}.mwi-lite-gcr-rank{color:var(--mwi-px-gold,#fde047);font-weight:800}
.mwi-lite-gcr-item{min-width:0;cursor:pointer}.mwi-lite-gcr-name,.mwi-lite-gcr-mini-row .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwi-lite-gcr-name{font-weight:600}.mwi-lite-gcr-item:hover .mwi-lite-gcr-name,.mwi-lite-gcr-table td.item-cell:hover{color:var(--mwi-px-accent,#93c5fd)}
.mwi-lite-gcr-own{padding:0 4px;background:#14492c;border:1px solid #4ade80;color:#bbf7d0;font-size:10px;font-weight:700;flex-shrink:0}.mwi-lite-gcr-rate{color:#94a3b8}
.mwi-lite-gcr-table-wrap{max-height:360px;overflow-y:auto;border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#0e1634}
.mwi-lite-gcr-table,.mwi-lite-gcr-buff-tbl{width:100%;border-collapse:collapse;font-size:11.5px}
.mwi-lite-gcr-table th,.mwi-lite-gcr-table td,.mwi-lite-gcr-buff-tbl th,.mwi-lite-gcr-buff-tbl td{padding:4px 7px;border-bottom:1px solid #1f2f60;text-align:left}
.mwi-lite-gcr-table th{position:sticky;top:0;background:#141f46;border-bottom:2px solid var(--mwi-px-border-inner,#4f6fc4);color:var(--mwi-px-sub,#9dbbff);font-weight:700;z-index:1}
#${MAIN_PANEL_ID} .sortable,#${BUFF_COST_ID} .sortable{cursor:pointer;user-select:none}
#${MAIN_PANEL_ID} .sortable.active,#${BUFF_COST_ID} .sortable.active{color:var(--mwi-px-gold,#fde047);text-decoration:underline}
.mwi-lite-gcr-table td.item-cell{display:flex;align-items:center;gap:5px;cursor:pointer}.mwi-lite-gcr-table tr.has-own{background:rgba(74,222,128,.09)}
#${MAIN_PANEL_ID} .own-hi,.mwi-lite-gcr-mini-row .own,#${BUFF_COST_ID} .credit-opt.best td.sub{color:var(--mwi-px-green-soft,#86efac);font-weight:700}
.mwi-lite-gcr-more{margin-top:8px;text-align:center}.mwi-lite-gcr-empty,.mwi-lite-gcr-card-empty{padding:10px;text-align:center}
#${EXCHANGE_HINT_ID},#${BUFF_COST_ID}{margin-top:10px;padding:8px 10px;border-color:var(--mwi-px-border,#9dbbff);box-shadow:var(--mwi-px-shadow-card);font-size:11px}
.mwi-lite-gcr-mini-hd,.mwi-lite-gcr-buff-hd{font-weight:800;color:var(--mwi-px-gold,#fde047);text-shadow:1px 1px 0 #070b16;padding-bottom:4px;border-bottom:1px solid var(--mwi-px-border-inner,#4f6fc4);margin-bottom:5px}
.mwi-lite-gcr-mini-sec{margin:5px 0 2px;font-size:10.5px;font-weight:700}.mwi-lite-gcr-mini-row{display:flex;align-items:center;gap:6px;padding:2px 0}
.mwi-lite-gcr-mini-row .name{flex:1;display:inline-flex;align-items:center;gap:4px;min-width:0}
#${BUFF_COST_ID} .credit-summary{cursor:pointer;background:#141f46}#${BUFF_COST_ID} td.sub{padding-left:16px}
#${BUFF_COST_ID} .muted{color:var(--mwi-px-muted,#7f95cc);font-size:10.5px}#${BUFF_COST_ID} tfoot td{border-top:2px solid var(--mwi-px-border-inner,#4f6fc4);color:var(--mwi-px-gold,#fde047)}`
      );
      const bumpGuild = (isPrice: boolean) => () => {
        if (isPrice) st.priceEpoch++;
        else st.itemsEpoch++;
        if (ctx?.domScheduler.getActiveRoute() === "guild") ctx.domScheduler.scheduleRun(false);
      };
      unsubs.push(
        ctx.marketStore.onPriceUpdate(bumpGuild(true)),
        ctx.gameData.on("items_updated", bumpGuild(false)),
        ctx.gameData.on("character_initialized", bumpGuild(false)),
        ctx.domScheduler.onRouteChange((route) => {
          if (route === "guild") ensureMarketPrices(false);
        })
      );
      return () => {
        runCleanups(unsubs);
        unregStyle?.();
        unregStyle = null;
        if (copyNoticeTimer !== null) clearTimeout(copyNoticeTimer);
        copyNoticeTimer = null;
        removeByIds(MAIN_PANEL_ID, EXCHANGE_HINT_ID, BUFF_COST_ID);
        expandedBuffCredits.clear();
        sigs.main = sigs.exchange = sigs.buff = "";
        Object.assign(st, { invEpoch: -1, inv: new Map(), ensurePending: false, showAll: false, query: "" });
        ctx = null;
      };
    },

    onDom() {
      renderMainPanel();
      renderExchangeModalHint();
      renderBuffModalBreakdown();
    },
  };
}
