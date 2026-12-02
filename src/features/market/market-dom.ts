import { createEl, escapeHtml, extractItemHridFromUse, isFastVisible, walkReactFiber } from "../../core/dom-utils";
import type { KernelContext } from "../../core/types";

export interface MarketplaceHost {
  handleViewOrderBook(itemHrid: string, enhancementLevel: number): void;
  handleViewItemSummary(itemHrid: string): void;
}
export interface CurrentMarketItem {
  el: HTMLElement;
  itemHrid: string;
  level: number;
}

export function findVisibleMarketPanel(ctx: KernelContext | null): HTMLElement | null {
  const active = ctx?.domScheduler.getActiveRouteElement();
  if (active?.matches('[class*="MarketplacePanel_marketplacePanel"]')) return active;
  for (const el of document.querySelectorAll<HTMLElement>('[class*="MarketplacePanel_marketplacePanel"]')) {
    if (isFastVisible(el)) return el;
  }
  return null;
}

const itemFrameCacheVis = new Map<ParentNode, CurrentMarketItem | null>();
const itemFrameCacheAny = new Map<ParentNode, CurrentMarketItem | null>();
const detailFrameCache = new Map<HTMLElement, { isSummary: boolean; curItem: CurrentMarketItem | null }>();
let frameClearQueued = false;

function scheduleFrameCacheClear(): void {
  if (frameClearQueued) return;
  frameClearQueued = true;
  queueMicrotask(() => {
    frameClearQueued = false;
    itemFrameCacheVis.clear();
    itemFrameCacheAny.clear();
    detailFrameCache.clear();
  });
}

function parseCurrentItemEl(cur: HTMLElement | null): CurrentMarketItem | null {
  if (!cur) return null;
  const itemHrid = extractItemHridFromUse(cur);
  if (!itemHrid) return null;
  const enhEl = cur.querySelector('[class*="Item_enhancementLevel"]');
  return { el: cur, itemHrid, level: enhEl ? Number((enhEl.textContent || "").replace(/\+/g, "").trim()) || 0 : 0 };
}

export function findCurrentMarketItem(root: ParentNode, requireVisible = false): CurrentMarketItem | null {
  const cache = requireVisible ? itemFrameCacheVis : itemFrameCacheAny;
  if (cache.has(root)) return cache.get(root) ?? null;
  let result: CurrentMarketItem | null = null;
  const first = root.querySelector<HTMLElement>('[class*="MarketplacePanel_currentItem"]');
  if (first) {
    if (!requireVisible || isFastVisible(first)) {
      result = parseCurrentItemEl(first);
    }
    if (!result) {
      for (const cur of root.querySelectorAll<HTMLElement>('[class*="MarketplacePanel_currentItem"]')) {
        if (cur === first || (requireVisible && !isFastVisible(cur))) continue;
        result = parseCurrentItemEl(cur);
        if (result) break;
      }
    }
  }
  cache.set(root, result);
  scheduleFrameCacheClear();
  return result;
}

export function findMarketplaceHost(panel: HTMLElement): MarketplaceHost | null {
  return walkReactFiber<MarketplaceHost>(
    panel,
    (f) => {
      const h = f.stateNode;
      return h && typeof h === "object" && typeof h.handleViewOrderBook === "function" && typeof h.handleViewItemSummary === "function" ? h : null;
    },
    64
  );
}

export const canEnhanceItem = (ctx: KernelContext | null, itemHrid: string): boolean =>
  Boolean(ctx?.gameData.getClientData()?.itemDetailMap?.[itemHrid]?.enhancementCosts?.length);

export function readMarketDetailView(panel: HTMLElement): { isSummary: boolean; curItem: CurrentMarketItem | null } {
  const cached = detailFrameCache.get(panel);
  if (cached) return cached;
  const isSummary = isFastVisible(panel.querySelector('[class*="MarketplacePanel_itemSummaryTable"]'));
  const isOrderBook = isFastVisible(panel.querySelector('[class*="MarketplacePanel_orderBooksContainer"]'));
  const res = { isSummary, curItem: isSummary || isOrderBook ? findCurrentMarketItem(panel, true) : null };
  detailFrameCache.set(panel, res);
  scheduleFrameCacheClear();
  return res;
}

export function formatMarketItemLabel(ctx: KernelContext | null, itemHrid: string, level: number | null): string {
  const name = ctx?.i18n.getItemName(itemHrid) || itemHrid.replace("/items/", "");
  if (level === null) return `${name} · ${ctx?.i18n.t("全", "All") ?? "All"}`;
  return canEnhanceItem(ctx, itemHrid) ? `${name} +${level}` : name;
}

export const renderSpriteIcon = (spriteUrl: string, itemHrid: string, size: number, cls = ""): string =>
  `<svg${cls ? ` class="${cls}"` : ""} width="${size}" height="${size}" aria-hidden="true"><use href="${escapeHtml(spriteUrl)}#${escapeHtml(itemHrid.replace("/items/", ""))}"></use></svg>`;

export function removeByIds(...ids: string[]): void {
  for (const id of ids) document.getElementById(id)?.remove();
}

export function runCleanups(list: Array<() => void>): void {
  for (const fn of list) fn();
  list.length = 0;
}

export function makeClickBtn(
  className: string,
  textContent: string,
  onClick: (btn: HTMLButtonElement, ev: Event) => void,
  extra?: Record<string, unknown>
): HTMLButtonElement {
  const btn = createEl("button", { type: "button", className, textContent, ...extra });
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    onClick(btn, ev);
  });
  return btn;
}

export function createOutsideDismiss(
  isInside: (target: Element | Node) => boolean,
  onClose: (fromEsc: boolean) => void,
  listenEsc = false
): { attach: () => void; detach: () => void } {
  let active = false;
  const onPointerDown = (e: Event) => {
    const t = e.target as Node | null;
    if (!t || !isInside(t)) onClose(false);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose(true);
    }
  };
  return {
    attach() {
      if (active) return;
      document.addEventListener("pointerdown", onPointerDown, true);
      if (listenEsc) document.addEventListener("keydown", onKeyDown);
      active = true;
    },
    detach() {
      if (!active) return;
      document.removeEventListener("pointerdown", onPointerDown, true);
      if (listenEsc) document.removeEventListener("keydown", onKeyDown);
      active = false;
    },
  };
}
