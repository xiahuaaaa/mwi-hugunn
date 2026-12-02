import { createEl, extractItemHridFromUse, isFastVisible } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import {
  canEnhanceItem, findMarketplaceHost, findVisibleMarketPanel, formatMarketItemLabel,
  makeClickBtn, readMarketDetailView, removeByIds,
} from "./market-dom";
import { normalizeMarketList, resolveMarketListNavState, type MarketNavTarget } from "./market-list-nav-engine";

export const MARKET_LIST_NAV_MODULE_ID = "market-list-nav";
const NAV_BAR_ID = "mwi-lite-market-list-nav";

function findActiveMarketItemsContainer(itemSelection: HTMLElement): HTMLElement | null {
  for (let i = 0; i < itemSelection.children.length; i++) {
    const child = itemSelection.children[i] as HTMLElement;
    if (!child.hasAttribute("data-mwi-lite") && child.matches('[class*="MarketplacePanel_marketItems"]')) return child;
  }
  const tabs = itemSelection.querySelector<HTMLElement>('[class*="MarketplacePanel_itemSelectionTabsContainer"]:not([class*="MarketplacePanel_hide"])');
  if (!tabs) return null;
  for (const c of tabs.querySelectorAll<HTMLElement>('[class*="MarketplacePanel_marketItems"]')) {
    if (c.closest("[data-mwi-lite]") || c.hidden || c.style.display === "none") continue;
    const hid = c.closest('[class*="TabPanel_hidden"], [class*="MarketplacePanel_hide"], [hidden]');
    if (!hid || !tabs.contains(hid)) return c;
  }
  return null;
}

export function readActiveMarketList(panel: HTMLElement): readonly string[] {
  const itemSelection = panel.querySelector<HTMLElement>('[class*="MarketplacePanel_itemSelection"]');
  const container = itemSelection ? findActiveMarketItemsContainer(itemSelection) : null;
  if (!container) return [];
  const raw: string[] = [];
  for (const node of container.querySelectorAll<HTMLElement>('[class*="Item_itemContainer"]')) {
    if (node.closest("[data-mwi-lite]")) continue;
    let cur: HTMLElement | null = node;
    while (cur && cur !== container && !cur.hidden && cur.style.display !== "none") cur = cur.parentElement;
    if (cur === container) {
      const hrid = extractItemHridFromUse(node);
      if (hrid) raw.push(hrid);
    }
  }
  return normalizeMarketList(raw);
}

export function createMarketListNavModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let unregOrderBooks: (() => void) | null = null;
  let capturedList: readonly string[] = [];
  let lastRenderSig = "";
  let prevTarget: MarketNavTarget | null = null;
  let nextTarget: MarketNavTarget | null = null;
  let pendingSyncTimer: number | null = null;

  const scheduleSync = (delayMs: number) => {
    if (pendingSyncTimer !== null) window.clearTimeout(pendingSyncTimer);
    pendingSyncTimer = window.setTimeout(() => {
      pendingSyncTimer = null;
      ctx?.domScheduler.scheduleRun(false);
    }, delayMs);
  };
  const removeNavBar = () => {
    removeByIds(NAV_BAR_ID);
    prevTarget = null;
    nextTarget = null;
    lastRenderSig = "";
  };

  const navigateToTarget = (target: MarketNavTarget): boolean => {
    const panel = findVisibleMarketPanel(ctx);
    const host = panel ? findMarketplaceHost(panel) : null;
    if (host) {
      if (target.level === null) host.handleViewItemSummary(target.itemHrid);
      else host.handleViewOrderBook(target.itemHrid, target.level);
      return true;
    }
    const core = ctx?.gameData.getReactGameCore();
    if (typeof core?.handleGoToMarketplace === "function") {
      core.handleGoToMarketplace(target.itemHrid, target.level ?? 0);
      return true;
    }
    return false;
  };

  const handleNavClick = (dir: "prev" | "next", btn: HTMLButtonElement) => {
    const target = dir === "prev" ? prevTarget : nextTarget;
    if (!target || btn.disabled) return;
    btn.disabled = true;
    try {
      if (navigateToTarget(target)) scheduleSync(60);
    } finally {
      btn.disabled = (dir === "prev" ? prevTarget : nextTarget) === null;
    }
  };

  const syncDom = () => {
    if (!ctx) return;
    const panel = findVisibleMarketPanel(ctx);
    if (!panel) return removeNavBar();

    const itemSel = panel.querySelector<HTMLElement>('[class*="MarketplacePanel_itemSelection"]');
    if (itemSel && !itemSel.closest('[class*="TabPanel_hidden"]')) {
      const selVisible = !itemSel.matches('[class*="MarketplacePanel_hidden"]') && isFastVisible(itemSel);
      if (selVisible || !capturedList.length) {
        const liveList = readActiveMarketList(panel);
        if (selVisible || liveList.length) capturedList = liveList;
      }
    }

    const { isSummary, curItem } = readMarketDetailView(panel);
    if (!curItem) return removeNavBar();

    const nav = resolveMarketListNavState(capturedList, curItem.itemHrid, isSummary ? null : curItem.level, (h) => canEnhanceItem(ctx, h));
    if (!nav.visible) return removeNavBar();

    if (!curItem.el.style.position) curItem.el.style.position = "relative";
    const navEl =
      (document.getElementById(NAV_BAR_ID) as HTMLDivElement | null) ||
      createEl(
        "div",
        { id: NAV_BAR_ID, "data-mwi-lite": "1", role: "group" },
        makeClickBtn("mwi-px-btn mwi-lite-mln-btn", "<", (b) => handleNavClick("prev", b), { dataset: { dir: "prev" } }),
        createEl("span", { className: "mwi-lite-mln-pos" }),
        makeClickBtn("mwi-px-btn mwi-lite-mln-btn", ">", (b) => handleNavClick("next", b), { dataset: { dir: "next" } })
      );
    if (navEl.parentElement !== curItem.el) curItem.el.appendChild(navEl);

    prevTarget = nav.prev;
    nextTarget = nav.next;
    const keyOf = (t: MarketNavTarget | null) => (t ? `${t.itemHrid}:${t.level ?? "all"}` : "");
    const sig = `${nav.index}/${nav.total}|${keyOf(nav.prev)}|${keyOf(nav.next)}|${ctx.i18n.getLang()}`;
    if (sig === lastRenderSig) return;
    lastRenderSig = sig;

    const posEl = navEl.querySelector<HTMLSpanElement>(".mwi-lite-mln-pos");
    if (posEl) posEl.textContent = `${nav.index + 1}/${nav.total}`;
    const defs: Array<["prev" | "next", MarketNavTarget | null, string, string, string, string]> = [
      ["prev", nav.prev, "上一项", "Prev", "已是列表第一项", "First item in list"],
      ["next", nav.next, "下一项", "Next", "已是列表最后一项", "Last item in list"],
    ];
    for (const [dir, t, zhPre, enPre, zhEnd, enEnd] of defs) {
      const btn = navEl.querySelector<HTMLButtonElement>(`button[data-dir="${dir}"]`);
      if (!btn) continue;
      btn.disabled = t === null;
      const lbl = t ? formatMarketItemLabel(ctx, t.itemHrid, t.level) : "";
      const title = t ? ctx.i18n.t(`${zhPre}: ${lbl}`, `${enPre}: ${lbl}`) : ctx.i18n.t(zhEnd, enEnd);
      btn.title = title;
      btn.setAttribute("aria-label", title);
    }
  };

  return {
    id: MARKET_LIST_NAV_MODULE_ID,
    nameZh: "市场列表快捷翻页 (< >)",
    nameEn: "Market List Quick Nav (< >)",
    descriptionZh: "在市场商品详情图标左右下侧添加 < / > 按钮并在图标左下角叠加进度，按当前搜索或分类列表顺序同强化等级切换相邻物品（默认关闭）",
    descriptionEn: "Adds < / > buttons on the lower sides of the marketplace item icon with a corner progress overlay to step through the active search or category list at the same enhancement level (disabled by default)",
    category: "market",
    defaultEnabled: false,
    routes: ["market"],

    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        MARKET_LIST_NAV_MODULE_ID,
        `#${NAV_BAR_ID}{position:absolute;inset:0;pointer-events:none;z-index:8;font-family:var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums}
#${NAV_BAR_ID} .mwi-lite-mln-btn{position:absolute;bottom:0;width:28px;height:28px;min-width:28px;min-height:28px;padding:0;pointer-events:auto;font-size:13px;font-weight:800;line-height:1}
#${NAV_BAR_ID} .mwi-lite-mln-btn[data-dir="prev"]{right:calc(100% + 6px)}#${NAV_BAR_ID} .mwi-lite-mln-btn[data-dir="next"]{left:calc(100% + 4px)}
#${NAV_BAR_ID} .mwi-lite-mln-btn:disabled{opacity:.38}
#${NAV_BAR_ID} .mwi-lite-mln-pos{position:absolute;left:1px;bottom:1px;padding:0 3px;background:rgba(7,11,22,.84);border:1px solid rgba(142,177,255,.55);color:var(--mwi-px-border-bright,#d5e5ff);font-size:10px;font-weight:800;line-height:13px;letter-spacing:-.2px;text-shadow:1px 1px 0 #070b16;white-space:nowrap;pointer-events:none;user-select:none;z-index:9}
@media(max-width:760px){#${NAV_BAR_ID} .mwi-lite-mln-btn{width:22px;height:22px;min-width:22px;min-height:22px;font-size:11px}}`
      );
      unregOrderBooks = ctx.wsBus.on("market_item_order_books_updated", () => scheduleSync(40));
      return () => {
        if (pendingSyncTimer !== null) {
          window.clearTimeout(pendingSyncTimer);
          pendingSyncTimer = null;
        }
        unregOrderBooks?.();
        unregOrderBooks = null;
        unregStyle?.();
        unregStyle = null;
        removeNavBar();
        capturedList = [];
        ctx = null;
      };
    },

    onDom() {
      syncDom();
    },
  };
}
