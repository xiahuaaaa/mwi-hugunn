// Credit: Market 1d/3d/5d volume & average price display inspired by 交易量显示 (baozhi & perfectpure, https://greasyfork.org/scripts/570243, CC-BY-NC-SA-4.0); market history API by Q7 (q7.nainai.eu.org).
import { createEl } from "../../core/dom-utils";
import type { FeatureModule, KernelContext, MarketVolumeStats, MarketVolumeWindowStats } from "../../core/types";
import { createOutsideDismiss, findCurrentMarketItem, removeByIds } from "./market-dom";

const PANEL_ID = "mwi-lite-volume-detail";
const POS_KEY = "volume_panel_pos_v1";
const COLS_KEY = "volume_panel_cols_v1";
type ColumnId = "avgPrice" | "medianPrice" | "volume" | "buySell" | "minMax";

function fmtVolNum(num: number, digits: number): string {
  if (!Number.isFinite(num) || num === 0) return "0";
  const abs = Math.abs(num);
  const f = (v: number) => {
    const k = Math.pow(10, digits);
    return (Math.round(v * k) / k).toFixed(digits).replace(/\.?0+$/, "");
  };
  if (abs < 1) return f(num);
  if (abs >= 1e9) return `${f(num / 1e9)}B`;
  if (abs >= 1e6) return `${f(num / 1e6)}M`;
  if (abs >= 1e3) return `${f(num / 1e3)}K`;
  return `${Math.floor(num)}`;
}

const showPrice = (n: number) => fmtVolNum(n, 3);
const showNum = (n: number) => fmtVolNum(n, 2);

const COLUMNS: ReadonlyArray<{ id: ColumnId; zh: string; en: string; color: string; val: (d: MarketVolumeWindowStats) => string }> = [
  { id: "avgPrice", zh: "均价", en: "Avg", color: "#FFD700", val: (d) => showPrice(d.avgPrice) },
  { id: "medianPrice", zh: "中位", en: "Med", color: "#FFA500", val: (d) => showPrice(d.medianPrice) },
  { id: "volume", zh: "交易量", en: "Vol", color: "#87CEEB", val: (d) => showNum(d.volume) },
  { id: "buySell", zh: "买/卖", en: "B/S", color: "#90EE90", val: (d) => `${showNum(d.buyVolume)}/${showNum(d.sellVolume)}` },
  { id: "minMax", zh: "min/max", en: "min/max", color: "#FFFF00", val: (d) => `${showPrice(d.minPrice)}/${showPrice(d.maxPrice)}` },
];
const DEFAULT_COLUMNS: ColumnId[] = ["volume", "buySell", "minMax"];

export function createVolumeDisplayModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let lastItemKey = "";
  let lastStats: MarketVolumeStats | null = null;
  let requestSerial = 0;
  let menuOpen = false;

  const closeMenu = () => {
    menuOpen = false;
    const menu = document.querySelector<HTMLElement>(`#${PANEL_ID} .mwi-lite-vol-menu`);
    if (menu) menu.style.display = "none";
    dismiss.detach();
  };

  const dismiss = createOutsideDismiss(
    (t) => {
      const panel = document.getElementById(PANEL_ID);
      return Boolean(panel?.querySelector(".mwi-lite-vol-menu")?.contains(t) || panel?.querySelector(".mwi-lite-vol-gear")?.contains(t));
    },
    closeMenu
  );

  const getVisibleCols = () => {
    const saved = ctx?.storage.get<ColumnId[]>(COLS_KEY, DEFAULT_COLUMNS);
    const valid = new Set(Array.isArray(saved) && saved.length > 0 ? saved.filter((id) => COLUMNS.some((c) => c.id === id)) : DEFAULT_COLUMNS);
    const cols = COLUMNS.filter((c) => valid.has(c.id));
    return cols.length > 0 ? cols : COLUMNS.filter((c) => DEFAULT_COLUMNS.includes(c.id));
  };

  const renderMenu = (menu: Element) => {
    if (!ctx) return;
    const selected = new Set(getVisibleCols().map((c) => c.id));
    menu.replaceChildren(
      ...COLUMNS.map((col) => {
        const cb = createEl("input", { type: "checkbox", value: col.id }) as HTMLInputElement;
        cb.checked = selected.has(col.id);
        cb.addEventListener("change", (e) => {
          e.stopPropagation();
          const checked = Array.from(menu.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:checked')).map((i) => i.value as ColumnId);
          if (!checked.length) {
            cb.checked = true;
            return;
          }
          ctx?.storage.set(COLS_KEY, checked);
          const panel = document.getElementById(PANEL_ID);
          if (panel) renderStats(panel, lastStats);
        });
        return createEl("label", { className: "mwi-lite-vol-opt" }, cb, createEl("span", { textContent: ctx!.i18n.t(col.zh, col.en) }));
      })
    );
  };

  const ensurePanel = (parent: HTMLElement): HTMLElement => {
    let panel = document.getElementById(PANEL_ID);
    if (!panel) {
      const stop = (e: Event) => e.stopPropagation();
      const menu = createEl("div", { className: "mwi-px-card mwi-lite-vol-menu", "data-mwi-lite": "1", style: "display:none" });
      for (const evt of ["pointerdown", "mousedown", "click", "dblclick"]) menu.addEventListener(evt, stop);
      const gear = createEl("button", {
        type: "button",
        className: "mwi-lite-vol-gear",
        textContent: "⚙",
        title: ctx?.i18n.t("设置显示列", "Configure columns") || "Columns",
        onPointerdown: stop,
        onClick: (e: Event) => {
          e.stopPropagation();
          if (menuOpen) return closeMenu();
          renderMenu(menu);
          menu.style.display = "block";
          menuOpen = true;
          dismiss.attach();
        },
      });
      panel = createEl("div", { id: PANEL_ID, className: "mwi-px-panel", "data-mwi-lite": "1" }, createEl("div", { className: "mwi-lite-vol-content" }), gear, menu);
      const savedPos = ctx?.storage.get<{ x: number; y: number } | null>(POS_KEY, null);
      const drag = { on: false, sx: 0, sy: 0, bx: savedPos && Number.isFinite(savedPos.x) ? savedPos.x : 0, by: savedPos && Number.isFinite(savedPos.y) ? savedPos.y : 0 };
      if (drag.bx || drag.by) panel.style.transform = `translate(${drag.bx}px, ${drag.by}px)`;
      const resetPos = () => {
        drag.bx = 0;
        drag.by = 0;
        panel!.style.transform = "";
        ctx?.storage.del(POS_KEY);
      };
      const isCtrl = (e: Event) => Boolean((e.target as Element | null)?.closest("button, label, input, .mwi-lite-vol-menu"));
      panel.addEventListener("pointerdown", (e) => {
        if (isCtrl(e)) return;
        drag.on = true;
        drag.sx = e.clientX;
        drag.sy = e.clientY;
        panel!.setPointerCapture?.(e.pointerId);
      });
      panel.addEventListener("pointermove", (e) => {
        if (drag.on) panel!.style.transform = `translate(${drag.bx + e.clientX - drag.sx}px, ${drag.by + e.clientY - drag.sy}px)`;
      });
      panel.addEventListener("pointerup", (e) => {
        if (!drag.on) return;
        drag.on = false;
        drag.bx += e.clientX - drag.sx;
        drag.by += e.clientY - drag.sy;
        if (Math.abs(drag.bx) < 12 && Math.abs(drag.by) < 12) resetPos();
        else ctx?.storage.set(POS_KEY, { x: Math.round(drag.bx), y: Math.round(drag.by) });
      });
      panel.addEventListener("dblclick", (e) => {
        if (!isCtrl(e)) resetPos();
      });
    }
    if (panel.parentElement !== parent) {
      parent.style.position = "relative";
      parent.style.zIndex = "30";
      parent.appendChild(panel);
    }
    return panel;
  };

  const renderStats = (panel: HTMLElement, stats: MarketVolumeStats | null) => {
    const content = panel.querySelector(".mwi-lite-vol-content");
    if (!ctx || !content) return;
    if (!stats || (stats.d1.volume === 0 && stats.d3.volume === 0 && stats.d5.volume === 0)) {
      content.innerHTML = `<span class="mwi-lite-vol-status">${ctx.i18n.t("无交易记录", "No trade data")}</span>`;
      return;
    }
    const cols = getVisibleCols();
    const head = cols.map((c) => `<th>${ctx!.i18n.t(c.zh, c.en)}</th>`).join("");
    const windows: Array<[string, string, MarketVolumeWindowStats]> = [["1d", "#FF6B6B", stats.d1], ["3d", "#4ECDC4", stats.d3], ["5d", "#95E1D3", stats.d5]];
    const body = windows
      .map(([lbl, color, d]) => `<tr><td class="mwi-lite-vol-day" style="color:${color}">${lbl}</td>${cols.map((c) => `<td style="color:${c.color}">${c.val(d)}</td>`).join("")}</tr>`)
      .join("");
    content.innerHTML = `<table class="mwi-lite-vol-tbl"><thead><tr><th class="mwi-lite-vol-corner"></th>${head}</tr></thead><tbody>${body}</tbody></table>`;
  };

  const syncDom = () => {
    if (!ctx) return;
    const target = findCurrentMarketItem(ctx.domScheduler.getActiveRouteElement() || document);
    if (!target) {
      closeMenu();
      removeByIds(PANEL_ID);
      lastItemKey = "";
      lastStats = null;
      return;
    }
    const itemKey = `${target.itemHrid}:${target.level}`;
    const existing = document.getElementById(PANEL_ID);
    if (itemKey === lastItemKey && existing?.isConnected && existing.parentElement === target.el) return;
    lastItemKey = itemKey;
    lastStats = null;
    closeMenu();
    const panel = ensurePanel(target.el);
    const content = panel.querySelector(".mwi-lite-vol-content");
    if (content) content.innerHTML = `<span class="mwi-lite-vol-status">${ctx.i18n.t("正在加载...", "Loading...")}</span>`;
    const serial = ++requestSerial;
    void ctx.marketStore.getVolumeStats(target.itemHrid, target.level).then((stats) => {
      if (serial !== requestSerial || !panel.isConnected) return;
      lastStats = stats;
      renderStats(panel, stats);
    });
  };

  return {
    id: "market-volume-display",
    nameZh: "市场交易量与均价",
    nameEn: "Market Volume & Avg Price",
    descriptionZh: "经典紧凑交易量面板：1d/3d/5d 交易量、买卖量、min/max 及可配置均价/中位列",
    descriptionEn: "Classic compact market volume widget with 1d/3d/5d volume, B/S, min/max, and column selector",
    category: "market",
    defaultEnabled: true,
    routes: ["market"],

    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        "market-volume-display",
        `#${PANEL_ID}{position:absolute;left:calc(100% + 42px);bottom:0;z-index:40;padding:6px 10px;border-color:var(--mwi-px-border,#9dbbff);box-shadow:var(--mwi-px-shadow-card);font-size:12.5px;line-height:1.35;cursor:grab;user-select:none;white-space:nowrap}
#${PANEL_ID} .mwi-lite-vol-gear{position:absolute;top:4px;left:6px;background:none;border:none;color:var(--mwi-px-sub,#9dbbff);cursor:pointer;font-size:13px;padding:1px 2px;line-height:1}#${PANEL_ID} .mwi-lite-vol-gear:hover{color:#fff}
#${PANEL_ID} .mwi-lite-vol-status{display:block;color:var(--mwi-px-sub,#9dbbff);font-size:11px;padding:18px 8px 4px 18px}#${PANEL_ID} .mwi-lite-vol-tbl{border-collapse:collapse;font-size:12.5px}
#${PANEL_ID} .mwi-lite-vol-tbl th{color:var(--mwi-px-sub,#9dbbff);font-size:11px;font-weight:700;text-align:center;border-bottom:1px solid #293e7a;padding:0 6px 3px}#${PANEL_ID} .mwi-lite-vol-tbl td{text-align:center;padding:1px 6px}
#${PANEL_ID} .mwi-lite-vol-tbl th:nth-child(2),#${PANEL_ID} .mwi-lite-vol-tbl td:nth-child(2){padding-left:0}#${PANEL_ID} .mwi-lite-vol-tbl th:last-child,#${PANEL_ID} .mwi-lite-vol-tbl td:last-child{padding-right:0}
#${PANEL_ID} .mwi-lite-vol-corner{width:24px;min-width:24px;padding:0 0 3px!important}#${PANEL_ID} .mwi-lite-vol-day{padding:1px 8px 1px 0!important;text-align:left!important;font-weight:800;color:var(--mwi-px-gold,#fde047)}
#${PANEL_ID} .mwi-lite-vol-menu{position:absolute;top:26px;left:2px;z-index:10001;min-width:122px;padding:6px 8px;border-color:var(--mwi-px-border-bright,#d5e5ff);color:#f1f5f9;font-size:11.5px;line-height:1.35;text-align:left;cursor:default}
#${PANEL_ID} .mwi-lite-vol-opt{display:flex;align-items:center;gap:6px;min-height:22px;white-space:nowrap;cursor:pointer}#${PANEL_ID} .mwi-lite-vol-opt input{margin:0;accent-color:#4ade80}`
      );
      return () => {
        requestSerial++;
        closeMenu();
        unregStyle?.();
        unregStyle = null;
        removeByIds(PANEL_ID);
        lastItemKey = "";
        lastStats = null;
        ctx = null;
      };
    },

    onDom() {
      syncDom();
    },
  };
}
