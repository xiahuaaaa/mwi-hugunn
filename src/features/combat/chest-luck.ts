import { createEl, escapeHtml } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext } from "../../core/types";
import {
  analyzeChestOpen,
  parseLootOpenedPayload,
  type ChestCdfCache,
  type ChestOpenAnalysis,
  type ChestOpenEvent,
} from "./chest-luck-engine";
import { CombatPriceResolver, formatCombatPrice, formatLuckPercent, type CombatPriceMode } from "./combat-luck-engine";

const PRICE_MODE_STORAGE_KEY = "combat_luck_price_mode_v1";
const CARD_CLASS = "mwi-lite-chest-luck-card";
const RARITY_ATTR = "data-mwi-chest-rarity";
const JACKPOT_ATTR = "data-mwi-chest-jackpot";
const STYLE_ID = "combat-chest-luck";
const GAINED = '[class*="Inventory_gainedItems"]';

const CHEST_LUCK_STYLES = `
  ${GAINED} [${RARITY_ATTR}="0"] { border: 1px solid rgba(112,118,134,0.95) !important; background-color: rgba(96,96,109,0.42) !important; }
  ${GAINED} [${RARITY_ATTR}="1"] { border: 1px solid rgba(116,178,126,0.95) !important; background-color: rgba(84,132,92,0.44) !important; }
  ${GAINED} [${RARITY_ATTR}="2"] { border: 1px solid rgba(120,168,226,0.98) !important; background-color: rgba(92,128,172,0.46) !important; }
  ${GAINED} [${RARITY_ATTR}="3"] { border: 1px solid rgba(182,128,224,0.98) !important; background-color: rgba(139,102,168,0.48) !important; }
  ${GAINED} [${RARITY_ATTR}="4"] { border: 1px solid rgba(235,176,104,1) !important; background-color: rgba(196,144,86,0.48) !important; }
  ${GAINED} [${RARITY_ATTR}="5"] { border: 1px solid rgb(236,118,118) !important; background-color: rgba(189,92,92,0.5) !important; box-shadow: 0 0 4px 1px rgba(236,118,118,0.85), inset 0 0 0 1px rgba(255,190,190,0.45) !important; }
  ${GAINED} [${RARITY_ATTR}="6"] { border: 1px solid rgb(250,238,128) !important; background-color: rgba(224,212,110,0.48) !important; box-shadow: 0 0 6px 2px rgba(250,238,128,0.9), inset 0 0 0 1px rgba(255,250,200,0.65) !important; }
  ${GAINED} [${JACKPOT_ATTR}="1"] { box-shadow: 0 0 5px 1.5px rgba(253,224,71,0.85), inset 0 0 0 1px rgba(254,240,138,0.65) !important; }
  ${GAINED} [${RARITY_ATTR}="5"][${JACKPOT_ATTR}="1"] { box-shadow: 0 0 6px 2px rgba(248,113,113,0.95), 0 0 10px 2px rgba(253,224,71,0.55) !important; }
  ${GAINED} [${RARITY_ATTR}="6"][${JACKPOT_ATTR}="1"] { box-shadow: 0 0 8px 2.5px rgba(254,240,138,1), inset 0 0 0 1px rgba(255,255,255,0.8) !important; }

  .${CARD_CLASS} { width: 100%; max-width: 340px; margin: 10px auto 6px; padding: 8px 10px; font-size: 11.5px; line-height: 1.35; text-align: left; }
  .${CARD_CLASS} * { box-sizing: border-box; }
  .${CARD_CLASS}-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 5px; margin-bottom: 6px; border-bottom: 1px solid #2b3f77; }
  .${CARD_CLASS}-luck { font-size: 13px; font-weight: 800; text-shadow: 1px 1px 0 #070b16; }
  .${CARD_CLASS}-mode { padding: 1px 5px; border: 1px solid var(--mwi-px-border-inner); background: #101937; color: var(--mwi-px-sub); font-size: 10px; font-weight: 700; white-space: nowrap; }
  .${CARD_CLASS}-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; }
  .${CARD_CLASS}-cell { display: flex; flex-direction: column; gap: 1px; padding: 3px 6px; background: rgba(10,16,36,0.68); border: 1px solid #293e7a; }
  .${CARD_CLASS}-cell-wide { grid-column: 1 / -1; flex-direction: row; align-items: baseline; justify-content: space-between; gap: 8px; }
  .${CARD_CLASS}-lbl { font-size: 10px; color: var(--mwi-px-sub); font-weight: 600; }
  .${CARD_CLASS}-val { font-size: 12px; font-weight: 800; color: #f8fafc; white-space: nowrap; }
  .${CARD_CLASS}-sub { font-size: 10px; font-weight: 600; color: #94a3b8; margin-left: 3px; }
`;

function renderCardHtml(analysis: ChestOpenAnalysis, ctx: KernelContext): string {
  const modeLabel = analysis.priceMode === "bid_net" ? ctx.i18n.t("买价税后", "Bid Net") : ctx.i18n.t("卖价", "Ask");
  const title = analysis.luck !== null
    ? `${ctx.i18n.t("本次运气", "Luck")} ${formatLuckPercent(analysis.luck)}`
    : ctx.i18n.t("开箱估值", "Loot Value");
  const cell = (lbl: string, valHtml: string, color: string, extraCls = "", tip = "") =>
    `<div class="${CARD_CLASS}-cell${extraCls}"${tip ? ` title="${escapeHtml(tip)}"` : ""}><span class="${CARD_CLASS}-lbl">${escapeHtml(lbl)}</span><span class="${CARD_CLASS}-val" style="color:${color}">${valHtml}</span></div>`;

  const cells = [cell(ctx.i18n.t("实际价值", "Value"), escapeHtml(formatCombatPrice(analysis.income)), "#fde047")];
  if (analysis.hasDropModel) {
    const stdSub = analysis.stddev > 0 ? `<span class="${CARD_CLASS}-sub">±${escapeHtml(formatCombatPrice(analysis.stddev))}</span>` : "";
    cells.push(
      cell(
        ctx.i18n.t("期望价值", "Expected"),
        `${escapeHtml(formatCombatPrice(analysis.expectation))}${stdSub}`,
        "#7dd3fc",
        "",
        analysis.stddev > 0 ? `σ ${formatCombatPrice(analysis.stddev)}` : ""
      ),
      cell(
        analysis.delta >= 0 ? ctx.i18n.t("高于期望", "Above EV") : ctx.i18n.t("低于期望", "Below EV"),
        escapeHtml((analysis.delta >= 0 ? "+" : "") + formatCombatPrice(analysis.delta)),
        analysis.delta >= 0 ? "#4ade80" : "#f87171",
        analysis.cost > 0 ? "" : ` ${CARD_CLASS}-cell-wide`
      )
    );
  }
  if (analysis.cost > 0) {
    cells.push(
      cell(
        ctx.i18n.t("扣除钥匙净利", "Net Profit"),
        escapeHtml(formatCombatPrice(analysis.profit)),
        analysis.profit >= 0 ? "#4ade80" : "#f87171",
        "",
        `${ctx.i18n.t("钥匙成本", "Key Cost")}: ${formatCombatPrice(analysis.cost)}`
      )
    );
  }
  return `<div class="${CARD_CLASS}-head"><span class="${CARD_CLASS}-luck" style="color:${analysis.luck !== null ? analysis.luckColor : "#fde047"}">${escapeHtml(title)}</span><span class="${CARD_CLASS}-mode">${escapeHtml(modeLabel)}</span></div><div class="${CARD_CLASS}-grid">${cells.join("")}</div>`;
}

function clearModalEnhancements(doc: Document): void {
  doc.querySelectorAll(`.${CARD_CLASS}`).forEach((el) => el.remove());
  doc.querySelectorAll(`[${RARITY_ATTR}],[${JACKPOT_ATTR}]`).forEach((el) => {
    el.removeAttribute(RARITY_ATTR);
    el.removeAttribute(JACKPOT_ATTR);
  });
  doc.querySelectorAll<HTMLElement>("[data-mwi-chest-sig]").forEach((el) => delete el.dataset.mwiChestSig);
}

export function createChestLuckModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let priceResolver: CombatPriceResolver | null = null;
  let unsubs: Array<() => void> = [];
  let latestEvent: ChestOpenEvent | null = null;
  let nextEventId = 0;
  let priceBump = 0;
  let marketEpoch = "0";
  const cdfCache: ChestCdfCache = new Map();

  const enhanceModal = (doc: Document) => {
    if (!ctx || !latestEvent || !priceResolver) return;
    const gainedItemsEl = doc.querySelector<HTMLElement>(GAINED);
    const modalContent = gainedItemsEl?.closest<HTMLElement>('[class*="Inventory_modalContent"]');
    if (!gainedItemsEl || !modalContent) return;

    const priceMode: CombatPriceMode = ctx.storage.get<CombatPriceMode>(PRICE_MODE_STORAGE_KEY, "bid_net") === "ask" ? "ask" : "bid_net";
    const clientData = ctx.gameData.getClientData();
    const sig = `${latestEvent.id}|${priceMode}|${marketEpoch}|${clientData ? 1 : 0}|${ctx.i18n.getLang()}`;
    const existingCard = modalContent.querySelector<HTMLElement>(`.${CARD_CLASS}`);
    if (existingCard?.dataset.sig === sig && gainedItemsEl.dataset.mwiChestSig === sig) return;

    const analysis = analyzeChestOpen(latestEvent, clientData, priceResolver, priceMode, marketEpoch, cdfCache);
    const tiles = Array.from(gainedItemsEl.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && !el.hasAttribute("data-mwi-lite") && !(typeof el.className === "string" && el.className.includes("Inventory_label"))
    );
    for (let i = 0; i < tiles.length; i++) {
      const target = tiles[i].querySelector<HTMLElement>('[class*="Item_item__"]') ?? tiles[i];
      const info = analysis.items[i];
      if (info) {
        target.setAttribute(RARITY_ATTR, String(info.tier));
        if (info.jackpot) target.setAttribute(JACKPOT_ATTR, "1");
        else target.removeAttribute(JACKPOT_ATTR);
      } else {
        target.removeAttribute(RARITY_ATTR);
        target.removeAttribute(JACKPOT_ATTR);
      }
    }
    gainedItemsEl.dataset.mwiChestSig = sig;

    const card = existingCard ?? createEl("div", { className: `mwi-px-card ${CARD_CLASS}`, "data-mwi-lite": "1" });
    if (card.dataset.sig !== sig) {
      card.dataset.sig = sig;
      card.innerHTML = renderCardHtml(analysis, ctx);
    }
    const closeBtn = Array.from(modalContent.children).reverse().find((el) => el.tagName === "BUTTON");
    if (closeBtn) { if (card.nextElementSibling !== closeBtn) modalContent.insertBefore(card, closeBtn); }
    else if (!card.isConnected) modalContent.appendChild(card);
  };

  return {
    id: "combat-chest-luck",
    nameZh: "开箱运气与稀有度高亮",
    nameEn: "Chest Opening Luck & Rarity",
    descriptionZh: "开箱时在原版弹窗内原位显示本次开箱运气分位、期望收益与净利，并按掉落稀有度高亮物品边框",
    descriptionEn: "In-place luck percentile, expected value, net profit, and rarity borders inside the native Opened Loot modal",
    category: "combat",
    defaultEnabled: true,
    domScope: DOM_SCOPE.MODAL,

    init(context) {
      ctx = context;
      priceResolver = new CombatPriceResolver(ctx.marketStore);
      marketEpoch = ctx.marketStore.isPricesLoaded() ? `loaded:${++priceBump}` : `init:${++priceBump}`;
      unsubs = [
        ctx.addStyle(STYLE_ID, CHEST_LUCK_STYLES),
        ctx.wsBus.on("loot_opened", (raw) => {
          const parsed = parseLootOpenedPayload(raw, ++nextEventId);
          if (!parsed) return;
          latestEvent = parsed;
          if (!ctx?.marketStore.isPricesLoaded()) void ctx?.marketStore.ensurePricesLoaded();
          ctx?.domScheduler.scheduleRun(false);
        }),
        ctx.marketStore.onPriceUpdate(() => { marketEpoch = `upd:${++priceBump}`; cdfCache.clear(); enhanceModal(document); }),
        ctx.gameData.on("client_data_ready", () => { cdfCache.clear(); enhanceModal(document); }),
      ];
      return () => {
        unsubs.forEach((u) => u());
        unsubs = [];
        cdfCache.clear();
        latestEvent = null;
        priceResolver = null;
        ctx = null;
        clearModalEnhancements(document);
      };
    },

    onDom(doc) { enhanceModal(doc); },
  };
}
