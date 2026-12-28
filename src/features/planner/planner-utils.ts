import { walkReactFiber } from "../../core/dom-utils";
import type { KernelContext } from "../../core/types";

export const FREEZE_OVERLAY_ID = "mwi-lite-task-freeze-overlay";
export const TASK_LIST_SEL = '[class*="TasksPanel_taskList"]';
export const TASK_CARD_SEL = '[class*="RandomTask_randomTask"]';
export const TASK_INFO_SEL = '[class*="RandomTask_taskInfo"]';
export const TASK_ACTION_SEL = '[class*="RandomTask_action"]';
export const TASK_NAME_SEL = '[class*="RandomTask_name"]';
export const TASK_REWARDS_SEL = '[class*="RandomTask_rewards"]';
export const TASK_COMPLETED_BAR_SEL = '[class*="RandomTask_completed"]';
export const SLOT_COUNT_SEL = '[class*="TasksPanel_taskSlotCount"]';
export const TASK_PROGRESS_TEXT_RE = /(\d[\d,]*)\s*\/\s*(\d[\d,]*)/;

export interface LocalizedNameLookup {
  readonly actionNameToHrids: ReadonlyMap<string, readonly string[]>;
  readonly getItemName: (itemHrid: string) => string;
}

export interface ActionResolveResult { actionHrid: string; action: any; isCombat: boolean; }

export function formatActionCount(n: number): string {
  const v = Math.floor(n);
  if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(/\.0$/, "")}B`;
  if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  if (v >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return String(v);
}

export function setReactInputValue(input: HTMLInputElement, value: number | string, focusInput = true): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, String(value));
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
  if (focusInput) input.focus();
}

export function resolveActionOutputHrids(actionHrid: string, clientData: any): string[] {
  const action = clientData?.actionDetailMap?.[actionHrid];
  if (!action || action.type === "/action_types/combat") return [];
  const itemMap = clientData?.itemDetailMap || {};
  const outputs: string[] = [];
  const push = (hrid: unknown) => {
    if (typeof hrid === "string" && itemMap[hrid] && !outputs.includes(hrid)) outputs.push(hrid);
  };
  for (const out of Array.isArray(action.outputItems) ? action.outputItems : []) push(out?.itemHrid);
  if (!outputs.length) for (const d of Array.isArray(action.dropTable) ? action.dropTable : []) push(d?.itemHrid);
  if (!outputs.length) {
    const key = actionHrid.split("/").pop() || "";
    if (key) push(`/items/${key}`);
  }
  return outputs;
}

export function buildLocalizedNameLookup(context: KernelContext): LocalizedNameLookup {
  const actionNameToHrids = new Map<string, string[]>();
  const itemNameMap = new Map<string, string>();
  const clientData = context.gameData.getClientData();
  const addAlias = (raw: unknown, hrid: string) => {
    const key = typeof raw === "string" && hrid ? raw.trim().toLowerCase() : "";
    if (!key) return;
    let list = actionNameToHrids.get(key);
    if (!list) actionNameToHrids.set(key, (list = []));
    if (!list.includes(hrid)) list.push(hrid);
  };

  for (const [hrid, d] of Object.entries<any>(clientData?.actionDetailMap || {})) addAlias(d?.name, hrid);
  const i18nProps = context.gameData.getReactGameCore()?.props?.i18n;
  const activeLang = i18nProps?.language;
  for (const [lang, bundle] of Object.entries<any>(i18nProps?.options?.resources || {})) {
    const trans = bundle?.translation;
    for (const [hrid, name] of Object.entries(trans?.actionNames || {})) addAlias(name, hrid);
    if (trans?.itemNames && (!activeLang || lang === activeLang)) {
      for (const [hrid, name] of Object.entries(trans.itemNames)) {
        if (typeof name === "string" && name.trim()) itemNameMap.set(hrid, name.trim());
      }
    }
  }
  return {
    actionNameToHrids,
    getItemName: (hrid: string) => itemNameMap.get(hrid) || clientData?.itemDetailMap?.[hrid]?.name || hrid,
  };
}

let cachedLookupClient: any = null, cachedLookupSig = "", cachedLookupVal: LocalizedNameLookup | null = null;

export function getLocalizedNameLookup(ctx: KernelContext): LocalizedNameLookup | null {
  const clientData = ctx.gameData.getClientData();
  if (!clientData) return null;
  const i18nProps = ctx.gameData.getReactGameCore()?.props?.i18n;
  const sig = `${i18nProps?.language || ""}|${i18nProps?.options?.resources ? 1 : 0}`;
  if (!cachedLookupVal || cachedLookupClient !== clientData || cachedLookupSig !== sig) {
    cachedLookupClient = clientData;
    cachedLookupSig = sig;
    cachedLookupVal = buildLocalizedNameLookup(ctx);
  }
  return cachedLookupVal;
}

export function resolveDetailAction(detail: Element, clientData: any, lookup: LocalizedNameLookup): ActionResolveResult | null {
  const actionMap: Record<string, any> = clientData?.actionDetailMap || {};
  const nameEl = detail.querySelector('[class*="SkillActionDetail_name"]');
  let direct = "";
  if (nameEl) for (const n of nameEl.childNodes) if (n.nodeType === Node.TEXT_NODE) direct += n.nodeValue || "";
  const actionName = direct.trim() || (nameEl?.textContent || "").trim();
  if (!actionName) return null;

  const isInCombatPanel = Boolean(detail.closest('[class*="CombatPanel_combatPanel"]'));
  let typeHint = isInCombatPanel ? "/action_types/combat" : "";
  if (!typeHint) {
    for (const u of detail.querySelectorAll("use")) {
      if (u.closest("[data-mwi-lite]")) continue;
      const href = u.getAttribute("href") || u.getAttribute("xlink:href") || "";
      const hashIdx = href.indexOf("#");
      if (hashIdx >= 0 && href.includes("skills_sprite")) {
        const key = href.slice(hashIdx + 1).trim();
        if (key) { typeHint = `/action_types/${key}`; break; }
      }
    }
  }
  const candidates = lookup.actionNameToHrids.get(actionName.toLowerCase()) || [];
  const hit = (typeHint ? candidates.find((h) => actionMap[h]?.type === typeHint) : undefined) || candidates.find((h) => Boolean(actionMap[h]));
  if (!hit) return null;
  const action = actionMap[hit];
  return { actionHrid: hit, action, isCombat: action.type === "/action_types/combat" || isInCombatPanel };
}

export function findSelectedLoadout(detail: Element, actionType: string, characterLoadouts: Record<string, any>) {
  const dropdowns = detail.querySelectorAll('[class*="SkillActionDetail_loadoutDropdown"]');
  if (!dropdowns.length) return { loadoutId: null, loadout: null };
  let target: Element = dropdowns[dropdowns.length - 1];
  for (const dd of dropdowns) {
    if (/配装|loadout/i.test(dd.querySelector('[class*="SkillActionDetail_label"]')?.textContent || "")) { target = dd; break; }
  }
  const selectedName = target.querySelector(".MuiSelect-select")?.textContent?.trim() || "";
  if (!selectedName) return { loadoutId: null, loadout: null };
  for (const [idStr, ld] of Object.entries(characterLoadouts || {})) {
    if (!ld || ld.name !== selectedName || (actionType && ld.actionTypeHrid && ld.actionTypeHrid !== actionType)) continue;
    const numId = Number(idStr || ld.id);
    if (Number.isFinite(numId) && numId > 0) return { loadoutId: numId, loadout: ld };
  }
  return { loadoutId: null, loadout: null };
}

export function parsePositiveActionCount(input: HTMLInputElement): number | null {
  const raw = input.value.trim();
  if (!raw || raw === "∞" || raw.toLowerCase() === "infinity") return null;
  const n = Number(raw.replace(/[,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

export function findRealGameElement<T extends Element = HTMLElement>(root: ParentNode, selector: string): T | null {
  for (const el of root.querySelectorAll<T>(selector)) {
    if (!el.closest(`#${FREEZE_OVERLAY_ID}`) && !el.closest("[data-mwi-lite]")) return el;
  }
  return null;
}

export function findTaskPanelElement<T extends Element = HTMLElement>(ctx: KernelContext | null, selector: string): T | null {
  const active = ctx?.domScheduler.getActiveRouteElement();
  if (active?.matches('[class*="TasksPanel_"]')) {
    const scoped = findRealGameElement<T>(active, selector);
    if (scoped) return scoped;
  }
  return findRealGameElement<T>(document, selector);
}

export function readQuestFromCardFiber(card: Element): any | null {
  const isQ = (v: unknown) => Boolean(v && typeof v === "object" && (typeof (v as any).actionHrid === "string" || typeof (v as any).monsterHrid === "string" || typeof (v as any).category === "string"));
  const visited = new Set<Element>();
  for (const el of [card, card.firstElementChild, card.querySelector(TASK_NAME_SEL), card.querySelector("button")]) {
    if (!el || visited.has(el)) continue;
    visited.add(el);
    const hit = walkReactFiber(el, (f) => (isQ(f.memoizedProps?.characterQuest) ? f.memoizedProps.characterQuest : isQ(f.stateNode?.props?.characterQuest) ? f.stateNode.props.characterQuest : null), 16);
    if (hit) return hit;
  }
  return null;
}

export function buildQuestByIdMap<T extends { id?: number | string }>(ctx: KernelContext | null): Map<string, T> {
  const map = new Map<string, T>();
  for (const q of ctx?.gameData.getCharacterQuests() || []) {
    if (q && typeof q === "object" && q.id != null) map.set(String(q.id), q as T);
  }
  return map;
}

export function readCleanTaskNameText(nameEl: Element): string {
  let raw = "";
  for (const n of nameEl.childNodes) {
    if (n.nodeType === 3) raw += n.nodeValue || "";
    else if (n.nodeType === 1 && !(n as Element).hasAttribute?.("data-mwi-lite")) raw += n.textContent || "";
  }
  return (raw || nameEl.textContent || "").trim();
}

export function isProgressTextNode(el: Element): boolean {
  return !(el.closest("[data-mwi-lite]") || el.closest(TASK_REWARDS_SEL) || el.closest(TASK_ACTION_SEL) || el.querySelector(TASK_REWARDS_SEL) || el.querySelector(TASK_ACTION_SEL));
}

export function readDomCardProgress(card: Element): { currentCount?: number; goalCount?: number; progressPct?: number } | null {
  for (const el of (card.querySelector(TASK_INFO_SEL) || card).querySelectorAll("div, span")) {
    if (!isProgressTextNode(el)) continue;
    const m = (el.textContent || "").match(TASK_PROGRESS_TEXT_RE);
    if (!m) continue;
    const currentCount = Number(m[1].replace(/,/g, "")), goalCount = Number(m[2].replace(/,/g, ""));
    if (Number.isFinite(currentCount) && Number.isFinite(goalCount) && goalCount > 0) return { currentCount, goalCount };
  }
  const wm = (card.querySelector<HTMLElement>(TASK_COMPLETED_BAR_SEL)?.style.width || "").match(/([\d.]+)\s*%/);
  const progressPct = wm ? Number(wm[1]) : NaN;
  return Number.isFinite(progressPct) ? { progressPct } : null;
}
