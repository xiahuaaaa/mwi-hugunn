// Credit: Market listing helpers & queue age estimation inspired by Sunny's MWI 增强 (Foreversunny, MIT License) & Toolasha (Celasha, CC-BY-NC-SA-4.0).
import { createEl, escapeHtml, formatCompactCoins } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext } from "../../core/types";
import {
  computeEnhancementPlan, createRealisticPriceResolvers, detectCharacterEnhancingSetup,
  type CharacterEnhancingSetup, type EnhancementCostPlan,
} from "./enhancement-math";
import { createOutsideDismiss, findCurrentMarketItem, makeClickBtn, removeByIds, runCleanups } from "./market-dom";

const QUICK_MARK = "data-mwi-lite-qops";
const MARKET_TAX = 0.02;
const ENH_POPUP_ID = "mwi-lite-enh-profit-popup";

function setReactInputValue(input: HTMLInputElement, value: number | string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, String(value));
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

const fmtSigned = (n: number): string => (Number.isFinite(n) ? `${n > 0 ? "+" : ""}${formatCompactCoins(n)}` : "0");

function formatAgeDateTime(ts: number): string {
  const d = new Date(ts);
  const p = (v: number) => String(v).padStart(2, "0");
  return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function formatElapsedDuration(ageMs: number, isZh: boolean): string {
  const m = Math.max(0, Math.floor(ageMs / 60_000));
  const d = Math.floor(m / 1440);
  const h = Math.floor((m % 1440) / 60);
  return isZh ? `${d}天${h}时${m % 60}分` : `${d}d ${h}h ${m % 60}m`;
}

function getAgeGradientColor(ageMs: number): string {
  const r = Math.min(1, Math.max(0, ageMs / 3_600_000) / 96);
  return `hsl(${Math.round(120 * (1 - r))}, ${Math.round(78 + 6 * r)}%, ${Math.round(50 + 4 * r)}%)`;
}

function calcQueueDepth(listings: any[], estimateTs: (id: number) => number): { qty: number; est: boolean } {
  if (!listings.length) return { qty: 0, est: false };
  const topPrice = listings[0].price;
  let visible = 0;
  for (const l of listings) if (l.price === topPrice) visible += l.quantity || 0;
  if (listings.length >= 20 && listings[19]?.price === topPrice && listings[0]?.listingId && listings[19]?.listingId) {
    const tFirst = estimateTs(listings[0].listingId);
    const tLast = estimateTs(listings[19].listingId);
    const span = tLast - tFirst;
    const since = Date.now() - tLast;
    if (span > 0 && since > 0) return { qty: Math.round(visible * (1 + (19 / 20) * (since / span))), est: true };
  }
  return { qty: visible, est: false };
}

function setCell(el: HTMLElement | null, text: string, color?: string): void {
  if (!el) return;
  if (el.textContent !== text) el.textContent = text;
  if (color !== undefined && el.style.color !== color) el.style.color = color;
}

export function createMarketQuickOpsModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  const unsubs: Array<() => void> = [];
  const processedModals = new WeakSet<Element>();
  const anchors: Array<{ id: number; ts: number }> = [];
  const timers: number[] = [];
  let planCacheKey = "";
  let planCache: { setup: CharacterEnhancingSetup; plan: EnhancementCostPlan | null } | null = null;

  const invalidateEnhPlan = () => {
    planCacheKey = "";
    planCache = null;
  };
  const closeEnhPopup = () => {
    removeByIds(ENH_POPUP_ID);
    dismiss.detach();
  };
  const dismiss = createOutsideDismiss(
    (t) => Boolean(document.getElementById(ENH_POPUP_ID)?.contains(t) || (t as Element).closest?.(".mwi-lite-ob-hourly-btn")),
    closeEnhPopup
  );

  const getCachedEnhPlan = (itemHrid: string, enhancementLevel: number) => {
    if (!ctx || enhancementLevel < 1) return null;
    const clientData = ctx.gameData.getClientData();
    if (!clientData?.itemDetailMap?.[itemHrid]?.enhancementCosts?.length) return null;
    const key = `${itemHrid}:${enhancementLevel}`;
    if (planCacheKey === key && planCache) return planCache;
    const setup = detectCharacterEnhancingSetup(ctx.gameData);
    const { getBasePrice, resolveBasePrice, getMaterialAsk } = createRealisticPriceResolvers(clientData, ctx.marketStore, true, "enhance");
    const baseInfo = resolveBasePrice(itemHrid);
    planCacheKey = key;
    planCache = {
      setup,
      plan: computeEnhancementPlan(itemHrid, enhancementLevel, setup, clientData, ctx.marketStore, getBasePrice, getMaterialAsk, baseInfo.source),
    };
    return planCache;
  };

  const openEnhDetailsPopup = (
    anchor: HTMLElement, itemHrid: string, enhancementLevel: number, askPrice: number,
    setup: CharacterEnhancingSetup, plan: EnhancementCostPlan
  ) => {
    if (!ctx) return;
    closeEnhPopup();
    const netSale = askPrice * (1 - MARKET_TAX);
    const singleProfit = netSale - plan.totalCost;
    const hourlyProfit = plan.totalTimeHours > 0 ? singleProfit / plan.totalTimeHours : 0;
    const rect = anchor.getBoundingClientRect();
    const t = ctx.i18n.t;
    const teaNames = setup.activeTeaHrids.length ? setup.activeTeaHrids.map((h) => ctx!.i18n.getItemName(h)).join(", ") : t("无茶水", "None");
    const equipNames = setup.equippedLabels.length ? setup.equippedLabels.join(", ") : t("未检测到强化装备", "No enhancing gear equipped");
    const protLabel =
      plan.protectFrom > 0
        ? t(`+${plan.protectFrom} 起保护 (${plan.protectItemHrid ? ctx.i18n.getItemName(plan.protectItemHrid) : ""})`, `Protect >= +${plan.protectFrom}`)
        : t("全程不保护", "No protection");
    const mirrorStr = plan.mirrorStartLevel ? ` + ${t(`贤镜(+${plan.mirrorStartLevel})`, `Mirror(+${plan.mirrorStartLevel})`)}` : "";
    const baseSrcTag =
      plan.basePriceSource === "craft"
        ? t(" [制作]", " [Craft]")
        : plan.basePriceSource === "market"
          ? t(" [市场]", " [Ask]")
          : plan.basePriceSource === "bid"
            ? t(" [买一]", " [Bid]")
            : "";
    const lines = (pairs: Array<[string, string]>) =>
      pairs.map(([k, v]) => `<div class="mwi-lite-enh-pop-line"><span>${escapeHtml(k)}</span><b>${v}</b></div>`).join("");
    const popup = createEl("div", {
      id: ENH_POPUP_ID,
      className: "mwi-px-panel",
      "data-mwi-lite": "1",
      style: `top:${Math.min(window.innerHeight - 310, Math.max(10, Math.round(rect.bottom + 6)))}px;left:${Math.min(window.innerWidth - 330, Math.max(10, Math.round(rect.left)))}px`,
      innerHTML: `<div class="mwi-lite-enh-pop-hdr"><span>${escapeHtml(ctx.i18n.getItemName(itemHrid))} +${enhancementLevel}</span><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-enh-pop-close">✕</button></div><div class="mwi-lite-enh-pop-sec">${t("角色实时配装", "Character Setup")}</div>${lines([
        [t("强化等级", "Enhancing Lv"), `${setup.baseEnhancingLevel} → ${setup.effectiveEnhancingLevel.toFixed(1)}`],
        [t("天文台房屋", "Observatory"), `Lv ${setup.houseLevel}`],
        [t("总成功/速度加成", "Success / Speed"), `+${setup.toolBonus.toFixed(2)}% / +${setup.speedBonus.toFixed(1)}%`],
        [t("喝茶 / 浓度", "Teas / Conc."), `${escapeHtml(teaNames)} (+${setup.drinkConcentration.toFixed(1)}%)`],
      ])}<div class="mwi-lite-enh-pop-gear" title="${escapeHtml(equipNames)}">${t("配装", "Gear")}: ${escapeHtml(equipNames)}</div><div class="mwi-lite-enh-pop-sec">${t("强化数学期望", "Markov Expectation")}</div>${lines([
        [t("最优策略", "Strategy"), escapeHtml(protLabel + mirrorStr)],
        [t("期望次数 / 单次 / 耗时", "Attempts / Sec / Time"), `${plan.attempts.toFixed(1)} · ${plan.perActionTimeSec.toFixed(2)}s · ${plan.totalTimeHours.toFixed(2)}h`],
        [t(`坯子底价 (×${plan.baseCount})${baseSrcTag}`, `Base (×${plan.baseCount})${baseSrcTag}`), formatCompactCoins(plan.basePrice * plan.baseCount)],
        [t("材料 + 保护 + 贤镜 + 茶", "Mats + Prot + Mirror + Tea"), [plan.materialCost, plan.protectionCost, plan.mirrorCost, plan.teaCost].map((v) => formatCompactCoins(v)).join(" + ")],
        [t("总期望成本", "Total Cost"), formatCompactCoins(plan.totalCost)],
        [t("挂单价 (税后)", "Ask (After 2%)"), formatCompactCoins(netSale)],
      ])}<div class="mwi-lite-enh-pop-line mwi-lite-enh-pop-res"><span>${t("单次利润 / 工时费/h", "Profit / Hourly")}</span><b style="color:${singleProfit > 0 ? "#4ade80" : "#f87171"}">${fmtSigned(singleProfit)} / ${fmtSigned(hourlyProfit)}</b></div>`,
    });
    popup.querySelector(".mwi-lite-enh-pop-close")?.addEventListener("click", (e) => {
      e.stopPropagation();
      closeEnhPopup();
    });
    document.body.appendChild(popup);
    dismiss.attach();
  };

  const recordAnchors = (listings: any[]) => {
    if (!Array.isArray(listings)) return;
    let changed = false;
    for (const l of listings) {
      if (!l || typeof l.id !== "number" || !l.createdTimestamp) continue;
      const ts = new Date(l.createdTimestamp).getTime();
      if (Number.isFinite(ts) && ts > 0 && !anchors.some((a) => a.id === l.id)) {
        anchors.push({ id: l.id, ts });
        changed = true;
      }
    }
    if (changed) {
      anchors.sort((a, b) => a.id - b.id);
      if (anchors.length > 250) anchors.splice(0, anchors.length - 250);
    }
  };

  const estimateTimestamp = (listingId: number): number => {
    const now = Date.now();
    if (!anchors.length) return now - 3600_000;
    if (anchors.length === 1) return Math.min(now, anchors[0].ts);
    const first = anchors[0];
    const last = anchors[anchors.length - 1];
    if (listingId >= first.id && listingId <= last.id) {
      for (let i = 0; i < anchors.length - 1; i++) {
        const a = anchors[i];
        const b = anchors[i + 1];
        if (listingId >= a.id && listingId <= b.id) {
          return b.id === a.id ? a.ts : Math.min(now, Math.round(a.ts + ((listingId - a.id) / (b.id - a.id)) * (b.ts - a.ts)));
        }
      }
    }
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const pt of anchors) {
      sx += pt.id;
      sy += pt.ts;
      sxx += pt.id * pt.id;
      sxy += pt.id * pt.ts;
    }
    const denom = anchors.length * sxx - sx * sx;
    if (Math.abs(denom) < 1e-6) return Math.min(now, last.ts);
    const slope = Math.max(0, (anchors.length * sxy - sx * sy) / denom);
    return Math.min(now, Math.max(0, Math.round((sy - slope * sx) / anchors.length + slope * listingId)));
  };

  const handleOrderModal = (modal: Element) => {
    if (!ctx || processedModals.has(modal)) return;
    const header = modal.querySelector('div[class*="MarketplacePanel_header"]');
    if (!header) return;
    processedModals.add(modal);
    const hdr = `${header.textContent || ""} ${header.getAttribute("script_translatedfrom") || ""}`.toLowerCase();
    const isBuy = hdr.includes("buy") || hdr.includes("购买");
    const isSell = hdr.includes("sell") || hdr.includes("出售");
    const defer = (ms: number, fn: () => void) =>
      timers.push(window.setTimeout(() => { if (modal.isConnected && ctx) fn(); }, ms));

    const bestPriceLabel = modal.querySelector<HTMLElement>('span[class*="MarketplacePanel_bestPrice"]');
    if (bestPriceLabel) {
      bestPriceLabel.click();
      defer(45, () => {
        const input = modal.querySelector<HTMLInputElement>('div[class*="MarketplacePanel_priceInputs"] input[type="number"]');
        const v = Number(input?.value);
        if (input && Number.isFinite(v) && v > 0 && (isBuy || isSell)) {
          setReactInputValue(input, ctx!.marketStore.stepLegalPrice(v, isBuy ? 1 : -1));
        }
      });
    }
    if (isSell) {
      defer(55, () => {
        const maxBtn = Array.from(modal.querySelectorAll("button")).find((b) => /^(Max|All|最大|全部)$/.test((b.textContent || "").trim()));
        if (maxBtn && !maxBtn.disabled) maxBtn.click();
      });
    }
    defer(65, () => {
      if (modal.querySelector(`[${QUICK_MARK}]`)) return;
      const appendGroup = (rowSel: string, mark: string, specs: Array<[string, (inp: HTMLInputElement) => void, string?]>) => {
        const row = modal.querySelector(rowSel);
        const input = row?.querySelector<HTMLInputElement>('input[type="number"]');
        if (!row || !input) return;
        const cls = `${row.querySelector("button")?.className || ""} mwi-px-btn mwi-lite-qops-btn`;
        row.appendChild(createEl("div", { [QUICK_MARK]: mark, "data-mwi-lite": "1", className: "mwi-lite-qops-group" }, ...specs.map(([text, run, title]) => makeClickBtn(cls, text, () => run(input), title ? { title } : undefined))));
      };
      const stepPrice = (inp: HTMLInputElement, delta: 1 | -1) => {
        const v = Number(inp.value) || 0;
        if (delta > 0 || v > 1) setReactInputValue(inp, ctx!.marketStore.stepLegalPrice(v || 1, delta));
      };
      appendGroup('div[class*="MarketplacePanel_priceInputs"]', "price", [
        [ctx!.i18n.t("N-1 压价", "Step -1"), (inp) => stepPrice(inp, -1), ctx!.i18n.t("降低 1 个合法价格档位 (Ask-1)", "Decrease by 1 legal price tick")],
        [ctx!.i18n.t("+1档", "Step +1"), (inp) => stepPrice(inp, 1), ctx!.i18n.t("提高 1 个合法价格档位 (Bid+1)", "Increase by 1 legal price tick")],
      ]);
      appendGroup('div[class*="MarketplacePanel_quantityInputs"]', "qty", [
        ["÷2", (inp) => setReactInputValue(inp, Math.max(1, Math.floor((parseInt(inp.value, 10) || 1) / 2)))],
        ["×2", (inp) => setReactInputValue(inp, Math.max(1, (parseInt(inp.value, 10) || 1) * 2))],
      ]);
    });
  };

  const renderOrderBookInsights = () => {
    if (!ctx) return;
    const root = ctx.domScheduler.getActiveRouteElement();
    const current = root ? findCurrentMarketItem(root) : null;
    const ob = current ? ctx.marketStore.getOrderBook(current.itemHrid, current.level) : null;
    if (!root || !current || !ob) return;

    const btnContainer = root.querySelector('[class*="MarketplacePanel_newListingButtonsContainer"]');
    if (btnContainer) {
      let badgeWrap = btnContainer.nextElementSibling?.classList.contains("mwi-lite-queue-depth") ? (btnContainer.nextElementSibling as HTMLElement) : null;
      if (!badgeWrap) {
        root.querySelectorAll(".mwi-lite-queue-depth").forEach((el) => el.remove());
        badgeWrap = createEl("div", { className: "mwi-lite-queue-depth", "data-mwi-lite": "1" });
        btnContainer.insertAdjacentElement("afterend", badgeWrap);
      }
      const askDepth = calcQueueDepth(ob.asks, estimateTimestamp);
      const bidDepth = calcQueueDepth(ob.bids, estimateTimestamp);
      badgeWrap.innerHTML = `<span class="ask">${ctx.i18n.t("卖1队列", "Ask Q")}: ${askDepth.est ? "~" : ""}${formatCompactCoins(askDepth.qty)}</span><span class="bid">${ctx.i18n.t("买1队列", "Bid Q")}: ${bidDepth.est ? "~" : ""}${formatCompactCoins(bidDepth.qty)}</span>`;
    }

    const obContainer = root.querySelector('[class*="MarketplacePanel_orderBooksContainer"]');
    if (!obContainer) return;
    const enhBundle = getCachedEnhPlan(current.itemHrid, current.level);
    const hasEnh = Boolean(current.level >= 1 && enhBundle?.plan);
    const knownIdToTs = new Map<number, number>();
    for (const l of ctx.gameData.getMarketListings()) {
      if (l?.id && l?.createdTimestamp) {
        const ts = new Date(l.createdTimestamp).getTime();
        if (Number.isFinite(ts) && ts > 0) knownIdToTs.set(l.id, ts);
      }
    }

    const nowMs = Date.now();
    const isZh = ctx.i18n.isZh();
    const t = ctx.i18n.t;
    obContainer.querySelectorAll("table").forEach((tbl, tblIdx) => {
      const listings = tblIdx === 0 ? ob.asks : tblIdx === 1 ? ob.bids : [];
      const showEnh = tblIdx === 0 && hasEnh;
      const theadRow = tbl.querySelector("thead tr");
      const tbody = tbl.querySelector("tbody");
      if (!theadRow || !tbody) return;
      tbl.querySelectorAll(".mwi-lite-age-tag").forEach((el) => el.remove());

      const mode = showEnh ? "enh-est-age" : "plain-est-age";
      if (theadRow.getAttribute("data-mwi-ob-mode") !== mode) {
        theadRow.querySelectorAll(".mwi-lite-ob-hdr").forEach((el) => el.remove());
        const cols: Array<[string, string, string?]> = [
          ...(showEnh ? ([["mwi-lite-ob-enh", t("工时费/h", "Hourly")], ["mwi-lite-ob-enh", t("单次利润", "Profit")]] as Array<[string, string]>) : []),
          ["mwi-lite-ob-est-hdr", t("估计创建时间", "Est. Age")],
          ["mwi-lite-ob-age", "~Age", t("挂单时间（基于挂单 ID 估算 / 己方为精确时间）", "Estimated listing timestamp")],
        ];
        theadRow.append(...cols.map(([c, text, title]) => createEl("th", { className: `mwi-lite-ob-hdr ${c}`, "data-mwi-lite": "1", textContent: text, title })));
        theadRow.setAttribute("data-mwi-ob-mode", mode);
      }

      const cellSpecs = showEnh
        ? ["mwi-lite-ob-hourly", "mwi-lite-ob-profit", "mwi-lite-ob-est-cell", "mwi-lite-ob-age-cell"]
        : ["mwi-lite-ob-est-cell", "mwi-lite-ob-age-cell"];
      let rowIdx = 0;
      for (let c = 0; c < tbody.children.length; c++) {
        const tr = tbody.children[c] as HTMLTableRowElement;
        if (tr.tagName !== "TR") continue;
        const listing = rowIdx < listings.length ? listings[rowIdx++] : null;
        if (tr.getAttribute("data-mwi-ob-row-mode") !== mode) {
          tr.querySelectorAll(".mwi-lite-ob-cell").forEach((el) => el.remove());
          tr.append(...cellSpecs.map((cls) => createEl("td", { className: `mwi-lite-ob-cell ${cls}`, "data-mwi-lite": "1" })));
          tr.setAttribute("data-mwi-ob-row-mode", mode);
        }
        const cells = tr.querySelectorAll<HTMLElement>(".mwi-lite-ob-cell");
        const tdHourly = showEnh ? cells[0] : null;
        const tdProfit = showEnh ? cells[1] : null;
        const tdEst = cells[showEnh ? 2 : 0] || null;
        const tdAge = cells[showEnh ? 3 : 1] || null;

        if (!listing?.listingId) {
          setCell(tdHourly, "");
          setCell(tdProfit, "");
          setCell(tdEst, "");
          setCell(tdAge, tr.textContent?.includes("...") || tr.textContent?.includes("·") ? "· · ·" : "", "#6b7280");
          continue;
        }
        if (showEnh && tdHourly && tdProfit && enhBundle?.plan) {
          const plan = enhBundle.plan;
          const askPrice = Number(listing.price) || 0;
          const singleProfit = askPrice * (1 - MARKET_TAX) - plan.totalCost;
          const hourlyProfit = plan.totalTimeHours > 0 ? singleProfit / plan.totalTimeHours : 0;
          const color = singleProfit > 0 ? "#4ade80" : "#9ca3af";
          let btn = tdHourly.firstElementChild as HTMLButtonElement | null;
          if (!btn?.classList.contains("mwi-lite-ob-hourly-btn")) {
            tdHourly.appendChild((btn = createEl("button", { type: "button", className: "mwi-lite-ob-hourly-btn", "data-mwi-lite": "1" })));
          }
          setCell(btn, fmtSigned(hourlyProfit), color);
          btn.title = t("点击查看角色强化配装与期望成本明细", "Click for enhancing setup & cost details");
          btn.onclick = (e) => {
            e.stopPropagation();
            openEnhDetailsPopup(btn!, current.itemHrid, current.level, askPrice, enhBundle.setup, plan);
          };
          setCell(tdProfit, fmtSigned(singleProfit), color);
        }
        const exactTs = knownIdToTs.get(listing.listingId);
        const ts = exactTs ?? (listing.createdTimestamp ? new Date(listing.createdTimestamp).getTime() : estimateTimestamp(listing.listingId));
        const ageMs = Math.max(0, nowMs - ts);
        setCell(tdEst, formatElapsedDuration(ageMs, isZh), getAgeGradientColor(ageMs));
        if (tdAge) {
          setCell(tdAge, formatAgeDateTime(ts), exactTs ? "#00ff00" : "#00e600");
          tdAge.style.fontWeight = exactTs ? "600" : "400";
          tdAge.title = exactTs ? t("你的挂单精确创建时间", "Your listing exact creation time") : t("~基于挂单 ID 推算的创建时间", "Estimated listing creation time");
        }
      }
    });
  };

  return {
    id: "market-quick-ops",
    nameZh: "市场快捷操作与排队估算",
    nameEn: "Market Quick Ops & Queue Depth",
    descriptionZh: "自动填竞争价、N-1 合法档位微调、Max/÷2/×2 快捷按钮、最优价队列深度与挂单账龄估算",
    descriptionEn: "Auto-fill best price, N-1 legal tick buttons, Max/÷2/×2 helpers, queue length & listing age",
    category: "market",
    defaultEnabled: true,
    routes: ["market"],
    domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.MODAL,

    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        "market-quick-ops",
        `.mwi-lite-qops-group{display:inline-flex;gap:4px;margin-left:6px;align-items:center}
.mwi-lite-qops-btn{padding:2px 7px!important;font-size:11px!important;min-width:34px!important;border-radius:0!important}
.mwi-lite-queue-depth{display:flex;justify-content:space-between;gap:12px;font:11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;margin:3px 0 4px;padding:2px 6px;border:1px solid #2b3f7d;background:#0e1634;color:#cbd5e1}
.mwi-lite-queue-depth .ask{color:#fca5a5}.mwi-lite-queue-depth .bid{color:#86efac}
.mwi-estimated-age-header,.mwi-estimated-age-cell{display:none!important}
.mwi-lite-ob-hdr,.mwi-lite-ob-cell{white-space:nowrap;padding:4px 8px!important;text-align:center!important;font:11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums}
.mwi-lite-ob-hdr{color:var(--mwi-px-sub,#9dbbff)}.mwi-lite-ob-hourly-btn{background:none;border:none;padding:0;margin:0;font:inherit;text-decoration:underline;cursor:pointer}
#${ENH_POPUP_ID}{position:fixed;z-index:9800;width:318px;padding:10px 12px;font-size:11.5px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-hdr{display:flex;justify-content:space-between;align-items:center;font-weight:800;color:var(--mwi-px-gold,#fde047);text-shadow:1px 1px 0 #070b16;padding-bottom:5px;border-bottom:2px solid var(--mwi-px-border-inner,#4f6fc4);margin-bottom:6px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-close{padding:1px 6px;font-size:11.5px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-sec{margin:6px 0 2px;font-size:11px;font-weight:800;color:var(--mwi-px-sub,#9dbbff);border-top:1px dashed #2b3f7d;padding-top:4px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-line{display:flex;justify-content:space-between;gap:8px;padding:1.5px 0}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-gear{font-size:11px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-res{margin-top:4px;padding-top:4px;border-top:2px solid var(--mwi-px-border-inner,#4f6fc4)}`
      );
      recordAnchors(ctx.gameData.getMarketListings());
      let obRefreshTimer: number | null = null;
      const scheduleObRefresh = (invalidatePlan = true) => {
        if (invalidatePlan) invalidateEnhPlan();
        if (ctx?.domScheduler.getActiveRoute() !== "market" || obRefreshTimer !== null) return;
        obRefreshTimer = window.setTimeout(() => {
          obRefreshTimer = null;
          if (ctx?.domScheduler.getActiveRoute() !== "market") return;
          const obEl = ctx.domScheduler.getActiveRouteElement()?.querySelector<HTMLElement>('[class*="MarketplacePanel_orderBooksContainer"]');
          if (obEl && obEl.offsetParent !== null) ctx.domScheduler.scheduleRun(false);
        }, 80);
      };
      unsubs.push(
        ctx.gameData.on("character_initialized", () => {
          recordAnchors(ctx?.gameData.getMarketListings() || []);
          scheduleObRefresh(true);
        }),
        ctx.gameData.on("items_updated", (data: any) => {
          const hasEquip = Array.isArray(data?.endCharacterItems)
            ? data.endCharacterItems.some((it: any) => it?.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory")
            : true;
          scheduleObRefresh(hasEquip);
        }),
        ...["skills_updated", "house_rooms_updated", "consumables_updated", "buffs_updated", "talismans_updated"].map((ev) => ctx!.gameData.on(ev, () => scheduleObRefresh(true))),
        ctx.marketStore.onPriceUpdate(() => scheduleObRefresh(true)),
        ctx.wsBus.on("market_listings_updated", (data) => {
          recordAnchors(data?.endMarketListings || []);
          scheduleObRefresh(false);
        })
      );
      return () => {
        closeEnhPopup();
        unregStyle?.();
        unregStyle = null;
        runCleanups(unsubs);
        if (obRefreshTimer !== null) clearTimeout(obRefreshTimer);
        obRefreshTimer = null;
        timers.forEach((t) => clearTimeout(t));
        timers.length = 0;
        document.querySelectorAll(`[${QUICK_MARK}], .mwi-lite-queue-depth, .mwi-lite-age-tag, .mwi-lite-ob-hdr, .mwi-lite-ob-cell`).forEach((el) => el.remove());
        document.querySelectorAll("[data-mwi-ob-mode], [data-mwi-ob-row-mode]").forEach((el) => {
          el.removeAttribute("data-mwi-ob-mode");
          el.removeAttribute("data-mwi-ob-row-mode");
        });
        invalidateEnhPlan();
        ctx = null;
      };
    },

    onDom(doc, _route, dirty) {
      if (!dirty || (dirty & DOM_SCOPE.MODAL)) {
        const modals = doc.querySelectorAll('[class*="Modal_modalContainer"]');
        if (modals.length) modals.forEach(handleOrderModal);
      }
      if (!dirty || (dirty & DOM_SCOPE.ROUTE)) renderOrderBookInsights();
    },
  };
}
