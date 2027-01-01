import { escapeHtml } from "../../core/dom-utils";
import type { I18nAPI } from "../../core/types";
import {
  formatBattleDuration,
  formatCombatPrice,
  formatLuckPercent,
  getLuckColor,
  getRarityColor,
  type AnalyzedLootEntry,
  type CombatPriceMode,
  type PlayerBattleAnalysis,
} from "./combat-luck-engine";

export { escapeHtml };

export interface CombatHistoryViewEntry {
  key: string;
  characterId: number | string;
  playerName: string;
  mapHrid: string;
  mapName: string;
  difficultyTier: number;
  startTime: number;
  durationSec: number;
  runCount: number;
  eph: number;
  income: number;
  dailyIncome: number;
  dailyProfit: number;
  luck: number | null;
  priceMode: CombatPriceMode;
}

export const PIXEL_SWORD_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-3px;flex-shrink:0"><rect x="11" y="1" width="3" height="2" fill="#e2e8f0"/><rect x="9" y="3" width="3" height="2" fill="#cbd5e1"/><rect x="7" y="5" width="3" height="2" fill="#cbd5e1"/><rect x="5" y="7" width="3" height="2" fill="#94a3b8"/><rect x="3" y="8" width="2" height="2" fill="#facc15"/><rect x="5" y="10" width="2" height="2" fill="#facc15"/><rect x="2" y="11" width="2" height="2" fill="#a16207"/><rect x="1" y="12" width="2" height="2" fill="#78350f"/><rect x="2" y="1" width="3" height="2" fill="#cbd5e1"/><rect x="4" y="3" width="3" height="2" fill="#94a3b8"/><rect x="9" y="9" width="2" height="2" fill="#facc15"/><rect x="11" y="11" width="2" height="2" fill="#a16207"/><rect x="12" y="12" width="2" height="2" fill="#78350f"/></svg>`;

export const PIXEL_BAR_ICON_SVG = `<svg width="12" height="12" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-1px"><rect x="1" y="6" width="2" height="5" fill="#60a5fa"/><rect x="5" y="3" width="2" height="8" fill="#4ade80"/><rect x="9" y="1" width="2" height="10" fill="#facc15"/></svg>`;

const PIXEL_SKULL_SVG = `<svg width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px"><rect x="4" y="1" width="6" height="2" fill="#f8fafc"/><rect x="2" y="3" width="10" height="5" fill="#f8fafc"/><rect x="4" y="5" width="2" height="2" fill="#0f172a"/><rect x="8" y="5" width="2" height="2" fill="#0f172a"/><rect x="3" y="8" width="8" height="2" fill="#cbd5e1"/><rect x="4" y="10" width="2" height="2" fill="#f8fafc"/><rect x="8" y="10" width="2" height="2" fill="#f8fafc"/></svg>`;

const PIXEL_CHEST_SVG = `<svg width="24" height="24" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0"><rect x="1" y="3" width="14" height="10" fill="#1e120a"/><rect x="2" y="4" width="12" height="3" fill="#b45309"/><rect x="2" y="4" width="12" height="1" fill="#fbbf24"/><rect x="2" y="7" width="12" height="1" fill="#f59e0b"/><rect x="2" y="8" width="12" height="4" fill="#92400e"/><rect x="2" y="4" width="2" height="8" fill="#f59e0b"/><rect x="12" y="4" width="2" height="8" fill="#f59e0b"/><rect x="7" y="6" width="2" height="3" fill="#fef08a"/><rect x="7" y="8" width="2" height="1" fill="#ca8a04"/></svg>`;

const pixelGemSvg = (color: string) =>
  `<svg width="20" height="20" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0"><rect x="4" y="1" width="4" height="2" fill="#fff" fill-opacity="0.45"/><rect x="2" y="3" width="8" height="6" fill="${color}"/><rect x="3" y="3" width="2" height="2" fill="#fff" fill-opacity="0.6"/><rect x="4" y="9" width="4" height="2" fill="${color}"/></svg>`;

const ITEM_HRID_SYMBOL_RE = /^\/items\/([a-zA-Z0-9_-]+)$/;

let cachedItemsSpriteUrl: string | null = null;
let itemsSpriteManifestPromise: Promise<string | null> | null = null;

export function resolveItemSpriteSymbol(itemHrid: string): string | null {
  if (typeof itemHrid !== "string") return null;
  const match = ITEM_HRID_SYMBOL_RE.exec(itemHrid.trim());
  return match ? match[1] : null;
}

function detectItemsSpriteFromDom(): string | null {
  if (typeof document === "undefined") return null;
  const u = document.querySelector('use[href*="items_sprite"]');
  const href = u?.getAttribute("href") || u?.getAttribute("xlink:href") || (u as SVGUseElement | null)?.href?.baseVal || "";
  const base = href.split("#")[0].trim();
  if (base) cachedItemsSpriteUrl = base;
  return cachedItemsSpriteUrl;
}

export function getCachedItemsSpriteUrl(): string | null {
  return cachedItemsSpriteUrl || detectItemsSpriteFromDom();
}

export function ensureItemsSpriteUrl(onResolved?: (url: string) => void): Promise<string | null> {
  const existing = getCachedItemsSpriteUrl();
  if (existing) return Promise.resolve(existing);
  if (!itemsSpriteManifestPromise) {
    if (typeof fetch !== "function") return Promise.resolve(null);
    itemsSpriteManifestPromise = (async () => {
      try {
        const res = await fetch("/asset-manifest.json");
        if (!res.ok) return null;
        const manifest = await res.json();
        for (const [k, val] of Object.entries<unknown>(manifest?.files || manifest || {})) {
          if (typeof val !== "string" || !val.endsWith(".svg")) continue;
          if (k.includes("items_sprite") || val.includes("items_sprite")) {
            cachedItemsSpriteUrl = val.trim();
            return cachedItemsSpriteUrl;
          }
        }
      } catch {
        // Ignore network/manifest failures and keep graceful text fallback.
      }
      return null;
    })();
  }
  return itemsSpriteManifestPromise.then((url) => {
    if (url && onResolved) onResolved(url);
    return url;
  });
}

export function renderItemIconHtml(
  itemHrid: string,
  spriteUrl: string | null | undefined,
  size = 16
): string {
  const symbolId = resolveItemSpriteSymbol(itemHrid);
  const base = typeof spriteUrl === "string" ? spriteUrl.split("#")[0].trim() : "";
  if (!symbolId || !base) return "";
  const px = Number.isFinite(size) && size > 0 ? Math.round(size) : 16;
  return `<svg class="mwi-combat-item-icon" width="${px}" height="${px}" style="width:${px}px;height:${px}px" aria-hidden="true"><use href="${escapeHtml(base)}#${escapeHtml(symbolId)}"></use></svg>`;
}

export function getCombatPixelStyles(ids: { counterId: string; lootBarId: string; modalId: string }): string {
  const { counterId, lootBarId, modalId } = ids;
  const m = `#${modalId}`;
  return `
    #${counterId} { color: #dbeafe; margin-left: 6px; font: 12px var(--mwi-px-mono); white-space: nowrap; }
    #${lootBarId} { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; padding: 6px 10px; margin: 5px 2px 7px; font-size: 12px; line-height: 1.4; font-variant-numeric: tabular-nums; }
    #${lootBarId} .mwi-combat-bar-metrics { display: flex; flex-wrap: wrap; align-items: center; gap: 3px 5px; }
    #${lootBarId} .mwi-combat-dot { color: #5b72b4; font-weight: 700; }
    #${lootBarId} .mwi-combat-bar-actions { display: inline-flex; align-items: center; gap: 6px; }
    #${lootBarId} .mwi-combat-bar-btn { padding: 3px 8px; font-size: 11px; line-height: 1.2; }

    ${m} { z-index: 9910; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    ${m} * { box-sizing: border-box; }
    ${m} .mwi-combat-card { width: min(760px, 94vw); max-height: 86vh; display: flex; flex-direction: column; color: #edf2ff; overflow: hidden; font-family: inherit; }
    ${m} .mwi-combat-card.is-solo { width: min(740px, 94vw); }
    ${m} .mwi-combat-card.is-party { width: min(940px, 95vw); }
    ${m} .mwi-combat-modal-header { padding: 10px 14px; gap: 10px; }
    ${m} .mwi-combat-title-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; font-weight: 800; }
    ${m} .mwi-combat-map-name { color: #fff; text-shadow: 2px 2px 0 #090e1f; letter-spacing: 0.3px; }
    ${m} .mwi-combat-badge { padding: 1px 6px; background: #1b2852; border: 1px solid #facc15; box-shadow: 0 0 0 1px #080c18; color: var(--mwi-px-gold); font: 800 11px var(--mwi-px-mono); }
    ${m} .mwi-combat-meta { font: 600 12px var(--mwi-px-mono); color: #7dd3fc; }
    ${m} .mwi-combat-header-actions { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
    ${m} .mwi-combat-hbtn { padding: 4px 10px; font-size: 12px; }
    ${m} .mwi-combat-close { width: 26px; height: 26px; padding: 0; font-size: 15px; font-weight: 800; line-height: 1; }

    ${m} .mwi-combat-tabs { display: flex; gap: 6px; padding: 8px 14px 0; background: #0d142c; border-bottom: 2px solid #5878cc; }
    ${m} .mwi-combat-tab { padding: 6px 14px; clip-path: polygon(0 4px, 4px 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 0 100%); border: 1px solid #3c528f; border-bottom: none; background: linear-gradient(180deg, #25335e 0%, #1a2444 100%); color: #9fb4e8; font-size: 12px; font-weight: 700; cursor: pointer; }
    ${m} .mwi-combat-tab:hover { color: #fff; }
    ${m} .mwi-combat-tab.active { background: linear-gradient(180deg, #5273d1 0%, #3854a8 100%); border-color: #c2d6ff; color: #fff; text-shadow: 1px 1px 0 #16244f; box-shadow: inset 0 2px 0 #9fc0ff; }
    ${m} .mwi-combat-body { padding: 14px; overflow-y: auto; font-size: 12px; }

    ${m} .mwi-pixel-solo-grid { display: grid; grid-template-columns: minmax(0, 1.44fr) minmax(0, 1fr); gap: 12px; align-items: start; }
    @media (max-width: 600px) { ${m} .mwi-pixel-solo-grid { grid-template-columns: 1fr; } }
    ${m} .mwi-pixel-box { background: linear-gradient(180deg, #141f42 0%, #0f1733 100%); border: 2px solid #b9d1ff; box-shadow: 0 0 0 2px var(--mwi-px-border-dark), inset 0 0 0 2px #2c417d; padding: 10px 12px; }
    ${m} .mwi-pixel-gold-card { background: linear-gradient(180deg, #6b480e 0%, #422b07 100%); border: 2px solid #fbbf24; box-shadow: 0 0 0 2px var(--mwi-px-border-dark), inset 0 0 0 2px #926111; padding: 8px 11px; }
    ${m} .mwi-pixel-side-col { display: flex; flex-direction: column; gap: 12px; }
    ${m} .mwi-combat-player-title { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-bottom: 7px; margin-bottom: 8px; border-bottom: 2px solid #2b3f77; font-size: 14px; font-weight: 800; color: #fff; }
    ${m} .mwi-combat-player-left { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
    ${m} .mwi-combat-aura { font-size: 11px; font-weight: 700; padding: 1px 6px; background: #5b21b6; border: 1px solid #c4b5fd; box-shadow: 0 0 0 1px var(--mwi-px-border-dark); color: #f3e8ff; }
    ${m} .mwi-combat-death { display: inline-flex; align-items: center; gap: 4px; font: 800 13px var(--mwi-px-mono); color: #f8fafc; }

    ${m} .mwi-pixel-luck-box { margin-bottom: 9px; }
    ${m} .mwi-pixel-luck-header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 5px; font-size: 13px; font-weight: 800; }
    ${m} .mwi-pixel-luck-track { height: 17px; width: 100%; background: #0a1022; border: 2px solid #050811; box-shadow: inset 0 0 0 1px #39508c; padding: 2px; overflow: hidden; }
    ${m} .mwi-pixel-luck-fill { height: 100%; transition: width 0.2s steps(12, end); box-shadow: inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -2px 0 rgba(0,0,0,0.25); }

    ${m} .mwi-pixel-stat-rows { display: flex; flex-direction: column; gap: 6px; }
    ${m} .mwi-pixel-stat-row { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 3px 6px; padding: 6px 8px; background: #101937; border: 1px solid #2e437f; box-shadow: inset 0 1px 0 #1d2d5e; font: 11.5px var(--mwi-px-mono); }
    ${m} .mwi-pixel-stat-main { display: inline-flex; align-items: baseline; gap: 6px; font-weight: 800; }
    ${m} .mwi-pixel-stat-lbl { color: #cbd5e1; font-weight: 700; }
    ${m} .mwi-pixel-stat-sub { font-size: 11px; color: #94a3b8; }

    ${m} .mwi-pixel-gold-row { display: flex; justify-content: space-between; align-items: center; padding: 5px 0; font: 700 12px var(--mwi-px-mono); color: #fef3c7; }
    ${m} .mwi-pixel-gold-row + .mwi-pixel-gold-row { border-top: 1px solid rgba(251, 191, 36, 0.3); }
    ${m} .mwi-pixel-gold-val { color: var(--mwi-px-gold); font-weight: 800; text-shadow: 1px 1px 0 #2b1a04; }

    ${m} .mwi-pixel-loot-featured { display: flex; align-items: center; gap: 10px; padding: 6px 8px; background: #0f1733; border: 1px solid #354c8f; }
    ${m} .mwi-pixel-loot-featured + .mwi-pixel-loot-featured { margin-top: 6px; }
    ${m} .mwi-pixel-loot-fmeta { flex: 1; min-width: 0; display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-family: var(--mwi-px-mono); }

    ${m} .mwi-combat-cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    ${m} .mwi-combat-table, ${m} .mwi-combat-detail-table { width: 100%; border-collapse: collapse; font: 12px var(--mwi-px-mono); }
    ${m} .mwi-combat-table td { padding: 2px 0; }
    ${m} .mwi-combat-table td:last-child { text-align: right; }
    ${m} .mwi-combat-row-gap td { height: 4px; }
    ${m} .mwi-combat-sep { height: 2px; background: #2b3f77; margin: 6px 0; }
    ${m} .mwi-combat-drops-list { margin-top: 8px; padding-top: 6px; border-top: 2px solid #2b3f77; display: flex; flex-direction: column; gap: 4px; font-family: var(--mwi-px-mono); }
    ${m} .mwi-combat-drop-row { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 12px; }
    ${m} .mwi-combat-drop-cnt { color: var(--mwi-px-text); min-width: 34px; font-weight: 700; flex-shrink: 0; }
    ${m} .mwi-combat-drop-name { flex: 1; min-width: 0; display: inline-flex; align-items: center; gap: 6px; }
    ${m} .mwi-combat-drop-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ${m} .mwi-combat-drop-val { color: #cbd5e1; font-weight: 700; flex-shrink: 0; }
    ${m} .mwi-combat-item-cell { display: inline-flex; align-items: center; gap: 6px; vertical-align: middle; }
    ${m} .mwi-combat-item-icon { width: 16px; height: 16px; flex-shrink: 0; display: block; }

    ${m} .mwi-combat-player-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
    ${m} .mwi-combat-pill { padding: 4px 10px; border: 1px solid #6b8ee0; background: #1b2852; box-shadow: 0 0 0 1px var(--mwi-px-border-dark); color: #cbd5e1; font-size: 12px; font-weight: 700; cursor: pointer; }
    ${m} .mwi-combat-pill.active { background: linear-gradient(180deg, #4b6fd1 0%, #3450a3 100%); border-color: var(--mwi-px-border-bright); color: #fff; }
    ${m} .mwi-combat-section-title { font-size: 13px; font-weight: 800; margin: 10px 0 6px; color: #dbeafe; text-shadow: 1px 1px 0 var(--mwi-px-border-dark); }
    ${m} .mwi-combat-table-wrap { overflow-x: auto; border: 2px solid #6f90e0; box-shadow: 0 0 0 2px var(--mwi-px-border-dark); background: #0f1733; }
    ${m} .mwi-combat-detail-table th, ${m} .mwi-combat-detail-table td { padding: 6px 9px; border-bottom: 1px solid #223160; text-align: left; white-space: nowrap; }
    ${m} .mwi-combat-detail-table th { background: #1a2752; color: #bae6fd; font-weight: 800; border-bottom: 2px solid #4865b8; }
    ${m} .mwi-combat-detail-table tbody tr:hover { background: rgba(82, 115, 209, 0.14); }
    ${m} .mwi-combat-history-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; color: #cbd5e1; font-weight: 600; }
    ${m} .mwi-combat-empty, ${m} .mwi-combat-empty-sm { color: #94a3b8; text-align: center; padding: 16px 8px; }
    ${m} .mwi-combat-empty-sm { padding: 6px 0; }
  `;
}

const formatItemLabel = (i18n: I18nAPI, d: AnalyzedLootEntry) =>
  i18n.getItemName(d.itemHrid) + (d.enhancementLevel > 0 ? ` +${d.enhancementLevel}` : "");

const buildXpTooltip = (i18n: I18nAPI, stat: PlayerBattleAnalysis) =>
  stat.skillExpEntries
    .map((e) => `${i18n.getSkillName(e.skillHrid)}: ${formatCombatPrice(e.xp)} (${formatCombatPrice(e.xpPerHour)}/h)`)
    .join("\n");

function renderPlayerHeader(stat: PlayerBattleAnalysis, i18n: I18nAPI): string {
  const aura = stat.aura
    ? `<span class="mwi-combat-aura">${escapeHtml(i18n.getName(stat.aura, "abilityNames") || stat.aura.replace("/abilities/", ""))}</span>`
    : "";
  const death = stat.deathCount > 0 ? `<span class="mwi-combat-death">${PIXEL_SKULL_SVG}${stat.deathCount}</span>` : "";
  return `<div class="mwi-combat-player-title"><span class="mwi-combat-player-left"><span>${escapeHtml(stat.name)}</span>${aura}</span>${death}</div>`;
}

function renderLuckGauge(stat: PlayerBattleAnalysis, isZh: boolean, compact: boolean): string {
  const pct = stat.luck !== null ? Math.min(100, Math.max(0, stat.luck * 100)) : 0;
  const fill = `width:${pct.toFixed(1)}%;background:${stat.luckColor};background-image:repeating-linear-gradient(-45deg,rgba(255,255,255,0.24) 0 6px,rgba(0,0,0,0.12) 6px 12px);`;
  return `<div class="mwi-pixel-luck-box"${compact ? ' style="margin-bottom:7px"' : ""}>
    <div class="mwi-pixel-luck-header"${compact ? ' style="font-size:12px"' : ""}>
      <span>${escapeHtml(isZh ? "当前运气" : "Luck")}</span>
      <span style="color:${stat.luckColor}">${escapeHtml(formatLuckPercent(stat.luck))}</span>
    </div>
    <div class="mwi-pixel-luck-track"${compact ? ' style="height:12px"' : ""}><div class="mwi-pixel-luck-fill" style="${fill}"></div></div>
  </div>`;
}

const renderDropRow = (d: AnalyzedLootEntry, i18n: I18nAPI, itemSpriteUrl: string | null) =>
  `<div class="mwi-combat-drop-row">
    <span class="mwi-combat-drop-cnt">${escapeHtml(formatCombatPrice(d.count))}</span>
    <span class="mwi-combat-drop-name" style="color:${getRarityColor(d.rarity)}">${renderItemIconHtml(d.itemHrid, itemSpriteUrl, 16)}<span class="mwi-combat-drop-label">${escapeHtml(formatItemLabel(i18n, d))}</span></span>
    <span class="mwi-combat-drop-val">${escapeHtml(formatCombatPrice(d.totalPrice))}</span>
  </div>`;

function renderDataTable(headers: string[], rowsHtml: string, emptyText: string): string {
  const ths = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
  const body = rowsHtml || `<tr><td colspan="${headers.length}">${escapeHtml(emptyText)}</td></tr>`;
  return `<div class="mwi-combat-table-wrap"><table class="mwi-combat-detail-table"><thead><tr>${ths}</tr></thead><tbody>${body}</tbody></table></div>`;
}

export function renderLootBarState(params: {
  primary: PlayerBattleAnalysis;
  priceMode: CombatPriceMode;
  i18n: I18nAPI;
}): { signature: string; metricsHtml: string; priceLabel: string; detailsLabel: string } {
  const { primary, priceMode, i18n } = params;
  const isZh = i18n.isZh();
  const priceLabel = priceMode === "bid_net" ? (isZh ? "Bid净" : "Bid Net") : "Ask";
  const detailsLabel = isZh ? "详情" : "Details";
  const dur = formatBattleDuration(primary.durationSec);
  const ephText = primary.completedRuns > 0 ? `${primary.eph.toFixed(1)} ${isZh ? "场/h" : "EPH"} (${dur})` : `#${primary.runCount} (${dur})`;
  const incVal = `${formatCombatPrice(primary.currentIncome)} (${formatCombatPrice(primary.dailyIncome)}/d)`;
  const expText = primary.hasMapModel && primary.completedRuns > 0 ? `${isZh ? "期望" : "Exp"} ${formatCombatPrice(primary.dailyExpectation)}/d` : "";
  const profitText = `${isZh ? "净利" : "Profit"} ≥${formatCombatPrice(primary.dailyProfit)}/d`;
  const luckText = primary.luck !== null ? `${isZh ? "运气" : "Luck"} ${formatLuckPercent(primary.luck)}` : "";
  const xpText = `${primary.topSkillHrid ? i18n.getSkillName(primary.topSkillHrid) : isZh ? "经验" : "XP"} ${formatCombatPrice(primary.topSkillXpPerHour)}/h`;

  const parts = [
    `<span style="display:inline-flex;align-items:center;gap:5px">${PIXEL_SWORD_SVG}<strong style="color:#f8fafc">${escapeHtml(ephText)}</strong></span>`,
    `<span>${escapeHtml(isZh ? "收益" : "Loot")} <strong style="color:#facc15">${escapeHtml(incVal)}</strong></span>`,
  ];
  if (expText) parts.push(`<span style="color:#7dd3fc">${escapeHtml(expText)}</span>`);
  parts.push(`<span style="color:#4ade80">${escapeHtml(profitText)}</span>`);
  if (luckText) parts.push(`<strong style="color:${primary.luckColor}">${escapeHtml(luckText)}</strong>`);
  parts.push(`<strong title="${escapeHtml(buildXpTooltip(i18n, primary))}" style="color:#fbbf24">${escapeHtml(xpText)}</strong>`);

  return {
    signature: [ephText, incVal, expText, profitText, luckText, xpText, priceLabel, isZh].join("|"),
    metricsHtml: parts.join(`<span class="mwi-combat-dot">·</span>`),
    priceLabel,
    detailsLabel,
  };
}

function renderSoloOverview(stat: PlayerBattleAnalysis, i18n: I18nAPI, itemSpriteUrl: string | null): string {
  const isZh = i18n.isZh();
  const skillName = stat.topSkillHrid ? i18n.getSkillName(stat.topSkillHrid) : isZh ? "战斗" : "Combat";
  const avgZ = stat.stddev > 0 ? (stat.currentIncome - stat.expectation) / stat.stddev : 0;
  const subColor = stat.hasMapModel ? (avgZ >= 0 ? "#a7f3d0" : "#fecaca") : "#94a3b8";
  const meanLbl = isZh ? "期望" : "Mean";
  const stdLbl = isZh ? "标准差" : "σ";
  const topDrops = [...stat.lootItems].sort((a, b) => b.unitPrice - a.unitPrice || b.totalPrice - a.totalPrice).slice(0, 10);

  let dropsBody: string;
  if (!topDrops.length) {
    dropsBody = `<div class="mwi-combat-empty-sm">${escapeHtml(isZh ? "尚无掉落" : "No loot yet")}</div>`;
  } else if (topDrops.length <= 3) {
    dropsBody = topDrops.map((d) => {
      const color = getRarityColor(d.rarity);
      const nativeIcon = renderItemIconHtml(d.itemHrid, itemSpriteUrl, 20);
      const icon = nativeIcon || (d.itemHrid.includes("_chest") || d.itemHrid.includes("purdoras_box") ? PIXEL_CHEST_SVG : pixelGemSvg(color));
      return `<div class="mwi-pixel-loot-featured">${icon}<div class="mwi-pixel-loot-fmeta"><span style="color:${color};font-weight:700">${escapeHtml(formatCombatPrice(d.count))} ${escapeHtml(formatItemLabel(i18n, d))}</span><strong style="color:#f8fafc">${escapeHtml(formatCombatPrice(d.totalPrice))}</strong></div></div>`;
    }).join("");
  } else {
    dropsBody = `<div class="mwi-combat-drops-list" style="margin-top:0;padding-top:0;border-top:none">${topDrops.map((d) => renderDropRow(d, i18n, itemSpriteUrl)).join("")}</div>`;
  }

  const statRow = (lbl: string, val: string, sub: string) =>
    `<div class="mwi-pixel-stat-row"><span class="mwi-pixel-stat-main"><span class="mwi-pixel-stat-lbl">${escapeHtml(lbl)}</span><strong style="color:${stat.luckColor}">${escapeHtml(val)}</strong></span><span class="mwi-pixel-stat-sub" style="color:${subColor}">${escapeHtml(sub)}</span></div>`;

  const goldRow = (lbl: string, val: string) =>
    `<div class="mwi-pixel-gold-row"><span>${escapeHtml(lbl)}</span><span class="mwi-pixel-gold-val">${escapeHtml(val)}</span></div>`;

  return `<div class="mwi-pixel-solo-grid">
    <div class="mwi-pixel-box">
      ${renderPlayerHeader(stat, i18n)}
      ${renderLuckGauge(stat, isZh, false)}
      <div class="mwi-pixel-stat-rows">
        ${statRow(isZh ? "当前收入:" : "Income:", formatCombatPrice(stat.currentIncome), `(${meanLbl} ${stat.hasMapModel ? formatCombatPrice(stat.expectation) : "--"} / ${stdLbl} ${stat.hasMapModel ? formatCombatPrice(stat.stddev) : "--"})`)}
        ${statRow(isZh ? "每日收入:" : "Daily:", `${formatCombatPrice(stat.dailyIncome)}/d`, `(${meanLbl} ${stat.hasMapModel ? `${formatCombatPrice(stat.dailyExpectation)}/d` : "--"} / ${stdLbl} ${stat.hasMapModel ? `${formatCombatPrice(stat.dailyStddev)}/d` : "--"})`)}
        ${statRow(isZh ? "每日净利:" : "Profit:", `≥${formatCombatPrice(stat.dailyProfit)}/d`, `(${meanLbl} ${stat.hasMapModel ? `≥${formatCombatPrice(stat.dailyProfitExpectation)}/d` : "--"})`)}
      </div>
    </div>
    <div class="mwi-pixel-side-col">
      <div class="mwi-pixel-gold-card" title="${escapeHtml(buildXpTooltip(i18n, stat))}">
        ${goldRow(skillName + (isZh ? "经验" : " XP"), `${formatCombatPrice(stat.topSkillXpPerHour)}/h`)}
        ${goldRow(isZh ? "总经验 / 时" : "Total XP/h", `${formatCombatPrice(stat.totalXpPerHour)}/h`)}
        ${goldRow(isZh ? "日均消耗估" : "Daily Cost", `${formatCombatPrice(stat.foodDailyCost)}/d`)}
      </div>
      <div class="mwi-pixel-box">${dropsBody}</div>
    </div>
  </div>`;
}

export function renderModalOverviewHtml(params: {
  analyses: PlayerBattleAnalysis[];
  primary: PlayerBattleAnalysis | null;
  i18n: I18nAPI;
  itemSpriteUrl?: string | null;
}): string {
  const { analyses, primary, i18n } = params;
  const itemSpriteUrl = params.itemSpriteUrl !== undefined ? params.itemSpriteUrl : getCachedItemsSpriteUrl();
  const isZh = i18n.isZh();
  if (!analyses.length) {
    return `<div class="mwi-combat-empty">${escapeHtml(isZh ? "暂无进行中的战斗数据，请切换至“历史记录”查看过往场次。" : "No active battle data yet. Switch to History tab to view saved runs.")}</div>`;
  }
  if (analyses.length === 1) return renderSoloOverview(analyses[0], i18n, itemSpriteUrl);

  const ordered = [...analyses].sort((a, b) =>
    primary && a.characterId === primary.characterId ? -1 : primary && b.characterId === primary.characterId ? 1 : 0
  );
  const meanLbl = isZh ? "期望" : "Mean";

  const cardsHtml = ordered.map((stat) => {
    const avgZ = stat.stddev > 0 ? (stat.currentIncome - stat.expectation) / stat.stddev : 0;
    const avgColor = stat.hasMapModel ? (avgZ >= 0 ? "#86efac" : "#fca5a5") : "#94a3b8";
    const skillName = stat.topSkillHrid ? i18n.getSkillName(stat.topSkillHrid) : isZh ? "战斗" : "Combat";
    const topDrops = [...stat.lootItems].sort((a, b) => b.unitPrice - a.unitPrice || b.totalPrice - a.totalPrice).slice(0, 8);
    const dropsHtml = topDrops.length
      ? topDrops.map((d) => renderDropRow(d, i18n, itemSpriteUrl)).join("")
      : `<div class="mwi-combat-empty-sm">${escapeHtml(isZh ? "尚无掉落" : "No loot yet")}</div>`;
    const tr = (style: string, l: string, r: string) =>
      `<tr style="${style}"><td>${escapeHtml(l)}</td><td>${escapeHtml(r)}</td></tr>`;

    return `<div class="mwi-pixel-box">
      ${renderPlayerHeader(stat, i18n)}
      ${renderLuckGauge(stat, isZh, true)}
      <table class="mwi-combat-table"><tbody>
        ${tr(`color:${stat.luckColor};font-weight:700`, isZh ? "当前收入" : "Income", formatCombatPrice(stat.currentIncome))}
        ${tr(`color:${avgColor}`, `├ ${meanLbl}`, stat.hasMapModel ? formatCombatPrice(stat.expectation) : "--")}
        ${tr(`color:${avgColor}`, `└ ${isZh ? "标准差" : "StdDev"}`, stat.hasMapModel ? formatCombatPrice(stat.stddev) : "--")}
        <tr class="mwi-combat-row-gap"><td colspan="2"></td></tr>
        ${tr(`color:${stat.luckColor};font-weight:700`, isZh ? "每日收入" : "Daily Income", `${formatCombatPrice(stat.dailyIncome)}/d`)}
        ${tr(`color:${avgColor}`, `├ ${meanLbl}`, stat.hasMapModel ? `${formatCombatPrice(stat.dailyExpectation)}/d` : "--")}
        <tr class="mwi-combat-row-gap"><td colspan="2"></td></tr>
        ${tr(`color:${stat.luckColor};font-weight:700`, isZh ? "每日净利" : "Daily Profit", `≥${formatCombatPrice(stat.dailyProfit)}/d`)}
        ${tr(`color:${avgColor}`, `└ ${meanLbl}`, stat.hasMapModel ? `≥${formatCombatPrice(stat.dailyProfitExpectation)}/d` : "--")}
        <tr><td colspan="2"><div class="mwi-combat-sep"></div></td></tr>
        ${tr("color:#fbbf24;font-weight:700", skillName + (isZh ? "经验" : " XP"), `${formatCombatPrice(stat.topSkillXpPerHour)}/h`)}
        ${tr("color:#94a3b8", isZh ? "日均消耗估" : "Daily Cost", `${formatCombatPrice(stat.foodDailyCost)}/d`)}
      </tbody></table>
      <div class="mwi-combat-drops-list">${dropsHtml}</div>
    </div>`;
  }).join("");

  return `<div class="mwi-combat-cards-grid">${cardsHtml}</div>`;
}

export function renderModalDetailsHtml(params: {
  analyses: PlayerBattleAnalysis[];
  activeStat: PlayerBattleAnalysis | null;
  selectedPlayerKey: string | null;
  i18n: I18nAPI;
  itemSpriteUrl?: string | null;
}): string {
  const { analyses, activeStat, selectedPlayerKey, i18n } = params;
  const itemSpriteUrl = params.itemSpriteUrl !== undefined ? params.itemSpriteUrl : getCachedItemsSpriteUrl();
  const isZh = i18n.isZh();
  if (!activeStat || !analyses.length) {
    return `<div class="mwi-combat-empty">${escapeHtml(isZh ? "暂无战斗明细数据。" : "No battle details available.")}</div>`;
  }

  const playerSwitch = analyses.length > 1
    ? `<div class="mwi-combat-player-pills">${analyses.map((a) =>
        `<button type="button" class="mwi-combat-pill ${String(a.characterId) === selectedPlayerKey ? "active" : ""}" data-player="${escapeHtml(String(a.characterId))}">${escapeHtml(a.name)}</button>`
      ).join("")}</div>`
    : "";

  const totalVal = Math.max(1, activeStat.currentIncome);
  const dropRows = [...activeStat.lootItems].sort((a, b) => b.totalPrice - a.totalPrice).map((d) =>
    `<tr><td style="color:${getRarityColor(d.rarity)};font-weight:700"><span class="mwi-combat-item-cell">${renderItemIconHtml(d.itemHrid, itemSpriteUrl, 16)}<span>${escapeHtml(formatItemLabel(i18n, d))}</span></span></td><td>${escapeHtml(formatCombatPrice(d.count))}</td><td>${escapeHtml(d.expectedCount > 0 ? d.expectedCount.toFixed(1) : "--")}</td><td>${escapeHtml(formatCombatPrice(d.unitPrice))}</td><td>${escapeHtml(formatCombatPrice(d.totalPrice))}</td><td>${((d.totalPrice / totalVal) * 100).toFixed(1)}%</td></tr>`
  ).join("");

  const consRows = activeStat.consumables.map((c) =>
    `<tr><td><span class="mwi-combat-item-cell">${renderItemIconHtml(c.itemHrid, itemSpriteUrl, 16)}<span>${escapeHtml(i18n.getItemName(c.itemHrid))}</span></span></td><td>${escapeHtml(String(c.remainingCount))}</td><td>${escapeHtml(formatCombatPrice(c.askPrice))}</td><td>${escapeHtml(c.dailyCount.toFixed(1))}/d</td><td>${escapeHtml(formatCombatPrice(c.dailyCost))}/d</td></tr>`
  ).join("");

  return `${playerSwitch}
    <div class="mwi-combat-section-title">${escapeHtml(isZh ? "掉落明细" : "Loot Breakdown")}</div>
    ${renderDataTable(isZh ? ["物品", "实得", "期望", "单价", "总价", "占比"] : ["Item", "Actual", "Expected", "Unit", "Total", "Share"], dropRows, isZh ? "暂无掉落" : "No loot")}
    <div class="mwi-combat-section-title">${escapeHtml(isZh ? "消耗品估算" : "Consumables Estimate")}</div>
    ${renderDataTable(isZh ? ["消耗品", "剩余", "Ask单价", "日耗量", "日成本"] : ["Consumable", "Left", "Ask", "Per Day", "Cost/d"], consRows, isZh ? "无战斗消耗品" : "No consumables")}`;
}

export function renderModalHistoryHtml(params: { history: CombatHistoryViewEntry[]; i18n: I18nAPI }): string {
  const { history, i18n } = params;
  const isZh = i18n.isZh();
  const rows = history.map((h) => {
    const luckCell = h.luck !== null
      ? `<span style="color:${getLuckColor(h.luck)};font-weight:700">${escapeHtml(formatLuckPercent(h.luck))}</span>`
      : "--";
    return `<tr><td>${escapeHtml(new Date(h.startTime * 1000).toLocaleString())}</td><td>${escapeHtml(h.mapName)} T${h.difficultyTier}</td><td>${escapeHtml(formatBattleDuration(h.durationSec))}</td><td>#${h.runCount} (${h.eph.toFixed(1)}/h)</td><td>${escapeHtml(formatCombatPrice(h.income))}</td><td>${escapeHtml(formatCombatPrice(h.dailyProfit))}/d</td><td>${luckCell}</td></tr>`;
  }).join("");

  return `<div class="mwi-combat-history-toolbar">
      <span>${escapeHtml(isZh ? `共保存 ${history.length} 条记录` : `${history.length} saved runs`)}</span>
      <button type="button" class="mwi-px-btn mwi-combat-hbtn" data-history-action="clear">${escapeHtml(isZh ? "清空历史" : "Clear History")}</button>
    </div>
    ${renderDataTable(isZh ? ["开始时间", "地图", "时长", "场次 / EPH", "总收入", "日净利", "运气"] : ["Start Time", "Zone", "Duration", "Runs / EPH", "Income", "Profit/d", "Luck"], rows, isZh ? "暂无历史记录" : "No history yet")}`;
}
