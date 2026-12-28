import { createEl, escapeHtml, isFastVisible } from "../../core/dom-utils";
import { resolveTalismanModifierBilingualAliases } from "../../core/i18n";
import {
  DOM_SCOPE,
  type FeatureModule,
  type I18nAPI,
  type KernelContext,
} from "../../core/types";

export const TALISMAN_ROLLER_STORAGE_KEY = "talisman_roller_wishlist_v1";
export const MAX_WISHLIST_RULES = 40;
export const MAX_WISHLIST_STORAGE_BYTES = 2048;

export const SELECTORS = {
  panel: '[class*="TalismansPanel_talismansPanel"]',
  bagHeader: '[class*="TalismansPanel_bagHeader"]',
  sectionHeading: '[class*="TalismansPanel_sectionHeading"]',
  talismanGrid: '[class*="TalismansPanel_talismanGrid"]',
  talismanClickable: '[class*="Talisman_clickable"]',
  createModal: '[class*="TalismansPanel_createModal"]',
  createTypeDropdown: '[class*="TalismansPanel_createType"] [class*="Dropdown_dropdown"]',
  createConfirmBtn: '[class*="TalismansPanel_createFooter"] button[class*="Button_success"]',
  detailModal: '[class*="TalismanModal_talismanModal"]',
  modifierRow: '[class*="TalismanModal_modifierRow"]',
  modifierLabel: '[class*="TalismanModal_modifierLabel"]',
  modifierValue: '[class*="TalismanModal_value"]',
  destroyBtn: '[class*="TalismanModal_talismanModal"] button[class*="Button_warning"]',
  modalCloseBtn: '[class*="Modal_closeButton"]',
  modalOverlay: '.MuiModal-root, [class*="Modal_modal"], .mwi-px-modal-bg.open',
  hugunnModalOpen: ".mwi-px-modal-bg.open",
} as const;

const PANEL_BAR_CLASS = "mwi-lite-talisman-bar";
const MODAL_BANNER_CLASS = "mwi-lite-talisman-banner";
const FOCUS_TARGET_CLASS = "mwi-lite-tr-focus-target";
const KEEP_BTN_CLASS = "mwi-lite-tr-keep-btn";
const WISHLIST_MODAL_ID = "mwi-lite-talisman-wishlist-modal";
const STYLE_ID = "combat-talisman-roller";

const PICKER_OR_DROPDOWN_SELECTOR =
  '[class*="TalismansPanel_createType"], [role="combobox"], [role="listbox"], [role="option"], [class*="Dropdown_"]';

export interface ParsedTalismanModifier {
  rawLabel: string;
  name: string;
  grade: number;
  valueText: string;
}

export interface WishlistRule {
  keyword: string;
  minGrade: number;
}

export interface TalismanWishlistConfig {
  globalMinGrade: number; // 0 = Off, 1..6 = G1..G6
  rules: WishlistRule[];
}

export interface WishlistMatchReason {
  kind: "global" | "rule";
  modifier: ParsedTalismanModifier;
  rule?: WishlistRule;
}

export interface TalismanWishlistEvaluation {
  matched: boolean;
  reasons: WishlistMatchReason[];
}

export type TalismanRollerPhase =
  | "idle"
  | "panel"
  | "create_modal"
  | "detail_loading"
  | "detail_unparsed"
  | "detail_match"
  | "detail_junk";

export interface DetailModifierParseResult {
  modifiers: ParsedTalismanModifier[];
  nonEmptyRowCount: number;
  parsedCount: number;
  hasUnparsedRows: boolean;
}

export interface TalismanRollerState {
  phase: TalismanRollerPhase;
  panelEl: HTMLElement | null;
  bagHeaderEl: HTMLElement | null;
  createModalEl: HTMLElement | null;
  detailModalEl: HTMLElement | null;
  openCraftBtn: HTMLButtonElement | null;
  confirmCraftBtn: HTMLButtonElement | null;
  destroyBtn: HTMLButtonElement | null;
  closeBtn: HTMLButtonElement | null;
  modifiers: ParsedTalismanModifier[];
  evaluation: TalismanWishlistEvaluation;
}

export interface WishlistPresetOption {
  keyword: string;
  label: string;
  hrid?: string;
}

export const DEFAULT_WISHLIST_CONFIG: TalismanWishlistConfig = {
  globalMinGrade: 4,
  rules: [
    { keyword: "战斗稀有发现", minGrade: 3 },
    { keyword: "暴击率", minGrade: 3 },
    { keyword: "攻击速度", minGrade: 3 },
    { keyword: "经验", minGrade: 4 },
  ],
};

// Static bilingual alias pairs so CN/EN rules match seamlessly regardless of UI language
const BILINGUAL_ALIASES: ReadonlyArray<readonly string[]> = [
  ["战斗稀有发现", "combat rare find"],
  ["暴击率", "critical rate", "crit rate"],
  ["暴击伤害", "critical damage", "crit damage"],
  ["攻击速度", "attack speed"],
  ["施法速度", "cast speed"],
  ["经验", "experience"],
  ["战斗经验", "combat experience"],
  ["掉落数量", "drop quantity", "combat drop quantity"],
  ["稀有发现", "rare find"],
  ["生命偷取", "life steal"],
  ["物理伤害", "physical damage"],
  ["元素伤害", "elemental damage"],
  ["伤害", "damage"],
  ["护甲", "armor"],
  ["闪避", "evasion"],
  ["精准度", "命中", "accuracy"],
  ["效率", "efficiency"],
  ["速度", "speed"],
  ["饮品浓度", "drink concentration"],
  ["强化成功", "enhancing success"],
  ["精华发现", "essence find"],
  ["加工", "processing"],
  ["美食", "gourmet"],
];

const GRADE_RE = /\[\s*G(\d+)\s*\]/i;
const utf8Encoder = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;

export function getUtf8ByteLength(str: string): number {
  if (utf8Encoder) return utf8Encoder.encode(str).length;
  let bytes = 0;
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        bytes += 4;
        i += 1;
        continue;
      }
      bytes += 3;
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

function clampGrade(raw: unknown, allowZero: boolean, fallback: number): number {
  const n = Math.trunc(Number(raw));
  if (!Number.isFinite(n)) return fallback;
  if (allowZero && n <= 0) return 0;
  return Math.max(allowZero ? 0 : 1, Math.min(6, n));
}

export function parseTalismanModifierRow(
  labelText: string | null | undefined,
  valueText = ""
): ParsedTalismanModifier | null {
  const rawLabel = String(labelText ?? "").trim();
  if (!rawLabel) return null;
  const match = rawLabel.match(GRADE_RE);
  if (!match) return null;
  const grade = Number.parseInt(match[1], 10);
  if (!Number.isFinite(grade) || grade < 1 || grade > 9) return null;
  const name = rawLabel
    .replace(GRADE_RE, "")
    .trim()
    .replace(/^✦\s*/, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!name) return null;
  return {
    rawLabel,
    name,
    grade,
    valueText: String(valueText ?? "").trim(),
  };
}

export function cloneWishlistConfig(cfg: TalismanWishlistConfig): TalismanWishlistConfig {
  return {
    globalMinGrade: cfg.globalMinGrade,
    rules: cfg.rules.map((r) => ({ keyword: r.keyword, minGrade: r.minGrade })),
  };
}

export function normalizeWishlistConfig(raw: unknown): TalismanWishlistConfig {
  if (!raw || typeof raw !== "object") {
    return cloneWishlistConfig(DEFAULT_WISHLIST_CONFIG);
  }
  const obj = raw as Record<string, unknown>;
  const globalMinGrade = clampGrade(obj.globalMinGrade, true, DEFAULT_WISHLIST_CONFIG.globalMinGrade);
  const rawRules = Array.isArray(obj.rules) ? obj.rules : DEFAULT_WISHLIST_CONFIG.rules;
  const rules: WishlistRule[] = [];
  const seen = new Set<string>();

  for (const item of rawRules) {
    if (rules.length >= MAX_WISHLIST_RULES) break;
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const keyword = String(rec.keyword ?? "").trim().slice(0, 48);
    if (!keyword) continue;
    const normKey = keyword.toLowerCase();
    if (seen.has(normKey)) continue;
    seen.add(normKey);
    const minGrade = clampGrade(rec.minGrade, false, 3);
    rules.push({ keyword, minGrade });
  }

  // Enforce < 2 KB UTF-8 storage budget defensively
  const cfg: TalismanWishlistConfig = { globalMinGrade, rules };
  while (cfg.rules.length > 0 && getUtf8ByteLength(JSON.stringify(cfg)) > MAX_WISHLIST_STORAGE_BYTES) {
    cfg.rules.pop();
  }
  return cfg;
}

function expandKeywordTerms(keyword: string): string[] {
  const norm = keyword.trim().toLowerCase();
  if (!norm) return [];
  const terms = new Set<string>([norm]);
  for (const alias of resolveTalismanModifierBilingualAliases(keyword)) {
    terms.add(alias);
  }
  for (const group of BILINGUAL_ALIASES) {
    if (group.some((alias) => terms.has(alias))) {
      for (const alias of group) terms.add(alias);
    }
  }
  return Array.from(terms);
}

export function evaluateTalismanWishlist(
  modifiers: readonly ParsedTalismanModifier[],
  config: TalismanWishlistConfig
): TalismanWishlistEvaluation {
  const reasons: WishlistMatchReason[] = [];
  if (!Array.isArray(modifiers) || modifiers.length === 0) {
    return { matched: false, reasons };
  }

  const globalMin = clampGrade(config?.globalMinGrade, true, 0);
  const rules = Array.isArray(config?.rules) ? config.rules : [];

  for (const mod of modifiers) {
    if (!mod || !Number.isFinite(mod.grade)) continue;

    if (globalMin > 0 && mod.grade >= globalMin) {
      reasons.push({ kind: "global", modifier: mod });
      continue;
    }

    const modNameLower = mod.name.toLowerCase();
    const rawLower = mod.rawLabel.toLowerCase();
    for (const rule of rules) {
      if (!rule?.keyword || mod.grade < rule.minGrade) continue;
      const terms = expandKeywordTerms(rule.keyword);
      if (terms.some((term) => modNameLower.includes(term) || rawLower.includes(term))) {
        reasons.push({ kind: "rule", modifier: mod, rule });
        break;
      }
    }
  }

  return {
    matched: reasons.length > 0,
    reasons,
  };
}

export function getWishlistPresetOptions(
  clientData: any,
  i18n?: Pick<I18nAPI, "getName" | "isZh"> & Partial<Pick<I18nAPI, "getTalismanModifierName">>
): WishlistPresetOption[] {
  const out: WishlistPresetOption[] = [];
  const seen = new Set<string>();
  const map = clientData?.talismanModifierDetailMap;
  const isZh = i18n ? i18n.isZh() : true;

  if (map && typeof map === "object") {
    for (const [hrid, detail] of Object.entries<any>(map)) {
      if (!detail || typeof detail !== "object") continue;
      const localized =
        typeof i18n?.getTalismanModifierName === "function"
          ? i18n.getTalismanModifierName(hrid, detail)
          : i18n?.getName?.(hrid, "talismanModifierNames") || "";
      const fallbackName =
        typeof detail.name === "string"
          ? detail.name
          : hrid.replace("/talisman_modifiers/", "").replace(/_/g, " ");
      const label = (localized || fallbackName).trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ keyword: label, label, hrid });
    }
  }

  if (out.length === 0) {
    const defaults: Array<[string, string]> = [
      ["战斗稀有发现", "Combat Rare Find"],
      ["暴击率", "Critical Rate"],
      ["暴击伤害", "Critical Damage"],
      ["攻击速度", "Attack Speed"],
      ["施法速度", "Cast Speed"],
      ["经验", "Experience"],
      ["生命偷取", "Life Steal"],
      ["饮品浓度", "Drink Concentration"],
    ];
    for (const [zh, en] of defaults) {
      const label = isZh ? zh : en;
      out.push({ keyword: label, label });
    }
  }

  if (out.length > 1) {
    const locale = isZh ? "zh-CN" : "en";
    const collator =
      typeof Intl !== "undefined" && typeof Intl.Collator === "function"
        ? new Intl.Collator(locale, { numeric: true, sensitivity: "base" })
        : null;
    out.sort((a, b) => (collator ? collator.compare(a.label, b.label) : a.label.localeCompare(b.label, locale)));
  }

  return out;
}

export function isEditableElement(el: Element | null | undefined): boolean {
  if (!el) return false;
  const tag = (el.tagName || "").toUpperCase();
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  const h = el as HTMLElement;
  if (h.isContentEditable) return true;
  if (typeof h.getAttribute === "function") {
    const ce = h.getAttribute("contenteditable");
    if (ce === "" || ce === "true" || ce === "plaintext-only") return true;
  }
  if (typeof h.closest === "function" && h.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]')) {
    return true;
  }
  return false;
}

export function isPickerOrDropdownElement(el: Element | null | undefined): boolean {
  if (!el || typeof el.closest !== "function") return false;
  return Boolean(el.closest(PICKER_OR_DROPDOWN_SELECTOR));
}

function addClassCompat(el: Element | null | undefined, cls: string): void {
  if (!el) return;
  if (el.classList && typeof el.classList.add === "function") {
    el.classList.add(cls);
    return;
  }
  const h = el as HTMLElement;
  const cur = typeof h.className === "string" ? h.className : "";
  const parts = cur.split(/\s+/).filter(Boolean);
  if (!parts.includes(cls)) {
    parts.push(cls);
    h.className = parts.join(" ");
  }
}

function removeClassCompat(el: Element | null | undefined, cls: string): void {
  if (!el) return;
  if (el.classList && typeof el.classList.remove === "function") {
    el.classList.remove(cls);
    return;
  }
  const h = el as HTMLElement;
  const cur = typeof h.className === "string" ? h.className : "";
  const parts = cur.split(/\s+/).filter((p) => p && p !== cls);
  h.className = parts.join(" ");
}

function safeFocus(el: HTMLElement | null | undefined): boolean {
  if (!el || typeof el.focus !== "function") return false;
  try {
    el.focus({ preventScroll: true });
    return true;
  } catch {
    try {
      el.focus();
      return true;
    } catch {
      return false;
    }
  }
}

function safeBlur(el: HTMLElement | null | undefined): void {
  if (!el || typeof el.blur !== "function") return;
  try {
    el.blur();
  } catch {
    // ignore
  }
}

export function isNativeButtonDisabled(btn: Element | null | undefined): boolean {
  if (!btn) return true;
  const b = btn as HTMLButtonElement;
  if (b.disabled === true) return true;
  if (typeof b.getAttribute === "function") {
    if (b.getAttribute("disabled") !== null) return true;
    if (b.getAttribute("aria-disabled") === "true") return true;
  }
  const cls = typeof b.className === "string" ? b.className : "";
  if (cls.includes("Button_disabled")) return true;
  return false;
}

function findVisibleElement(root: Document | Element, selector: string): HTMLElement | null {
  const els = root.querySelectorAll(selector);
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    if (isFastVisible(el)) return el;
  }
  return null;
}

function findLastVisibleElement(root: Document | Element, selector: string): HTMLElement | null {
  const els = root.querySelectorAll(selector);
  for (let i = els.length - 1; i >= 0; i--) {
    const el = els[i];
    if (isFastVisible(el)) return el;
  }
  return null;
}

function findNativeOpenCraftButton(bagHeader: HTMLElement | null): HTMLButtonElement | null {
  if (!bagHeader) return null;
  const btns = bagHeader.querySelectorAll("button");
  for (let i = 0; i < btns.length; i++) {
    const btn = btns[i] as HTMLButtonElement;
    if (btn.closest("[data-mwi-lite]")) continue;
    if (isFastVisible(btn)) return btn;
  }
  return null;
}

function findModalCloseButton(doc: Document, modalEl: HTMLElement | null): HTMLButtonElement | null {
  if (modalEl) {
    const inModal = findLastVisibleElement(modalEl, SELECTORS.modalCloseBtn);
    if (inModal) return inModal as HTMLButtonElement;
    const container = modalEl.closest('[class*="Modal_modalContainer"], [class*="Modal_modal"], .MuiModal-root');
    if (container) {
      const inContainer = findLastVisibleElement(container, SELECTORS.modalCloseBtn);
      if (inContainer) return inContainer as HTMLButtonElement;
    }
  }
  const anyClose = findLastVisibleElement(doc, SELECTORS.modalCloseBtn);
  return anyClose as HTMLButtonElement | null;
}

export function parseDetailModalModifiersDetailed(
  detailModalEl: Element | null
): DetailModifierParseResult {
  if (!detailModalEl) {
    return { modifiers: [], nonEmptyRowCount: 0, parsedCount: 0, hasUnparsedRows: false };
  }
  const rows = detailModalEl.querySelectorAll(SELECTORS.modifierRow);
  const modifiers: ParsedTalismanModifier[] = [];
  let nonEmptyRowCount = 0;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const labelEl = row.querySelector(SELECTORS.modifierLabel);
    const valEl = row.querySelector(SELECTORS.modifierValue);
    const labelText = (labelEl?.textContent || row.textContent || "").trim();
    const valueText = (valEl?.textContent || "").trim();
    if (!labelText && !valueText) continue;
    nonEmptyRowCount += 1;
    const parsed = parseTalismanModifierRow(labelText, valueText);
    if (parsed) modifiers.push(parsed);
  }
  const parsedCount = modifiers.length;
  return {
    modifiers,
    nonEmptyRowCount,
    parsedCount,
    hasUnparsedRows: parsedCount < nonEmptyRowCount,
  };
}

export function parseDetailModalModifiers(detailModalEl: Element | null): ParsedTalismanModifier[] {
  return parseDetailModalModifiersDetailed(detailModalEl).modifiers;
}

export function resolveTalismanRollerState(
  doc: Document,
  config: TalismanWishlistConfig
): TalismanRollerState {
  const panelEl = findVisibleElement(doc, SELECTORS.panel);
  const bagHeaderEl = panelEl ? findVisibleElement(panelEl, SELECTORS.bagHeader) : findVisibleElement(doc, SELECTORS.bagHeader);
  const createModalEl = findVisibleElement(doc, SELECTORS.createModal);
  const detailModalEl = findVisibleElement(doc, SELECTORS.detailModal);

  const openCraftBtn = findNativeOpenCraftButton(bagHeaderEl);
  const confirmCraftBtn = createModalEl
    ? (findVisibleElement(createModalEl, SELECTORS.createConfirmBtn) as HTMLButtonElement | null)
    : null;
  const destroyBtn = detailModalEl
    ? (findVisibleElement(detailModalEl, 'button[class*="Button_warning"]') as HTMLButtonElement | null)
    : null;
  const closeBtn =
    detailModalEl || createModalEl ? findModalCloseButton(doc, detailModalEl || createModalEl) : null;

  if (detailModalEl) {
    const { modifiers, hasUnparsedRows } = parseDetailModalModifiersDetailed(detailModalEl);
    if (modifiers.length === 0 || hasUnparsedRows) {
      const evaluation =
        modifiers.length > 0 ? evaluateTalismanWishlist(modifiers, config) : { matched: false, reasons: [] };
      return {
        phase: hasUnparsedRows ? "detail_unparsed" : "detail_loading",
        panelEl,
        bagHeaderEl,
        createModalEl,
        detailModalEl,
        openCraftBtn,
        confirmCraftBtn,
        destroyBtn,
        closeBtn,
        modifiers,
        evaluation,
      };
    }
    const evaluation = evaluateTalismanWishlist(modifiers, config);
    return {
      phase: evaluation.matched ? "detail_match" : "detail_junk",
      panelEl,
      bagHeaderEl,
      createModalEl,
      detailModalEl,
      openCraftBtn,
      confirmCraftBtn,
      destroyBtn,
      closeBtn,
      modifiers,
      evaluation,
    };
  }

  if (createModalEl) {
    return {
      phase: "create_modal",
      panelEl,
      bagHeaderEl,
      createModalEl,
      detailModalEl: null,
      openCraftBtn,
      confirmCraftBtn,
      destroyBtn: null,
      closeBtn,
      modifiers: [],
      evaluation: { matched: false, reasons: [] },
    };
  }

  if (panelEl || bagHeaderEl) {
    // Prevent Space bleed-through when an unrelated game or Hugunn modal is open
    if (findVisibleElement(doc, SELECTORS.modalOverlay)) {
      return {
        phase: "idle",
        panelEl,
        bagHeaderEl,
        createModalEl: null,
        detailModalEl: null,
        openCraftBtn,
        confirmCraftBtn: null,
        destroyBtn: null,
        closeBtn: null,
        modifiers: [],
        evaluation: { matched: false, reasons: [] },
      };
    }
    return {
      phase: "panel",
      panelEl,
      bagHeaderEl,
      createModalEl: null,
      detailModalEl: null,
      openCraftBtn,
      confirmCraftBtn: null,
      destroyBtn: null,
      closeBtn: null,
      modifiers: [],
      evaluation: { matched: false, reasons: [] },
    };
  }

  return {
    phase: "idle",
    panelEl: null,
    bagHeaderEl: null,
    createModalEl: null,
    detailModalEl: null,
    openCraftBtn: null,
    confirmCraftBtn: null,
    destroyBtn: null,
    closeBtn: null,
    modifiers: [],
    evaluation: { matched: false, reasons: [] },
  };
}

function formatMatchSummary(evaluation: TalismanWishlistEvaluation): string {
  if (!evaluation.matched || evaluation.reasons.length === 0) return "";
  return evaluation.reasons
    .slice(0, 2)
    .map((r) => `${r.modifier.name}[G${r.modifier.grade}]`)
    .join(" · ");
}

export function createTalismanRollerModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let config: TalismanWishlistConfig = cloneWishlistConfig(DEFAULT_WISHLIST_CONFIG);
  let wishlistOpen = false;
  let pendingFocusHandle: number | ReturnType<typeof setTimeout> | null = null;
  let pendingFocusIsRaf = false;
  let actionLockUntil = 0;
  let craftedCreateEl: WeakRef<HTMLElement> | null = null;
  let lastCraftedEl: HTMLElement | null = null;
  let destroyedDetailEl: WeakRef<HTMLElement> | null = null;
  let lastDestroyedEl: HTMLElement | null = null;
  let lastTrackedModalRef: WeakRef<HTMLElement> | null = null;
  let lastTrackedModalEl: HTMLElement | null = null;
  let highlightedBtnRef: WeakRef<HTMLButtonElement> | null = null;
  let highlightedBtnEl: HTMLButtonElement | null = null;
  let mountedPanelBar = false;
  let mountedModalBanner = false;
  let activeKeydownTarget: EventTarget | null = null;

  const nowMs = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

  const cancelPendingFocusCheck = () => {
    if (pendingFocusHandle === null) return;
    if (pendingFocusIsRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(pendingFocusHandle as number);
    } else {
      clearTimeout(pendingFocusHandle as ReturnType<typeof setTimeout>);
    }
    pendingFocusHandle = null;
    pendingFocusIsRaf = false;
  };

  const getHighlightedBtn = (): HTMLButtonElement | null =>
    highlightedBtnRef ? (highlightedBtnRef.deref() ?? null) : highlightedBtnEl;

  const setFocusHighlight = (btn: HTMLButtonElement | null) => {
    const prev = getHighlightedBtn();
    if (prev && prev !== btn) {
      removeClassCompat(prev, FOCUS_TARGET_CLASS);
    }
    if (btn) {
      addClassCompat(btn, FOCUS_TARGET_CLASS);
      if (typeof WeakRef === "function") {
        highlightedBtnRef = new WeakRef(btn);
        highlightedBtnEl = null;
      } else {
        highlightedBtnEl = btn;
      }
    } else {
      highlightedBtnRef = null;
      highlightedBtnEl = null;
    }
  };

  const getLastTrackedModal = (): HTMLElement | null =>
    lastTrackedModalRef ? (lastTrackedModalRef.deref() ?? null) : lastTrackedModalEl;

  const setLastTrackedModal = (el: HTMLElement | null) => {
    if (!el) {
      lastTrackedModalRef = null;
      lastTrackedModalEl = null;
      return;
    }
    if (typeof WeakRef === "function") {
      lastTrackedModalRef = new WeakRef(el);
      lastTrackedModalEl = null;
    } else {
      lastTrackedModalEl = el;
    }
  };

  const hasCraftedModal = (el: HTMLElement): boolean => {
    const prev = craftedCreateEl ? craftedCreateEl.deref() : lastCraftedEl;
    return Boolean(prev && prev === el);
  };

  const markCraftedModal = (el: HTMLElement) => {
    if (typeof WeakRef === "function") {
      craftedCreateEl = new WeakRef(el);
    } else {
      lastCraftedEl = el;
    }
  };

  const hasDestroyedModal = (el: HTMLElement): boolean => {
    const prev = destroyedDetailEl ? destroyedDetailEl.deref() : lastDestroyedEl;
    return Boolean(prev && prev === el);
  };

  const markDestroyedModal = (el: HTMLElement) => {
    if (typeof WeakRef === "function") {
      destroyedDetailEl = new WeakRef(el);
    } else {
      lastDestroyedEl = el;
    }
  };

  const isActionLocked = () => nowMs() < actionLockUntil;

  const lockAction = (ms = 260) => {
    actionLockUntil = nowMs() + ms;
  };

  const isInWishlistOrHugunnModal = (el: Element | null | undefined): boolean => {
    if (!el || typeof el.closest !== "function") return false;
    return Boolean(el.closest(`#${WISHLIST_MODAL_ID}, ${SELECTORS.hugunnModalOpen}`));
  };

  const isInModalBanner = (el: Element | null | undefined): boolean => {
    if (!el || typeof el.closest !== "function") return false;
    return Boolean(el.closest(`.${MODAL_BANNER_CLASS}`));
  };

  const isInMwiLite = (el: Element | null | undefined): boolean => {
    if (!el || typeof el.closest !== "function") return false;
    return Boolean(el.closest("[data-mwi-lite]"));
  };

  const saveConfig = (next: TalismanWishlistConfig) => {
    config = normalizeWishlistConfig(next);
    ctx?.storage.set(TALISMAN_ROLLER_STORAGE_KEY, config);
    if (typeof document !== "undefined") {
      syncDom(document);
    }
  };

  const focusNativeTarget = (btn: HTMLButtonElement | null): boolean => {
    if (!btn || isNativeButtonDisabled(btn)) {
      setFocusHighlight(null);
      return false;
    }
    setFocusHighlight(btn);
    safeFocus(btn);
    return true;
  };

  const syncFocusTarget = (doc: Document, state: TalismanRollerState) => {
    if (!ctx) return;
    if (wishlistOpen || findVisibleElement(doc, SELECTORS.hugunnModalOpen)) {
      setFocusHighlight(null);
      return;
    }

    const activeEl = doc.activeElement as Element | null;

    if (
      state.phase === "detail_match" ||
      state.phase === "detail_unparsed" ||
      state.phase === "detail_loading"
    ) {
      // CRITICAL HARD BRAKE: never allow focus to remain on Destroy button
      setFocusHighlight(null);
      if (state.destroyBtn) {
        removeClassCompat(state.destroyBtn, FOCUS_TARGET_CLASS);
        if (activeEl === state.destroyBtn) {
          safeBlur(state.destroyBtn);
        }
      }
      if (!isEditableElement(activeEl) && !isInWishlistOrHugunnModal(activeEl)) {
        const keepBtn = state.detailModalEl?.querySelector(`.${KEEP_BTN_CLASS}`) as HTMLButtonElement | null;
        const safeTarget =
          keepBtn && !isNativeButtonDisabled(keepBtn)
            ? keepBtn
            : state.closeBtn && !isNativeButtonDisabled(state.closeBtn)
              ? state.closeBtn
              : null;
        if (safeTarget && doc.activeElement !== safeTarget) {
          safeFocus(safeTarget);
        }
      }
      return;
    }

    if (state.phase === "detail_junk") {
      if (
        !state.detailModalEl ||
        !state.destroyBtn ||
        isNativeButtonDisabled(state.destroyBtn) ||
        hasDestroyedModal(state.detailModalEl)
      ) {
        setFocusHighlight(null);
        return;
      }
      setFocusHighlight(state.destroyBtn);
      if (
        isEditableElement(activeEl) ||
        isInWishlistOrHugunnModal(activeEl) ||
        isInModalBanner(activeEl) ||
        isPickerOrDropdownElement(activeEl)
      ) {
        return;
      }
      if (activeEl !== state.destroyBtn) {
        safeFocus(state.destroyBtn);
      }
      return;
    }

    if (state.phase === "create_modal") {
      if (
        !state.createModalEl ||
        !state.confirmCraftBtn ||
        isNativeButtonDisabled(state.confirmCraftBtn) ||
        hasCraftedModal(state.createModalEl)
      ) {
        setFocusHighlight(null);
        return;
      }
      setFocusHighlight(state.confirmCraftBtn);
      if (
        isEditableElement(activeEl) ||
        isInWishlistOrHugunnModal(activeEl) ||
        isInModalBanner(activeEl) ||
        isPickerOrDropdownElement(activeEl)
      ) {
        return;
      }
      if (activeEl !== state.confirmCraftBtn) {
        safeFocus(state.confirmCraftBtn);
      }
      return;
    }

    if (state.phase === "panel") {
      if (!state.openCraftBtn || isNativeButtonDisabled(state.openCraftBtn)) {
        setFocusHighlight(null);
        return;
      }
      setFocusHighlight(state.openCraftBtn);
      if (isEditableElement(activeEl) || isInMwiLite(activeEl)) {
        return;
      }
      if (activeEl !== state.openCraftBtn) {
        safeFocus(state.openCraftBtn);
      }
      return;
    }

    setFocusHighlight(null);
  };

  const schedulePostMountFocusCheck = (doc: Document) => {
    cancelPendingFocusCheck();
    const run = () => {
      pendingFocusHandle = null;
      pendingFocusIsRaf = false;
      if (!ctx || wishlistOpen) return;
      const nextState = resolveTalismanRollerState(doc, config);
      syncFocusTarget(doc, nextState);
    };
    if (typeof requestAnimationFrame === "function") {
      pendingFocusIsRaf = true;
      pendingFocusHandle = requestAnimationFrame(run);
    } else {
      pendingFocusIsRaf = false;
      pendingFocusHandle = setTimeout(run, 0);
    }
  };

  const triggerKeepClose = (state: TalismanRollerState): boolean => {
    if (
      state.phase !== "detail_match" &&
      state.phase !== "detail_junk" &&
      state.phase !== "detail_loading" &&
      state.phase !== "detail_unparsed"
    ) {
      return false;
    }
    if (!state.closeBtn || isNativeButtonDisabled(state.closeBtn)) return false;
    // Pure client-side UI close (0 server actions)
    state.closeBtn.click();
    return true;
  };

  const triggerOpenCraftModal = (state: TalismanRollerState): boolean => {
    if (!state.openCraftBtn || isNativeButtonDisabled(state.openCraftBtn)) return false;
    // Pure client-side UI open (0 server actions); once Craft Modal mounts, syncDom focuses confirmCraftBtn
    state.openCraftBtn.click();
    return true;
  };

  const handlePrimaryActivateKey = (doc: Document, ke: KeyboardEvent, isSpace: boolean): boolean => {
    if (!ctx || wishlistOpen) return false;
    if (findVisibleElement(doc, SELECTORS.hugunnModalOpen)) return false;
    const state = resolveTalismanRollerState(doc, config);
    if (state.phase === "idle") return false;

    const activeEl = doc.activeElement as Element | null;
    const targetEl = ke.target as Element | null;

    if (
      state.phase === "detail_match" ||
      state.phase === "detail_loading" ||
      state.phase === "detail_unparsed"
    ) {
      // HARD BRAKE: blur Destroy if focused and block BOTH Space & Enter (even on key repeat)
      if (state.destroyBtn && (activeEl === state.destroyBtn || targetEl === state.destroyBtn)) {
        safeBlur(state.destroyBtn);
      }
      return true;
    }

    // Never allow key-repeat to auto-loop native button activation
    if (ke.repeat) {
      return true;
    }

    if (state.phase === "panel") {
      if (isInMwiLite(activeEl) || isInMwiLite(targetEl)) return false;
      if (!state.openCraftBtn || isNativeButtonDisabled(state.openCraftBtn)) return false;
      if (activeEl === state.openCraftBtn) {
        // Native passthrough: browser dispatches genuine isTrusted: true click to open Craft Modal
        return false;
      }
      // Focus drifted elsewhere (e.g. document.body): focus + open modal (pure client UI)
      focusNativeTarget(state.openCraftBtn);
      triggerOpenCraftModal(state);
      return true;
    }

    if (state.phase === "create_modal") {
      if (
        isPickerOrDropdownElement(activeEl) ||
        isPickerOrDropdownElement(targetEl) ||
        isInModalBanner(activeEl) ||
        isInModalBanner(targetEl)
      ) {
        return false;
      }
      if (
        !state.createModalEl ||
        !state.confirmCraftBtn ||
        isNativeButtonDisabled(state.confirmCraftBtn) ||
        isActionLocked() ||
        hasCraftedModal(state.createModalEl)
      ) {
        return true;
      }
      if (activeEl === state.confirmCraftBtn) {
        // Native passthrough: browser dispatches genuine isTrusted: true click to craft 1 talisman
        lockAction(300);
        markCraftedModal(state.createModalEl);
        return false;
      }
      // Focus drifted away from confirmCraftBtn: restore focus cleanly so next press fires natively
      focusNativeTarget(state.confirmCraftBtn);
      return isSpace || Boolean(targetEl && targetEl !== doc.body && targetEl !== doc.documentElement);
    }

    if (state.phase === "detail_junk") {
      if (
        isPickerOrDropdownElement(activeEl) ||
        isPickerOrDropdownElement(targetEl) ||
        isInModalBanner(activeEl) ||
        isInModalBanner(targetEl)
      ) {
        return false;
      }
      if (
        !state.detailModalEl ||
        !state.destroyBtn ||
        isNativeButtonDisabled(state.destroyBtn) ||
        isActionLocked() ||
        hasDestroyedModal(state.detailModalEl)
      ) {
        return true;
      }
      if (activeEl === state.destroyBtn) {
        // Native passthrough: browser dispatches genuine isTrusted: true click to destroy 1 junk talisman
        lockAction(350);
        markDestroyedModal(state.detailModalEl);
        return false;
      }
      // Focus drifted away from destroyBtn: restore focus cleanly so next press fires natively
      focusNativeTarget(state.destroyBtn);
      return true;
    }

    return false;
  };

  const handleKeepKey = (doc: Document): boolean => {
    if (!ctx || wishlistOpen) return false;
    if (findVisibleElement(doc, SELECTORS.hugunnModalOpen)) return false;
    const state = resolveTalismanRollerState(doc, config);
    if (
      state.phase === "detail_match" ||
      state.phase === "detail_junk" ||
      state.phase === "detail_loading" ||
      state.phase === "detail_unparsed"
    ) {
      triggerKeepClose(state);
      return true;
    }
    return false;
  };

  const onKeyDown = (e: Event) => {
    const ke = e as KeyboardEvent;
    if (!ctx || wishlistOpen) return;
    if (ke.isComposing) return;
    if (ke.ctrlKey || ke.altKey || ke.metaKey) return;

    const doc = typeof document !== "undefined" ? document : null;
    if (!doc) return;
    if (isEditableElement(doc.activeElement) || isEditableElement(ke.target as Element | null)) return;

    const isSpace = ke.code === "Space" || ke.key === " ";
    const isEnter = !isSpace && (ke.code === "Enter" || ke.key === "Enter");
    const isKeep = !isSpace && !isEnter && (ke.key === "k" || ke.key === "K" || ke.code === "KeyK");
    if (!isSpace && !isEnter && !isKeep) return;
    if (isKeep && ke.repeat) return;

    const shouldBlock = isKeep ? handleKeepKey(doc) : handlePrimaryActivateKey(doc, ke, isSpace);
    if (shouldBlock) {
      ke.preventDefault();
      ke.stopPropagation();
    }
  };

  const closeWishlistModal = (doc: Document) => {
    wishlistOpen = false;
    doc.getElementById(WISHLIST_MODAL_ID)?.remove();
    syncDom(doc);
  };

  const openWishlistModal = (doc: Document) => {
    if (!ctx) return;
    cancelPendingFocusCheck();
    setFocusHighlight(null);
    wishlistOpen = true;
    renderWishlistModal(doc);
  };

  const renderWishlistModal = (doc: Document) => {
    if (!ctx || !wishlistOpen) return;
    const { t } = ctx.i18n;
    doc.getElementById(WISHLIST_MODAL_ID)?.remove();

    const presetOptions = getWishlistPresetOptions(ctx.gameData?.getClientData?.(), ctx.i18n);
    const datalistId = "mwi-lite-talisman-mod-presets";

    const overlay = createEl("div", {
      id: WISHLIST_MODAL_ID,
      className: "mwi-px-modal-bg open mwi-lite-tr-modal-bg",
      "data-mwi-lite": "1",
    });

    const panel = createEl("div", {
      className: "mwi-px-panel mwi-lite-tr-modal",
      "data-mwi-lite": "1",
    });

    const head = createEl("div", { className: "mwi-px-head" });
    head.appendChild(
      createEl("span", {
        className: "mwi-lite-tr-modal-title",
        textContent: t("⚙ 符石愿望单设置", "⚙ Talisman Wishlist"),
      })
    );
    const closeBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn",
      textContent: "✕",
      onClick: () => closeWishlistModal(doc),
    });
    head.appendChild(closeBtn);
    panel.appendChild(head);

    const body = createEl("div", { className: "mwi-lite-tr-modal-body" });

    // Global Min Grade row
    const globalRow = createEl("div", { className: "mwi-lite-tr-row" });
    globalRow.appendChild(
      createEl("label", {
        className: "mwi-lite-tr-label",
        textContent: t("全局保底品阶（任意词条达到即锁定保留）", "Global Min Grade (any modifier >= grade locks Keep)"),
      })
    );
    const globalSelect = createEl("select", { className: "mwi-px-input mwi-lite-tr-select" }) as HTMLSelectElement;
    const gradeChoices: Array<[number, string]> = [
      [0, t("关闭", "Off")],
      [1, "G1+"],
      [2, "G2+"],
      [3, "G3+"],
      [4, "G4+"],
      [5, "G5+"],
      [6, "G6"],
    ];
    for (const [val, label] of gradeChoices) {
      const opt = createEl("option", { value: String(val), textContent: label }) as HTMLOptionElement;
      if (config.globalMinGrade === val) opt.selected = true;
      globalSelect.appendChild(opt);
    }
    globalSelect.addEventListener("change", () => {
      saveConfig({ ...config, globalMinGrade: Number(globalSelect.value) || 0 });
    });
    globalRow.appendChild(globalSelect);
    body.appendChild(globalRow);

    // Add rule form
    const addRow = createEl("div", { className: "mwi-lite-tr-add-row" });
    const keywordInput = createEl("input", {
      type: "text",
      className: "mwi-px-input mwi-lite-tr-input",
      placeholder: t("输入词条关键词（如 暴击率 / Rare Find）", "Modifier keyword (e.g. Critical Rate)"),
      list: datalistId,
      maxLength: 48,
    }) as HTMLInputElement;

    const datalist = createEl("datalist", { id: datalistId });
    for (const preset of presetOptions) {
      datalist.appendChild(createEl("option", { value: preset.keyword }));
    }

    const gradeSelect = createEl("select", { className: "mwi-px-input mwi-lite-tr-select" }) as HTMLSelectElement;
    for (let g = 1; g <= 6; g++) {
      const opt = createEl("option", { value: String(g), textContent: `>= G${g}` }) as HTMLOptionElement;
      if (g === 3) opt.selected = true;
      gradeSelect.appendChild(opt);
    }

    const addRule = () => {
      const kw = keywordInput.value.trim();
      if (!kw) return;
      const minGrade = clampGrade(gradeSelect.value, false, 3);
      const nextRules = config.rules.filter((r) => r.keyword.toLowerCase() !== kw.toLowerCase());
      nextRules.push({ keyword: kw, minGrade });
      saveConfig({ ...config, rules: nextRules });
      renderWishlistModal(doc);
    };

    const addBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn mwi-px-btn-green",
      textContent: t("+ 添加", "+ Add"),
      onClick: addRule,
    });
    keywordInput.addEventListener("keydown", (ev) => {
      if ((ev as KeyboardEvent).key === "Enter") {
        ev.preventDefault();
        addRule();
      }
    });

    addRow.append(keywordInput, datalist, gradeSelect, addBtn);
    body.appendChild(addRow);

    // Rules list
    const listWrap = createEl("div", { className: "mwi-lite-tr-rules" });
    if (config.rules.length === 0) {
      listWrap.appendChild(
        createEl("div", {
          className: "mwi-lite-tr-empty",
          textContent: t("暂无指定词条规则（仅生效全局保底品阶）", "No specific rules (only Global Min Grade applies)"),
        })
      );
    } else {
      for (const rule of config.rules) {
        const item = createEl("div", { className: "mwi-lite-tr-rule-item" });
        item.appendChild(
          createEl("span", {
            className: "mwi-lite-tr-rule-kw",
            innerHTML: `${escapeHtml(rule.keyword)} <strong class="mwi-lite-tr-grade">&gt;= G${rule.minGrade}</strong>`,
          })
        );
        const rmBtn = createEl("button", {
          type: "button",
          className: "mwi-px-btn mwi-px-btn-red mwi-lite-tr-rm",
          textContent: t("删", "Del"),
          onClick: () => {
            saveConfig({
              ...config,
              rules: config.rules.filter((r) => r.keyword !== rule.keyword),
            });
            renderWishlistModal(doc);
          },
        });
        item.appendChild(rmBtn);
        listWrap.appendChild(item);
      }
    }
    body.appendChild(listWrap);

    // Footer actions
    const footer = createEl("div", { className: "mwi-lite-tr-modal-foot" });
    footer.appendChild(
      createEl("button", {
        type: "button",
        className: "mwi-px-btn",
        textContent: t("恢复默认", "Reset Defaults"),
        onClick: () => {
          saveConfig(cloneWishlistConfig(DEFAULT_WISHLIST_CONFIG));
          renderWishlistModal(doc);
        },
      })
    );
    footer.appendChild(
      createEl("button", {
        type: "button",
        className: "mwi-px-btn mwi-px-btn-gold",
        textContent: t("完成", "Done"),
        onClick: () => closeWishlistModal(doc),
      })
    );
    body.appendChild(footer);

    panel.appendChild(body);
    overlay.appendChild(panel);
    overlay.addEventListener("click", (ev) => {
      if (ev.target === overlay) closeWishlistModal(doc);
    });

    (doc.body || doc.documentElement)?.appendChild(overlay);
  };

  const syncPanelBar = (doc: Document, state: TalismanRollerState) => {
    if (!ctx) return;
    if (state.phase === "idle" && !mountedPanelBar) return;
    const { t } = ctx.i18n;
    const existingBars = Array.from(doc.querySelectorAll<HTMLElement>(`.${PANEL_BAR_CLASS}`));

    if (!state.bagHeaderEl) {
      for (const bar of existingBars) bar.remove();
      mountedPanelBar = false;
      return;
    }

    const craftDisabled = !state.openCraftBtn || isNativeButtonDisabled(state.openCraftBtn);
    const sig = `panel|${craftDisabled ? 1 : 0}|${config.globalMinGrade}|${config.rules.length}|${ctx.i18n.getLang()}`;

    let bar = existingBars.find((el) => el.parentElement === state.bagHeaderEl) || null;
    for (const el of existingBars) {
      if (el !== bar) el.remove();
    }

    if (!bar) {
      bar = createEl("div", {
        className: PANEL_BAR_CLASS,
        "data-mwi-lite": "1",
      });
      state.bagHeaderEl.appendChild(bar);
    }
    mountedPanelBar = true;

    if (bar.dataset.mwiSig === sig) return;
    bar.dataset.mwiSig = sig;
    bar.textContent = "";

    const craftBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn mwi-px-btn-green mwi-lite-tr-primary",
      disabled: craftDisabled,
      textContent: t("🎲 制作符石 (Space / Enter)", "🎲 Craft (Space / Enter)"),
      onClick: () => {
        const cur = resolveTalismanRollerState(doc, config);
        if (cur.phase === "panel") {
          triggerOpenCraftModal(cur);
          schedulePostMountFocusCheck(doc);
        } else if (cur.phase === "create_modal") {
          focusNativeTarget(cur.confirmCraftBtn);
        }
      },
    });

    const typeBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn",
      disabled: craftDisabled,
      title: t("打开制作弹窗以切换符石类型", "Open Craft Modal to pick talisman type"),
      textContent: t("选类型", "Type"),
      onClick: () => {
        const cur = resolveTalismanRollerState(doc, config);
        triggerOpenCraftModal(cur);
      },
    });

    const wlLabel =
      config.globalMinGrade > 0
        ? t(`⚙ 愿望单 (G${config.globalMinGrade}+/${config.rules.length})`, `⚙ Wishlist (G${config.globalMinGrade}+/${config.rules.length})`)
        : t(`⚙ 愿望单 (${config.rules.length})`, `⚙ Wishlist (${config.rules.length})`);
    const wlBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn mwi-px-btn-gold",
      textContent: wlLabel,
      onClick: () => openWishlistModal(doc),
    });

    bar.append(craftBtn, typeBtn, wlBtn);
  };

  const syncModalBanner = (doc: Document, state: TalismanRollerState) => {
    if (!ctx) return;
    if (state.phase === "idle" && !mountedModalBanner) return;
    const { t } = ctx.i18n;
    const existingBanners = Array.from(doc.querySelectorAll<HTMLElement>(`.${MODAL_BANNER_CLASS}`));

    const targetModal = state.detailModalEl || state.createModalEl;
    if (!targetModal) {
      for (const b of existingBanners) b.remove();
      mountedModalBanner = false;
      return;
    }

    let banner = existingBanners.find((el) => el.parentElement === targetModal) || null;
    for (const el of existingBanners) {
      if (el !== banner) el.remove();
    }

    if (!banner) {
      banner = createEl("div", {
        className: MODAL_BANNER_CLASS,
        "data-mwi-lite": "1",
      });
      targetModal.insertBefore(banner, targetModal.firstChild);
    }
    mountedModalBanner = true;

    const matchSummary = formatMatchSummary(state.evaluation);
    const confirmDisabled = !state.confirmCraftBtn || isNativeButtonDisabled(state.confirmCraftBtn);
    const destroyDisabled = !state.destroyBtn || isNativeButtonDisabled(state.destroyBtn);
    const closeDisabled = !state.closeBtn || isNativeButtonDisabled(state.closeBtn);
    const sig = `${state.phase}|${matchSummary}|${confirmDisabled ? 1 : 0}|${destroyDisabled ? 1 : 0}|${closeDisabled ? 1 : 0}|${ctx.i18n.getLang()}`;

    if (banner.dataset.mwiSig === sig) return;
    banner.dataset.mwiSig = sig;
    banner.textContent = "";

    if (state.phase === "create_modal") {
      banner.className = `${MODAL_BANNER_CLASS} is-craft`;
      const btn = createEl("button", {
        type: "button",
        className: "mwi-px-btn mwi-px-btn-green mwi-lite-tr-primary",
        disabled: confirmDisabled,
        textContent: t("🎲 确认制作 (Space / Enter)", "🎲 Confirm Craft (Space / Enter)"),
        onClick: () => {
          const cur = resolveTalismanRollerState(doc, config);
          focusNativeTarget(cur.confirmCraftBtn);
        },
      });
      const wlBtn = createEl("button", {
        type: "button",
        className: "mwi-px-btn mwi-px-btn-gold",
        textContent: t("⚙ 愿望单", "⚙ Wishlist"),
        onClick: () => openWishlistModal(doc),
      });
      banner.append(btn, wlBtn);
      return;
    }

    if (state.phase === "detail_match") {
      banner.className = `${MODAL_BANNER_CLASS} is-match`;
      const keepBtn = createEl("button", {
        type: "button",
        className: `mwi-px-btn mwi-px-btn-green mwi-lite-tr-primary ${KEEP_BTN_CLASS}`,
        disabled: closeDisabled,
        textContent: t("★ 命中愿望单！按 K 保留", "★ Wishlist Match! Press K to Keep"),
        onClick: () => {
          const cur = resolveTalismanRollerState(doc, config);
          triggerKeepClose(cur);
        },
      });
      const tag = createEl("span", {
        className: "mwi-lite-tr-match-tag",
        textContent: matchSummary || t("已锁定 Space / Enter 防误删", "Space / Enter Locked"),
      });
      banner.append(keepBtn, tag);
      return;
    }

    if (state.phase === "detail_loading" || state.phase === "detail_unparsed") {
      banner.className = `${MODAL_BANNER_CLASS} is-craft`;
      banner.appendChild(
        createEl("span", {
          className: "mwi-lite-tr-hint",
          textContent:
            state.phase === "detail_unparsed"
              ? t("⚠ 部分词条无法识别 · Space / Enter 已锁定", "⚠ Unparsed modifier · Space / Enter Locked")
              : t("⏳ 读取符石词条中… (Space / Enter 已保护)", "⏳ Reading modifiers… (Space / Enter guarded)"),
        })
      );
      if (state.phase === "detail_unparsed") {
        const keepBtn = createEl("button", {
          type: "button",
          className: `mwi-px-btn ${KEEP_BTN_CLASS}`,
          disabled: closeDisabled,
          textContent: t("保留 (K)", "Keep (K)"),
          onClick: () => {
            const cur = resolveTalismanRollerState(doc, config);
            triggerKeepClose(cur);
          },
        });
        banner.appendChild(keepBtn);
      }
      return;
    }

    // detail_junk
    banner.className = `${MODAL_BANNER_CLASS} is-junk`;
    const destroyBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn mwi-px-btn-red mwi-lite-tr-primary",
      disabled: destroyDisabled,
      textContent: t("🗑 未命中 · 销毁 (Space / Enter)", "🗑 Junk · Destroy (Space / Enter)"),
      onClick: () => {
        const cur = resolveTalismanRollerState(doc, config);
        focusNativeTarget(cur.destroyBtn);
      },
    });
    const keepBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn",
      disabled: closeDisabled,
      textContent: t("保留 (K)", "Keep (K)"),
      onClick: () => {
        const cur = resolveTalismanRollerState(doc, config);
        triggerKeepClose(cur);
      },
    });
    banner.append(destroyBtn, keepBtn);
  };

  const syncDom = (doc: Document) => {
    if (!ctx) return;
    const state = resolveTalismanRollerState(doc, config);
    if (!state.createModalEl) {
      craftedCreateEl = null;
      lastCraftedEl = null;
    }
    if (!state.detailModalEl) {
      destroyedDetailEl = null;
      lastDestroyedEl = null;
    }
    syncPanelBar(doc, state);
    syncModalBanner(doc, state);
    syncFocusTarget(doc, state);

    const activeModal = state.detailModalEl || state.createModalEl;
    if (activeModal !== getLastTrackedModal()) {
      setLastTrackedModal(activeModal);
      if (activeModal) {
        schedulePostMountFocusCheck(doc);
      } else {
        cancelPendingFocusCheck();
      }
    }
  };

  return {
    id: "combat-talisman-roller",
    nameZh: "符石速刷助手",
    nameEn: "Talisman Roller",
    descriptionZh: "在符石面板与弹窗顶部原位提供单步制作/销毁控制条与 Space/K 快捷键，支持愿望单品阶/词条命中防误删锁定（严格 1 操作 ≤ 1 请求，0 ws.send）",
    descriptionEn: "In-place single-step Craft/Destroy bar and Space/K shortcuts on the Talismans panel & modals, with Wishlist match safety brake (strictly <= 1 server action per input, 0 ws.send)",
    category: "combat",
    defaultEnabled: true,
    domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.MODAL,
    init(context) {
      ctx = context;
      config = normalizeWishlistConfig(ctx.storage.get(TALISMAN_ROLLER_STORAGE_KEY, DEFAULT_WISHLIST_CONFIG));
      wishlistOpen = false;
      cancelPendingFocusCheck();
      actionLockUntil = 0;
      craftedCreateEl = null;
      lastCraftedEl = null;
      destroyedDetailEl = null;
      lastDestroyedEl = null;
      setLastTrackedModal(null);
      setFocusHighlight(null);
      mountedPanelBar = false;
      mountedModalBanner = false;

      unregStyle = ctx.addStyle(
        STYLE_ID,
        `
        .${PANEL_BAR_CLASS} {
          display: inline-flex;
          flex-wrap: wrap;
          align-items: center;
          flex: 0 0 auto;
          gap: 5px;
          padding: 3px 6px;
          margin-left: 8px;
          box-sizing: border-box;
          min-height: 26px;
          height: auto;
          background: rgba(14, 22, 52, 0.92);
          border: 1px solid var(--mwi-px-border-inner, #4f6fc4);
          border-radius: 0;
          box-shadow: 0 0 0 1px #070b16;
          font-family: var(--mwi-px-mono);
          font-variant-numeric: tabular-nums;
        }
        .${PANEL_BAR_CLASS} .mwi-px-btn,
        .${MODAL_BANNER_CLASS} .mwi-px-btn {
          flex: 0 0 auto;
          min-height: 22px;
          height: auto;
          padding: 2px 8px;
          font-size: 11.5px;
          line-height: 1.2;
          box-sizing: border-box;
        }
        .${MODAL_BANNER_CLASS} {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          flex: 0 0 auto;
          width: calc(100% - 30px);
          min-height: 32px;
          height: auto;
          gap: 6px;
          padding: 5px 8px;
          margin-right: 30px;
          margin-bottom: 8px;
          box-sizing: border-box;
          border-radius: 0;
          border: 2px solid var(--mwi-px-border-inner, #4f6fc4);
          background: linear-gradient(180deg, #17244d 0%, #0e1634 100%);
          box-shadow: 0 0 0 1px #070b16;
          font-family: var(--mwi-px-mono);
          font-variant-numeric: tabular-nums;
        }
        .${FOCUS_TARGET_CLASS},
        .${FOCUS_TARGET_CLASS}:focus,
        .${FOCUS_TARGET_CLASS}:focus-visible {
          outline: 2px solid var(--mwi-px-gold, #fde047) !important;
          outline-offset: 2px !important;
          box-shadow: 0 0 0 4px rgba(253, 224, 71, 0.28) !important;
        }
        .${MODAL_BANNER_CLASS}.is-match {
          border-color: var(--mwi-px-green, #4ade80);
          background: linear-gradient(180deg, #103b25 0%, #0a2417 100%);
        }
        .${MODAL_BANNER_CLASS}.is-junk {
          border-color: #f87171;
          background: linear-gradient(180deg, #3f1518 0%, #240c0e 100%);
        }
        .mwi-lite-tr-match-tag {
          font-size: 11px;
          font-weight: 700;
          color: var(--mwi-px-green-soft, #86efac);
          white-space: nowrap;
        }
        .mwi-lite-tr-hint {
          font-size: 11.5px;
          font-weight: 700;
          color: var(--mwi-px-sub, #9dbbff);
        }
        .mwi-lite-tr-modal {
          width: min(440px, 92vw);
          max-height: 82vh;
          display: flex;
          flex-direction: column;
        }
        .mwi-lite-tr-modal-title {
          font-size: 13px;
          font-weight: 700;
          color: var(--mwi-px-gold, #fde047);
        }
        .mwi-lite-tr-modal-body {
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          overflow-y: auto;
        }
        .mwi-lite-tr-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .mwi-lite-tr-label {
          font-size: 11.5px;
          color: var(--mwi-px-text, #e2e8f0);
        }
        .mwi-lite-tr-add-row {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .mwi-lite-tr-input {
          flex: 1 1 auto;
          min-width: 0;
        }
        .mwi-lite-tr-select {
          flex: 0 0 auto;
          min-width: 72px;
        }
        .mwi-lite-tr-rules {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-height: 220px;
          overflow-y: auto;
          padding: 4px;
          background: rgba(7, 11, 22, 0.55);
          border: 1px solid var(--mwi-px-border-inner, #4f6fc4);
        }
        .mwi-lite-tr-rule-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
          padding: 3px 6px;
          background: rgba(23, 36, 77, 0.65);
          border: 1px solid #2b4385;
          font-size: 11.5px;
        }
        .mwi-lite-tr-rule-kw {
          color: var(--mwi-px-text, #e2e8f0);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mwi-lite-tr-grade {
          color: var(--mwi-px-gold, #fde047);
          margin-left: 4px;
        }
        .mwi-lite-tr-empty {
          font-size: 11px;
          color: var(--mwi-px-muted, #7f95cc);
          padding: 6px;
          text-align: center;
        }
        .mwi-lite-tr-modal-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding-top: 4px;
        }
        `
      );

      const target: EventTarget | null =
        typeof window !== "undefined" && typeof window.addEventListener === "function"
          ? window
          : typeof document !== "undefined" && typeof document.addEventListener === "function"
            ? document
            : null;
      if (target) {
        activeKeydownTarget = target;
        target.addEventListener("keydown", onKeyDown, true);
      }

      return () => {
        cancelPendingFocusCheck();
        setFocusHighlight(null);
        setLastTrackedModal(null);
        if (activeKeydownTarget && typeof (activeKeydownTarget as any).removeEventListener === "function") {
          activeKeydownTarget.removeEventListener("keydown", onKeyDown, true);
        }
        activeKeydownTarget = null;
        unregStyle?.();
        unregStyle = null;
        wishlistOpen = false;
        craftedCreateEl = null;
        lastCraftedEl = null;
        destroyedDetailEl = null;
        lastDestroyedEl = null;
        mountedPanelBar = false;
        mountedModalBanner = false;
        if (typeof document !== "undefined") {
          document
            .querySelectorAll(`.${FOCUS_TARGET_CLASS}`)
            .forEach((el) => removeClassCompat(el, FOCUS_TARGET_CLASS));
          document
            .querySelectorAll(`.${PANEL_BAR_CLASS}, .${MODAL_BANNER_CLASS}, #${WISHLIST_MODAL_ID}`)
            .forEach((el) => el.remove());
        }
        ctx = null;
      };
    },
    onDom(doc) {
      syncDom(doc);
    },
  };
}
