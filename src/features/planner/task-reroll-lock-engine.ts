export type TokenThresholdMode = "require" | "any";
export type LockMatchReason = "skill" | "zone" | "target" | "tokens";
export type GuardedActionKind = "reroll" | "discard";
export type CardLockAdvanceEvent = "confirmed_allow" | "still_cooling" | "opened_confirm" | "started_cooldown";

export interface TaskRerollLockConfig {
  readonly actionTypes: readonly string[]; readonly zoneHrids: readonly string[]; readonly targetHrids: readonly string[];
  readonly minTaskTokens: number | null; readonly tokenMode: TokenThresholdMode; readonly skipNearComplete: boolean;
}
export interface LockStorageScope { readonly scopeKey: string; readonly isIroncow: boolean; readonly isSharedIroncow: boolean; }
export interface TaskQuestSnapshot {
  readonly id?: number | string; readonly category?: string; readonly status?: string; readonly type?: string;
  readonly actionHrid?: string; readonly monsterHrid?: string; readonly currentCount?: number; readonly goalCount?: number;
  readonly progressPct?: number; readonly itemRewardsJSON?: string;
  readonly itemRewards?: ReadonlyArray<{ itemHrid?: string; count?: number }>; readonly tokenCount?: number;
}
export interface LockCatalogSkill { readonly actionTypeHrid: string; readonly skillHrid: string; readonly name: string; readonly sortIndex: number; readonly isCombat: boolean; }
export interface LockCatalogZone {
  readonly actionHrid: string; readonly name: string; readonly isDungeon: boolean; readonly categoryHrid: string;
  readonly categorySortIndex: number; readonly sortIndex: number; readonly monsterHrids: readonly string[];
}
export interface LockCatalogTarget {
  readonly hrid: string; readonly kind: "action" | "monster"; readonly name: string;
  readonly actionTypeHrid: string; readonly sortIndex: number; readonly zoneHrids: readonly string[];
}
export interface LockCatalog {
  readonly skills: readonly LockCatalogSkill[]; readonly zones: readonly LockCatalogZone[]; readonly targets: readonly LockCatalogTarget[];
  readonly zoneToMonsters: ReadonlyMap<string, ReadonlySet<string>>; readonly monsterToZones: ReadonlyMap<string, ReadonlySet<string>>;
  readonly actionToType: ReadonlyMap<string, string>;
}
export interface LockMatchResult { readonly matched: boolean; readonly reasons: readonly LockMatchReason[]; readonly tokenCount: number; readonly hrid: string; readonly actionTypeHrid: string; }
export type CardLockPhase =
  | { readonly stage: "armed" }
  | { readonly stage: "cooldown"; readonly kind: GuardedActionKind; readonly unlockAt: number }
  | { readonly stage: "confirm"; readonly kind: GuardedActionKind; readonly expiresAt: number };
export interface CardLockAdvanceResult { readonly allow: boolean; readonly nextPhase: CardLockPhase; readonly event: CardLockAdvanceEvent; }
export interface TaskCardButtonMeta {
  readonly isLiteNode: boolean; readonly disabled: boolean; readonly className: string; readonly text: string;
  readonly inRerollOptions: boolean; readonly inDiscardContainer: boolean; readonly inButtonsContainer: boolean;
}

export const IRONCOW_SHARED_SCOPE = "ironcow_shared";
export const DEFAULT_LOCK_CONFIG: TaskRerollLockConfig = Object.freeze({
  actionTypes: Object.freeze([]), zoneHrids: Object.freeze([]), targetHrids: Object.freeze([]),
  minTaskTokens: null, tokenMode: "require", skipNearComplete: true,
});

const FALLBACK_TASK_SKILLS: ReadonlyArray<LockCatalogSkill> = [
  "milking", "foraging", "woodcutting", "cheesesmithing", "crafting",
  "tailoring", "cooking", "brewing", "alchemy", "enhancing", "combat",
].map((slug, idx) => ({
  actionTypeHrid: `/action_types/${slug}`, skillHrid: `/skills/${slug}`,
  name: slug[0].toUpperCase() + slug.slice(1), sortIndex: idx + 1, isCombat: slug === "combat",
}));

const FALLBACK_SKILL_BY_TYPE = new Map(FALLBACK_TASK_SKILLS.map((s) => [s.actionTypeHrid, s]));
const BACK_BTN_RE = /^(返回|Back)$/i;
const REROLL_EXPAND_BTN_RE = /^(重置|Reroll)$/i;
const REROLL_CONFIRM_BTN_RE = /^(?:支付\s*[\d.,]+[KMB]?|Pay\s*[\d.,]+[KMB]?|哞卡免费重置|MooPass\s*Free\s*Reroll|.*免费重置|.*Free\s*Reroll)/i;
const DISCARD_CONFIRM_BTN_RE = /^(?:确认放弃|确认丢弃|放弃任务|Confirm\s*Discard|Discard\s*Task|Abandon)$/i;

const trimStr = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const finiteNum = (v: unknown, fb: number) => (typeof v === "number" && Number.isFinite(v) ? v : fb);
const extractSlug = (v: unknown) => (typeof v === "string" ? v.split("/").filter(Boolean).pop() || "" : "");
const slugLabel = (s: string) => s.split("_").filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(" ");

export function isIroncowGameMode(gameMode: unknown): boolean {
  return typeof gameMode === "string" && gameMode.toLowerCase().includes("ironcow");
}

export function resolveLockStorageScope(charId: string | null, gameMode: unknown, shareIroncow: boolean): LockStorageScope | null {
  const trimmed = charId ? charId.trim() : "";
  if (!trimmed) return null;
  const isIroncow = isIroncowGameMode(gameMode), isSharedIroncow = isIroncow && Boolean(shareIroncow);
  return { scopeKey: isSharedIroncow ? IRONCOW_SHARED_SCOPE : trimmed, isIroncow, isSharedIroncow };
}

export function selectInitialSharedConfig(sharedRaw: unknown, currentCharConfig: TaskRerollLockConfig): { readonly config: TaskRerollLockConfig; readonly migrated: boolean } {
  const shared = normalizeLockConfig(sharedRaw);
  if (countActiveRules(shared) > 0) return { config: shared, migrated: false };
  const current = normalizeLockConfig(currentCharConfig);
  return countActiveRules(current) > 0 ? { config: current, migrated: true } : { config: DEFAULT_LOCK_CONFIG, migrated: false };
}

function normalizeStringList(raw: unknown): readonly string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: string[] = [];
  for (const item of raw) {
    const t = trimStr(item);
    if (t && !seen.has(t)) { seen.add(t); out.push(t); }
  }
  return out;
}

export function normalizeLockConfig(raw: unknown): TaskRerollLockConfig {
  if (!raw || typeof raw !== "object") {
    return { actionTypes: [], zoneHrids: [], targetHrids: [], minTaskTokens: null, tokenMode: "require", skipNearComplete: true };
  }
  const obj = raw as Record<string, unknown>, rawTok = obj.minTaskTokens;
  const parsed = rawTok == null || rawTok === "" || typeof rawTok === "boolean" ? NaN : typeof rawTok === "number" ? rawTok : typeof rawTok === "string" ? Number(rawTok.trim()) : NaN;
  return {
    actionTypes: normalizeStringList(obj.actionTypes),
    zoneHrids: normalizeStringList(obj.zoneHrids),
    targetHrids: normalizeStringList(obj.targetHrids),
    minTaskTokens: Number.isFinite(parsed) && Math.floor(parsed) >= 1 ? Math.floor(parsed) : null,
    tokenMode: obj.tokenMode === "any" ? "any" : "require",
    skipNearComplete: obj.skipNearComplete !== false,
  };
}

export function countActiveRules(cfg: TaskRerollLockConfig): number {
  return cfg.actionTypes.length + cfg.zoneHrids.length + cfg.targetHrids.length + (cfg.minTaskTokens ? 1 : 0);
}

function collectSpawnMonsterHrids(zoneInfo: any): string[] {
  const seen = new Set<string>(), out: string[] = [];
  const pushAll = (list: any) => {
    for (const s of list || []) {
      const h = typeof s?.combatMonsterHrid === "string" ? s.combatMonsterHrid : typeof s?.monsterHrid === "string" ? s.monsterHrid : "";
      if (h && !seen.has(h)) { seen.add(h); out.push(h); }
    }
  };
  const fi = zoneInfo?.fightInfo;
  if (fi && typeof fi === "object") { pushAll(fi.randomSpawnInfo?.spawns); pushAll(fi.fixedSpawns); pushAll(fi.bossSpawns); }
  const di = zoneInfo?.dungeonInfo;
  if (di && typeof di === "object") {
    const sortWaves = (m: any) => Object.entries<any>(m || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
    for (const [, wave] of sortWaves(di.randomSpawnInfoMap)) pushAll(wave?.spawns);
    for (const [, spawns] of sortWaves(di.fixedSpawnsMap)) pushAll(spawns);
  }
  return out;
}

function buildSkillsCatalog(clientData: any): LockCatalogSkill[] {
  const actionTypeMap: Record<string, any> = clientData?.actionTypeDetailMap || {};
  const skillMap: Record<string, any> = clientData?.skillDetailMap || {};
  const byActionType = new Map<string, LockCatalogSkill>();

  for (const [key, entry] of Object.entries<any>(clientData?.randomTaskTypeDetailMap || {})) {
    if (!entry || typeof entry !== "object") continue;
    const rawSlug = extractSlug(entry.skillHrid) || extractSlug(entry.hrid || key);
    const isCombat = Boolean(entry.isCombat) || rawSlug === "combat" || rawSlug === "monster";
    const candidateType = trimStr(entry.actionTypeHrid) || (isCombat ? "/action_types/combat" : rawSlug ? `/action_types/${rawSlug}` : "");
    if (!candidateType) continue;

    const atDetail = actionTypeMap[candidateType], skillHrid = trimStr(entry.skillHrid) || (isCombat ? "/skills/combat" : `/skills/${extractSlug(candidateType)}`);
    const fb = FALLBACK_SKILL_BY_TYPE.get(candidateType);
    const name = trimStr(atDetail?.name) || trimStr(skillMap[skillHrid]?.name) || trimStr(entry.name) || fb?.name || slugLabel(extractSlug(candidateType));
    const sortIndex = finiteNum(entry.sortIndex, finiteNum(atDetail?.sortIndex, fb?.sortIndex ?? 999));
    const prev = byActionType.get(candidateType);
    if (!prev || sortIndex < prev.sortIndex) byActionType.set(candidateType, { actionTypeHrid: candidateType, skillHrid, name, sortIndex, isCombat });
  }

  if (!byActionType.size) {
    for (const fb of FALLBACK_TASK_SKILLS) {
      const atDetail = actionTypeMap[fb.actionTypeHrid];
      byActionType.set(fb.actionTypeHrid, {
        ...fb, name: trimStr(atDetail?.name) || trimStr(skillMap[fb.skillHrid]?.name) || fb.name,
        sortIndex: finiteNum(atDetail?.sortIndex, fb.sortIndex),
      });
    }
  }
  return Array.from(byActionType.values()).sort((a, b) => a.sortIndex - b.sortIndex || a.name.localeCompare(b.name));
}

export function buildLockCatalog(clientData: any): LockCatalog {
  const skills = buildSkillsCatalog(clientData), skillOrderMap = new Map(skills.map((s, i) => [s.actionTypeHrid, i]));
  const catMap: Record<string, any> = clientData?.actionCategoryDetailMap || {};
  const monsterMap: Record<string, any> = clientData?.combatMonsterDetailMap || clientData?.monsterDetailMap || {};
  const zones: LockCatalogZone[] = [], actionToType = new Map<string, string>(), actionTargets: LockCatalogTarget[] = [];

  for (const [hrid, detail] of Object.entries<any>(clientData?.actionDetailMap || {})) {
    if (!detail || typeof detail !== "object") continue;
    const actionType = typeof detail.type === "string" ? detail.type : "", name = trimStr(detail.name);
    if (actionType) actionToType.set(hrid, actionType);

    if (actionType === "/action_types/combat" && detail.combatZoneInfo) {
      const monsterHrids = collectSpawnMonsterHrids(detail.combatZoneInfo);
      if (!monsterHrids.length) continue;
      const categoryHrid = typeof detail.category === "string" ? detail.category : "";
      zones.push({
        actionHrid: hrid, name: name || slugLabel(extractSlug(hrid)), isDungeon: Boolean(detail.combatZoneInfo.isDungeon),
        categoryHrid, categorySortIndex: finiteNum(catMap[categoryHrid]?.sortIndex, 999), sortIndex: finiteNum(detail.sortIndex, 999), monsterHrids,
      });
    } else if (actionType && actionType !== "/action_types/combat" && skillOrderMap.has(actionType) && name) {
      actionTargets.push({ hrid, kind: "action", name, actionTypeHrid: actionType, sortIndex: finiteNum(detail.sortIndex, 999), zoneHrids: [] });
    }
  }

  zones.sort((a, b) => a.categorySortIndex - b.categorySortIndex || Number(a.isDungeon) - Number(b.isDungeon) || a.sortIndex - b.sortIndex || a.name.localeCompare(b.name) || a.actionHrid.localeCompare(b.actionHrid));

  const zoneToMonsters = new Map<string, Set<string>>(), monsterToZones = new Map<string, Set<string>>(), monsterZoneRank = new Map<string, number>();
  zones.forEach((zone, zoneIdx) => {
    zoneToMonsters.set(zone.actionHrid, new Set(zone.monsterHrids));
    zone.monsterHrids.forEach((mHrid, spawnIdx) => {
      let zSet = monsterToZones.get(mHrid);
      if (!zSet) monsterToZones.set(mHrid, (zSet = new Set()));
      zSet.add(zone.actionHrid);
      if (!monsterZoneRank.has(mHrid)) monsterZoneRank.set(mHrid, zoneIdx * 1000 + spawnIdx);
    });
  });

  const monsterTargets: LockCatalogTarget[] = [];
  for (const [hrid, detail] of Object.entries<any>(monsterMap)) {
    const name = trimStr(detail?.name);
    if (!name) continue;
    const zSet = monsterToZones.get(hrid), lvl = Number(detail?.combatDetails?.combatLevel);
    const sortIndex = monsterZoneRank.get(hrid) ?? (Number.isFinite(lvl) ? 1_000_000 + Math.round(lvl * 100) : 9_999_999);
    monsterTargets.push({ hrid, kind: "monster", name, actionTypeHrid: "/action_types/combat", sortIndex, zoneHrids: zSet ? Array.from(zSet) : [] });
  }

  const targets = [...actionTargets, ...monsterTargets].sort(
    (a, b) => (skillOrderMap.get(a.actionTypeHrid) ?? 999) - (skillOrderMap.get(b.actionTypeHrid) ?? 999) || a.sortIndex - b.sortIndex || a.name.localeCompare(b.name)
  );
  return { skills, zones, targets, zoneToMonsters, monsterToZones, actionToType };
}

function sumTaskTokens(rewards: unknown): number | null {
  if (!Array.isArray(rewards)) return null;
  let total = 0;
  for (const e of rewards) {
    const item = e && typeof e === "object" ? (e as { itemHrid?: unknown; count?: unknown }) : null;
    const count = item?.itemHrid === "/items/task_token" ? Number(item.count) : 0;
    if (Number.isFinite(count) && count > 0) total += count;
  }
  return total;
}

export function extractTaskTokenReward(quest: TaskQuestSnapshot): number {
  if (typeof quest.itemRewardsJSON === "string" && quest.itemRewardsJSON.trim()) {
    try { const summed = sumTaskTokens(JSON.parse(quest.itemRewardsJSON)); if (summed !== null) return summed; } catch {}
  }
  const fromArray = sumTaskTokens(quest.itemRewards);
  if (fromArray !== null) return fromArray;
  return typeof quest.tokenCount === "number" && Number.isFinite(quest.tokenCount) && quest.tokenCount > 0 ? Math.floor(quest.tokenCount) : 0;
}

export function isNearCompleteQuest(quest: TaskQuestSnapshot): boolean {
  const goal = Number.isFinite(Number(quest.goalCount)) ? Math.floor(Number(quest.goalCount)) : 0;
  if (goal > 0 && Number.isFinite(Number(quest.currentCount))) {
    const cur = Math.max(0, Math.floor(Number(quest.currentCount)));
    return cur >= goal || (cur > 0 && Math.min(99, Math.max(1, Math.floor((cur / goal) * 100))) >= 80);
  }
  const rawPct = Number(quest.progressPct);
  if (!Number.isFinite(rawPct)) return false;
  const clamped = Math.max(0, Math.min(100, rawPct));
  return clamped >= 100 || (clamped > 0 && Math.min(99, Math.max(1, Math.floor(clamped))) >= 80);
}

export function evaluateQuestLock(quest: TaskQuestSnapshot | null, cfg: TaskRerollLockConfig, catalog: LockCatalog): LockMatchResult {
  if (!quest) return { matched: false, reasons: [], tokenCount: 0, hrid: "", actionTypeHrid: "" };
  const tokenCount = extractTaskTokenReward(quest);
  const monsterHrid = typeof quest.monsterHrid === "string" ? quest.monsterHrid : "";
  const actionHrid = typeof quest.actionHrid === "string" ? quest.actionHrid : "";
  const isCombat = Boolean(monsterHrid) || quest.type === "/quest_type/monster" || quest.type === "/quest_types/monster";
  const hrid = isCombat ? monsterHrid : actionHrid;
  const actionTypeHrid = isCombat ? "/action_types/combat" : catalog.actionToType.get(hrid) || "";
  const miss: LockMatchResult = { matched: false, reasons: [], tokenCount, hrid, actionTypeHrid };

  if (typeof quest.category === "string" && quest.category && quest.category !== "/quest_category/random_task") return miss;
  if (quest.status === "/quest_status/completed" || quest.status === "/quest_status/claimed") return miss;
  if (cfg.skipNearComplete && isNearCompleteQuest(quest)) return miss;

  const hasTargets = cfg.actionTypes.length + cfg.zoneHrids.length + cfg.targetHrids.length > 0;
  const hasTokens = cfg.minTaskTokens !== null && cfg.minTaskTokens > 0;
  if (!hasTargets && !hasTokens) return miss;

  const skillHit = Boolean(actionTypeHrid) && cfg.actionTypes.includes(actionTypeHrid);
  const zoneHit = isCombat && Boolean(hrid) && cfg.zoneHrids.some((z) => catalog.zoneToMonsters.get(z)?.has(hrid) || catalog.monsterToZones.get(hrid)?.has(z));
  const targetHitExact = Boolean(hrid) && cfg.targetHrids.includes(hrid);
  const targetHit = skillHit || zoneHit || targetHitExact;
  const tokenHit = hasTokens && tokenCount >= (cfg.minTaskTokens as number);
  const matched = hasTargets && hasTokens ? (cfg.tokenMode === "any" ? targetHit || tokenHit : targetHit && tokenHit) : hasTargets ? targetHit : tokenHit;
  if (!matched) return miss;

  const reasons: LockMatchReason[] = [];
  if (skillHit) reasons.push("skill");
  if (zoneHit) reasons.push("zone");
  if (targetHitExact) reasons.push("target");
  if (tokenHit) reasons.push("tokens");
  return { matched: true, reasons, tokenCount, hrid, actionTypeHrid };
}

export function advanceCardLockPhase(current: CardLockPhase, clickKind: GuardedActionKind, nowMs: number, cooldownMs = 3000, confirmMs = 3000): CardLockAdvanceResult {
  if (current.stage === "confirm" && current.kind === clickKind && nowMs <= current.expiresAt) {
    return { allow: true, nextPhase: { stage: "armed" }, event: "confirmed_allow" };
  }
  if (current.stage === "cooldown" && current.kind === clickKind) {
    return nowMs < current.unlockAt
      ? { allow: false, nextPhase: current, event: "still_cooling" }
      : { allow: false, nextPhase: { stage: "confirm", kind: clickKind, expiresAt: nowMs + confirmMs }, event: "opened_confirm" };
  }
  return { allow: false, nextPhase: { stage: "cooldown", kind: clickKind, unlockAt: nowMs + cooldownMs }, event: "started_cooldown" };
}

export function enterConfirmPhase(current: CardLockPhase, nowMs: number, confirmMs = 3000): CardLockPhase {
  return current.stage === "cooldown" && nowMs >= current.unlockAt ? { stage: "confirm", kind: current.kind, expiresAt: nowMs + confirmMs } : current;
}

export function classifyTaskCardButton(meta: TaskCardButtonMeta): GuardedActionKind | null {
  if (meta.isLiteNode || meta.disabled) return null;
  const cls = meta.className || "", text = (meta.text || "").trim();
  if (cls.includes("Button_disabled") || cls.includes("Button_success") || cls.includes("Button_buy")) return null;
  if (BACK_BTN_RE.test(text) || REROLL_EXPAND_BTN_RE.test(text) || meta.inDiscardContainer) return null;
  if (meta.inRerollOptions || REROLL_CONFIRM_BTN_RE.test(text)) return "reroll";
  if (meta.inButtonsContainer && (cls.includes("Button_warning") || DISCARD_CONFIRM_BTN_RE.test(text))) return "discard";
  return null;
}
