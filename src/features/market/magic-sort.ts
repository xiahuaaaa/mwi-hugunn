// Credit: My Listings sorting & UX inspired by MWI 我的挂单魔法排序 (adudu / Foreversunny, MIT License).
import { createEl, parseCompactNumber } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import { makeClickBtn } from "./market-dom";

const SORT_STATE_KEY = "magic_sort_state_v1";
const PANEL_SEL = '[class*="MarketplacePanel_myListings__"]:not([class*="myListingsTable"])';
const TBODY_SEL = '[class*="MarketplacePanel_myListingsTable__"] tbody';
const BTN_CONT_SEL = '[class*="MarketplacePanel_buttonContainer__"]';
const MODAL_SEL = '[class*="MarketplacePanel_modalContent__"]';
const CLAIM_BTN_RE = /收集|收取|领取|Claim|Collect/i;

const SORT_MODES: ReadonlyArray<readonly [string, string, string]> = [
  ["time-asc", "时间↑", "Time↑"], ["time-desc", "时间↓", "Time↓"],
  ["name-asc", "名称↑", "Name↑"], ["name-desc", "名称↓", "Name↓"],
  ["price-asc", "价格↑", "Price↑"], ["price-desc", "价格↓", "Price↓"],
];

export interface ListingSortEntry {
  name: string; price: number; timestamp: number; collectable: boolean; index: number;
}
export interface ClaimFreezeState {
  claimBurstUntil: number; batchFreezeUntil: number; freezeCapUntil: number;
}

export function compareListingSortEntries(
  a: ListingSortEntry, b: ListingSortEntry, field: "name" | "price" | "time",
  direction: 1 | -1, pinCollectable: boolean, collator: Intl.Collator
): number {
  if (pinCollectable && a.collectable !== b.collectable) return a.collectable ? -1 : 1;
  const cmp = field === "name" ? collator.compare(a.name, b.name) : field === "price" ? a.price - b.price : a.timestamp - b.timestamp;
  return cmp !== 0 ? cmp * direction : a.index - b.index;
}

const isListingUnclaimed = (l: any): boolean => (l?.unclaimedCoinCount || 0) > 0 || (l?.unclaimedItemCount || 0) > 0;

export function hasUnclaimedListingsAfterDelta(currentListings: readonly any[], deltaListings: readonly any[]): boolean {
  const updatedIds = new Set<number | string>();
  for (const l of deltaListings) {
    if (!l) continue;
    if (l.id != null) updatedIds.add(l.id);
    if (isListingUnclaimed(l)) return true;
  }
  for (const l of currentListings) {
    if (!l || (l.id != null && updatedIds.has(l.id))) continue;
    if (isListingUnclaimed(l)) return true;
  }
  return false;
}

export function computeLisKeepIndices(order: readonly number[]): Set<number> {
  const n = order.length;
  const keep = new Set<number>();
  if (n === 0) return keep;
  const tails: number[] = [];
  const prev = new Int32Array(n).fill(-1);
  for (let i = 0; i < n; i++) {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (order[tails[mid]] < order[i]) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) prev[i] = tails[lo - 1];
    tails[lo] = i;
  }
  for (let k = tails[tails.length - 1]; k !== -1; k = prev[k]) keep.add(k);
  return keep;
}

export function computeNextClaimFreezeWindow(
  state: ClaimFreezeState, now: number, hasMoreClaimables: boolean
): ClaimFreezeState & { delayMs: number } {
  if (!hasMoreClaimables) return { claimBurstUntil: 0, freezeCapUntil: 0, batchFreezeUntil: now + 50, delayMs: 60 };
  const inBurst = now < state.claimBurstUntil;
  const cap = state.freezeCapUntil > now ? state.freezeCapUntil : now + (inBurst ? 500 : 450);
  const batchFreezeUntil = Math.min(cap, now + (inBurst ? 220 : 120));
  return {
    claimBurstUntil: inBurst ? state.claimBurstUntil : 0,
    freezeCapUntil: cap,
    batchFreezeUntil,
    delayMs: Math.max(60, batchFreezeUntil - now + 10),
  };
}

function isRowCollectable(row: HTMLTableRowElement): boolean {
  const container = (row.cells.length >= 7 ? row.cells[4]?.firstElementChild : null) || row.querySelector('[class*="MarketplacePanel_claimsContainer__"]');
  const claims = container?.firstElementChild;
  if (!container || !claims || claims.childElementCount === 0) return false;
  const last = container.lastElementChild;
  const btn = last?.tagName === "BUTTON" ? last : container.querySelector('[class*="Button_button__"]');
  return Boolean(btn?.textContent && CLAIM_BTN_RE.test(btn.textContent));
}

function getTableRows(tbody: Element | null): HTMLTableRowElement[] {
  if (!tbody) return [];
  const out: HTMLTableRowElement[] = [];
  for (let i = 0; i < tbody.children.length; i++) {
    const row = tbody.children[i] as HTMLTableRowElement;
    if (row.tagName === "TR" && row.cells.length > 0) out.push(row);
  }
  return out;
}

interface FastSnap {
  count: number; first: Element | null; last: Element | null; claimAllSig: string; modeKey: string; pin: boolean;
}

const sameSnap = (a: FastSnap | null, b: FastSnap): boolean =>
  Boolean(a && a.count === b.count && a.first === b.first && a.last === b.last && a.claimAllSig === b.claimAllSig && a.modeKey === b.modeKey && a.pin === b.pin);

const freshRuntime = () => ({
  panel: null as Element | null,
  tbody: null as Element | null,
  sortBar: null as HTMLElement | null,
  claimAllBtn: null as HTMLButtonElement | null,
  stateSig: "",
  fastSnap: null as FastSnap | null,
  wsDirty: true,
  isSorting: false,
  lastPointerDownTs: 0,
  debounceTimer: null as number | null,
  freeze: { claimBurstUntil: 0, batchFreezeUntil: 0, freezeCapUntil: 0 } as ClaimFreezeState,
});

export function createMagicSortModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let unregWs: (() => void) | null = null;
  let sortIndex = 0;
  let pinCollectable = true;
  let rowTimestamps = new WeakMap<Element, number>();
  const rowMetaCache = new WeakMap<Element, { name: string; price: number }>();
  let rt = freshRuntime();
  const zhCollator = new Intl.Collator("zh-CN");

  const modeKey = () => SORT_MODES[sortIndex]?.[0] || "time-asc";
  const savePref = () => ctx?.storage.set(SORT_STATE_KEY, { sortKey: modeKey(), pinCollectable });

  const getRowMeta = (row: HTMLTableRowElement) => {
    let cached = rowMetaCache.get(row);
    if (!cached) {
      const svg = row.querySelector("svg[aria-label]");
      const name = svg ? svg.getAttribute("aria-label") || "" : (row.querySelector('[class*="Item_item__"]')?.textContent || "").trim();
      cached = { name, price: parseCompactNumber(row.querySelector('[class*="MarketplacePanel_price__"] span')?.textContent?.trim() || "0") };
      rowMetaCache.set(row, cached);
    }
    return cached;
  };

  const buildSig = (flags: boolean[]): string =>
    `${flags.length}|${modeKey()}|${pinCollectable ? 1 : 0}|${flags.map((c) => (c ? "C" : "N")).join("|")}`;

  const snapshotPanel = (panel: Element, tbody: Element): FastSnap => {
    if (!rt.claimAllBtn?.isConnected || !panel.contains(rt.claimAllBtn)) {
      rt.claimAllBtn = null;
      for (const btn of panel.querySelector(BTN_CONT_SEL)?.querySelectorAll<HTMLButtonElement>("button") || []) {
        if (!btn.closest("[data-mwi-lite]") && CLAIM_BTN_RE.test(btn.textContent || "")) {
          rt.claimAllBtn = btn;
          break;
        }
      }
    }
    return {
      count: tbody.childElementCount,
      first: tbody.firstElementChild,
      last: tbody.lastElementChild,
      claimAllSig: rt.claimAllBtn ? `${rt.claimAllBtn.textContent || ""}:${rt.claimAllBtn.disabled ? 1 : 0}` : "",
      modeKey: modeKey(),
      pin: pinCollectable,
    };
  };

  const scheduleSortDebounced = (ms: number) => {
    if (rt.debounceTimer !== null) clearTimeout(rt.debounceTimer);
    rt.debounceTimer = window.setTimeout(() => {
      rt.debounceTimer = null;
      const now = Date.now();
      if (now < rt.freeze.batchFreezeUntil) return scheduleSortDebounced(Math.max(40, rt.freeze.batchFreezeUntil - now + 15));
      rt.freeze.batchFreezeUntil = 0;
      rt.freeze.freezeCapUntil = 0;
      sortRows(false);
    }, ms);
  };

  const assignRowTimestamps = (tbody: Element, reset = false) => {
    if (reset) rowTimestamps = new WeakMap();
    const rows = getTableRows(tbody);
    const now = Date.now();
    for (let i = 0; i < rows.length; i++) {
      if (reset || !rowTimestamps.has(rows[i])) rowTimestamps.set(rows[i], now - (rows.length - i) * 1000);
    }
  };

  const onPanelClick = (ev: Event) => {
    const btn = (ev.target as Element | null)?.closest?.("button");
    if (!btn || !CLAIM_BTN_RE.test(btn.textContent || "")) return;
    rt.wsDirty = true;
    const now = Date.now();
    const isAll = /全部|All/i.test(btn.textContent || "");
    if (isAll) rt.freeze.claimBurstUntil = Math.max(rt.freeze.claimBurstUntil, now + 900);
    rt.freeze.freezeCapUntil = Math.max(rt.freeze.freezeCapUntil, now + (isAll ? 600 : 400));
    rt.freeze.batchFreezeUntil = Math.min(isAll ? now + 900 : rt.freeze.freezeCapUntil, Math.max(rt.freeze.batchFreezeUntil, isAll ? rt.freeze.claimBurstUntil : now + 240));
    scheduleSortDebounced(Math.max(60, rt.freeze.batchFreezeUntil - now + 20));
  };

  const onTbodyPointerDown = () => {
    rt.lastPointerDownTs = Date.now();
  };

  const sortRows = (force = false) => {
    if (!ctx || rt.isSorting) return;
    const now = Date.now();
    if (!force) {
      if (now < rt.freeze.batchFreezeUntil) return scheduleSortDebounced(Math.max(40, rt.freeze.batchFreezeUntil - now + 15));
      if (now - rt.lastPointerDownTs < 250) return scheduleSortDebounced(260);
    }
    const tbody = rt.tbody?.isConnected ? rt.tbody : document.querySelector(TBODY_SEL);
    const rows = getTableRows(tbody);
    if (!tbody || !rows.length) return;
    assignRowTimestamps(tbody, false);
    rt.isSorting = true;
    try {
      const mode = modeKey();
      const direction: 1 | -1 = mode.endsWith("-desc") ? -1 : 1;
      const field = mode.replace(/-asc$|-desc$/, "") as "name" | "price" | "time";
      const data = rows.map((row, index) => ({
        row, ...getRowMeta(row), timestamp: rowTimestamps.get(row) || now, collectable: isRowCollectable(row), index,
      }));
      data.sort((a, b) => compareListingSortEntries(a, b, field, direction, pinCollectable, zhCollator));
      let alreadyOrdered = true;
      for (let i = 0; i < data.length; i++) {
        const wantBg = data[i].collectable ? "rgba(76,175,80,0.16)" : "";
        if (data[i].row.style.backgroundColor !== wantBg) data[i].row.style.backgroundColor = wantBg;
        if (data[i].row !== rows[i]) alreadyOrdered = false;
      }
      if (!alreadyOrdered) {
        const keep = computeLisKeepIndices(data.map((d) => d.index));
        for (let i = data.length - 1; i >= 0; i--) {
          if (keep.has(i)) continue;
          const nextSibling = i + 1 < data.length ? data[i + 1].row : null;
          if (data[i].row.nextSibling !== nextSibling) tbody.insertBefore(data[i].row, nextSibling);
        }
      }
      rt.stateSig = buildSig(data.map((d) => d.collectable));
      if (rt.panel?.isConnected) rt.fastSnap = snapshotPanel(rt.panel, tbody);
      rt.wsDirty = false;
    } finally {
      rt.isSorting = false;
    }
  };

  const injectControls = (panel: Element) => {
    if (!ctx) return;
    if (rt.sortBar?.isConnected && panel.contains(rt.sortBar)) return;
    const container = panel.querySelector(BTN_CONT_SEL);
    if (!container || container.closest(MODAL_SEL)) return;
    const existing = container.querySelector<HTMLElement>(".mwi-lite-magic-sort-bar");
    if (existing) {
      rt.sortBar = existing;
      return;
    }
    const base = "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-lite-ms-btn";
    const sortLabel = () => {
      const m = SORT_MODES[sortIndex] || SORT_MODES[0];
      return `${ctx!.i18n.t("排序", "Sort")} (${ctx!.i18n.t(m[1], m[2])})`;
    };
    const bar = createEl(
      "div",
      { className: "mwi-lite-magic-sort-bar", "data-mwi-lite": "1" },
      makeClickBtn(`${base} mwi-px-btn-green mwi-lite-ms-refresh`, ctx.i18n.t("刷新", "Refresh"), () => {
        rt.wsDirty = true;
        const tbody = rt.tbody?.isConnected ? rt.tbody : document.querySelector(TBODY_SEL);
        if (tbody) assignRowTimestamps(tbody, true);
        sortRows(true);
      }, { title: ctx.i18n.t("重置时间戳并重新排序", "Reset timestamps and re-sort") }),
      makeClickBtn(`${base}${pinCollectable ? " mwi-px-btn-green" : ""}`, ctx.i18n.t("可收取置顶", "Pin Claim"), (btn) => {
        pinCollectable = !pinCollectable;
        rt.wsDirty = true;
        btn.dataset.active = pinCollectable ? "1" : "0";
        btn.classList.toggle("mwi-px-btn-green", pinCollectable);
        savePref();
        sortRows(true);
      }, { dataset: { active: pinCollectable ? "1" : "0" } }),
      makeClickBtn(`${base} mwi-lite-ms-sort`, sortLabel(), (btn) => {
        sortIndex = (sortIndex + 1) % SORT_MODES.length;
        rt.wsDirty = true;
        btn.textContent = sortLabel();
        savePref();
        sortRows(true);
      })
    );
    container.insertBefore(bar, container.firstChild);
    rt.sortBar = bar;
  };

  const handlePanel = () => {
    const root = ctx?.domScheduler.getActiveRouteElement() || document;
    const panel = rt.panel?.isConnected ? rt.panel : root.querySelector(PANEL_SEL);
    const tbody = rt.tbody?.isConnected ? rt.tbody : root.querySelector(TBODY_SEL);
    if (!panel || !tbody) return;
    injectControls(panel);
    if (rt.panel !== panel) {
      rt.panel?.removeEventListener("click", onPanelClick, true);
      rt.panel = panel;
      rt.claimAllBtn = null;
      rt.fastSnap = null;
      panel.addEventListener("click", onPanelClick, true);
    }
    if (Date.now() < rt.freeze.batchFreezeUntil) return;
    if (rt.tbody !== tbody) {
      rt.tbody?.removeEventListener("pointerdown", onTbodyPointerDown, true);
      rt.tbody = tbody;
      rt.stateSig = "";
      rt.fastSnap = null;
      assignRowTimestamps(tbody, true);
      tbody.addEventListener("pointerdown", onTbodyPointerDown, true);
      return sortRows(false);
    }
    const snap = snapshotPanel(panel, tbody);
    if (!rt.wsDirty && sameSnap(rt.fastSnap, snap)) return;
    const rows = getTableRows(tbody);
    if (rows.some((r) => !rowTimestamps.has(r)) || buildSig(rows.map(isRowCollectable)) !== rt.stateSig) {
      sortRows(false);
    } else {
      rt.fastSnap = snap;
      rt.wsDirty = false;
    }
  };

  return {
    id: "market-magic-sort",
    nameZh: "我的挂单魔法排序",
    nameEn: "My Listings Magic Sort",
    descriptionZh: "按时间/名称/价格排序我的挂单，支持可收取订单强制置顶",
    descriptionEn: "Sort My Listings by time/name/price and pin claimable orders to top",
    category: "market",
    defaultEnabled: true,
    routes: ["market"],

    init(context) {
      ctx = context;
      const saved = ctx.storage.get<{ sortKey?: string; pinCollectable?: boolean } | null>(SORT_STATE_KEY, null);
      if (saved) {
        const idx = SORT_MODES.findIndex((m) => m[0] === saved.sortKey);
        if (idx >= 0) sortIndex = idx;
        if (typeof saved.pinCollectable === "boolean") pinCollectable = saved.pinCollectable;
      }
      unregStyle = ctx.addStyle(
        "market-magic-sort",
        `${PANEL_SEL} ${BTN_CONT_SEL}{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:wrap!important}
${PANEL_SEL} [class*="MarketplacePanel_listingCount__"]{margin-right:auto!important}
.mwi-lite-magic-sort-bar{order:-1;display:inline-flex;gap:6px;align-items:center}
.mwi-lite-ms-btn{border-radius:0!important;line-height:1.25!important}.mwi-lite-ms-sort{min-width:96px}`
      );
      unregWs = ctx.wsBus.on("market_listings_updated", (data) => {
        if (!ctx || ctx.domScheduler.getActiveRoute() !== "market") return;
        const delta = Array.isArray(data?.endMarketListings) ? data.endMarketListings : [];
        if (!delta.length) return;
        rt.wsDirty = true;
        const next = computeNextClaimFreezeWindow(rt.freeze, Date.now(), hasUnclaimedListingsAfterDelta(ctx.gameData.getMarketListings(), delta));
        rt.freeze = { claimBurstUntil: next.claimBurstUntil, batchFreezeUntil: next.batchFreezeUntil, freezeCapUntil: next.freezeCapUntil };
        scheduleSortDebounced(next.delayMs);
      });
      return () => {
        unregWs?.();
        unregWs = null;
        unregStyle?.();
        unregStyle = null;
        if (rt.debounceTimer !== null) clearTimeout(rt.debounceTimer);
        rt.panel?.removeEventListener("click", onPanelClick, true);
        rt.tbody?.removeEventListener("pointerdown", onTbodyPointerDown, true);
        rt = freshRuntime();
        document.querySelectorAll(".mwi-lite-magic-sort-bar").forEach((el) => el.remove());
        const tbody = document.querySelector(TBODY_SEL);
        if (tbody) getTableRows(tbody).forEach((r) => (r.style.backgroundColor = ""));
        ctx = null;
      };
    },

    onDom() {
      handlePanel();
    },
  };
}
