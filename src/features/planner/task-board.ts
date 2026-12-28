import { buildInventoryMap, createEl, findReactFiber, walkReactFiber } from "../../core/dom-utils";
import { FALLBACK_MONSTER_NAMES_ZH } from "../../core/i18n";
import type { FeatureModule, KernelContext } from "../../core/types";
import {
  buildQuestByIdMap, findRealGameElement, findTaskPanelElement, formatActionCount, FREEZE_OVERLAY_ID,
  isProgressTextNode, readCleanTaskNameText, readDomCardProgress, readQuestFromCardFiber, resolveActionOutputHrids, setReactInputValue,
  SLOT_COUNT_SEL, TASK_ACTION_SEL, TASK_CARD_SEL, TASK_INFO_SEL, TASK_LIST_SEL, TASK_NAME_SEL,
  TASK_PROGRESS_TEXT_RE, TASK_REWARDS_SEL,
} from "./planner-utils";

export const TASK_AUTO_N1_MODULE_ID = "planner-task-auto-n1";

const TASK_SORT_PREF_KEY = "task_board_sort_pref_v1";
const UNREAD_TASKS_SEL = '[class*="TasksPanel_unreadTasks"]';
const TASK_PROGRESS_BAR_SEL = '[class*="RandomTask_progressBar"]';
const TASK_BUTTONS_SEL = '[class*="RandomTask_buttonsContainer"]';
const SKILL_DETAIL_SEL = '[class*="SkillActionDetail_skillActionDetail"]';
const MAIN_PANEL_SEL = '[class*="MainPanel_mainPanel"]';
const TASKS_PANEL_SEL = '[class*="TasksPanel_tasksPanel"]';
const TAB_PANEL_SEL = '[class*="TabPanel_tabPanel"]';
const SUB_PANEL_SEL = '[class*="MainPanel_subPanelContainer"]';
const NAV_LINK_SEL = '[class*="NavigationBar_navigationLink__"]';
const TASK_N1_ID = "mwi-lite-task-n1";
const TASK_QUEUE_BTN_CLASS = "mwi-lite-task-queue-btn";
const TASK_PROGRESS_CLASS = "mwi-lite-task-progress";
const TASK_QUEUED_BADGE_CLASS = "mwi-lite-task-queued-badge";
const ACTION_DETAIL_MOUNTED_SEL =
  '[class*="enhancingComponent"], [class*="alchemyComponent"], [class*="primaryItemSelectorContainer"], [class*="buttonsContainer"]';

const CLAIM_REWARD_BTN_RE = /领取奖励|Claim\s*Reward/i;
const REROLL_ENTRY_BTN_RE = /^(重置|Reroll)$/i;
const REROLL_BACK_BTN_RE = /^(返回|Back)$/i;
const REROLL_CONFIRM_BTN_RE = /^(?:支付\s*[\d.,]+[KMB]?|Pay\s*[\d.,]+[KMB]?|哞卡免费重置|MooPass\s*Free\s*Reroll)$/i;
const GO_BTN_RE = /^(前往|Go)$/i;
const ADD_TO_QUEUE_BTN_RE = /添加到队列|Add\s*(?:to\s*)?Queue/i;
const UPGRADE_QUEUE_BTN_RE = /升级(?:行动)?队列|解锁(?:行动)?队列|Upgrade\s*Queue|Unlock\s*Queue/i;
const START_ONLY_BTN_RE = /^(开始|Start)$/i;
const STOP_BTN_RE = /^(停止|Stop)$/i;
const QUICK_QUEUE_ASYNC_TIMEOUT_MS = 600;
const QUEUE_FEEDBACK_TTL_MS = 1200;

export interface TaskQuestLike {
  readonly id?: number | string; readonly status?: string; readonly category?: string;
  readonly actionHrid?: string; readonly monsterHrid?: string; readonly goalCount?: number; readonly currentCount?: number;
}
export type TaskProgressTone = "zero" | "mid" | "near" | "done";
export interface TaskProgressMetrics {
  readonly current: number; readonly goal: number; readonly remaining: number; readonly rawPct: number;
  readonly displayPct: number; readonly fillPct: number; readonly tone: TaskProgressTone; readonly exact: boolean;
}
export interface CharacterActionLike {
  readonly id?: number | string; readonly actionHrid?: string; readonly isDone?: boolean;
  readonly hasMaxCount?: boolean; readonly maxCount?: number; readonly currentCount?: number;
}
export interface QueuedActionEntry {
  readonly slotIndex: number; readonly isRunning: boolean; readonly isInfinite: boolean;
  readonly remainingCount: number | null; readonly maxCount: number | null;
}
export interface TaskQueueStatus { readonly actionHrid: string; readonly isRunning: boolean; readonly primarySlot: number; readonly entries: readonly QueuedActionEntry[]; }
export interface MergedTaskGoalSummary { readonly hrid: string; readonly isCombat: boolean; readonly questCount: number; readonly totalRemainingGoal: number; }
export interface QuickQueueMergeInput {
  readonly baseInputCount: number | null; readonly mergedRemainingGoal: number | null;
  readonly isBossMonster: boolean; readonly autoMinusOne: boolean;
}

type TaskSortMode = "skill" | "name";
export type SpriteType = "items" | "actions" | "monsters";
export interface ActionIconSprite { readonly spriteType: SpriteType; readonly symbolId: string; }
export interface ResolvedTaskCardIcon extends ActionIconSprite { readonly monsterSortIndex: number; }
export const MONSTER_SPRITE_HOST_ID = "mwi-lite-monster-sprite-host";
export const MONSTER_SPRITE_ID_PREFIX = "mwi-lite-ms-";
export interface NamespacedMonsterSprite {
  readonly svgMarkup: string;
  readonly symbolIds: ReadonlySet<string>;
}

const INLINEABLE_DEF_SHAPE_RE = /<(path|circle|rect|ellipse|polygon|polyline|line)\b([^>]*?)\/>/gi;
const XML_ATTR_RE = /\b([a-zA-Z_:][\w:.-]*)\s*=\s*(["'])([^"']*)\2/g;
const USE_GEOM_ATTRS = new Set(["x", "y", "width", "height", "transform"]);

function parseXmlAttrs(attrStr: string): Array<{ name: string; quote: string; value: string }> {
  const out: Array<{ name: string; quote: string; value: string }> = [];
  XML_ATTR_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = XML_ATTR_RE.exec(attrStr))) {
    out.push({ name: m[1], quote: m[2], value: m[3] });
  }
  return out;
}

export function namespaceMonsterSpriteSvg(
  svgText: string,
  prefix = MONSTER_SPRITE_ID_PREFIX
): NamespacedMonsterSprite | null {
  if (typeof svgText !== "string") return null;
  const start = svgText.search(/<svg\b/i);
  const end = svgText.search(/<\/svg\s*>/i);
  if (start < 0 || end < start) return null;
  const closeIdx = svgText.indexOf(">", end);
  if (closeIdx < 0) return null;
  const rawSvg = svgText.slice(start, closeIdx + 1);

  const definedIds = new Set<string>();
  const symbolIds = new Set<string>();
  const tagRe = /<[a-zA-Z][^>]*>/g;
  const idAttrRe = /\bid\s*=\s*(["'])([^"']+)\1/g;

  rawSvg.replace(tagRe, (tag) => {
    const isSymbol = /^<symbol(?:\s|>|\/)/i.test(tag);
    idAttrRe.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = idAttrRe.exec(tag))) {
      const id = m[2];
      if (!id) continue;
      definedIds.add(id);
      if (isSymbol) symbolIds.add(id);
    }
    return tag;
  });

  let rewritten = rawSvg.replace(tagRe, (tag) =>
    tag
      .replace(/\b(id\s*=\s*)(["'])([^"']+)\2/g, (all, attr, q, id) =>
        definedIds.has(id) ? `${attr}${q}${prefix}${id}${q}` : all
      )
      .replace(/\b((?:xlink:)?href\s*=\s*)(["'])#([^"']+)\2/g, (all, attr, q, id) =>
        definedIds.has(id) ? `${attr}${q}#${prefix}${id}${q}` : all
      )
  );

  rewritten = rewritten.replace(/url\(\s*(["']?)#([^)"'\s]+)\1\s*\)/g, (all, q, id) =>
    definedIds.has(id) ? `url(${q}#${prefix}${id}${q})` : all
  );

  // Hoist <defs> out of <symbol> into a top-level <defs> and inline nested <use>
  // referencing local <symbol><defs> shapes so Chromium/WebKit never fail on shadow-tree
  // resolution of <defs> nested inside <symbol> or nested <use xlink:href="#...">.
  const hoistedDefsChunks: string[] = [];
  rewritten = rewritten.replace(/(<symbol\b[^>]*>)([\s\S]*?)(<\/symbol>)/gi, (_full, openTag: string, body: string, closeTag: string) => {
    if (!/<defs\b/i.test(body)) return `${openTag}${body}${closeTag}`;

    const extractedDefs: string[] = [];
    let cleanBody = body.replace(/<defs\b[^>]*>([\s\S]*?)<\/defs>/gi, (_dAll, defsInner: string) => {
      if (defsInner.trim()) extractedDefs.push(defsInner);
      return "";
    });

    if (!extractedDefs.length) return `${openTag}${cleanBody}${closeTag}`;

    const localShapes = new Map<string, { tag: string; attrs: Array<{ name: string; quote: string; value: string }>; attrNames: Set<string> }>();
    for (const chunk of extractedDefs) {
      INLINEABLE_DEF_SHAPE_RE.lastIndex = 0;
      let sm: RegExpExecArray | null;
      while ((sm = INLINEABLE_DEF_SHAPE_RE.exec(chunk))) {
        const shapeTag = sm[1];
        const parsedAttrs = parseXmlAttrs(sm[2]);
        const idAttr = parsedAttrs.find((a) => a.name === "id");
        if (!idAttr?.value) continue;
        const withoutId = parsedAttrs.filter((a) => a.name !== "id");
        localShapes.set(idAttr.value, {
          tag: shapeTag,
          attrs: withoutId,
          attrNames: new Set(withoutId.map((a) => a.name)),
        });
      }
    }

    const inlinedShapeIds = new Set<string>();
    if (localShapes.size > 0 && /<use\b/i.test(cleanBody)) {
      cleanBody = cleanBody.replace(/<use\b([^>]*?)(?:\/>|>\s*<\/use>)/gi, (useTag, attrStr: string) => {
        const useAttrs = parseXmlAttrs(attrStr);
        const hrefAttr = useAttrs.find((a) => a.name === "href" || a.name === "xlink:href");
        if (!hrefAttr || !hrefAttr.value.startsWith("#")) return useTag;
        const targetId = hrefAttr.value.slice(1);
        const shape = localShapes.get(targetId);
        if (!shape) return useTag;
        if (useAttrs.some((a) => USE_GEOM_ATTRS.has(a.name))) return useTag;

        const merged: string[] = [];
        for (const a of shape.attrs) merged.push(`${a.name}=${a.quote}${a.value}${a.quote}`);
        for (const a of useAttrs) {
          if (a.name === "href" || a.name === "xlink:href" || a.name === "id" || shape.attrNames.has(a.name)) continue;
          merged.push(`${a.name}=${a.quote}${a.value}${a.quote}`);
        }
        inlinedShapeIds.add(targetId);
        return `<${shape.tag}${merged.length ? " " + merged.join(" ") : ""}/>`;
      });
    }

    for (let chunk of extractedDefs) {
      if (inlinedShapeIds.size > 0) {
        chunk = chunk.replace(INLINEABLE_DEF_SHAPE_RE, (shapeFull, _tag, attrStr: string) => {
          const idMatch = attrStr.match(/\bid\s*=\s*(["'])([^"']+)\1/);
          const id = idMatch?.[2];
          if (id && inlinedShapeIds.has(id) && !cleanBody.includes(`#${id}`)) return "";
          return shapeFull;
        });
      }
      if (chunk.trim()) hoistedDefsChunks.push(chunk);
    }

    return `${openTag}${cleanBody}${closeTag}`;
  });

  if (hoistedDefsChunks.length > 0) {
    rewritten = rewritten.replace(/^<svg\b[^>]*>/i, (openSvg) => `${openSvg}<defs>${hoistedDefsChunks.join("")}</defs>`);
  }

  // Ensure any remaining <use xlink:href="#..."> also carries modern SVG2 href="#..."
  rewritten = rewritten.replace(/<use\b[^>]*>/gi, (useTag) => {
    if (/(?:^|\s)href\s*=/.test(useTag)) return useTag;
    return useTag.replace(/\bxlink:href\s*=\s*(["'])(#[^"']+)\1/, (all, q, val) => `${all} href=${q}${val}${q}`);
  });

  if (/\bxlink:/.test(rewritten) && !/\bxmlns:xlink\s*=/.test(rewritten)) {
    rewritten = rewritten.replace(/^<svg\b/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
  }

  return { svgMarkup: rewritten, symbolIds };
}

export function resolveTaskIconUseHref(
  resolved: ActionIconSprite,
  spriteUrl: string,
  inlineMonsterSymbols?: ReadonlySet<string> | null,
  prefix = MONSTER_SPRITE_ID_PREFIX
): string | null {
  if (!resolved.symbolId) return null;
  if (resolved.spriteType === "monsters") {
    if (!inlineMonsterSymbols) return null;
    if (inlineMonsterSymbols.size === 0 || inlineMonsterSymbols.has(resolved.symbolId)) {
      return `#${prefix}${resolved.symbolId}`;
    }
    return spriteUrl ? `${spriteUrl}#${resolved.symbolId}` : null;
  }
  return spriteUrl ? `${spriteUrl}#${resolved.symbolId}` : null;
}
export interface ResolveTaskCardIconInput {
  readonly isCombat: boolean;
  readonly skillType?: string;
  readonly taskTarget: string;
  readonly quest?: TaskQuestLike | null;
  readonly clientData?: any;
  readonly monsterZoneOrder?: ReadonlyMap<string, number> | null;
  readonly monsterNameToHrid?: ReadonlyMap<string, string> | null;
  readonly getMonsterName?: (hrid: string) => string;
  readonly getActionName?: (hrid: string) => string;
  readonly resolveMonsterHrid?: (taskTarget: string) => string | null;
  readonly resolveActionHrid?: (taskTarget: string, expectedActionType?: string | null) => string | null;
}
interface TaskSortPref { mode: TaskSortMode; autoSort: boolean; }
interface ParsedCard { nameEl: Element; fullText: string; skillType: string; taskTarget: string; isCombat: boolean; isCompleted: boolean; }
interface QueueFeedback { label: string; tone: "ok" | "err"; }

const SKILL_ORDER: Record<string, number> = {
  Milking: 1, "挤奶": 1, Foraging: 2, "采摘": 2, "采集": 2, Woodcutting: 3, "伐木": 3,
  Cheesesmithing: 4, "奶酪锻造": 4, Crafting: 5, "制作": 5, "锻造": 5, Tailoring: 6, "缝纫": 6, "裁缝": 6,
  Cooking: 7, "烹饪": 7, Brewing: 8, "冲泡": 8, "酿造": 8, Alchemy: 9, "炼金": 9, Enhancing: 10, "强化": 10,
  Defeat: 99, "击败": 99,
};

const SKILL_TYPE_TO_ACTION_TYPE: Record<string, string> = {
  milking: "/action_types/milking", "挤奶": "/action_types/milking",
  foraging: "/action_types/foraging", "采摘": "/action_types/foraging", "采集": "/action_types/foraging",
  woodcutting: "/action_types/woodcutting", "伐木": "/action_types/woodcutting",
  cheesesmithing: "/action_types/cheesesmithing", "奶酪锻造": "/action_types/cheesesmithing",
  crafting: "/action_types/crafting", "制作": "/action_types/crafting", "锻造": "/action_types/crafting",
  tailoring: "/action_types/tailoring", "缝纫": "/action_types/tailoring", "裁缝": "/action_types/tailoring",
  cooking: "/action_types/cooking", "烹饪": "/action_types/cooking",
  brewing: "/action_types/brewing", "冲泡": "/action_types/brewing", "酿造": "/action_types/brewing",
  alchemy: "/action_types/alchemy", "炼金": "/action_types/alchemy",
  enhancing: "/action_types/enhancing", "强化": "/action_types/enhancing",
  defeat: "/action_types/combat", "击败": "/action_types/combat",
};

export function resolveExpectedActionType(skillType?: string | null): string | null {
  if (typeof skillType !== "string") return null;
  const key = skillType.trim().toLowerCase();
  return key ? (SKILL_TYPE_TO_ACTION_TYPE[key] ?? null) : null;
}

export function inferActionTypeFromHrid(actionHrid: string, clientData?: any): string | null {
  if (!actionHrid) return null;
  const detailType = clientData?.actionDetailMap?.[actionHrid]?.type;
  if (typeof detailType === "string" && detailType) return detailType;
  const m = actionHrid.match(/^\/actions\/([^/]+)\//);
  return m ? `/action_types/${m[1]}` : null;
}

function findButtonByTextRe(root: ParentNode, re: RegExp, skipClass?: string): HTMLButtonElement | null {
  for (const btn of root.querySelectorAll<HTMLButtonElement>("button")) {
    if (skipClass && btn.classList.contains(skipClass)) continue;
    if (re.test((btn.textContent || "").trim())) return btn;
  }
  return null;
}

const isBtnReady = (btn: HTMLButtonElement) => !btn.disabled && !btn.className.includes("Button_disabled");
const findAnyClaimButton = (card: Element) => findButtonByTextRe(card, CLAIM_REWARD_BTN_RE);
const findReadyClaimButton = (card: Element) => {
  const btn = findAnyClaimButton(card);
  return btn && isBtnReady(btn) ? btn : null;
};

function parseActionCount(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  const cleaned = String(raw).trim().toLowerCase().replace(/[\s,]/g, "");
  if (!cleaned || cleaned === "\u221e") return null;
  const u = cleaned.slice(-1);
  const mul = u === "k" ? 1e3 : u === "m" ? 1e6 : u === "b" ? 1e9 : 1;
  const n = Number(mul > 1 ? cleaned.slice(0, -1) : cleaned);
  return Number.isFinite(n) ? Math.floor(n * mul) : null;
}

export function buildQueuedActionMap(actions: readonly unknown[]): Map<string, TaskQueueStatus> {
  const buckets = new Map<string, QueuedActionEntry[]>();
  let slotIndex = 0;
  for (const raw of actions) {
    if (!raw || typeof raw !== "object") continue;
    const action = raw as CharacterActionLike;
    if (action.isDone === true) continue;
    const actionHrid = typeof action.actionHrid === "string" ? action.actionHrid.trim() : "";
    if (!actionHrid) continue;
    slotIndex += 1;
    // Combat actions still consume a slot index so non-combat queue numbers match the game UI.
    if (actionHrid.startsWith("/actions/combat/")) continue;

    const rawMax = Number(action.maxCount);
    const finiteLimit = Boolean(action.hasMaxCount) && Number.isFinite(rawMax) && rawMax > 0;
    const maxCount = finiteLimit ? Math.floor(rawMax) : null;
    const curCount = finiteLimit ? Math.max(0, Math.floor(Number(action.currentCount ?? 0))) : null;
    const remainingCount = maxCount !== null && curCount !== null ? Math.max(0, maxCount - curCount) : null;
    let list = buckets.get(actionHrid);
    if (!list) buckets.set(actionHrid, (list = []));
    list.push({ slotIndex, isRunning: slotIndex === 1, isInfinite: !finiteLimit, remainingCount, maxCount });
  }
  const out = new Map<string, TaskQueueStatus>();
  for (const [actionHrid, entries] of buckets.entries()) {
    out.set(actionHrid, { actionHrid, isRunning: entries[0].isRunning, primarySlot: entries[0].slotIndex, entries });
  }
  return out;
}

function buildProgressMetrics(rawPct: number, completed: boolean, current: number, goal: number, remaining: number, exact: boolean): TaskProgressMetrics {
  const displayPct = completed ? 100 : rawPct <= 0 ? 0 : Math.min(99, Math.max(1, Math.floor(rawPct)));
  const fillPct = completed ? 100 : rawPct <= 0 ? 0 : Number(Math.max(2, Math.min(99.5, rawPct)).toFixed(2));
  const tone: TaskProgressTone = completed ? "done" : displayPct === 0 ? "zero" : displayPct >= 80 ? "near" : "mid";
  return { current, goal, remaining, rawPct, displayPct, fillPct, tone, exact };
}

export function computeTaskProgress(currentCount: number, goalCount: number, isCompleted = false): TaskProgressMetrics | null {
  if (!Number.isFinite(goalCount) || !Number.isFinite(currentCount)) return null;
  const goal = Math.floor(goalCount);
  if (goal <= 0) return null;
  const rawCurrent = Math.max(0, Math.floor(currentCount));
  const completed = Boolean(isCompleted) || rawCurrent >= goal;
  const current = completed ? Math.max(rawCurrent, goal) : rawCurrent;
  const remaining = completed ? 0 : Math.max(0, goal - current);
  const rawPct = completed ? 100 : Math.max(0, Math.min(100, (current / goal) * 100));
  return buildProgressMetrics(rawPct, completed, current, goal, remaining, true);
}

function computeTaskProgressFromPct(rawPctInput: number, isCompleted = false): TaskProgressMetrics | null {
  if (!Number.isFinite(rawPctInput)) return null;
  const clamped = isCompleted ? 100 : Math.max(0, Math.min(100, rawPctInput));
  return buildProgressMetrics(clamped, isCompleted || clamped >= 100, 0, 0, 0, false);
}

export function computeQuickQueueCount(baseCount: number | null, autoMinusOne: boolean): number | null {
  return computeMergedQuickQueueCount({ baseInputCount: baseCount, mergedRemainingGoal: null, isBossMonster: false, autoMinusOne });
}

export function computeMergedQuickQueueCount(input: QuickQueueMergeInput): number | null {
  const step = input.isBossMonster ? 10 : 1;
  const applyMinusOne = input.autoMinusOne && !input.isBossMonster;
  if (input.mergedRemainingGoal !== null && Number.isFinite(input.mergedRemainingGoal) && input.mergedRemainingGoal > 0) {
    const totalGoals = Math.floor(input.mergedRemainingGoal);
    return (applyMinusOne && totalGoals > 1 ? totalGoals - 1 : totalGoals) * step;
  }
  if (input.baseInputCount === null || !Number.isFinite(input.baseInputCount) || input.baseInputCount <= 0) return null;
  const normalized = Math.floor(input.baseInputCount);
  return applyMinusOne && normalized > step ? normalized - step : normalized;
}

export function resolveActionIconSprite(actionHrid: string, clientData: any): ActionIconSprite {
  const key = typeof actionHrid === "string" ? actionHrid.split("/").pop() || "" : "";
  const detail = actionHrid ? clientData?.actionDetailMap?.[actionHrid] : null;
  const itemMap = clientData?.itemDetailMap || {};

  const outHrid: string | undefined = Array.isArray(detail?.outputItems) ? detail.outputItems[0]?.itemHrid : undefined;
  if (typeof outHrid === "string" && itemMap[outHrid]) {
    return { spriteType: "items", symbolId: outHrid.split("/").pop() || "" };
  }

  if (key && itemMap[`/items/${key}`]) {
    return { spriteType: "items", symbolId: key };
  }

  if (Array.isArray(detail?.dropTable) && detail.dropTable.length > 0) {
    const dropSlugs: string[] = [];
    for (const entry of detail.dropTable) {
      const hrid = entry?.itemHrid;
      if (typeof hrid === "string" && itemMap[hrid]) {
        const slug = hrid.split("/").pop() || "";
        if (slug && !dropSlugs.includes(slug)) dropSlugs.push(slug);
      }
    }
    if (dropSlugs.length > 0) {
      const actionTokens = key.split("_").filter(Boolean);
      const leadToken = actionTokens[0] || "";
      if (leadToken) {
        const prefixHit = dropSlugs.find((s) => s === leadToken || s.startsWith(`${leadToken}_`));
        if (prefixHit) return { spriteType: "items", symbolId: prefixHit };
      }
      if (actionTokens.length > 0) {
        const tokenSet = new Set(actionTokens);
        const tokenHit = dropSlugs.find((s) => s.split("_").some((t) => tokenSet.has(t)));
        if (tokenHit) return { spriteType: "items", symbolId: tokenHit };
      }
      return { spriteType: "items", symbolId: dropSlugs[0] };
    }
  }

  return { spriteType: "actions", symbolId: key };
}

export function resolveMonsterHridFromText(
  taskTarget: string,
  clientData?: any,
  monsterNameToHrid?: ReadonlyMap<string, string> | null,
  getMonsterName?: (hrid: string) => string
): string | null {
  const clean = taskTarget.replace(/Z\d+$/i, "").trim().toLowerCase();
  if (!clean) return null;
  const mapped = monsterNameToHrid?.get(clean);
  if (mapped) return mapped;

  const monsterMap = clientData?.combatMonsterDetailMap || clientData?.monsterDetailMap || {};
  for (const [id, detail] of Object.entries<any>(monsterMap)) {
    const eng = typeof detail?.name === "string" ? detail.name.trim().toLowerCase() : "";
    if (eng && eng === clean) return id;
    if (getMonsterName) {
      const loc = getMonsterName(id).trim().toLowerCase();
      if (loc && loc === clean) return id;
    }
    const zhFallback = FALLBACK_MONSTER_NAMES_ZH[id]?.trim().toLowerCase();
    if (zhFallback && zhFallback === clean) return id;
  }

  for (const [id, zhName] of Object.entries(FALLBACK_MONSTER_NAMES_ZH)) {
    if (zhName.trim().toLowerCase() === clean) return id;
  }
  return null;
}

function monsterHridMatchesTarget(
  monsterHrid: string,
  taskTarget: string,
  clientData?: any,
  getMonsterName?: (hrid: string) => string
): boolean {
  const clean = taskTarget.replace(/Z\d+$/i, "").trim().toLowerCase();
  if (!clean) return false;
  const detail = clientData?.combatMonsterDetailMap?.[monsterHrid] || clientData?.monsterDetailMap?.[monsterHrid];
  const eng = typeof detail?.name === "string" ? detail.name.trim().toLowerCase() : "";
  if (eng && eng === clean) return true;
  if (getMonsterName) {
    const loc = getMonsterName(monsterHrid).trim().toLowerCase();
    if (loc && loc === clean) return true;
  }
  const zhFallback = FALLBACK_MONSTER_NAMES_ZH[monsterHrid]?.trim().toLowerCase();
  return Boolean(zhFallback && zhFallback === clean);
}

function actionHridMatchesTarget(
  actionHrid: string,
  taskTarget: string,
  clientData?: any,
  getActionName?: (hrid: string) => string
): boolean {
  const clean = taskTarget.trim().toLowerCase();
  if (!clean) return false;
  const eng = typeof clientData?.actionDetailMap?.[actionHrid]?.name === "string"
    ? clientData.actionDetailMap[actionHrid].name.trim().toLowerCase()
    : "";
  if (eng && eng === clean) return true;
  if (getActionName) {
    const loc = getActionName(actionHrid).trim().toLowerCase();
    if (loc && loc === clean) return true;
  }
  return false;
}

export function resolveConsistentNonCombatActionHrid(input: {
  readonly skillType?: string;
  readonly taskTarget: string;
  readonly quest?: TaskQuestLike | null;
  readonly clientData?: any;
  readonly getActionName?: (hrid: string) => string;
  readonly resolveActionHrid?: (taskTarget: string, expectedActionType?: string | null) => string | null;
}): string | null {
  const expectedType = resolveExpectedActionType(input.skillType);
  const rawFiber = typeof input.quest?.actionHrid === "string" ? input.quest.actionHrid.trim() : "";
  let fiberActionHrid: string | null = rawFiber && !rawFiber.startsWith("/actions/combat/") ? rawFiber : null;

  if (fiberActionHrid && expectedType) {
    const fiberType = inferActionTypeFromHrid(fiberActionHrid, input.clientData);
    if (fiberType && fiberType !== expectedType) fiberActionHrid = null;
  }

  const textActionHrid = input.resolveActionHrid?.(input.taskTarget, expectedType) || null;
  if (fiberActionHrid) {
    if (
      textActionHrid &&
      textActionHrid !== fiberActionHrid &&
      !actionHridMatchesTarget(fiberActionHrid, input.taskTarget, input.clientData, input.getActionName)
    ) {
      return textActionHrid;
    }
    return fiberActionHrid;
  }
  return textActionHrid;
}

export function resolveTaskCardIcon(input: ResolveTaskCardIconInput): ResolvedTaskCardIcon | null {
  const {
    isCombat,
    skillType,
    taskTarget,
    quest,
    clientData,
    monsterZoneOrder,
    monsterNameToHrid,
    getMonsterName,
    getActionName,
    resolveMonsterHrid,
    resolveActionHrid,
  } = input;

  if (isCombat) {
    const fiberMonsterHrid = typeof quest?.monsterHrid === "string" ? quest.monsterHrid.trim() : "";
    const textMonsterHrid =
      resolveMonsterHrid?.(taskTarget) ??
      resolveMonsterHridFromText(taskTarget, clientData, monsterNameToHrid, getMonsterName);

    let mHrid: string | null = null;
    if (fiberMonsterHrid) {
      if (
        textMonsterHrid &&
        textMonsterHrid !== fiberMonsterHrid &&
        !monsterHridMatchesTarget(fiberMonsterHrid, taskTarget, clientData, getMonsterName)
      ) {
        mHrid = textMonsterHrid;
      } else {
        mHrid = fiberMonsterHrid;
      }
    } else {
      mHrid = textMonsterHrid;
    }

    if (!mHrid) return null;
    const symbolId = mHrid.split("/").pop() || "";
    return symbolId
      ? {
          spriteType: "monsters",
          symbolId,
          monsterSortIndex: monsterZoneOrder?.get(mHrid) ?? 999_999_999,
        }
      : null;
  }

  const aHrid = resolveConsistentNonCombatActionHrid({
    skillType,
    taskTarget,
    quest,
    clientData,
    getActionName,
    resolveActionHrid,
  });
  if (!aHrid) return null;
  const sprite = resolveActionIconSprite(aHrid, clientData);
  return sprite.symbolId ? { ...sprite, monsterSortIndex: 0 } : null;
}

export function collectBossMonsterHrids(clientData: any): Set<string> {
  const bossSet = new Set<string>();
  for (const detail of Object.values<any>(clientData?.actionDetailMap || {})) {
    const zi = detail?.type === "/action_types/combat" ? detail.combatZoneInfo : null;
    if (!zi || zi.isDungeon) continue;
    for (const spawn of zi.fightInfo?.bossSpawns || []) {
      if (typeof spawn?.combatMonsterHrid === "string" && spawn.combatMonsterHrid) bossSet.add(spawn.combatMonsterHrid);
    }
  }
  return bossSet;
}

function isMatchingActiveRandomQuest(quest: unknown, target: { readonly hrid: string; readonly isCombat: boolean }): quest is TaskQuestLike {
  if (!quest || typeof quest !== "object") return false;
  const q = quest as TaskQuestLike;
  if (q.status && q.status !== "/quest_status/in_progress") return false;
  if (q.category && q.category !== "/quest_category/random_task") return false;
  return target.isCombat ? q.monsterHrid === target.hrid : q.actionHrid === target.hrid;
}

export function resolveMergedTaskGoal(
  target: { readonly hrid: string; readonly isCombat: boolean },
  quests: readonly unknown[],
  clickedQuest?: TaskQuestLike | null
): MergedTaskGoalSummary {
  const byId = new Map<string, TaskQuestLike>(), anonymous: TaskQuestLike[] = [];
  const add = (q: TaskQuestLike) => {
    if (q.id !== undefined && q.id !== null) byId.set(String(q.id), q);
    else anonymous.push(q);
  };
  for (const q of quests) if (isMatchingActiveRandomQuest(q, target)) add(q);
  if (clickedQuest && isMatchingActiveRandomQuest(clickedQuest, target)) add(clickedQuest);

  let questCount = 0, totalRemainingGoal = 0;
  for (const q of [...byId.values(), ...anonymous]) {
    const goal = Number(q.goalCount), current = Number(q.currentCount ?? 0);
    if (!Number.isFinite(goal) || goal <= 0) continue;
    const rem = Math.max(0, Math.floor(goal - (Number.isFinite(current) ? current : 0)));
    if (rem <= 0) continue;
    questCount++;
    totalRemainingGoal += rem;
  }
  return { hrid: target.hrid, isCombat: target.isCombat, questCount, totalRemainingGoal };
}

function findTasksNavButton(doc: Document): HTMLElement | null {
  const links = Array.from(doc.querySelectorAll<HTMLElement>(NAV_LINK_SEL));
  const iconMatches = links.filter((el) =>
    Boolean(el.querySelector('svg[aria-label="navigationBar.tasks"]')) ||
    (el.querySelector("use")?.getAttribute("href") || el.querySelector("use")?.getAttribute("xlink:href") || "").endsWith("#tasks")
  );
  if (iconMatches.length) return iconMatches.find((el) => el.offsetParent !== null) || iconMatches[0];
  const textMatches = links.filter((el) => /^(任务|Tasks)(\s*\d+)?$/i.test((el.textContent || "").trim()));
  return textMatches.find((el) => el.offsetParent !== null) || textMatches[0] || null;
}

function findReactNavCore(doc: Document): { handleChangeNavTarget?: (target: string) => void } | null {
  const start = findReactFiber(doc.getElementById("root") || doc.body);
  if (!start) return null;
  const queue: any[] = [start];
  for (let visited = 0; queue.length > 0 && visited < 2000; visited++) {
    const cur = queue.shift(), inst = cur?.stateNode;
    if (inst?.state && "navTarget" in inst.state && typeof inst.handleChangeNavTarget === "function") return inst;
    if (cur?.child) queue.push(cur.child);
    if (cur?.sibling) queue.push(cur.sibling);
  }
  return null;
}

function getDetailActionCount(detail: Element): number | null {
  return walkReactFiber<number>(detail, (f) => {
    if (typeof f.stateNode?.getActionCount !== "function") return null;
    try {
      const n = Number(f.stateNode.getActionCount());
      return Number.isFinite(n) ? n : null;
    } catch {
      return null;
    }
  }, 16);
}

function buildMonsterZoneOrderMap(clientData: any): Map<string, number> {
  const orderMap = new Map<string, number>();
  const catMap = clientData?.actionCategoryDetailMap || {};
  const monsterMap = clientData?.combatMonsterDetailMap || clientData?.monsterDetailMap || {};
  const combatActions = Object.values<any>(clientData?.actionDetailMap || {})
    .filter((d) => d?.type === "/action_types/combat" && d?.combatZoneInfo)
    .sort((a, b) => (a.sortIndex ?? 999) - (b.sortIndex ?? 999));

  const reg = (hrid: string | undefined, zOrd: number, aOrd: number, sub: number) => {
    if (hrid && !orderMap.has(hrid)) orderMap.set(hrid, zOrd * 1_000_000 + aOrd * 1_000 + sub);
  };

  for (const d of combatActions) {
    if (d.combatZoneInfo.isDungeon) continue;
    const fi = d.combatZoneInfo.fightInfo || {};
    const uniq = new Set(
      [...(fi.randomSpawnInfo?.spawns || []), ...(fi.fixedSpawns || []), ...(fi.bossSpawns || [])]
        .map((s: any) => s?.combatMonsterHrid)
        .filter((h): h is string => typeof h === "string" && h.length > 0)
    );
    if (uniq.size === 1) reg(Array.from(uniq)[0], catMap[d.category]?.sortIndex ?? 999, d.sortIndex ?? 999, 0);
  }

  for (const d of combatActions) {
    const zi = d.combatZoneInfo, zOrd = catMap[d.category]?.sortIndex ?? 999, aOrd = d.sortIndex ?? 999;
    let sub = 0;
    if (!zi.isDungeon) {
      const fi = zi.fightInfo || {};
      for (const s of [...(fi.randomSpawnInfo?.spawns || []), ...(fi.fixedSpawns || [])]) reg(s?.combatMonsterHrid, zOrd, aOrd, sub++);
      for (const s of fi.bossSpawns || []) reg(s?.combatMonsterHrid, zOrd, aOrd, 500 + sub++);
    } else {
      const di = zi.dungeonInfo || {};
      const sortWaves = (m: any) => Object.entries<any>(m || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
      for (const [, w] of sortWaves(di.randomSpawnInfoMap)) for (const s of w?.spawns || []) reg(s?.combatMonsterHrid, zOrd, aOrd, sub++);
      for (const [, sp] of sortWaves(di.fixedSpawnsMap)) for (const s of sp || []) reg(s?.combatMonsterHrid, zOrd, aOrd, 500 + sub++);
    }
  }

  for (const [hrid, m] of Object.entries<any>(monsterMap)) {
    if (orderMap.has(hrid)) continue;
    const lvl = Number(m?.combatDetails?.combatLevel);
    orderMap.set(hrid, 900_000_000 + (Number.isFinite(lvl) ? Math.round(lvl * 100) : 999_999));
  }
  return orderMap;
}

export function createTaskBoardModule(): FeatureModule {
  let ctx: KernelContext | null = null, unregStyle: (() => void) | null = null;
  let unsubs: Array<() => void> = [], listenerAbort: AbortController | null = null;
  let refreshTimerId: number | null = null, cooldownSyncTimer: number | null = null;
  let sortMode: TaskSortMode = "skill", autoSort = true;
  let lastPointerDownTs = 0, cooldownWaitStartTs = 0, lastTaskListRef: Element | null = null;
  let timers: number[] = [], isQuickQueueing = false, manualSortedActive = false, destroyed = false;
  let quickQueueAsyncCleanup: (() => void) | null = null;

  const queueFeedbackMap = new Map<string, QueueFeedback & { expiresAt: number }>();
  const pinnedRerollCards = new Set<HTMLElement>(), expandingRerollCards = new Set<HTMLElement>(), pinnedUnreadCards = new Set<HTMLElement>();
  const cardParseCache = new WeakMap<Element, { text: string; claim: boolean; parsed: ParsedCard | null }>();
  let pendingRerollReplace: { oldCard: HTMLElement; slotIdx: number; prevKnownCards: Set<HTMLElement>; expiresAt: number } | null = null;
  let pendingUnreadReveal: { prevKnownCards: Set<HTMLElement>; expiresAt: number } | null = null;

  const spriteUrls: Partial<Record<SpriteType, string>> = {};
  let manifestFetching: Promise<void> | null = null;
  let manifestDone = false, manifestNextRetryTs = 0;
  let monsterSpriteCache: { url: string; parsed: NamespacedMonsterSprite } | null = null;
  let monsterSpriteFetching: Promise<void> | null = null;
  let monsterSpriteNextRetryTs = 0;
  let actionNameToHrids: Map<string, string[]> | null = null, monsterNameToHrid: Map<string, string> | null = null;
  let monsterZoneOrder: Map<string, number> | null = null, bossMonsterHrids: Set<string> | null = null;
  let clientLookupBuilt = false, i18nBundleCount = 0;

  const getTaskList = () => findTaskPanelElement(ctx, TASK_LIST_SEL);
  const getCardsFromList = (list: Element | null): HTMLElement[] =>
    list ? Array.from(list.children).filter((el): el is HTMLElement => el.matches(TASK_CARD_SEL)) : [];
  const getTaskCards = () => getCardsFromList(getTaskList());
  const savePref = () => ctx?.storage.set<TaskSortPref>(TASK_SORT_PREF_KEY, { mode: sortMode, autoSort });

  const clearTaskPins = () => {
    pinnedRerollCards.clear();
    expandingRerollCards.clear();
    pinnedUnreadCards.clear();
    pendingRerollReplace = null;
    pendingUnreadReveal = null;
    document.querySelectorAll("[data-mwi-reroll-pinned]").forEach((el) => el.removeAttribute("data-mwi-reroll-pinned"));
    document.querySelectorAll("[data-mwi-unread-pinned]").forEach((el) => el.removeAttribute("data-mwi-unread-pinned"));
  };

  const addActionNameAlias = (rawName: unknown, hrid: string) => {
    const key = typeof rawName === "string" && hrid ? rawName.trim().toLowerCase() : "";
    if (!key || !actionNameToHrids) return;
    let list = actionNameToHrids.get(key);
    if (!list) actionNameToHrids.set(key, (list = []));
    if (!list.includes(hrid)) list.push(hrid);
  };

  const ensureLookupMaps = () => {
    if (!ctx) return;
    const cd = ctx.gameData.getClientData();
    if (!cd) return;
    actionNameToHrids ||= new Map();
    monsterNameToHrid ||= new Map();

    const i18nObj = ctx.gameData.getReactGameCore()?.props?.i18n;
    const resourceSets = [i18nObj?.options?.resources, i18nObj?.store?.data].filter(Boolean);
    let totalBundles = 0;
    for (const resources of resourceSets) totalBundles += Object.keys(resources).length;
    if (totalBundles > i18nBundleCount) {
      for (const resources of resourceSets) {
        for (const bundle of Object.values<any>(resources)) {
          const tr = bundle?.translation;
          for (const [h, n] of Object.entries(tr?.actionNames || {})) addActionNameAlias(n, h);
          for (const [h, n] of Object.entries(tr?.monsterNames || {})) if (typeof n === "string" && n.trim()) monsterNameToHrid.set(n.trim().toLowerCase(), h);
        }
      }
      i18nBundleCount = totalBundles;
    }
    if (!clientLookupBuilt) {
      for (const [h, d] of Object.entries<any>(cd.actionDetailMap || {})) addActionNameAlias(d?.name, h);
      const monsterMap = cd.combatMonsterDetailMap || cd.monsterDetailMap || {};
      for (const [h, d] of Object.entries<any>(monsterMap)) if (typeof d?.name === "string" && d.name.trim()) monsterNameToHrid.set(d.name.trim().toLowerCase(), h);
      for (const [h, zhName] of Object.entries(FALLBACK_MONSTER_NAMES_ZH)) {
        const key = zhName.trim().toLowerCase();
        if (!key) continue;
        const existing = monsterNameToHrid.get(key);
        if (!existing || (monsterMap[h] && !monsterMap[existing])) monsterNameToHrid.set(key, h);
      }
      monsterZoneOrder = buildMonsterZoneOrderMap(cd);
      bossMonsterHrids = collectBossMonsterHrids(cd);
      clientLookupBuilt = true;
    }
  };

  const detectDomSprites = () => {
    for (const [key, token] of [["items", "items_sprite"], ["actions", "actions_sprite"], ["monsters", "combat_monsters_sprite"]] as Array<[SpriteType, string]>) {
      if (spriteUrls[key]) continue;
      const u = document.querySelector(`use[href*="${token}"]`);
      const base = (u?.getAttribute("href") || (u as SVGUseElement | null)?.href?.baseVal || "").split("#")[0];
      if (base) spriteUrls[key] = base;
    }
  };

  const ensureManifestSprites = () => {
    detectDomSprites();
    if ((spriteUrls.items && spriteUrls.actions && spriteUrls.monsters) || manifestFetching || manifestDone || Date.now() < manifestNextRetryTs) return;
    manifestFetching = (async () => {
      try {
        const res = await fetch("/asset-manifest.json");
        if (!res.ok) { manifestNextRetryTs = Date.now() + 5000; return; }
        const manifest = await res.json();
        let updated = false;
        for (const [k, val] of Object.entries<string>(manifest?.files || manifest || {})) {
          if (typeof val !== "string" || !val.endsWith(".svg")) continue;
          if (!spriteUrls.items && (k.includes("items_sprite") || val.includes("items_sprite"))) { spriteUrls.items = val; updated = true; }
          else if (!spriteUrls.actions && (k.includes("actions_sprite") || val.includes("actions_sprite"))) { spriteUrls.actions = val; updated = true; }
          else if (!spriteUrls.monsters && (k.includes("combat_monsters_sprite") || val.includes("combat_monsters_sprite"))) { spriteUrls.monsters = val; updated = true; }
        }
        manifestDone = true;
        if (updated && !destroyed) ctx?.domScheduler.scheduleRun(false);
      } catch {
        manifestNextRetryTs = Date.now() + 5000;
      } finally {
        manifestFetching = null;
      }
    })();
  };

  const parseCard = (card: Element): ParsedCard | null => {
    const nameEl = card.querySelector(TASK_NAME_SEL);
    if (!nameEl) return null;
    const fullText = readCleanTaskNameText(nameEl), isCompleted = Boolean(findAnyClaimButton(card));
    const cached = cardParseCache.get(card);
    if (cached && cached.text === fullText && cached.claim === isCompleted && cached.parsed?.nameEl === nameEl) return cached.parsed;
    const m = fullText.match(/^(.+?)\s*-\s*(.+)$/);
    const parsed = m ? { nameEl, fullText, skillType: m[1].trim(), taskTarget: m[2].trim(), isCombat: m[1].trim() === "Defeat" || m[1].trim() === "击败", isCompleted } : null;
    cardParseCache.set(card, { text: fullText, claim: isCompleted, parsed });
    return parsed;
  };

  const resolveMonsterHridByTarget = (taskTarget: string, cd: any): string | null => {
    const clean = taskTarget.replace(/Z\d+$/i, "").trim().toLowerCase();
    let hrid = resolveMonsterHridFromText(taskTarget, cd, monsterNameToHrid, ctx?.i18n.getMonsterName);
    if (hrid && clean) monsterNameToHrid?.set(clean, hrid);
    if (!hrid && ctx) hrid = ctx.gameData.getCharacterQuests().find((it) => it?.monsterHrid && taskTarget.includes(ctx!.i18n.getMonsterName(it.monsterHrid)))?.monsterHrid || null;
    return hrid;
  };

  const pickActionCandidate = (candidates: readonly string[] | undefined, cd: any, expectedActionType?: string | null): string | null => {
    if (!candidates?.length) return null;
    if (expectedActionType) {
      const exact = candidates.find((h) => inferActionTypeFromHrid(h, cd) === expectedActionType);
      if (exact) return exact;
    }
    const actionMap = cd?.actionDetailMap || {};
    return (
      candidates.find((h) => !h.startsWith("/actions/combat/") && Boolean(actionMap[h])) ||
      candidates.find((h) => !h.startsWith("/actions/combat/")) ||
      candidates[0] ||
      null
    );
  };

  const resolveActionHridByTarget = (targetName: string, cd: any, expectedActionType?: string | null): string | null => {
    const key = targetName.trim().toLowerCase();
    if (!key) return null;
    const cached = pickActionCandidate(actionNameToHrids?.get(key), cd, expectedActionType);
    if (cached && (!expectedActionType || inferActionTypeFromHrid(cached, cd) === expectedActionType)) return cached;
    if (!ctx) return cached;

    let fallbackMatch: string | null = null;
    for (const id of Object.keys(cd?.actionDetailMap || {})) {
      const loc = ctx.i18n.getActionName(id).trim().toLowerCase();
      if (!loc || loc !== key) continue;
      addActionNameAlias(loc, id);
      if (!expectedActionType || inferActionTypeFromHrid(id, cd) === expectedActionType) return id;
      if (!fallbackMatch) fallbackMatch = id;
    }
    return cached || fallbackMatch;
  };

  const resolveQuestForCard = (
    card: Element,
    fiberQuest?: TaskQuestLike | null,
    questById?: ReadonlyMap<string, TaskQuestLike>
  ): TaskQuestLike | null => {
    const fq = fiberQuest !== undefined ? fiberQuest : (readQuestFromCardFiber(card) as TaskQuestLike | null);
    if (!fq) return null;
    if (fq.monsterHrid || fq.actionHrid) return fq;
    if (fq.id != null && questById) return questById.get(String(fq.id)) ?? fq;
    return fq;
  };

  const resolveIconForCard = (parsed: ParsedCard, quest?: TaskQuestLike | null): ResolvedTaskCardIcon | null => {
    if (!ctx) return null;
    ensureLookupMaps();
    const cd = ctx.gameData.getClientData();
    return resolveTaskCardIcon({
      isCombat: parsed.isCombat,
      skillType: parsed.skillType,
      taskTarget: parsed.taskTarget,
      quest,
      clientData: cd,
      monsterZoneOrder,
      getMonsterName: ctx.i18n.getMonsterName,
      getActionName: ctx.i18n.getActionName,
      resolveMonsterHrid: (target) => resolveMonsterHridByTarget(target, cd),
      resolveActionHrid: (target, expectedType) => (cd ? resolveActionHridByTarget(target, cd, expectedType) : null),
    });
  };

  const mountInlineMonsterSprite = (url: string, parsed: NamespacedMonsterSprite): boolean => {
    if (destroyed || !document.body) return false;
    const existing = document.getElementById(MONSTER_SPRITE_HOST_ID);
    if (existing && existing.getAttribute("data-mwi-sprite-url") === url) return true;
    existing?.remove();
    const doc = new DOMParser().parseFromString(parsed.svgMarkup, "image/svg+xml");
    const svgRoot = doc.documentElement;
    if (!svgRoot || svgRoot.tagName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) return false;
    const imported = document.importNode(svgRoot, true) as unknown as SVGSVGElement;
    imported.id = MONSTER_SPRITE_HOST_ID;
    imported.setAttribute("data-mwi-lite", "1");
    imported.setAttribute("data-mwi-sprite-url", url);
    imported.setAttribute("aria-hidden", "true");
    imported.setAttribute("width", "0");
    imported.setAttribute("height", "0");
    imported.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");
    document.body.appendChild(imported);
    return true;
  };

  const ensureInlineMonsterSprite = (url: string): ReadonlySet<string> | null => {
    if (!url) return null;
    if (monsterSpriteCache && monsterSpriteCache.url === url) {
      return mountInlineMonsterSprite(url, monsterSpriteCache.parsed) ? monsterSpriteCache.parsed.symbolIds : null;
    }
    if (monsterSpriteFetching || Date.now() < monsterSpriteNextRetryTs) return null;
    monsterSpriteFetching = (async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) { monsterSpriteNextRetryTs = Date.now() + 5000; return; }
        const text = await res.text();
        const parsed = namespaceMonsterSpriteSvg(text);
        if (!parsed) { monsterSpriteNextRetryTs = Date.now() + 5000; return; }
        monsterSpriteCache = { url, parsed };
        if (!destroyed && mountInlineMonsterSprite(url, parsed)) {
          ctx?.domScheduler.scheduleRun(false);
        }
      } catch {
        monsterSpriteNextRetryTs = Date.now() + 5000;
      } finally {
        monsterSpriteFetching = null;
      }
    })();
    return null;
  };

  const renderTaskIcons = (
    cards: HTMLElement[],
    fiberQuests?: Map<HTMLElement, TaskQuestLike | null>,
    questById?: Map<string, TaskQuestLike>
  ) => {
    detectDomSprites();
    let needManifest = false;
    const clearCardIcons = (card: Element) => {
      card.querySelectorAll(".mwi-lite-task-icon").forEach((el) => el.remove());
      card.removeAttribute("data-mwi-task-icon");
    };

    for (const card of cards) {
      const parsed = parseCard(card);
      if (!parsed) {
        clearCardIcons(card);
        continue;
      }
      const quest = resolveQuestForCard(card, fiberQuests ? (fiberQuests.get(card) ?? null) : undefined, questById);
      const resolved = resolveIconForCard(parsed, quest);
      if (!resolved?.symbolId) {
        clearCardIcons(card);
        continue;
      }
      const spriteUrl = spriteUrls[resolved.spriteType];
      if (!spriteUrl) {
        clearCardIcons(card);
        needManifest = true;
        continue;
      }
      const inlineMonsterSymbols = resolved.spriteType === "monsters" ? ensureInlineMonsterSprite(spriteUrl) : null;
      const useHref = resolveTaskIconUseHref(resolved, spriteUrl, inlineMonsterSymbols);
      if (!useHref) {
        clearCardIcons(card);
        continue;
      }

      const sig = `${parsed.fullText}|${useHref}`;
      const existingIcons = card.querySelectorAll(".mwi-lite-task-icon");
      if (
        existingIcons.length === 1 &&
        existingIcons[0].parentElement === parsed.nameEl &&
        existingIcons[0].querySelector("use")?.getAttribute("href") === useHref &&
        card.getAttribute("data-mwi-task-icon") === sig
      ) {
        continue;
      }

      existingIcons.forEach((el) => el.remove());
      const wrap = createEl("span", {
        className: "mwi-lite-task-icon", "data-mwi-lite": "1",
        innerHTML: `<svg width="20" height="20" aria-hidden="true"><use href="${useHref}"></use></svg>`,
      });
      parsed.nameEl.insertBefore(wrap, parsed.nameEl.firstChild);
      card.setAttribute("data-mwi-task-icon", sig);
    }
    if (needManifest) ensureManifestSprites();
  };

  const renderTaskStockBadges = (
    cards: HTMLElement[],
    fiberQuests?: Map<HTMLElement, TaskQuestLike | null>,
    questById?: Map<string, TaskQuestLike>
  ) => {
    if (!ctx) return;
    ensureLookupMaps();
    const cd = ctx.gameData.getClientData();
    if (!cd) return;
    const invCounts = buildInventoryMap(ctx.gameData.getCharacterItems());

    for (const card of cards) {
      const parsed = parseCard(card);
      const quest = parsed && !parsed.isCombat ? resolveQuestForCard(card, fiberQuests ? (fiberQuests.get(card) ?? null) : undefined, questById) : null;
      const aHrid = parsed && !parsed.isCombat
        ? resolveConsistentNonCombatActionHrid({
            skillType: parsed.skillType,
            taskTarget: parsed.taskTarget,
            quest,
            clientData: cd,
            getActionName: ctx.i18n.getActionName,
            resolveActionHrid: (target, expectedType) => resolveActionHridByTarget(target, cd, expectedType),
          })
        : null;
      const outputHrids = aHrid ? resolveActionOutputHrids(aHrid, cd) : [];
      if (!parsed || !outputHrids.length) {
        card.querySelector(".mwi-lite-task-stock-group, .mwi-lite-task-stock")?.remove();
        card.removeAttribute("data-mwi-task-stock");
        continue;
      }

      const targetLower = parsed.taskTarget.trim().toLowerCase();
      const entries = outputHrids.map((hrid) => {
        const count = invCounts.get(hrid) || 0, itemName = ctx!.i18n.getItemName(hrid);
        const text = outputHrids.length === 1 && itemName.trim().toLowerCase() === targetLower
          ? `${ctx!.i18n.t("库存", "Stock")} ${formatActionCount(count)}`
          : `${itemName} ${formatActionCount(count)}`;
        return { hrid, count, text, title: `${ctx!.i18n.t("仓库库存", "Inventory stock")}: ${itemName} ${count.toLocaleString()}` };
      });
      const sig = `${parsed.fullText}|${entries.map((e) => `${e.hrid}:${e.count}:${e.text}`).join(";")}`;
      const existing = card.querySelector<HTMLElement>(".mwi-lite-task-stock-group");
      if (existing && card.getAttribute("data-mwi-task-stock") === sig) continue;

      const host = card.querySelector(TASK_ACTION_SEL) || parsed.nameEl.parentElement;
      if (!host) continue;
      const group = existing || createEl("span", { className: "mwi-lite-task-stock-group", "data-mwi-lite": "1" });
      group.replaceChildren(...entries.map((e) =>
        createEl("span", { className: "mwi-lite-task-stock", "data-mwi-lite": "1", dataset: { level: e.count === 0 ? "zero" : "ok" }, textContent: e.text, title: e.title })
      ));
      if (!existing) host.appendChild(group);
      card.setAttribute("data-mwi-task-stock", sig);
    }
  };

  const readCardProgressMetrics = (card: Element, questById: Map<string, TaskQuestLike>, fiberQuest: TaskQuestLike | null): TaskProgressMetrics | null => {
    const claimReady = Boolean(findReadyClaimButton(card));
    if (fiberQuest) {
      const storeQuest = fiberQuest.id != null ? questById.get(String(fiberQuest.id)) : undefined;
      const same = storeQuest && storeQuest.actionHrid === fiberQuest.actionHrid && storeQuest.monsterHrid === fiberQuest.monsterHrid && Number(storeQuest.goalCount) === Number(fiberQuest.goalCount);
      const latest = storeQuest || fiberQuest;
      const cur = same ? Math.max(Number(storeQuest.currentCount ?? 0), Number(fiberQuest.currentCount ?? 0)) : Number(latest.currentCount ?? 0);
      const done = (s?: string) => s === "/quest_status/completed" || s === "/quest_status/claimed";
      const fromFiber = computeTaskProgress(cur, Number(latest.goalCount), claimReady || done(latest.status) || (Boolean(same) && done(fiberQuest.status)));
      if (fromFiber) return fromFiber;
    }
    const domProg = readDomCardProgress(card);
    if (!domProg) return null;
    if (domProg.goalCount != null && domProg.currentCount != null) return computeTaskProgress(domProg.currentCount, domProg.goalCount, claimReady);
    return domProg.progressPct != null ? computeTaskProgressFromPct(domProg.progressPct, claimReady) : null;
  };

  const findTaskProgressTextHost = (card: Element): HTMLElement | null => {
    const infoRoot = card.querySelector(TASK_INFO_SEL);
    if (!infoRoot) return null;
    const ok = (el: Element): el is HTMLElement => el instanceof HTMLElement && isProgressTextNode(el) && TASK_PROGRESS_TEXT_RE.test(el.textContent || "");
    for (const child of Array.from(infoRoot.children)) if (ok(child)) return child;
    for (const el of Array.from(infoRoot.querySelectorAll("div"))) if (ok(el)) return el;
    return null;
  };

  const renderTaskProgressBars = (cards: HTMLElement[], fiberQuests: Map<HTMLElement, TaskQuestLike | null>) => {
    if (!ctx) return;
    const lang = ctx.i18n.getLang(), questById = buildQuestByIdMap<TaskQuestLike>(ctx);

    for (const card of cards) {
      const metrics = readCardProgressMetrics(card, questById, fiberQuests.get(card) ?? null);
      const existing = card.querySelector<HTMLElement>(`.${TASK_PROGRESS_CLASS}`);
      if (!metrics) { existing?.remove(); card.removeAttribute("data-mwi-task-progress"); continue; }

      const progressHost = findTaskProgressTextHost(card), inlineMode = Boolean(progressHost);
      const sig = `${inlineMode ? 1 : 0}:${metrics.exact ? 1 : 0}:${metrics.current}/${metrics.goal}:${metrics.displayPct}:${metrics.fillPct}:${metrics.tone}:${lang}`;
      if (existing && card.getAttribute("data-mwi-task-progress") === sig && (!progressHost || existing.parentElement === progressHost)) continue;

      const tooltip = metrics.exact
        ? metrics.tone === "done"
          ? ctx.i18n.t(`进度: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()}（已完成）`, `Progress: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()} (Completed)`)
          : ctx.i18n.t(`进度: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()}（剩余 ${metrics.remaining.toLocaleString()}）`, `Progress: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()} (${metrics.remaining.toLocaleString()} left)`)
        : ctx.i18n.t(`进度: ${metrics.displayPct}%`, `Progress: ${metrics.displayPct}%`);

      let wrap = existing;
      let fillEl = wrap?.querySelector<HTMLElement>(".mwi-lite-task-progress-fill") || null;
      let pctEl = wrap?.querySelector<HTMLElement>(".mwi-lite-task-progress-pct") || null;
      if (!wrap || !fillEl || !pctEl) {
        wrap?.remove();
        fillEl = createEl("span", { className: "mwi-lite-task-progress-fill" });
        pctEl = createEl("span", { className: "mwi-lite-task-progress-pct" });
        wrap = createEl(
          "span", { className: TASK_PROGRESS_CLASS, "data-mwi-lite": "1" },
          createEl("span", { className: "mwi-lite-task-progress-track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" }, fillEl),
          pctEl
        );
      }

      if (progressHost) {
        if (wrap.parentElement !== progressHost) progressHost.appendChild(wrap);
      } else if (!wrap.isConnected) {
        const taskInfo = card.querySelector(TASK_INFO_SEL);
        const anchor = taskInfo?.querySelector(TASK_REWARDS_SEL) || card.querySelector(TASK_REWARDS_SEL) || (!taskInfo ? card.querySelector(TASK_BUTTONS_SEL) : null);
        if (anchor) anchor.insertAdjacentElement("beforebegin", wrap);
        else (taskInfo || card).appendChild(wrap);
      }

      wrap.dataset.inline = inlineMode ? "1" : "0";
      wrap.dataset.tone = metrics.tone;
      wrap.title = tooltip;
      wrap.querySelector<HTMLElement>(".mwi-lite-task-progress-track")?.setAttribute("aria-valuenow", String(metrics.displayPct));
      fillEl.style.width = `${metrics.fillPct}%`;
      // Render percentage via data-pct + CSS ::after so progressHost.textContent stays untouched for parsers.
      pctEl.dataset.pct = `${metrics.displayPct}%`;
      card.setAttribute("data-mwi-task-progress", sig);
    }
  };

  const renderTaskQueuedIndicators = (cards: HTMLElement[], fiberQuests: Map<HTMLElement, TaskQuestLike | null>) => {
    if (!ctx) return;
    const lang = ctx.i18n.getLang(), actions = ctx.gameData.getCharacterActions();
    const queuedMap = buildQueuedActionMap(Array.isArray(actions) ? actions : []);

    for (const card of cards) {
      let actionHrid: string | null = null;
      if (!findAnyClaimButton(card)) {
        const parsed = parseCard(card);
        const q = fiberQuests.get(card);
        if (parsed && !parsed.isCompleted && !parsed.isCombat) {
          ensureLookupMaps();
          const cd = ctx.gameData.getClientData();
          const activeQuest = q && q.status !== "/quest_status/completed" && q.status !== "/quest_status/claimed" ? q : null;
          actionHrid = resolveConsistentNonCombatActionHrid({
            skillType: parsed.skillType,
            taskTarget: parsed.taskTarget,
            quest: activeQuest,
            clientData: cd,
            getActionName: ctx.i18n.getActionName,
            resolveActionHrid: (target, expectedType) => (cd ? resolveActionHridByTarget(target, cd, expectedType) : null),
          });
        } else if (!parsed && q && q.status !== "/quest_status/completed" && q.status !== "/quest_status/claimed" && !q.monsterHrid && typeof q.actionHrid === "string" && q.actionHrid && !q.actionHrid.startsWith("/actions/combat/")) {
          actionHrid = q.actionHrid;
        }
      }

      const status = actionHrid ? queuedMap.get(actionHrid) || null : null;
      const existing = card.querySelector<HTMLSpanElement>(`.${TASK_QUEUED_BADGE_CLASS}`);
      if (!status) {
        existing?.remove();
        card.removeAttribute("data-mwi-task-queued");
        card.removeAttribute("data-mwi-task-queued-sig");
        continue;
      }

      const mode = status.isRunning ? "running" : "queued";
      const suffix = status.entries.length > 1 ? ` (+${status.entries.length - 1})` : "";
      const label = status.isRunning ? ctx.i18n.t(`▶ 执行中${suffix}`, `▶ Running${suffix}`) : ctx.i18n.t(`队列 #${status.primarySlot}${suffix}`, `Queue #${status.primarySlot}${suffix}`);
      const tooltip = status.entries.map((e) => {
        const cnt = e.isInfinite ? ctx!.i18n.t("∞ 次", "∞") : e.isRunning
          ? ctx!.i18n.t(`剩余 ${e.remainingCount?.toLocaleString() ?? 0} 次`, `${e.remainingCount?.toLocaleString() ?? 0} left`)
          : ctx!.i18n.t(`${e.maxCount?.toLocaleString() ?? 0} 次`, `${e.maxCount?.toLocaleString() ?? 0} acts`);
        return e.isRunning ? ctx!.i18n.t(`正在执行中 (#${e.slotIndex}) · ${cnt}`, `Running (#${e.slotIndex}) · ${cnt}`) : ctx!.i18n.t(`已在行动队列 (#${e.slotIndex}) · ${cnt}`, `In action queue (#${e.slotIndex}) · ${cnt}`);
      }).join("\n");
      const sig = `${mode}:${status.entries.map((e) => `${e.slotIndex}:${e.isInfinite ? "inf" : e.remainingCount}/${e.maxCount}`).join(",")}:${lang}`;
      if (existing && card.getAttribute("data-mwi-task-queued") === mode && card.getAttribute("data-mwi-task-queued-sig") === sig) continue;

      let badge = existing;
      if (!badge) {
        badge = createEl("span", { className: TASK_QUEUED_BADGE_CLASS, "data-mwi-lite": "1" });
        const actionHost = card.querySelector(TASK_ACTION_SEL);
        const lockBadge = actionHost?.querySelector(".mwi-lite-reroll-lock-badge");
        const nameEl = actionHost?.querySelector(TASK_NAME_SEL) || card.querySelector(TASK_NAME_SEL);
        const stockGroup = actionHost?.querySelector(".mwi-lite-task-stock-group");
        if (lockBadge) lockBadge.insertAdjacentElement("afterend", badge);
        else if (nameEl?.parentElement) nameEl.insertAdjacentElement("afterend", badge);
        else if (stockGroup) stockGroup.insertAdjacentElement("beforebegin", badge);
        else (actionHost || card).appendChild(badge);
      }

      badge.dataset.mode = mode;
      if (badge.textContent !== label) badge.textContent = label;
      if (badge.title !== tooltip) badge.title = tooltip;
      card.setAttribute("data-mwi-task-queued", mode);
      card.setAttribute("data-mwi-task-queued-sig", sig);
    }
  };

  const buildCardSortKey = (
    card: HTMLElement,
    idx: number,
    fiberQuests?: Map<HTMLElement, TaskQuestLike | null>,
    questById?: Map<string, TaskQuestLike>
  ) => {
    const parsed = parseCard(card);
    const quest = parsed ? resolveQuestForCard(card, fiberQuests ? (fiberQuests.get(card) ?? null) : undefined, questById) : null;
    const resolved = parsed ? resolveIconForCard(parsed, quest) : null;
    return {
      card, idx, isCompleted: parsed?.isCompleted ?? false,
      skillOrder: parsed ? SKILL_ORDER[parsed.skillType] ?? 999 : 999,
      isCombat: parsed?.isCombat ?? false,
      monsterSortIndex: resolved?.monsterSortIndex ?? 999_999_999,
      targetName: parsed?.taskTarget || "",
    };
  };

  type CardSortKey = ReturnType<typeof buildCardSortKey>;
  const compareCardSortKeys = (a: CardSortKey, b: CardSortKey, preserveIdx = true): number => {
    if (a.isCompleted !== b.isCompleted) return a.isCompleted ? -1 : 1;
    if (sortMode === "skill") {
      if (a.skillOrder !== b.skillOrder) return a.skillOrder - b.skillOrder;
      if (a.isCombat && b.isCombat && a.monsterSortIndex !== b.monsterSortIndex) return a.monsterSortIndex - b.monsterSortIndex;
    }
    const cmp = a.targetName.localeCompare(b.targetName, "zh-CN");
    return cmp !== 0 ? cmp : preserveIdx ? a.idx - b.idx : 0;
  };

  const sortTaskCards = (
    force = false,
    fiberQuests?: Map<HTMLElement, TaskQuestLike | null>,
    questById?: Map<string, TaskQuestLike>
  ) => {
    if (!ctx || (!force && !autoSort)) return;
    const taskList = getTaskList();
    if (!taskList) return;
    let cards = getCardsFromList(taskList);

    if (!force && pendingUnreadReveal) {
      if (Date.now() > pendingUnreadReveal.expiresAt) pendingUnreadReveal = null;
      else {
        const prev = pendingUnreadReveal.prevKnownCards, added = cards.filter((c) => !prev.has(c));
        if (added.length) {
          const firstExisting = cards.find((c) => prev.has(c)) || null;
          for (const c of added) { pinnedUnreadCards.add(c); c.setAttribute("data-mwi-unread-pinned", "1"); }
          if (firstExisting && added.some((c, i) => cards[i] !== c)) for (const c of added) taskList.insertBefore(c, firstExisting);
          pendingUnreadReveal = null;
          cards = getCardsFromList(taskList);
        }
      }
    }

    if (!force && Date.now() - lastPointerDownTs < 250) {
      timers.push(window.setTimeout(() => sortTaskCards(false), 260));
      return;
    }

    if (pendingRerollReplace) {
      if (Date.now() > pendingRerollReplace.expiresAt) pendingRerollReplace = null;
      else if (!(pendingRerollReplace.oldCard.isConnected && cards.includes(pendingRerollReplace.oldCard))) {
        const added = cards.filter((c) => !pendingRerollReplace!.prevKnownCards.has(c));
        const repl = added.find((c) => !parseCard(c)?.isCompleted) || added[0];
        pinnedRerollCards.delete(pendingRerollReplace.oldCard);
        expandingRerollCards.delete(pendingRerollReplace.oldCard);
        pinnedUnreadCards.delete(pendingRerollReplace.oldCard);
        if (repl) {
          pinnedRerollCards.add(repl);
          repl.setAttribute("data-mwi-reroll-pinned", "1");
          const rest = cards.filter((c) => c !== repl);
          const anchor = rest[Math.max(0, Math.min(pendingRerollReplace.slotIdx, rest.length))] || null;
          if (repl.nextSibling !== anchor) taskList.insertBefore(repl, anchor);
          cards = getCardsFromList(taskList);
        }
        pendingRerollReplace = null;
      }
    }
    if (cards.length < 2) return;

    for (const set of [pinnedRerollCards, expandingRerollCards, pinnedUnreadCards]) for (const c of set) if (!c.isConnected) set.delete(c);
    const ordered: Array<HTMLElement | null> = new Array(cards.length).fill(null);
    const unpinned: CardSortKey[] = [];
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (!force && (pinnedUnreadCards.has(c) || pinnedRerollCards.has(c) || expandingRerollCards.has(c))) ordered[i] = c;
      else unpinned.push(buildCardSortKey(c, i, fiberQuests, questById));
    }
    unpinned.sort((a, b) => compareCardSortKeys(a, b, true));

    let uIdx = 0;
    const finalOrder = ordered.map((c) => c ?? unpinned[uIdx++].card);
    if (finalOrder.every((c, i) => c === cards[i])) return;
    for (let i = finalOrder.length - 1; i >= 0; i--) {
      const next = i + 1 < finalOrder.length ? finalOrder[i + 1] : null;
      if (finalOrder[i].nextSibling !== next) taskList.insertBefore(finalOrder[i], next);
    }
  };

  const syncClaimNextButton = (cards?: Element[]) => {
    const btn = ctx
      ? (ctx.domScheduler.getActiveRouteElement() || document).querySelector<HTMLButtonElement>(".mwi-lite-task-claim-next")
      : null;
    if (!ctx || !btn) return;
    const title = ctx.i18n.t("领取下一个已完成任务的积分奖励（每次点击领取 1 个）", "Claim reward from the next completed task (1 click = 1 claim)");
    let readyCount = 0, pendingCount = 0;
    for (const c of cards ?? getTaskCards()) {
      const claimBtn = findAnyClaimButton(c);
      if (!claimBtn) continue;
      pendingCount++;
      if (isBtnReady(claimBtn)) readyCount++;
    }

    const clearCooldown = () => {
      cooldownWaitStartTs = 0;
      if (cooldownSyncTimer !== null) { clearTimeout(cooldownSyncTimer); cooldownSyncTimer = null; }
    };
    const apply = (disabled: boolean, ready: "0" | "1", text: string) => {
      if (btn.disabled !== disabled) btn.disabled = disabled;
      if (btn.dataset.ready !== ready) btn.dataset.ready = ready;
      if (btn.textContent !== text) btn.textContent = text;
      if (btn.title !== title) btn.title = title;
    };

    if (readyCount > 0) {
      clearCooldown();
      apply(false, "1", ctx.i18n.t(`领取下一个 (${readyCount})`, `Claim Next (${readyCount})`));
    } else if (pendingCount > 0) {
      apply(true, "0", ctx.i18n.t(`冷却中 (${pendingCount})`, `Cooldown (${pendingCount})`));
      if (btn.isConnected && ctx.domScheduler.getActiveRoute() === "tasks" && cooldownSyncTimer === null && !destroyed) {
        if (cooldownWaitStartTs === 0) cooldownWaitStartTs = Date.now();
        if (Date.now() - cooldownWaitStartTs < 2500) {
          cooldownSyncTimer = window.setTimeout(() => {
            cooldownSyncTimer = null;
            if (!destroyed && ctx?.domScheduler.getActiveRoute() === "tasks") syncClaimNextButton();
          }, 200);
        }
      }
    } else {
      clearCooldown();
      apply(true, "0", ctx.i18n.t("领取下一个", "Claim Next"));
    }
  };

  const claimNextCompletedTask = () => {
    if (!ctx || destroyed) return;
    const cards = getTaskCards(), targetBtn = cards.map(findReadyClaimButton).find(Boolean) || null;
    if (!targetBtn) return syncClaimNextButton(cards);
    try { targetBtn.click(); } catch {}
    syncClaimNextButton();
    timers.push(window.setTimeout(() => { if (!destroyed && ctx?.domScheduler.getActiveRoute() === "tasks") syncClaimNextButton(); }, 120));
  };

  const injectToolbar = () => {
    const slotCount = ctx ? findTaskPanelElement(ctx, SLOT_COUNT_SEL) : null;
    if (!ctx || !slotCount || slotCount.querySelector(".mwi-lite-task-toolbar")) return;
    const btnBase = "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-lite-task-btn";
    const mkBtn = (extra: string, onClick: () => void) =>
      createEl("button", { type: "button", className: extra ? `${btnBase} ${extra}` : btnBase, onClick: (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); onClick(); } });

    const claimNextBtn = mkBtn("mwi-lite-task-claim-next", claimNextCompletedTask);
    const sortBtn = mkBtn("", () => {
      sortMode = sortMode === "skill" ? "name" : "skill";
      manualSortedActive = true;
      clearTaskPins();
      syncSort();
      savePref();
      sortTaskCards(true);
    });
    const autoBtn = mkBtn("mwi-lite-task-auto", () => {
      autoSort = !autoSort;
      if (autoSort) { manualSortedActive = false; clearTaskPins(); }
      syncAuto();
      savePref();
      if (autoSort) sortTaskCards(true);
    });
    const syncSort = () => { sortBtn.textContent = `${ctx!.i18n.t("排序", "Sort")}: ${sortMode === "skill" ? ctx!.i18n.t("按类型", "Skill") : ctx!.i18n.t("按名称", "Name")}`; };
    const syncAuto = () => { autoBtn.textContent = autoSort ? ctx!.i18n.t("自动排序: 开", "Auto: ON") : ctx!.i18n.t("自动排序: 关", "Auto: OFF"); autoBtn.dataset.active = autoSort ? "1" : "0"; };
    syncSort();
    syncAuto();
    slotCount.appendChild(createEl("span", { className: "mwi-lite-task-toolbar", "data-mwi-lite": "1" }, claimNextBtn, sortBtn, autoBtn));
    syncClaimNextButton();
  };

  const injectTaskMinusOneButton = () => {
    if (!ctx) return;
    const panel = document.querySelector(SKILL_DETAIL_SEL);
    if (!panel || panel.querySelector(`#${TASK_N1_ID}`)) return;
    const inputSections = panel.querySelectorAll('[class*="maxActionCountInput"]');
    const firstSection = inputSections[0], mainInput = firstSection?.querySelector<HTMLInputElement>('input[class*="Input_input"]');
    if (!firstSection || !mainInput) return;

    const btn = createEl("button", { type: "button", className: "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-px-btn-gold mwi-lite-task-n1-btn" });
    const wrap = createEl("div", { id: TASK_N1_ID, "data-mwi-lite": "1" }, createEl("span", { textContent: ctx.i18n.t("任务次数 ", "Task count ") }), btn, createEl("span", { textContent: " (N-1)" }));
    const siblingBtns = firstSection.querySelectorAll(":scope > button");
    if (siblingBtns.length) siblingBtns[siblingBtns.length - 1].insertAdjacentElement("afterend", wrap);
    else firstSection.appendChild(wrap);

    const updateBtn = () => {
      const base = parseActionCount(mainInput.value);
      btn.textContent = base !== null && base > 0 ? formatActionCount(Math.max(base - 1, 0)) : "-";
      btn.disabled = base === null || base <= 1;
    };
    const signal = listenerAbort?.signal;
    btn.addEventListener("click", (e) => {
      e.preventDefault(); e.stopPropagation();
      const base = parseActionCount(mainInput.value);
      if (base !== null && base > 1) { setReactInputValue(mainInput, Math.max(base - 1, 0)); updateBtn(); }
    });
    mainInput.addEventListener("input", updateBtn, { signal });
    mainInput.addEventListener("change", updateBtn, { signal });
    inputSections[1]?.querySelector<HTMLInputElement>('input[class*="Input_input"]')?.addEventListener("input", updateBtn, { signal });
    updateBtn();
    timers.push(window.setTimeout(updateBtn, 150));
  };

  const buildTaskCardKeys = (cards: Element[]): string[] => {
    const counts = new Map<string, number>();
    return cards.map((card, idx) => {
      const base = parseCard(card)?.fullText || (card.querySelector(TASK_NAME_SEL)?.textContent || "").trim();
      if (!base) return `idx:${idx}`;
      const nth = counts.get(base) || 0;
      counts.set(base, nth + 1);
      return `${base}#${nth}`;
    });
  };

  const setQueueFeedback = (taskKey: string, label: string, tone: "ok" | "err") => {
    queueFeedbackMap.set(taskKey, { label, tone, expiresAt: Date.now() + QUEUE_FEEDBACK_TTL_MS });
    timers.push(window.setTimeout(() => {
      const cur = queueFeedbackMap.get(taskKey);
      if (cur && cur.expiresAt <= Date.now()) {
        queueFeedbackMap.delete(taskKey);
        if (!destroyed && ctx?.domScheduler.getActiveRoute() === "tasks") {
          const list = getTaskCards();
          if (list.length) renderTaskQueueButtons(list);
        }
      }
    }, QUEUE_FEEDBACK_TTL_MS + 20));
  };

  const captureVisualFreezeOverlay = (savedTabScrollTop: number) => {
    const mainPanel = findRealGameElement<HTMLElement>(document, MAIN_PANEL_SEL);
    const tasksPanel = findRealGameElement<HTMLElement>(document, TASKS_PANEL_SEL);
    if (!mainPanel || !tasksPanel) return { mount: () => {}, remove: () => {} };
    const clone = tasksPanel.cloneNode(true) as HTMLElement;
    clone.style.cssText = "width:100%;height:100%;box-sizing:border-box";
    const clonedTabPanel = clone.querySelector<HTMLElement>(TAB_PANEL_SEL);
    let overlayEl: HTMLElement | null = null;
    return {
      mount() {
        if (overlayEl || destroyed || !document.body) return;
        const r = mainPanel.getBoundingClientRect(), bg = getComputedStyle(mainPanel).backgroundColor || "#121629";
        document.getElementById(FREEZE_OVERLAY_ID)?.remove();
        overlayEl = createEl("div", {
          id: FREEZE_OVERLAY_ID, "data-mwi-lite": "1",
          style: `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${bg === "rgba(0, 0, 0, 0)" || bg === "transparent" ? "#121629" : bg};z-index:9400;overflow:hidden;pointer-events:auto`,
        }, clone);
        document.body.appendChild(overlayEl);
        if (clonedTabPanel && savedTabScrollTop > 0) clonedTabPanel.scrollTop = savedTabScrollTop;
      },
      remove() { overlayEl?.remove(); overlayEl = null; },
    };
  };

  const renderTaskQueueButtons = (cards: HTMLElement[]) => {
    if (!ctx) return;
    const now = Date.now(), autoMinusOne = ctx.isFeatureEnabled(TASK_AUTO_N1_MODULE_ID);
    const baseText = ctx.i18n.t("添加到队列", "Add to Queue");
    const baseTitle = autoMinusOne
      ? ctx.i18n.t("后台静默前往，自动合并同类进行中任务并按 (N-1)（Boss 除外）添加到队列后返回任务界面", "Silently go, merge same-target active tasks, apply (N-1) (except Boss), add to queue, and return")
      : ctx.i18n.t("后台静默前往，自动合并同类进行中任务并添加到队列后返回任务界面", "Silently go, merge same-target active tasks, add to queue, and return");

    const taskKeys = buildTaskCardKeys(cards);
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i], goBtn = findButtonByTextRe(card, GO_BTN_RE, TASK_QUEUE_BTN_CLASS);
      const existing = card.querySelector<HTMLButtonElement>(`button.${TASK_QUEUE_BTN_CLASS}`);
      if (!goBtn) { existing?.remove(); continue; }

      const fb = queueFeedbackMap.get(taskKeys[i]), activeFb = fb && fb.expiresAt > now ? fb : null;
      if (fb && !activeFb) queueFeedbackMap.delete(taskKeys[i]);

      let queueBtn = existing;
      if (!queueBtn) {
        queueBtn = createEl("button", {
          type: "button", className: `Button_button__1Fe9z mwi-px-btn ${TASK_QUEUE_BTN_CLASS}`, "data-mwi-lite": "1",
          onClick: (ev: MouseEvent) => {
            const ts = Date.now();
            ev.preventDefault(); ev.stopPropagation();
            const curCard = queueBtn!.closest(TASK_CARD_SEL);
            const curGoBtn = curCard ? findButtonByTextRe(curCard, GO_BTN_RE, TASK_QUEUE_BTN_CLASS) : null;
            if (curCard && curGoBtn && !curGoBtn.disabled) quickQueueTaskCard(curCard, curGoBtn, ts);
          },
        });
        goBtn.insertAdjacentElement("afterend", queueBtn);
      } else if (queueBtn.previousElementSibling !== goBtn) {
        goBtn.insertAdjacentElement("afterend", queueBtn);
      }

      const nextLabel = activeFb ? activeFb.label : baseText, nextState = activeFb ? activeFb.tone : "";
      const nextDisabled = goBtn.disabled || isQuickQueueing;
      if (queueBtn.textContent !== nextLabel) queueBtn.textContent = nextLabel;
      if (queueBtn.dataset.state !== nextState) {
        if (nextState) queueBtn.dataset.state = nextState;
        else queueBtn.removeAttribute("data-state");
      }
      if (queueBtn.disabled !== nextDisabled) queueBtn.disabled = nextDisabled;
      if (queueBtn.title !== baseTitle) queueBtn.title = baseTitle;
    }
  };

  const resolveQuickQueueMergeForCard = (card: Element, allCards: readonly Element[]) => {
    if (!ctx) return { mergedRemainingGoal: null, questCount: 0, isBossMonster: false };
    ensureLookupMaps();
    const cd = ctx.gameData.getClientData(), clickedQuest = readQuestFromCardFiber(card) as TaskQuestLike | null;
    let target: { hrid: string; isCombat: boolean } | null = clickedQuest?.monsterHrid
      ? { hrid: clickedQuest.monsterHrid, isCombat: true }
      : clickedQuest?.actionHrid ? { hrid: clickedQuest.actionHrid, isCombat: false } : null;
    if (!target) {
      const parsed = parseCard(card);
      if (parsed) {
        const hrid = parsed.isCombat ? resolveMonsterHridByTarget(parsed.taskTarget, cd) : resolveActionHridByTarget(parsed.taskTarget, cd);
        if (hrid) target = { hrid, isCombat: parsed.isCombat };
      }
    }
    if (!target) return { mergedRemainingGoal: null, questCount: 0, isBossMonster: false };
    const fiberQuests = allCards.map((c) => readQuestFromCardFiber(c)).filter(Boolean);
    const summary = resolveMergedTaskGoal(target, fiberQuests.length ? fiberQuests : ctx.gameData.getCharacterQuests(), clickedQuest);
    return {
      mergedRemainingGoal: summary.totalRemainingGoal > 0 ? summary.totalRemainingGoal : null,
      questCount: summary.questCount,
      isBossMonster: target.isCombat && Boolean(bossMonsterHrids?.has(target.hrid)),
    };
  };

  const quickQueueTaskCard = (card: Element, goBtn: HTMLButtonElement, clickStartTs: number) => {
    if (!ctx || destroyed || isQuickQueueing || !goBtn.isConnected || goBtn.disabled) return;
    const cardsBefore = getTaskCards(), mergeInfo = resolveQuickQueueMergeForCard(card, cardsBefore);
    const cardIdx = cardsBefore.indexOf(card as HTMLElement);
    const taskKey = cardIdx >= 0 ? buildTaskCardKeys(cardsBefore)[cardIdx] || "" : "";
    const isSorted = cardsBefore.length < 2 || cardsBefore.every((_, i) => i === 0 || compareCardSortKeys(buildCardSortKey(cardsBefore[i - 1], i - 1), buildCardSortKey(cardsBefore[i], i), false) <= 0);
    const preserveManualSort = manualSortedActive || isSorted;
    const tabScrollBefore = getTaskList()?.closest<HTMLElement>(TAB_PANEL_SEL)?.scrollTop ?? 0;
    const subScrollBefore = findRealGameElement(document, SUB_PANEL_SEL)?.scrollTop ?? 0;
    const winScrollXBefore = window.scrollX, winScrollYBefore = window.scrollY;

    isQuickQueueing = true;
    const freeze = captureVisualFreezeOverlay(tabScrollBefore);
    const navigateBackToTasks = () => {
      findTasksNavButton(document)?.click();
      if (!findRealGameElement(document, TASK_LIST_SEL)) findReactNavCore(document)?.handleChangeNavTarget?.("tasks");
    };

    const finalizeOnTasks = (feedback?: QueueFeedback): boolean => {
      const taskListAfter = findRealGameElement(document, TASK_LIST_SEL);
      if (!taskListAfter) return false;
      isQuickQueueing = false;
      if (feedback) setQueueFeedback(taskKey, feedback.label, feedback.tone);
      syncDom("tasks", autoSort || preserveManualSort);
      const tabAfter = taskListAfter.closest<HTMLElement>(TAB_PANEL_SEL);
      if (tabAfter && tabAfter.scrollTop !== tabScrollBefore) tabAfter.scrollTop = tabScrollBefore;
      const subAfter = findRealGameElement(document, SUB_PANEL_SEL);
      if (subAfter && subAfter.scrollTop !== subScrollBefore) subAfter.scrollTop = subScrollBefore;
      if (window.scrollX !== winScrollXBefore || window.scrollY !== winScrollYBefore) window.scrollTo(winScrollXBefore, winScrollYBefore);
      return true;
    };

    const tryDetailStep = (detail: HTMLElement, isSync: boolean): { status: "done" | "retry" | "leave-on-detail"; feedback?: QueueFeedback } => {
      const mainInput = detail.querySelector<HTMLInputElement>('[class*="maxActionCountInput"] input[class*="Input_input"]');
      const addQueueBtn = findButtonByTextRe(detail, ADD_TO_QUEUE_BTN_RE);
      const upgradeQueueBtn = findButtonByTextRe(detail, UPGRADE_QUEUE_BTN_RE);
      const startOnlyBtn = findButtonByTextRe(detail, START_ONLY_BTN_RE);

      if (!mainInput && !addQueueBtn && !upgradeQueueBtn && !startOnlyBtn) {
        return detail.querySelector(ACTION_DETAIL_MOUNTED_SEL)
          ? { status: "done", feedback: { label: ctx!.i18n.t("无法入队", "Cannot Queue"), tone: "err" } }
          : { status: "retry" };
      }
      if (upgradeQueueBtn && !addQueueBtn) return { status: "done", feedback: { label: ctx!.i18n.t("队列已满", "Queue Full"), tone: "err" } };

      if (mainInput) {
        const base = parseActionCount(mainInput.value);
        const target = computeMergedQuickQueueCount({ baseInputCount: base, mergedRemainingGoal: mergeInfo.mergedRemainingGoal, isBossMonster: mergeInfo.isBossMonster, autoMinusOne: ctx!.isFeatureEnabled(TASK_AUTO_N1_MODULE_ID) });
        if (target !== null && target !== base) setReactInputValue(mainInput, target, false);
      }
      // Never trigger synthetic clicks if the action detail mounted asynchronously outside the user event.
      if (!isSync) return { status: "leave-on-detail" };

      const latestAddBtn = findButtonByTextRe(detail, ADD_TO_QUEUE_BTN_RE);
      if (latestAddBtn) {
        if (!isBtnReady(latestAddBtn)) return { status: "done", feedback: { label: ctx!.i18n.t("无法入队", "Cannot Queue"), tone: "err" } };
        latestAddBtn.click();
        return {
          status: "done",
          feedback: { label: mergeInfo.questCount > 1 ? ctx!.i18n.t(`✓ 已合并(${mergeInfo.questCount})`, `✓ Merged (${mergeInfo.questCount})`) : ctx!.i18n.t("✓ 已入队", "✓ Queued"), tone: "ok" },
        };
      }

      const detailCount = getDetailActionCount(detail);
      const isEmptyQueue = detailCount !== null ? detailCount === 0 : ctx!.gameData.getCharacterActions().length === 0;
      let startBtn = isEmptyQueue ? findButtonByTextRe(detail, START_ONLY_BTN_RE) : null;
      if (!startBtn && isEmptyQueue && detail.querySelector('[class*="enhancingComponent"], [class*="alchemyComponent"]')) {
        const okBtn = detail.querySelector<HTMLButtonElement>('[class*="buttonsContainer"] button[class*="Button_success"]');
        if (okBtn && !STOP_BTN_RE.test((okBtn.textContent || "").trim())) startBtn = okBtn;
      }
      if (startBtn) {
        if (!isBtnReady(startBtn)) return { status: "done", feedback: { label: ctx!.i18n.t("无法开始", "Cannot Start"), tone: "err" } };
        startBtn.click();
        return {
          status: "done",
          feedback: { label: mergeInfo.questCount > 1 ? ctx!.i18n.t(`✓ 已合并开始(${mergeInfo.questCount})`, `✓ Started (${mergeInfo.questCount})`) : ctx!.i18n.t("✓ 已开始", "✓ Started"), tone: "ok" },
        };
      }
      return { status: "done", feedback: { label: ctx!.i18n.t("无法入队", "Cannot Queue"), tone: "err" } };
    };

    goBtn.click();
    const syncDetail = findRealGameElement<HTMLElement>(document, SKILL_DETAIL_SEL);
    let pendingFeedback: QueueFeedback | undefined, detailHandled = false, backNavTs = 0;
    if (syncDetail) {
      const step = tryDetailStep(syncDetail, true);
      if (step.status === "done") {
        detailHandled = true;
        pendingFeedback = step.feedback;
        backNavTs = Date.now();
        navigateBackToTasks();
        if (finalizeOnTasks(pendingFeedback)) return;
      }
    }

    freeze.mount();
    let pollId: number | null = null, guardId: number | null = null, restoreId: number | null = null, finished = false;
    const clearAsyncTimers = () => {
      if (pollId !== null) clearTimeout(pollId);
      if (guardId !== null) clearTimeout(guardId);
      if (restoreId !== null) clearTimeout(restoreId);
    };
    const releaseOverlay = () => { quickQueueAsyncCleanup = null; freeze.remove(); };

    const cleanupAsync = (fallbackFb?: QueueFeedback, keepOnDetail = false) => {
      if (finished) return;
      finished = true;
      clearAsyncTimers();
      if (keepOnDetail) { releaseOverlay(); isQuickQueueing = false; return; }
      const fb = fallbackFb ?? pendingFeedback;
      if (!findRealGameElement(document, TASK_LIST_SEL)) navigateBackToTasks();
      if (finalizeOnTasks(fb)) return releaseOverlay();
      isQuickQueueing = false;
      if (fb) setQueueFeedback(taskKey, fb.label, fb.tone);
      const start = Date.now();
      const waitRestore = () => {
        if (destroyed || finalizeOnTasks(fb) || Date.now() - start >= 300) return releaseOverlay();
        restoreId = window.setTimeout(waitRestore, 16);
      };
      restoreId = window.setTimeout(waitRestore, 16);
    };

    quickQueueAsyncCleanup = () => {
      if (finished) return;
      finished = true;
      clearAsyncTimers();
      releaseOverlay();
      isQuickQueueing = false;
    };

    const timeoutFb = (): QueueFeedback => ({ label: ctx!.i18n.t("操作超时", "Timeout"), tone: "err" });
    const tick = () => {
      if (finished || destroyed) return cleanupAsync();
      if (!detailHandled) {
        const detail = findRealGameElement<HTMLElement>(document, SKILL_DETAIL_SEL);
        if (detail) {
          const step = tryDetailStep(detail, false);
          if (step.status === "leave-on-detail") return cleanupAsync(undefined, true);
          if (step.status === "done") {
            detailHandled = true;
            pendingFeedback = step.feedback;
            backNavTs = Date.now();
            navigateBackToTasks();
          }
        }
      } else if (!findRealGameElement(document, TASK_LIST_SEL) && Date.now() - backNavTs >= 250) {
        backNavTs = Date.now();
        navigateBackToTasks();
      }
      if (detailHandled && finalizeOnTasks(pendingFeedback)) {
        finished = true;
        clearAsyncTimers();
        return releaseOverlay();
      }
      if (Date.now() - clickStartTs >= QUICK_QUEUE_ASYNC_TIMEOUT_MS) return cleanupAsync(detailHandled ? pendingFeedback : timeoutFb());
      pollId = window.setTimeout(tick, 16);
    };

    guardId = window.setTimeout(() => cleanupAsync(detailHandled ? pendingFeedback : timeoutFb()), QUICK_QUEUE_ASYNC_TIMEOUT_MS + 40);
    timers.push(guardId);
    pollId = window.setTimeout(tick, 16);
  };

  const bindTaskListListeners = (taskList: Element) => {
    lastTaskListRef = taskList;
    const signal = listenerAbort?.signal;
    taskList.addEventListener("pointerdown", () => { lastPointerDownTs = Date.now(); }, { capture: true, signal });
    taskList.addEventListener("click", (ev) => {
      const btn = ev.target instanceof Element ? ev.target.closest("button") : null;
      if (!btn || btn.hasAttribute("data-mwi-lite")) return;
      if (btn.closest(UNREAD_TASKS_SEL)) {
        pendingUnreadReveal = { prevKnownCards: new Set(getCardsFromList(taskList)), expiresAt: Date.now() + 5000 };
        return;
      }
      const card = btn.closest<HTMLElement>(TASK_CARD_SEL);
      if (!card) return;
      const text = (btn.textContent || "").trim();
      if (REROLL_ENTRY_BTN_RE.test(text)) expandingRerollCards.add(card);
      else if (REROLL_BACK_BTN_RE.test(text)) expandingRerollCards.delete(card);
      else if (btn.closest('[class*="rerollOptionsContainer"]') || REROLL_CONFIRM_BTN_RE.test(text)) {
        expandingRerollCards.delete(card);
        pinnedRerollCards.add(card);
        card.setAttribute("data-mwi-reroll-pinned", "1");
        const curCards = getCardsFromList(taskList), slotIdx = curCards.indexOf(card);
        pendingRerollReplace = { oldCard: card, slotIdx: slotIdx >= 0 ? slotIdx : 0, prevKnownCards: new Set(curCards), expiresAt: Date.now() + 5000 };
      }
    }, { capture: true, signal });
  };

  const syncDom = (route: string, forceSort = false) => {
    injectTaskMinusOneButton();
    const taskList = route === "tasks" ? getTaskList() : findRealGameElement(document, TASK_LIST_SEL);
    if (!taskList) return;
    injectToolbar();
    if (lastTaskListRef !== taskList) bindTaskListListeners(taskList);

    const cards = getCardsFromList(taskList);
    syncClaimNextButton(cards);
    if (!cards.length) return;

    const fiberQuests = new Map<HTMLElement, TaskQuestLike | null>();
    for (const card of cards) fiberQuests.set(card, readQuestFromCardFiber(card) as TaskQuestLike | null);
    const questById = buildQuestByIdMap<TaskQuestLike>(ctx);

    renderTaskIcons(cards, fiberQuests, questById);
    renderTaskStockBadges(cards, fiberQuests, questById);
    renderTaskQueuedIndicators(cards, fiberQuests);
    renderTaskProgressBars(cards, fiberQuests);
    sortTaskCards(forceSort, fiberQuests, questById);
    renderTaskQueueButtons(cards);
  };

  return {
    id: "planner-task-board",
    nameZh: "任务图标、排序与快速入队",
    nameEn: "Task Icons, Sorter & Quick-Queue",
    descriptionZh: "显示任务图标、同行像素进度条、队列中显眼提醒、库存与自动排序，支持原地「领取下一个」（1:1 点击）、「前往」旁「添加到队列」（自动合并同类进行中任务）及 (N-1) 按钮",
    descriptionEn: "Task icons, inline pixel progress bars, in-queue indicators, stock badges, sorter, 1:1 Claim Next button, Quick-Queue beside Go (auto-merges same-target active tasks), and (N-1) action helper",
    category: "planner",
    defaultEnabled: true,
    routes: ["tasks", "production", "combat"],

    init(context) {
      ctx = context;
      destroyed = false;
      cooldownWaitStartTs = 0;
      listenerAbort = new AbortController();
      const saved = ctx.storage.get<TaskSortPref | null>(TASK_SORT_PREF_KEY, null);
      if (saved) {
        if (saved.mode === "skill" || saved.mode === "name") sortMode = saved.mode;
        if (typeof saved.autoSort === "boolean") autoSort = saved.autoSort;
      }

      unregStyle = ctx.addStyle(
        "planner-task-board",
        `.mwi-lite-task-toolbar{display:inline-flex;align-items:center;gap:6px;margin-left:10px;vertical-align:middle}
.mwi-lite-task-btn{padding:2px 8px!important;font-size:11.5px!important;border-radius:0!important}
.mwi-lite-task-auto[data-active="1"]{border-color:var(--mwi-px-green-soft,#86efac)!important;background:var(--mwi-px-btn-green)!important}
.mwi-lite-task-auto[data-active="0"]{background:linear-gradient(180deg,#27324a 0%,#1a2235 100%)!important;border-color:#64748b!important}
.mwi-lite-task-claim-next{font-variant-numeric:tabular-nums!important}
.mwi-lite-task-claim-next[data-ready="1"]{border-color:var(--mwi-px-gold,#fde047)!important;background:var(--mwi-px-btn-gold)!important;color:#fef08a!important;box-shadow:0 0 0 1px #080d1a,inset 1px 1px 0 #eab308!important}
.mwi-lite-task-claim-next:disabled{opacity:.5;cursor:not-allowed!important;background:linear-gradient(180deg,#27324a 0%,#1a2235 100%)!important;border-color:#64748b!important;color:#94a3b8!important}
.mwi-lite-task-icon{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-right:6px;background:#0e1634;border:1px solid var(--mwi-px-border-inner,#4f6fc4);box-shadow:0 0 0 1px #070b16;vertical-align:middle;pointer-events:none;flex-shrink:0}.mwi-lite-task-icon svg{width:20px;height:20px;display:block}
${TASK_ACTION_SEL}{display:flex!important;align-items:center!important;justify-content:flex-start!important;flex-wrap:wrap!important;gap:4px 8px!important}
.mwi-lite-task-stock-group{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:4px;max-width:100%;margin-left:auto}
.mwi-lite-task-stock{display:inline-flex;align-items:center;max-width:100%;padding:1px 6px;font:700 11px/1.35 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;background:#0b1228;border:1px solid var(--mwi-px-border-inner,#4f6fc4);box-shadow:0 0 0 1px #070b16;color:var(--mwi-px-accent,#93c5fd);white-space:nowrap;flex-shrink:0}
.mwi-lite-task-stock[data-level="zero"]{background:#3d2a06;border-color:var(--mwi-px-gold,#fde047);color:var(--mwi-px-gold,#fde047)}
${TASK_CARD_SEL}[data-mwi-task-queued]{position:relative!important;border-color:rgba(56,189,248,.72)!important;background-image:linear-gradient(90deg,rgba(56,189,248,.13) 0%,rgba(56,189,248,.03) 38%,transparent 72%)!important}
${TASK_CARD_SEL}[data-mwi-task-queued="running"]{border-color:rgba(34,211,238,.88)!important;background-image:linear-gradient(90deg,rgba(34,211,238,.18) 0%,rgba(34,211,238,.04) 44%,transparent 78%)!important}
${TASK_CARD_SEL}[data-mwi-task-queued]::before{content:"";position:absolute;left:2px;top:2px;bottom:2px;width:4px;z-index:2;pointer-events:none;background:#38bdf8;box-shadow:0 0 6px rgba(56,189,248,.55)}
${TASK_CARD_SEL}[data-mwi-task-queued="running"]::before{background:#22d3ee;box-shadow:0 0 8px rgba(34,211,238,.8)}
.${TASK_QUEUED_BADGE_CLASS}{display:inline-flex;align-items:center;padding:1px 6px;font:800 10.5px/1.35 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;letter-spacing:.02em;white-space:nowrap;flex-shrink:0;background:linear-gradient(180deg,#1d4ed8 0%,#1e3a8a 100%);border:1px solid #38bdf8;box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 rgba(125,211,252,.35);color:#e0f2fe;text-shadow:1px 1px 0 #070b16}
.${TASK_QUEUED_BADGE_CLASS}[data-mode="running"]{background:linear-gradient(180deg,#0e7490 0%,#155e75 100%);border-color:#67e8f9;box-shadow:0 0 0 1px #070b16,0 0 8px rgba(34,211,238,.45),inset 1px 1px 0 rgba(165,243,252,.45);color:#ecfeff}
${TASK_CARD_SEL}:has(.${TASK_PROGRESS_CLASS}) ${TASK_PROGRESS_BAR_SEL}{display:none!important}
${TASK_INFO_SEL} :has(> .${TASK_PROGRESS_CLASS}){display:flex!important;align-items:center!important;flex-wrap:wrap!important;row-gap:4px!important;column-gap:0!important;width:100%!important}
.${TASK_PROGRESS_CLASS}{display:inline-flex;align-items:center;gap:6px;width:100%;max-width:260px;margin:4px 0 3px;box-sizing:border-box;vertical-align:middle}
.${TASK_PROGRESS_CLASS}[data-inline="1"]{flex:1 1 110px;min-width:96px;max-width:240px;width:auto;margin:0 0 0 10px}
.mwi-lite-task-progress-track{display:block;position:relative;flex:1 1 auto;min-width:64px;height:11px;overflow:hidden;background:#080d1e;border:1px solid var(--mwi-px-border-inner,#4f6fc4);box-shadow:0 0 0 1px var(--mwi-px-border-dark,#070b16),inset 0 1px 0 rgba(0,0,0,.72),inset 0 -1px 0 rgba(147,197,253,.12);box-sizing:border-box}
.mwi-lite-task-progress-track::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 5px,rgba(7,11,22,.42) 5px 6px)}
.mwi-lite-task-progress-fill{display:block;position:relative;height:100%;width:0%;transition:width 140ms steps(8,end);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -2px 0 rgba(0,0,0,.3)}
.mwi-lite-task-progress-pct{flex:0 0 auto;min-width:28px;text-align:left;font:800 11px/1 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;letter-spacing:.02em;white-space:nowrap}.mwi-lite-task-progress-pct::after{content:attr(data-pct)}
.${TASK_PROGRESS_CLASS}[data-tone="zero"] .mwi-lite-task-progress-track{border-color:#36497a}.${TASK_PROGRESS_CLASS}[data-tone="zero"] .mwi-lite-task-progress-fill{background:#1e293b}.${TASK_PROGRESS_CLASS}[data-tone="zero"] .mwi-lite-task-progress-pct{color:var(--mwi-px-muted,#7f95cc)}
.${TASK_PROGRESS_CLASS}[data-tone="mid"] .mwi-lite-task-progress-fill{background:linear-gradient(180deg,#60a5fa 0%,#3b82f6 55%,#1d4ed8 100%)}.${TASK_PROGRESS_CLASS}[data-tone="mid"] .mwi-lite-task-progress-pct{color:var(--mwi-px-accent,#93c5fd)}
.${TASK_PROGRESS_CLASS}[data-tone="near"] .mwi-lite-task-progress-track{border-color:#d4a62a}.${TASK_PROGRESS_CLASS}[data-tone="near"] .mwi-lite-task-progress-fill{background:linear-gradient(180deg,#fef08a 0%,#eab308 55%,#a16207 100%)}.${TASK_PROGRESS_CLASS}[data-tone="near"] .mwi-lite-task-progress-pct{color:var(--mwi-px-gold,#fde047)}
.${TASK_PROGRESS_CLASS}[data-tone="done"] .mwi-lite-task-progress-track{border-color:var(--mwi-px-green-soft,#86efac)}.${TASK_PROGRESS_CLASS}[data-tone="done"] .mwi-lite-task-progress-fill{background:linear-gradient(180deg,#86efac 0%,#22c55e 55%,#15803d 100%)}.${TASK_PROGRESS_CLASS}[data-tone="done"] .mwi-lite-task-progress-pct{color:var(--mwi-px-green,#4ade80)}
#${TASK_N1_ID}{display:inline-flex;align-items:center;gap:4px;margin-left:6px;color:var(--mwi-px-gold,#fde047);font:11.5px var(--mwi-px-mono,monospace)}
#${TASK_N1_ID} .mwi-lite-task-n1-btn{padding:2px 7px!important;font-weight:800!important;border-radius:0!important;box-shadow:0 0 0 1px #080d1a,inset 1px 1px 0 #eab308!important}
[class*="RandomTask_buttonsContainer"]:has(.${TASK_QUEUE_BTN_CLASS}){flex-wrap:wrap!important;gap:4px 6px!important}
[class*="RandomTask_buttonsContainer"]:has(.${TASK_QUEUE_BTN_CLASS})>[class*="RandomTask_buttonGroup"]{margin-right:auto!important}
.${TASK_QUEUE_BTN_CLASS}{padding:0 10px!important;border-radius:0!important;font-size:12px!important}
@media (max-width:767px){.${TASK_QUEUE_BTN_CLASS}{padding:0 7px!important;font-size:10px!important}}
.${TASK_QUEUE_BTN_CLASS}[data-state="ok"]{border-color:var(--mwi-px-green-soft,#86efac)!important;background:var(--mwi-px-btn-green)!important;color:#dcfce7!important}
.${TASK_QUEUE_BTN_CLASS}[data-state="err"]{border-color:#fca5a5!important;background:var(--mwi-px-btn-red)!important;color:#fee2e2!important}`
      );

      const scheduleTasksRefresh = () => {
        if (ctx?.domScheduler.getActiveRoute() !== "tasks") return;
        if (refreshTimerId !== null) clearTimeout(refreshTimerId);
        refreshTimerId = window.setTimeout(() => { refreshTimerId = null; ctx?.domScheduler.scheduleRun(false); }, 120);
      };

      unsubs = [
        ...["quests_updated", "items_updated", "actions_updated", "action_completed", "character_initialized"].map((ev) => ctx!.gameData.on(ev, scheduleTasksRefresh)),
        ctx.domScheduler.onRouteChange((nextRoute) => { if (nextRoute !== "tasks" && !isQuickQueueing) clearTaskPins(); }),
      ];

      return () => {
        destroyed = true;
        manifestDone = false;
        manifestNextRetryTs = 0;
        monsterSpriteNextRetryTs = 0;
        isQuickQueueing = false;
        manualSortedActive = false;
        clearTaskPins();
        cooldownWaitStartTs = 0;
        quickQueueAsyncCleanup?.();
        quickQueueAsyncCleanup = null;
        queueFeedbackMap.clear();
        listenerAbort?.abort();
        listenerAbort = null;
        if (cooldownSyncTimer !== null) { clearTimeout(cooldownSyncTimer); cooldownSyncTimer = null; }
        if (refreshTimerId !== null) { clearTimeout(refreshTimerId); refreshTimerId = null; }
        unregStyle?.();
        unregStyle = null;
        unsubs.forEach((u) => u());
        unsubs = [];
        timers.forEach((t) => clearTimeout(t));
        timers = [];
        lastTaskListRef = null;
        document
          .querySelectorAll(`.mwi-lite-task-toolbar, .mwi-lite-task-icon, .mwi-lite-task-stock-group, .mwi-lite-task-stock, .${TASK_QUEUED_BADGE_CLASS}, .${TASK_PROGRESS_CLASS}, .${TASK_QUEUE_BTN_CLASS}, #${TASK_N1_ID}, #${FREEZE_OVERLAY_ID}, #${MONSTER_SPRITE_HOST_ID}`)
          .forEach((el) => el.remove());
        for (const attr of ["data-mwi-task-icon", "data-mwi-task-stock", "data-mwi-task-progress", "data-mwi-task-queued", "data-mwi-task-queued-sig"]) {
          document.querySelectorAll(`[${attr}]`).forEach((el) => el.removeAttribute(attr));
        }
        ctx = null;
      };
    },

    onDom(_doc, route) { syncDom(route); },
  };
}

export function createTaskAutoMinusOneModule(): FeatureModule {
  return {
    id: TASK_AUTO_N1_MODULE_ID,
    nameZh: "任务一键入队自动 (N-1)",
    nameEn: "Task Quick-Queue: Auto (N-1)",
    descriptionZh: "点击任务界面「添加到队列」时在合并同类任务后将总目标次数减 1（战斗 Boss 任务不做 N-1，按满额 N×10 场入队；N≤1 时保持不变，默认关闭）",
    descriptionEn: "Apply (N-1) after merging same-target active tasks when using Quick-Queue (skips N-1 for combat boss tasks so they queue full N×10 fights; keeps 1 if N≤1)",
    category: "planner",
    defaultEnabled: false,
    init() {},
  };
}
