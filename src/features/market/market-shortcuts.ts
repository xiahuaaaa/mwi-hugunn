// Credit: Market shortcuts bar & storage schema compatible with Sunny's MWI 增强 (Foreversunny, https://greasyfork.org/scripts/577171, MIT License).
import { createEl, resolveSpriteBase } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import {
  canEnhanceItem, createOutsideDismiss, findMarketplaceHost, findVisibleMarketPanel,
  formatMarketItemLabel, makeClickBtn, readMarketDetailView, removeByIds, renderSpriteIcon,
} from "./market-dom";

const SHORTCUTS_STORAGE_KEY = "sunnyMwi_market_shortcuts_v1";
const BAR_ID = "mwi-lite-market-shortcuts-bar";
const JUMP_BAR_ID = "mwi-lite-enh-jump-bar";
const PIN_BTN_ID = "mwi-lite-market-pin-btn";
const SETTINGS_POPOVER_ID = "mwi-lite-market-shortcuts-popover";
const ENH_LEVELS = [0, 5, 7, 8, 10, 12] as const;
const ITEM_HRID_RE = /^\/items\/[a-z0-9_]+$/;

interface ShortcutItem { itemHrid: string; level: number | null; }
interface ShortcutsState { limit: number; pinned: ShortcutItem[]; recent: ShortcutItem[]; }

const itemKey = (item: ShortcutItem): string => `${item.itemHrid}:${item.level === null ? "all" : item.level}`;

function sanitizeList(raw: unknown, allowNullLevel: boolean): ShortcutItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: ShortcutItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const { itemHrid, level } = entry as { itemHrid?: unknown; level?: unknown };
    if (typeof itemHrid !== "string" || !ITEM_HRID_RE.test(itemHrid)) continue;
    if (level === null && !allowNullLevel) continue;
    if (level !== null && (typeof level !== "number" || !Number.isSafeInteger(level) || level < 0 || level > 20)) continue;
    const normalized: ShortcutItem = { itemHrid, level };
    const k = itemKey(normalized);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(normalized);
    }
  }
  return out;
}

function loadState(): ShortcutsState {
  try {
    const raw = window.localStorage.getItem(SHORTCUTS_STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      const limit = typeof p?.limit === "number" && Number.isInteger(p.limit) && p.limit >= 1 && p.limit <= 50 ? p.limit : 10;
      return { limit, pinned: sanitizeList(p?.pinned, true), recent: sanitizeList(p?.recent, false).slice(0, 50) };
    }
  } catch {}
  return { limit: 10, pinned: [], recent: [] };
}

function saveState(state: ShortcutsState): void {
  try {
    window.localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function createMarketShortcutsModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let state: ShortcutsState = loadState();
  let lastRenderSig = "";
  let settingsBtnRef: HTMLButtonElement | null = null;
  let popoverEl: HTMLFormElement | null = null;

  const openItemAtLevel = (itemHrid: string, level: number): boolean => {
    const core = ctx?.gameData.getReactGameCore() || ctx?.gameData.getReactGameCore(true);
    const fn = core?.handleGoToMarketplace || core?.goToMarketplace || core?.openMarketplace;
    if (typeof fn === "function") {
      fn.call(core, itemHrid, level);
      return true;
    }
    const panel = findVisibleMarketPanel(ctx);
    const host = panel ? findMarketplaceHost(panel) : null;
    if (host) {
      host.handleViewOrderBook(itemHrid, level);
      return true;
    }
    return false;
  };

  const openItemAllLevels = (itemHrid: string): boolean => {
    const panel = findVisibleMarketPanel(ctx);
    const host = panel ? findMarketplaceHost(panel) : null;
    if (host) {
      host.handleViewItemSummary(itemHrid);
      return true;
    }
    return openItemAtLevel(itemHrid, 0);
  };

  const closeSettingsPopover = (refocus = false) => {
    popoverEl?.remove();
    popoverEl = null;
    if (settingsBtnRef) {
      settingsBtnRef.setAttribute("aria-expanded", "false");
      if (refocus) settingsBtnRef.focus();
    }
    dismiss.detach();
  };

  const dismiss = createOutsideDismiss(
    (t) => Boolean(popoverEl?.contains(t) || settingsBtnRef?.contains(t)),
    (fromEsc) => closeSettingsPopover(fromEsc),
    true
  );

  const openSettingsPopover = () => {
    if (!ctx) return;
    if (popoverEl) return closeSettingsPopover(true);
    const t = ctx.i18n.t;
    const limitInput = createEl("input", { type: "number", className: "mwi-px-input", min: "1", max: "50", step: "1", required: true, value: String(state.limit) });
    const form = createEl(
      "form",
      { id: SETTINGS_POPOVER_ID, className: "mwi-px-panel", "data-mwi-lite": "1", role: "dialog" },
      createEl("strong", { textContent: t("市场快捷栏设置", "Market Shortcut Settings") }),
      createEl("label", { className: "mwi-lite-ms-pop-row" }, createEl("span", { textContent: t("显示物品数量", "Items to display") }), limitInput),
      createEl("div", { className: "mwi-lite-ms-pop-hint", textContent: t("固定与最近共用此上限（1–50）。", "Pinned and recent share this limit (1–50).") }),
      createEl(
        "div",
        { className: "mwi-lite-ms-pop-actions" },
        makeClickBtn("mwi-px-btn", t("清空最近", "Clear Recent"), () => {
          state = { ...state, recent: [] };
          saveState(state);
          lastRenderSig = "";
          syncDom();
        }),
        makeClickBtn("mwi-px-btn", t("关闭", "Close"), () => closeSettingsPopover(true)),
        createEl("button", { type: "submit", className: "mwi-px-btn mwi-px-btn-green primary", textContent: t("应用", "Apply") })
      )
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!limitInput.checkValidity()) return limitInput.reportValidity();
      state = { ...state, limit: Math.max(1, Math.min(50, Math.trunc(limitInput.valueAsNumber || 10))) };
      saveState(state);
      lastRenderSig = "";
      closeSettingsPopover(true);
      syncDom();
    });
    document.body.appendChild(form);
    popoverEl = form;
    settingsBtnRef?.setAttribute("aria-expanded", "true");
    dismiss.attach();
    if (settingsBtnRef) {
      const b = settingsBtnRef.getBoundingClientRect();
      const p = form.getBoundingClientRect();
      const vw = window.innerWidth || document.documentElement.clientWidth;
      const vh = window.innerHeight || document.documentElement.clientHeight;
      form.style.left = `${Math.max(8, Math.min(b.right - p.width, vw - p.width - 8))}px`;
      form.style.top = `${b.bottom + p.height + 8 <= vh - 8 ? b.bottom + 8 : Math.max(8, b.top - p.height - 8)}px`;
    }
    limitInput.focus();
  };

  const recordRecent = (item: ShortcutItem) => {
    if (item.level === null) return;
    const k = itemKey(item);
    if (state.recent[0] && itemKey(state.recent[0]) === k) return;
    state = { ...state, recent: [item, ...state.recent.filter((x) => itemKey(x) !== k)].slice(0, 50) };
    saveState(state);
  };

  const isPinned = (item: ShortcutItem): boolean => state.pinned.some((x) => itemKey(x) === itemKey(item));

  const createShortcutButton = (item: ShortcutItem, kind: "pinned" | "recent", activeKey: string | null, spriteBase: string): HTMLButtonElement => {
    const isActive = activeKey === itemKey(item);
    const title = `${kind === "pinned" ? ctx?.i18n.t("固定", "Pinned") : ctx?.i18n.t("最近查看", "Recently viewed")} · ${formatMarketItemLabel(ctx, item.itemHrid, item.level)}`;
    const badgeHtml =
      item.level === null || canEnhanceItem(ctx, item.itemHrid)
        ? `<span class="mwi-lite-ms-badge">${item.level === null ? ctx?.i18n.t("全", "All") || "All" : `+${item.level}`}</span>`
        : "";
    return makeClickBtn(
      `mwi-lite-ms-item ${kind === "pinned" ? "is-pinned" : "is-recent"}${isActive ? " is-active" : ""}`,
      "",
      (btn) => {
        if (btn.disabled) return;
        btn.disabled = true;
        closeSettingsPopover(false);
        try {
          if (item.level === null) openItemAllLevels(item.itemHrid);
          else openItemAtLevel(item.itemHrid, item.level);
        } finally {
          btn.disabled = false;
        }
      },
      { "aria-pressed": String(isActive), title, "aria-label": title, innerHTML: `${renderSpriteIcon(spriteBase, item.itemHrid, 24)}${badgeHtml}` }
    );
  };

  const syncDom = () => {
    if (!ctx) return;
    const panel = findVisibleMarketPanel(ctx);
    if (!panel) {
      closeSettingsPopover(false);
      removeByIds(BAR_ID, JUMP_BAR_ID, PIN_BTN_ID);
      lastRenderSig = "";
      return;
    }

    const { isSummary: isSummaryView, curItem } = readMarketDetailView(panel);
    const activeDesc: ShortcutItem | null = curItem ? { itemHrid: curItem.itemHrid, level: isSummaryView ? null : curItem.level } : null;
    const activeKey = activeDesc ? itemKey(activeDesc) : null;
    if (popoverEl && activeKey && !lastRenderSig.endsWith(`|${activeKey}`)) closeSettingsPopover(false);
    if (activeDesc && !isSummaryView) recordRecent(activeDesc);

    let bar = document.getElementById(BAR_ID);
    if (!bar) {
      settingsBtnRef = makeClickBtn("mwi-lite-ms-item mwi-lite-ms-gear", "⚙", openSettingsPopover, {
        title: ctx.i18n.t("市场快捷栏设置", "Market Shortcut Settings"),
        "aria-expanded": "false",
      });
      bar = createEl("div", { id: BAR_ID, "data-mwi-lite": "1", role: "toolbar" }, createEl("div", { className: "mwi-lite-ms-inner" }, createEl("div", { className: "mwi-lite-ms-scroll" }, createEl("div", { className: "mwi-lite-ms-items" })), settingsBtnRef));
    }
    if (!bar.isConnected || !panel.contains(bar)) {
      const titleEl = panel.querySelector('[class*="MarketplacePanel_title"]');
      const hostParent = titleEl?.parentElement || panel;
      hostParent.insertBefore(bar, titleEl?.nextElementSibling ?? hostParent.firstChild);
    }

    const pinnedShown = state.pinned.slice(0, state.limit);
    const pinnedSet = new Set(pinnedShown.map(itemKey));
    const recentShown = state.recent.filter((r) => !pinnedSet.has(itemKey(r))).slice(0, state.limit - pinnedShown.length);
    const sig = `${state.limit}|${pinnedShown.map(itemKey).join(",")}|${recentShown.map(itemKey).join(",")}|${activeKey || ""}`;
    if (sig !== lastRenderSig) {
      lastRenderSig = sig;
      const itemsHost = bar.querySelector(".mwi-lite-ms-items");
      if (itemsHost) {
        const spriteBase = resolveSpriteBase();
        const nodes: Node[] = pinnedShown.map((p) => createShortcutButton(p, "pinned", activeKey, spriteBase));
        if (pinnedShown.length && recentShown.length) nodes.push(createEl("span", { className: "mwi-lite-ms-sep", role: "separator" }));
        for (const r of recentShown) nodes.push(createShortcutButton(r, "recent", activeKey, spriteBase));
        itemsHost.replaceChildren(...nodes);
      }
    }

    if (!curItem || !activeDesc) return removeByIds(JUMP_BAR_ID, PIN_BTN_ID);
    if (!curItem.el.style.position) curItem.el.style.position = "relative";
    curItem.el.classList.add("mwi-lite-current-item-host");

    let pinBtn = document.getElementById(PIN_BTN_ID) as HTMLButtonElement | null;
    if (!pinBtn) pinBtn = createEl("button", { id: PIN_BTN_ID, type: "button", className: "mwi-px-btn", "data-mwi-lite": "1", textContent: "📌" });
    if (pinBtn.parentElement !== curItem.el) curItem.el.appendChild(pinBtn);
    const pinnedNow = isPinned(activeDesc);
    const descName = formatMarketItemLabel(ctx, activeDesc.itemHrid, activeDesc.level);
    pinBtn.classList.toggle("is-pinned", pinnedNow);
    pinBtn.classList.toggle("mwi-px-btn-gold", pinnedNow);
    pinBtn.setAttribute("aria-pressed", String(pinnedNow));
    pinBtn.title = pinnedNow ? ctx.i18n.t(`取消固定「${descName}」`, `Unpin ${descName}`) : ctx.i18n.t(`固定「${descName}」`, `Pin ${descName}`);
    pinBtn.onclick = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const k = itemKey(activeDesc);
      state = { ...state, pinned: isPinned(activeDesc) ? state.pinned.filter((x) => itemKey(x) !== k) : [activeDesc, ...state.pinned] };
      saveState(state);
      lastRenderSig = "";
      syncDom();
    };

    if (!canEnhanceItem(ctx, curItem.itemHrid)) return removeByIds(JUMP_BAR_ID);
    let jumpBar = document.getElementById(JUMP_BAR_ID);
    if (!jumpBar) {
      jumpBar = createEl(
        "div",
        { id: JUMP_BAR_ID, "data-mwi-lite": "1" },
        ...ENH_LEVELS.map((lv) =>
          makeClickBtn("mwi-px-btn mwi-lite-enh-btn", String(lv), (btn) => {
            const hrid = jumpBar?.dataset.itemHrid;
            if (!hrid || btn.disabled) return;
            btn.disabled = true;
            try {
              openItemAtLevel(hrid, lv);
            } finally {
              btn.disabled = false;
            }
          }, { dataset: { level: String(lv) } })
        )
      );
    }
    if (jumpBar.parentElement !== curItem.el) curItem.el.appendChild(jumpBar);
    jumpBar.dataset.itemHrid = curItem.itemHrid;
    jumpBar.querySelectorAll<HTMLButtonElement>(".mwi-lite-enh-btn").forEach((b) => {
      const lv = Number(b.dataset.level);
      const active = !isSummaryView && curItem.level === lv;
      b.classList.toggle("is-active", active);
      b.classList.toggle("mwi-px-btn-gold", active);
      b.title = ctx!.i18n.t(`市场跳转到 +${lv}`, `Open market at +${lv}`);
    });
  };

  return {
    id: "market-shortcuts-nav",
    nameZh: "市场快捷导航与强化档位跳转",
    nameEn: "Market Shortcuts & Enhancement Jump Bar",
    descriptionZh: "市场顶部固定/最近物品快捷栏（兼容继承 Sunny 固定清单）及可强化装备 0/5/7/8/10/12 一键跳转",
    descriptionEn: "Top pinned/recent market shortcut bar (inherits Sunny pins) and 0/5/7/8/10/12 enhancement jump bar",
    category: "market",
    defaultEnabled: true,
    routes: ["market"],

    init(context) {
      ctx = context;
      state = loadState();
      unregStyle = ctx.addStyle(
        "market-shortcuts-nav",
        `#${BAR_ID}{display:flex;justify-content:center;align-items:center;width:100%;box-sizing:border-box;padding:8px;min-height:46px}
#${BAR_ID} .mwi-lite-ms-inner,#${BAR_ID} .mwi-lite-ms-items{display:flex;align-items:center;gap:8px}
#${BAR_ID} .mwi-lite-ms-inner{max-width:100%;min-width:0}#${BAR_ID} .mwi-lite-ms-scroll{overflow-x:auto;min-width:0;max-width:100%;scrollbar-width:thin;color-scheme:dark}
#${BAR_ID} .mwi-lite-ms-items{gap:5px;width:max-content;min-height:30px}#${BAR_ID} .mwi-lite-ms-sep{height:24px;width:1px;flex:0 0 1px;background:rgba(180,184,208,.4);margin:0 3px}
#${BAR_ID} .mwi-lite-ms-item{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex:0 0 30px;padding:2px;position:relative;border:1px solid var(--mwi-px-border,#9dbbff);background:var(--mwi-px-card-bg);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #293e7a;color:#f1f5f9;cursor:pointer;box-sizing:border-box}
#${BAR_ID} .mwi-lite-ms-item svg{display:block}#${BAR_ID} .mwi-lite-ms-item.is-pinned{border-color:var(--mwi-px-gold,#fde047);box-shadow:0 0 0 1px #070b16,inset 0 0 0 1px rgba(250,204,21,.45)}
#${BAR_ID} .mwi-lite-ms-item.is-active{background:var(--mwi-px-btn-bg);border-color:var(--mwi-px-border-bright,#d5e5ff)}
#${BAR_ID} .mwi-lite-ms-badge{position:absolute;top:0;left:1px;z-index:1;color:#fde047;font-size:11px;font-weight:800;line-height:13px;pointer-events:none;text-shadow:1px 1px 0 #070b16}
.mwi-lite-current-item-host{display:flex;align-items:center;justify-content:center;min-height:60px;position:relative}
#${JUMP_BAR_ID}{position:absolute;right:calc(100% + 6px);top:0;display:flex;align-items:center;gap:4px;z-index:8;white-space:nowrap}
#${JUMP_BAR_ID} .mwi-lite-enh-btn,#${PIN_BTN_ID}{width:28px;height:28px;min-width:28px;min-height:28px;padding:0;font-size:11.5px;font-weight:800}#${PIN_BTN_ID}{position:absolute;left:calc(100% + 4px);top:0;z-index:8}
#${SETTINGS_POPOVER_ID}{position:fixed;z-index:10002;width:240px;max-width:calc(100vw - 16px);display:flex;flex-direction:column;gap:10px;padding:12px;font-size:12px}
#${SETTINGS_POPOVER_ID} .mwi-lite-ms-pop-row{display:flex;align-items:center;justify-content:space-between;gap:8px}#${SETTINGS_POPOVER_ID} input[type="number"]{width:60px;padding:4px 5px}
#${SETTINGS_POPOVER_ID} .mwi-lite-ms-pop-hint{color:var(--mwi-px-sub,#9dbbff);line-height:1.45}#${SETTINGS_POPOVER_ID} .mwi-lite-ms-pop-actions{display:flex;justify-content:flex-end;gap:6px}
@media(max-width:760px){#${JUMP_BAR_ID}{gap:2px}#${JUMP_BAR_ID} .mwi-lite-enh-btn{width:22px;height:22px;min-width:22px;min-height:22px;font-size:11px}}`
      );
      return () => {
        closeSettingsPopover(false);
        unregStyle?.();
        unregStyle = null;
        lastRenderSig = "";
        settingsBtnRef = null;
        removeByIds(BAR_ID, JUMP_BAR_ID, PIN_BTN_ID);
        document.querySelectorAll(".mwi-lite-current-item-host").forEach((el) => el.classList.remove("mwi-lite-current-item-host"));
        ctx = null;
      };
    },

    onDom() {
      syncDom();
    },
  };
}
