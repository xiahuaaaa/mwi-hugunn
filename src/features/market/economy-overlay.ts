import { createEl, escapeHtml, formatCompactCoins, parseCompactNumber } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext } from "../../core/types";
import { createOutsideDismiss, removeByIds, runCleanups } from "./market-dom";
import {
  ToolashaNetworthEvaluator,
  computeAlchemyDecomposeValue,
  computeOpenableEvMap,
  computeOpenableNetEv,
  getDungeonTokenHrids,
  type NetWorthBreakdown,
  type NetWorthPricingMode,
} from "./networth-valuation";

const MARKET_TAX = 0.02;
const NW_BADGE_ID = "mwi-lite-networth-badge";
const NW_POPOVER_ID = "mwi-lite-networth-popover";
const TASK_TOKEN = "/items/task_token";
const EMPTY_BREAKDOWN: NetWorthBreakdown = {
  pricingMode: "ask", coins: 0, inventory: 0, equipped: 0, listings: 0,
  currentAssets: 0, houses: 0, abilities: 0, abilityBooks: 0, fixedAssets: 0, total: 0,
};

export function createTooltipEvModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let unregPrice: (() => void) | null = null;
  let evCache = new Map<string, number>();
  let evCacheTs = 0;
  let lastHoveredCount = 1;
  let lastHoveredEnh = 0;

  const ensureEvCache = () => {
    if (!ctx || !ctx.marketStore.isPricesLoaded()) return;
    const now = Date.now();
    if (evCache.size > 0 && now - evCacheTs < 120_000) return;
    evCache = computeOpenableEvMap(ctx.gameData.getClientData(), ctx.marketStore, "tooltip");
    evCacheTs = now;
  };

  const getTokenBestValue = (tokenHrid: string): { bestName: string; goldPerToken: number } | null => {
    const clientData = ctx?.gameData.getClientData();
    const shopMap = tokenHrid === TASK_TOKEN ? clientData?.taskShopItemDetailMap : clientData?.shopItemDetailMap;
    if (!ctx || !shopMap) return null;
    let best: { bestName: string; goldPerToken: number } | null = null;
    for (const shopItem of Object.values<any>(shopMap)) {
      const tokCost = Array.isArray(shopItem?.costs) ? shopItem.costs.find((c: any) => c.itemHrid === tokenHrid) : null;
      if (!tokCost?.count) continue;
      const p = ctx.marketStore.getPrice(shopItem.itemHrid, 0);
      const val = p?.bid || p?.ask ? (p.bid ?? p.ask ?? 0) * (1 - MARKET_TAX) : evCache.get(shopItem.itemHrid) ?? 0;
      if (val <= 0) continue;
      const gpt = val / tokCost.count;
      if (!best || gpt > best.goldPerToken) best = { bestName: ctx.i18n.getItemName(shopItem.itemHrid), goldPerToken: gpt };
    }
    return best;
  };

  const onPointerOver = (ev: Event) => {
    const itemBox = (ev.target as Element | null)?.closest?.('[class*="Item_itemContainer"], [class*="Item_item"]');
    if (!itemBox) {
      lastHoveredCount = 1;
      lastHoveredEnh = 0;
      return;
    }
    const parsed = parseCompactNumber(itemBox.querySelector('[class*="Item_count"]')?.textContent?.trim() || "");
    lastHoveredCount = parsed > 0 ? Math.max(1, Math.round(parsed)) : 1;
    lastHoveredEnh = Number((itemBox.querySelector('[class*="Item_enhancementLevel"]')?.textContent || "").replace(/\+/g, "").trim()) || 0;
  };

  const decorateTooltip = (tooltip: Element) => {
    if (!ctx || tooltip.querySelector(".mwi-lite-tooltip-box")) return;
    const nameEl =
      tooltip.querySelector('[class*="ItemTooltipText_name"]') ||
      tooltip.querySelector('[class*="Collection_name"]');
    if (!nameEl) return;
    const rawName = (nameEl.textContent || "").trim();
    const enhMatch = rawName.match(/\s+\+(\d+)$/);
    const enh = enhMatch ? Number(enhMatch[1]) : lastHoveredEnh;
    const itemHrid = ctx.i18n.getItemHridByName(enhMatch ? rawName.slice(0, enhMatch.index).trim() : rawName);
    if (!itemHrid) return;

    ensureEvCache();
    const clientData = ctx.gameData.getClientData();
    const itemDetail = clientData?.itemDetailMap?.[itemHrid];
    const isTradable = itemDetail?.isTradable !== false;
    const price = isTradable ? ctx.marketStore.getPrice(itemHrid, enh) : null;
    const ev = enh === 0 ? evCache.get(itemHrid) : undefined;
    const netInfo = ev && ev > 0 ? computeOpenableNetEv(itemHrid, clientData, ctx.marketStore, evCache, "tooltip") : null;
    const tokenBest = getDungeonTokenHrids(clientData).has(itemHrid) || itemHrid === TASK_TOKEN ? getTokenBestValue(itemHrid) : null;
    const decomposeVal =
      enh === 0 && !ev && (!price || !isTradable)
        ? computeAlchemyDecomposeValue(itemHrid, clientData, ctx.marketStore, "tooltip")
        : 0;
    if (!price && !ev && !tokenBest && !(decomposeVal > 0)) return;

    const lines: string[] = [];
    if (price && (price.ask !== null || price.bid !== null)) {
      lines.push(`<div>Ask: <b>${formatCompactCoins(price.ask, "-")}</b> · Bid: <b>${formatCompactCoins(price.bid, "-")}</b></div>`);
      const unit = lastHoveredCount > 1 ? price.bid ?? price.ask ?? 0 : 0;
      if (unit > 0) lines.push(`<div class="sub">${ctx.i18n.t("堆叠估值", "Stack")} (×${lastHoveredCount.toLocaleString()}): <b>${formatCompactCoins(unit * lastHoveredCount)}</b></div>`);
    }
    if (ev && ev > 0) {
      lines.push(`<div class="ev">${ctx.i18n.t("期望开箱价值 (税后)", "Expected Value (after tax)")}: <b>${formatCompactCoins(ev)}</b></div>`);
      if (netInfo && netInfo.keyHrid && netInfo.keyCost > 0) {
        const netCls = netInfo.netEv >= 0 ? "ev" : "net-neg";
        lines.push(`<div class="${netCls}">${ctx.i18n.t("扣钥匙净收益", "Net Profit (after key)")}: <b>${formatCompactCoins(netInfo.netEv)}</b></div>`);
      }
    }
    if (decomposeVal > 0) {
      lines.push(`<div class="ev">${ctx.i18n.t("炼金分解价值 (税后)", "Decompose Value (after tax)")}: <b>${formatCompactCoins(decomposeVal)}</b></div>`);
    }
    if (tokenBest) lines.push(`<div class="token">${ctx.i18n.t("最优兑换", "Best Exchange")}: ${escapeHtml(tokenBest.bestName)} (<b>${formatCompactCoins(tokenBest.goldPerToken)}</b>/币)</div>`);
    const host =
      tooltip.querySelector('[class*="ItemTooltipText_itemTooltipText"]') ||
      tooltip.querySelector('[class*="Collection_tooltipContent"]') ||
      nameEl.parentElement;
    host?.appendChild(createEl("div", { className: "mwi-lite-tooltip-box", "data-mwi-lite": "1", innerHTML: lines.join("") }));
  };

  return {
    id: "economy-tooltip-ev",
    nameZh: "悬浮窗估价与开箱 EV",
    nameEn: "Tooltip Market Prices & EV",
    descriptionZh: "鼠标悬停物品时显示 Ask/Bid 价格、堆叠估值、宝箱期望收益及代币兑换性价比",
    descriptionEn: "Show Ask/Bid prices, stack total, openable EV, and token exchange value on tooltips",
    category: "market",
    defaultEnabled: true,
    domScope: DOM_SCOPE.TOOLTIP,

    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        "economy-tooltip-ev",
        `.mwi-lite-tooltip-box{margin-top:6px;padding:5px 6px;border-top:2px solid var(--mwi-px-border-inner,#4f6fc4);background:rgba(12,18,40,.72);font-size:11.5px;font-family:var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;line-height:1.45;color:var(--mwi-px-text,#e2e8f0)}
.mwi-lite-tooltip-box b{color:var(--mwi-px-gold,#fde047)}.mwi-lite-tooltip-box .ev b{color:var(--mwi-px-green,#4ade80)}.mwi-lite-tooltip-box .net-neg b{color:var(--mwi-px-red,#f87171)}.mwi-lite-tooltip-box .token b{color:var(--mwi-px-accent,#93c5fd)}`
      );
      document.addEventListener("pointerover", onPointerOver, { passive: true, capture: true });
      unregPrice = ctx.marketStore.onPriceUpdate(() => {
        evCacheTs = 0;
      });
      return () => {
        document.removeEventListener("pointerover", onPointerOver, true);
        unregPrice?.();
        unregPrice = null;
        unregStyle?.();
        unregStyle = null;
        evCache.clear();
        evCacheTs = 0;
        document.querySelectorAll(".mwi-lite-tooltip-box").forEach((el) => el.remove());
        ctx = null;
      };
    },

    onDom(doc) {
      doc.querySelectorAll(".MuiTooltip-popper").forEach(decorateTooltip);
    },
  };
}

export function createNetworthModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  const unsubs: Array<() => void> = [];
  let throttleTimer: number | null = null;
  let lastComputeTs = 0;
  let evaluator = new ToolashaNetworthEvaluator();
  let pricingMode: NetWorthPricingMode = "ask";
  let lastBreakdown: NetWorthBreakdown = EMPTY_BREAKDOWN;
  let popoverOpen = false;

  const dismiss = createOutsideDismiss(
    (t) => Boolean(document.getElementById(NW_POPOVER_ID)?.contains(t) || document.getElementById(NW_BADGE_ID)?.contains(t)),
    () => setPopoverOpen(false),
    true
  );
  const setPopoverOpen = (next: boolean) => {
    popoverOpen = next;
    if (popoverOpen) dismiss.attach();
    else dismiss.detach();
    renderPopover();
  };

  const computeNetWorth = (): NetWorthBreakdown => {
    if (!ctx) return lastBreakdown;
    lastBreakdown = evaluator.compute(ctx.gameData, ctx.marketStore, pricingMode);
    lastComputeTs = Date.now();
    renderBadge();
    return lastBreakdown;
  };

  const scheduleCompute = () => {
    if (throttleTimer !== null) clearTimeout(throttleTimer);
    const elapsed = Date.now() - lastComputeTs;
    throttleTimer = window.setTimeout(() => {
      throttleTimer = null;
      computeNetWorth();
    }, elapsed >= 2000 ? 420 : Math.max(420, 2000 - elapsed));
  };

  const renderBadge = () => {
    if (!ctx || !document.body) return;
    const headerLevel = document.querySelector('[class*="Header_totalLevel"]');
    if (!headerLevel?.parentElement) return;
    let badge = document.getElementById(NW_BADGE_ID);
    if (!badge) {
      badge = createEl("span", {
        id: NW_BADGE_ID,
        className: "mwi-px-card",
        "data-mwi-lite": "1",
        onClick: (e: Event) => {
          e.stopPropagation();
          setPopoverOpen(!popoverOpen);
        },
      });
      headerLevel.parentElement.insertBefore(badge, headerLevel.nextSibling);
    }
    const loaded = ctx.marketStore.isPricesLoaded();
    badge.textContent = `💰 ${formatCompactCoins(lastBreakdown.total)}${loaded ? "" : " (!)"}`;
    badge.title = loaded
      ? ctx.i18n.t("点击查看/收起净资产明细", "Click to toggle Net Worth breakdown")
      : ctx.i18n.t("市场行情尚未加载完成或失败，估值仅含基础金币；点击查看并重试", "Market data not loaded yet; click to view details or retry");
    if (popoverOpen) renderPopover();
  };

  const renderPopover = () => {
    if (!ctx) return;
    let pop = document.getElementById(NW_POPOVER_ID);
    if (!popoverOpen) {
      pop?.remove();
      return;
    }
    if (!pop) {
      pop = createEl("div", { id: NW_POPOVER_ID, className: "mwi-px-panel", "data-mwi-lite": "1" });
      pop.addEventListener("click", (e) => {
        const el = (e.target as Element | null)?.closest<HTMLButtonElement>(".mwi-lite-nw-close, .mwi-lite-nw-mode, .mwi-lite-nw-retry");
        if (!el || !ctx) return;
        e.stopPropagation();
        if (el.classList.contains("mwi-lite-nw-close")) return setPopoverOpen(false);
        if (el.classList.contains("mwi-lite-nw-mode")) {
          pricingMode = pricingMode === "ask" ? "bid" : "ask";
          ctx.storage.set("networth_pricing_mode", pricingMode);
          evaluator.invalidate();
          return void computeNetWorth();
        }
        el.disabled = true;
        el.textContent = ctx.i18n.t("加载中...", "Loading...");
        void ctx.marketStore.ensurePricesLoaded(true).finally(() => {
          evaluator.invalidate();
          computeNetWorth();
        });
      });
      document.body.appendChild(pop);
    }
    const badge = document.getElementById(NW_BADGE_ID);
    if (badge) {
      const r = badge.getBoundingClientRect();
      pop.style.top = `${Math.max(8, Math.min(window.innerHeight - 280, Math.round(r.bottom + 8)))}px`;
      pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
    }
    const b = lastBreakdown;
    const t = ctx.i18n.t;
    const row = (zh: string, en: string, val: number, cls = "mwi-lite-nw-row") =>
      `<div class="${cls}"><span>${t(zh, en)}</span><b>${formatCompactCoins(val)}</b></div>`;
    const sections: Array<[string, string, Array<[string, string, number]>, [string, string, number]]> = [
      ["流动资产 (Current Assets)", "Current Assets", [["现金金币", "Coins", b.coins], ["仓库库存", "Inventory", b.inventory], ["身上装备", "Equipped", b.equipped], ["市场挂单", "Market Orders", b.listings]], ["流动资产小计", "Current Subtotal", b.currentAssets]],
      ["固定资产 (Fixed Assets)", "Fixed Assets", [["房屋建造", "Houses", b.houses], ["已学技能", "Learned Abilities", b.abilities], ["背包技能书", "Ability Books", b.abilityBooks]], ["固定资产小计", "Fixed Subtotal", b.fixedAssets]],
    ];
    const warn = ctx.marketStore.isPricesLoaded()
      ? ""
      : `<div class="mwi-lite-nw-warn"><span>${t("⚠ 行情数据未加载（可能因网络或跨域阻塞）", "⚠ Market prices not loaded")}</span><button type="button" class="mwi-px-btn mwi-px-btn-gold mwi-lite-nw-retry">${t("重试", "Retry")}</button></div>`;
    pop.innerHTML = `<div class="mwi-lite-nw-header"><span class="mwi-lite-nw-title">${t("净资产估算 (Toolasha 对齐)", "Net Worth Breakdown")}</span><div class="mwi-lite-nw-actions"><button type="button" class="mwi-px-btn mwi-lite-nw-mode" title="${t("切换 Ask/Bid 计价模式", "Switch Ask/Bid pricing")}">${b.pricingMode === "ask" ? t("卖一价 Ask", "Ask") : t("买一价 Bid", "Bid")}</button><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-nw-close" aria-label="Close">✕</button></div></div>${warn}${sections.map(([sZh, sEn, items, sub]) => `<div class="mwi-lite-nw-section">${t(sZh, sEn)}</div>${items.map(([z, e, v]) => row(z, e, v)).join("")}${row(sub[0], sub[1], sub[2], "mwi-lite-nw-subtotal")}`).join("")}${row("净资产总计", "Total Net Worth", b.total, "mwi-lite-nw-total")}`;
  };

  return {
    id: "economy-networth",
    nameZh: "实时净资产统计",
    nameEn: "Net Worth Tracker",
    descriptionZh: "对齐 Toolasha 算法汇总流动与固定资产（房屋、技能、强化期望成本、2秒节流更新）",
    descriptionEn: "Toolasha-aligned live Net Worth across current & fixed assets",
    category: "market",
    defaultEnabled: true,
    domScope: DOM_SCOPE.HEADER,

    init(context) {
      ctx = context;
      pricingMode = ctx.storage.get<NetWorthPricingMode>("networth_pricing_mode", "ask");
      evaluator = new ToolashaNetworthEvaluator();
      unregStyle = ctx.addStyle(
        "economy-networth",
        `#${NW_BADGE_ID}{display:inline-flex;align-items:center;margin-left:8px;padding:2px 8px;border-color:var(--mwi-px-gold,#fde047);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #7c580c;color:var(--mwi-px-gold,#fde047);font-size:12px;font-weight:800;cursor:pointer;user-select:none}
#${NW_POPOVER_ID}{position:fixed;top:48px;right:20px;z-index:9600;min-width:280px;padding:10px 12px;font-size:12px}
#${NW_POPOVER_ID} .mwi-lite-nw-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:6px;border-bottom:2px solid var(--mwi-px-border-inner,#4f6fc4);margin-bottom:8px}
#${NW_POPOVER_ID} .mwi-lite-nw-title{font-weight:800;color:var(--mwi-px-gold,#fde047);text-shadow:1px 1px 0 #070b16}#${NW_POPOVER_ID} .mwi-lite-nw-actions{display:inline-flex;align-items:center;gap:6px}
#${NW_POPOVER_ID} .mwi-lite-nw-mode,#${NW_POPOVER_ID} .mwi-lite-nw-close{padding:2px 7px;font-size:11px;line-height:1.1}#${NW_POPOVER_ID} .mwi-lite-nw-section{margin:6px 0 2px;font-size:11px;font-weight:800;color:var(--mwi-px-sub,#9dbbff)}
#${NW_POPOVER_ID} .mwi-lite-nw-warn{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;padding:5px 7px;background:#3d2a06;border:1px solid var(--mwi-px-gold,#fde047);color:var(--mwi-px-gold,#fde047);font-size:11px}
#${NW_POPOVER_ID} .mwi-lite-nw-retry{font-size:10.5px;padding:1px 6px;flex-shrink:0}#${NW_POPOVER_ID} .mwi-lite-nw-row,#${NW_POPOVER_ID} .mwi-lite-nw-subtotal,#${NW_POPOVER_ID} .mwi-lite-nw-total{display:flex;justify-content:space-between;padding:2px 0}
#${NW_POPOVER_ID} .mwi-lite-nw-subtotal{margin-top:2px;padding-top:3px;border-top:1px dashed #2b3f7d;color:#cbd5e1}
#${NW_POPOVER_ID} .mwi-lite-nw-total{margin-top:6px;padding-top:6px;border-top:2px solid var(--mwi-px-border-inner,#4f6fc4);color:var(--mwi-px-gold,#fde047);font-weight:800;font-size:13px}`
      );
      unsubs.push(
        ...["character_initialized", "items_updated", "market_listings_updated", "house_rooms_updated", "abilities_updated"].map((ev) => ctx!.gameData.on(ev, scheduleCompute)),
        ctx.marketStore.onPriceUpdate(() => {
          evaluator.invalidate();
          scheduleCompute();
        })
      );
      scheduleCompute();
      return () => {
        runCleanups(unsubs);
        unregStyle?.();
        unregStyle = null;
        if (throttleTimer !== null) {
          clearTimeout(throttleTimer);
          throttleTimer = null;
        }
        setPopoverOpen(false);
        removeByIds(NW_BADGE_ID, NW_POPOVER_ID);
        ctx = null;
      };
    },

    onDom() {
      if (!document.getElementById(NW_BADGE_ID)) renderBadge();
    },
  };
}
