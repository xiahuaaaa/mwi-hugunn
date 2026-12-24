import { resolveLoadoutTalismansById, resolveTalismanModifierStats } from "../../core/game-data";
import type { ActionTypeBuffSources, TalismanCollection } from "../../core/types";
import { parseItemHash, resolveActionDrinks } from "./material-limit";

export interface ActionEstimateInput {
  readonly action: any; readonly actionIndex: number; readonly currentActionLoadoutId?: number | null;
  readonly clientData: any; readonly buffSources: ActionTypeBuffSources;
  readonly characterSkills: readonly any[]; readonly characterItems: readonly any[];
  readonly characterQuests: readonly any[]; readonly characterLoadouts: Record<string, any>;
  readonly drinkSlotsMap: ReadonlyMap<string, readonly any[]>;
  readonly characterTalismans?: TalismanCollection;
  readonly nowMs?: number; readonly materialLimit?: number | null;
}

export interface ActionTimingEstimate {
  readonly perAttemptSec: number; readonly effectiveSecPerCount: number;
  readonly actionSpeed: number; readonly taskActionSpeed: number; readonly efficiency: number;
  readonly remainingActions: number; readonly totalSec: number;
  readonly isInfinite: boolean; readonly materialLimited: boolean;
  readonly baseExperience: number; readonly actionExperience: number;
  readonly experienceMultiplier: number; readonly xpPerAction: number; readonly xpPerHour: number;
  readonly processingChance: number;
}

export interface BuffAcc {
  actionSpeed: number;
  efficiency: number;
  actionLevelFlat: number;
  skillLevelFlat: number;
  skillLevelRatio: number;
  baseExperience: number;
  actionExperience: number;
  processing: number;
}

export interface ProcessingOutputExpectation {
  readonly raw: number;
  readonly processed: number;
}

const EFFICIENCY_FUNCS = new Set(["/action_functions/gathering", "/action_functions/production", "/action_functions/alchemy"]);
const ZERO_ESTIMATE: ActionTimingEstimate = {
  perAttemptSec: 0, effectiveSecPerCount: 0, actionSpeed: 0, taskActionSpeed: 0,
  efficiency: 0, remainingActions: 0, totalSec: 0, isInfinite: false, materialLimited: false,
  baseExperience: 0, actionExperience: 0, experienceMultiplier: 1, xpPerAction: 0, xpPerHour: 0,
  processingChance: 0,
};

export function computeExperienceMultiplier(baseExperience: number, actionExperience: number): number {
  const base = Number.isFinite(baseExperience) ? Math.max(0, baseExperience) : 0;
  const actionExp = Number.isFinite(actionExperience) ? Math.max(0, actionExperience) : 0;
  return (1 + base) * (1 + actionExp);
}

export function computeExpectedProcessingOutput(dropCount: number, processingChance: number): ProcessingOutputExpectation {
  const n = Number.isFinite(dropCount) && dropCount > 0 ? dropCount : 0;
  const p = Number.isFinite(processingChance) ? Math.max(0, Math.min(1, processingChance)) : 0;
  // On processing proc, entire drop converts 2:1 with odd remainder 1 having 50% chance -> expected n / 2 processed, 0 raw.
  return {
    raw: n * (1 - p),
    processed: (n / 2) * p,
  };
}

export function readBuffValueFromItem(clientData: any, itemHrid: string, buffTypeHrid: string): number {
  if (!clientData || !itemHrid || !buffTypeHrid) return 0;
  const detail = clientData?.itemDetailMap?.[itemHrid];
  if (!detail) return 0;
  const buffLists: Array<readonly any[] | undefined> = [
    detail.consumableDetail?.buffs,
    detail.equipmentDetail?.buffs,
    detail.talismanDetail?.buffs,
    detail.buffs,
  ];
  let total = 0;
  for (const list of buffLists) {
    if (!Array.isArray(list)) continue;
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b?.typeHrid !== buffTypeHrid) continue;
      total += (typeof b.flatBoost === "number" ? b.flatBoost : 0) + (typeof b.ratioBoost === "number" ? b.ratioBoost : 0);
    }
  }
  return total;
}

export function readProcessingRate(clientData: any, itemHrid: string): number {
  return readBuffValueFromItem(clientData, itemHrid, "/buff_types/processing");
}

function getItemLevelFromHash(itemHash: unknown, characterItems: readonly any[], itemDetailMap: Record<string, any>): number | null {
  if (typeof itemHash !== "string" || !itemHash) return null;
  const hrid = characterItems.find((it) => it?.hash === itemHash && it.itemHrid)?.itemHrid || parseItemHash(itemHash)?.itemHrid;
  const lvl = hrid ? itemDetailMap[hrid]?.itemLevel : undefined;
  return typeof lvl === "number" ? lvl : null;
}

function accumulateBuffList(
  buffs: readonly any[] | undefined,
  skillLevelBuffHrid: string,
  acc: BuffAcc,
  scale = 1,
  skillExpBuffHrid = "",
  extraOut?: { drinkConc: number; taskSpeed: number }
): void {
  if (!Array.isArray(buffs)) return;
  for (let i = 0; i < buffs.length; i++) {
    const b = buffs[i];
    if (!b?.typeHrid) continue;
    const flat = (typeof b.flatBoost === "number" ? b.flatBoost : 0) * scale;
    const ratio = (typeof b.ratioBoost === "number" ? b.ratioBoost : 0) * scale;
    const amt = flat + ratio;
    if (b.typeHrid === "/buff_types/action_speed") acc.actionSpeed += amt;
    else if (b.typeHrid === "/buff_types/efficiency") acc.efficiency += amt;
    else if (b.typeHrid === "/buff_types/action_level") acc.actionLevelFlat += flat;
    else if (skillLevelBuffHrid && b.typeHrid === skillLevelBuffHrid) {
      acc.skillLevelFlat += flat;
      acc.skillLevelRatio += ratio;
    } else if (b.typeHrid === "/buff_types/action_experience") {
      acc.actionExperience += amt;
    } else if (
      b.typeHrid === "/buff_types/wisdom" ||
      b.typeHrid === "/buff_types/experience" ||
      b.typeHrid === "/buff_types/skilling_experience" ||
      (skillExpBuffHrid && b.typeHrid === skillExpBuffHrid)
    ) {
      acc.baseExperience += amt;
    } else if (b.typeHrid === "/buff_types/processing") {
      acc.processing += amt;
    } else if (extraOut && b.typeHrid === "/buff_types/drink_concentration") {
      extraOut.drinkConc += amt;
    } else if (extraOut && b.typeHrid === "/buff_types/task_action_speed") {
      extraOut.taskSpeed += amt;
    }
  }
}

function resolveTalismanEntry(raw: unknown): { itemHrid: string; enhancementLevel: number } | null {
  if (typeof raw === "string") return parseItemHash(raw);
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.itemHash === "string") return parseItemHash(obj.itemHash);
  if (typeof obj.hash === "string") return parseItemHash(obj.hash);
  if (typeof obj.itemHrid === "string" && obj.itemHrid.startsWith("/items/")) {
    const enh = Number(obj.enhancementLevel);
    return { itemHrid: obj.itemHrid, enhancementLevel: Number.isFinite(enh) && enh >= 0 ? Math.floor(enh) : 0 };
  }
  return null;
}

export function extractBeltTalismanPower(
  loadout: any,
  itemDetailMap: Record<string, any>,
  multTable: readonly number[]
): number {
  if (!loadout?.wearableMap || typeof loadout.wearableMap !== "object") return 0;
  let power = 0;
  for (const raw of Object.values(loadout.wearableMap)) {
    const parsed = parseItemHash(raw);
    const eq = parsed ? itemDetailMap[parsed.itemHrid]?.equipmentDetail : null;
    if (!parsed || !eq) continue;
    const mult = multTable[parsed.enhancementLevel] || 0;
    const combatBase = typeof eq.combatStats?.talismanPower === "number" ? eq.combatStats.talismanPower : 0;
    const combatEnh = typeof eq.combatEnhancementBonuses?.talismanPower === "number" ? eq.combatEnhancementBonuses.talismanPower : 0;
    const noncombatBase = typeof eq.noncombatStats?.talismanPower === "number" ? eq.noncombatStats.talismanPower : 0;
    const noncombatEnh = typeof eq.noncombatEnhancementBonuses?.talismanPower === "number" ? eq.noncombatEnhancementBonuses.talismanPower : 0;
    power += combatBase + combatEnh * mult + noncombatBase + noncombatEnh * mult;
  }
  return Math.max(0, power);
}

function applyNoncombatStats(
  stats: Record<string, any> | undefined,
  enh: Record<string, any> | undefined,
  mult: number,
  skillPart: string,
  acc: BuffAcc,
  extra: { drinkConc: number; taskSpeed: number },
  scale = 1
): void {
  const s = stats || {};
  const e = enh || {};
  const stat = (k: string) => ((typeof s[k] === "number" ? s[k] : 0) + (typeof e[k] === "number" ? e[k] * mult : 0)) * scale;
  acc.actionSpeed += stat(`${skillPart}Speed`) + stat("skillingSpeed");
  acc.efficiency += stat(`${skillPart}Efficiency`) + stat("skillingEfficiency");
  acc.skillLevelFlat += stat(`${skillPart}Level`) + stat("skillingLevel");
  acc.baseExperience += stat("wisdom") + stat("skillingExperience") + stat(`${skillPart}Experience`);
  acc.actionExperience += stat("actionExperience") + stat(`${skillPart}ActionExperience`);
  acc.processing += stat("processing");
  extra.taskSpeed += stat("taskSpeed");
  extra.drinkConc += stat("drinkConcentration");
}

function collectLoadoutTalismans(loadout: any): Array<{ itemHrid: string; enhancementLevel: number }> {
  const out: Array<{ itemHrid: string; enhancementLevel: number }> = [];
  if (!loadout || typeof loadout !== "object") return out;
  const sources: unknown[] = [];
  if (loadout.talismanMap && typeof loadout.talismanMap === "object") {
    sources.push(...Object.values(loadout.talismanMap));
  } else if (loadout.talismanItemHashMap && typeof loadout.talismanItemHashMap === "object") {
    sources.push(...Object.values(loadout.talismanItemHashMap));
  } else if (Array.isArray(loadout.talismans)) {
    sources.push(...loadout.talismans);
  } else if (Array.isArray(loadout.talismanItemHrids)) {
    sources.push(...loadout.talismanItemHrids);
  }
  for (const raw of sources) {
    const parsed = resolveTalismanEntry(raw);
    if (parsed) out.push(parsed);
  }
  return out;
}

function extractBeltTalismanSlots(loadout: any, itemDetailMap: Record<string, any>): number | null {
  if (!loadout?.wearableMap || typeof loadout.wearableMap !== "object") return null;
  let slots: number | null = null;
  for (const raw of Object.values(loadout.wearableMap)) {
    const parsed = parseItemHash(raw);
    const eq = parsed ? itemDetailMap[parsed.itemHrid]?.equipmentDetail : null;
    if (!parsed || !eq) continue;
    const s =
      (typeof eq.talismanSlots === "number" && Number.isFinite(eq.talismanSlots) ? eq.talismanSlots : null) ??
      (typeof eq.noncombatStats?.talismanSlots === "number" && Number.isFinite(eq.noncombatStats.talismanSlots) ? eq.noncombatStats.talismanSlots : null) ??
      (typeof eq.combatStats?.talismanSlots === "number" && Number.isFinite(eq.combatStats.talismanSlots) ? eq.combatStats.talismanSlots : null);
    if (s !== null && s > 0) slots = (slots ?? 0) + Math.trunc(s);
  }
  return slots;
}

export function collectLoadoutBonuses(
  loadout: any, actionType: string, skillPart: string, skillLevelBuffHrid: string,
  clientData: any, drinkSlotsMap: ReadonlyMap<string, readonly any[]>, acc: BuffAcc,
  characterTalismans?: TalismanCollection
): number {
  const itemDetailMap = clientData?.itemDetailMap || {};
  const multTable: readonly number[] = clientData?.enhancementLevelTotalBonusMultiplierTable || [];
  const skillExpBuffHrid = skillPart ? `/buff_types/${skillPart}_experience` : "";
  const extra = { drinkConc: 0, taskSpeed: 0 };
  const wearableTalismans: Array<{ itemHrid: string; enhancementLevel: number }> = [];

  if (loadout?.wearableMap && typeof loadout.wearableMap === "object") {
    for (const raw of Object.values(loadout.wearableMap)) {
      const parsed = parseItemHash(raw);
      const itemDetail = parsed ? itemDetailMap[parsed.itemHrid] : null;
      const eq = itemDetail?.equipmentDetail;
      if (!parsed || !eq) continue;
      if (eq.type === "/equipment_types/talisman") {
        wearableTalismans.push(parsed);
        continue;
      }
      const mult = multTable[parsed.enhancementLevel] || 0;
      applyNoncombatStats(eq.noncombatStats, eq.noncombatEnhancementBonuses, mult, skillPart, acc, extra, 1);
      if (Array.isArray(eq.buffs)) {
        accumulateBuffList(eq.buffs, skillLevelBuffHrid, acc, 1, skillExpBuffHrid, extra);
      }
    }
  }

  const beltTalismanPower = extractBeltTalismanPower(loadout, itemDetailMap, multTable);
  const beltSlots = extractBeltTalismanSlots(loadout, itemDetailMap);
  const slottedTalismans = resolveLoadoutTalismansById(loadout, characterTalismans, beltSlots);
  if (slottedTalismans.length) {
    const { stats } = resolveTalismanModifierStats(slottedTalismans, beltTalismanPower, clientData);
    applyNoncombatStats(stats, undefined, 0, skillPart, acc, extra, 1);
  }

  const talismanScale = 1 + beltTalismanPower;
  const talismans = [...wearableTalismans, ...collectLoadoutTalismans(loadout)];
  for (const tal of talismans) {
    const itemDetail = itemDetailMap[tal.itemHrid];
    if (!itemDetail) continue;
    const eq = itemDetail.equipmentDetail;
    const td = itemDetail.talismanDetail;
    const mult = multTable[tal.enhancementLevel] || 0;
    if (eq?.noncombatStats || eq?.noncombatEnhancementBonuses) {
      applyNoncombatStats(eq.noncombatStats, eq.noncombatEnhancementBonuses, mult, skillPart, acc, extra, talismanScale);
    } else if (td?.noncombatStats || td?.noncombatEnhancementBonuses) {
      applyNoncombatStats(td.noncombatStats, td.noncombatEnhancementBonuses, mult, skillPart, acc, extra, talismanScale);
    }
    if (Array.isArray(td?.actionTypeBuffsMap?.[actionType])) {
      accumulateBuffList(td.actionTypeBuffsMap[actionType], skillLevelBuffHrid, acc, talismanScale, skillExpBuffHrid, extra);
    }
    if (Array.isArray(td?.buffs)) {
      accumulateBuffList(td.buffs, skillLevelBuffHrid, acc, talismanScale, skillExpBuffHrid, extra);
    } else if (Array.isArray(eq?.buffs)) {
      accumulateBuffList(eq.buffs, skillLevelBuffHrid, acc, talismanScale, skillExpBuffHrid, extra);
    }
  }

  const teaScale = 1 + Math.max(0, extra.drinkConc);
  for (const hrid of resolveActionDrinks(actionType, loadout, drinkSlotsMap)) {
    accumulateBuffList(itemDetailMap[hrid]?.consumableDetail?.buffs, skillLevelBuffHrid, acc, teaScale, skillExpBuffHrid, extra);
  }
  return extra.taskSpeed;
}

export function estimateActionTiming(input: ActionEstimateInput): ActionTimingEstimate {
  const { action, actionIndex, currentActionLoadoutId, clientData, buffSources, characterSkills, characterItems, characterQuests, characterLoadouts, drinkSlotsMap, characterTalismans, nowMs = Date.now(), materialLimit = null } = input;
  const detail = clientData?.actionDetailMap?.[action?.actionHrid];
  if (!detail) return ZERO_ESTIMATE;

  const rawBase = (detail.baseTimeCost || 0) / 1e9;
  const baseSec = rawBase > 0 ? rawBase : 3;
  const actionType: string = detail.type || "";
  const skillPart = actionType.split("/").pop() || "";
  const actionFunc: string = detail.function || "";

  let reqSkillHrid: string = detail.levelRequirement?.skillHrid || "";
  if (!reqSkillHrid && actionFunc === "/action_functions/alchemy") reqSkillHrid = "/skills/alchemy";
  else if (!reqSkillHrid && actionFunc === "/action_functions/enhancing") reqSkillHrid = "/skills/enhancing";
  const reqSkillPart = reqSkillHrid.split("/").pop() || skillPart;
  const skillLevelBuffHrid = reqSkillPart ? `/buff_types/${reqSkillPart}_level` : "";
  const skillExpBuffHrid = reqSkillPart ? `/buff_types/${reqSkillPart}_experience` : "";

  const acc: BuffAcc = {
    actionSpeed: 0, efficiency: 0, actionLevelFlat: 0, skillLevelFlat: 0, skillLevelRatio: 0,
    baseExperience: 0, actionExperience: 0, processing: 0,
  };
  for (const src of [buffSources.mooPass, buffSources.community, buffSources.house, buffSources.guild, buffSources.achievement, buffSources.personal]) {
    accumulateBuffList(src?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
  }

  const ldId = action?.characterLoadoutID;
  const switchedLoadout = actionIndex > 0 && typeof ldId === "number" && ldId > 0 && ldId !== currentActionLoadoutId ? characterLoadouts?.[ldId] || null : null;
  const onTask = Boolean(
    action.actionHrid &&
      Array.isArray(characterQuests) &&
      characterQuests.some((q) => q?.category === "/quest_category/random_task" && q.type === "/quest_type/action" && q.status === "/quest_status/in_progress" && q.actionHrid === action.actionHrid)
  );
  let taskActionSpeed = 0;

  if (switchedLoadout) {
    const ldTaskSpeed = collectLoadoutBonuses(switchedLoadout, actionType, skillPart, skillLevelBuffHrid, clientData, drinkSlotsMap, acc, characterTalismans);
    if (onTask) taskActionSpeed = ldTaskSpeed;
  } else {
    accumulateBuffList(buffSources.equipment?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
    accumulateBuffList(buffSources.consumable?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
    if (buffSources.talisman) {
      accumulateBuffList(buffSources.talisman?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
    }
    if (onTask && Array.isArray(buffSources.equipmentTaskActionBuffs)) {
      for (const b of buffSources.equipmentTaskActionBuffs) {
        if (b?.typeHrid === "/buff_types/task_action_speed") taskActionSpeed += (b.flatBoost || 0) + (b.ratioBoost || 0);
      }
    }
  }

  const baseSkillLevel = Number(characterSkills?.find((s) => s?.skillHrid === reqSkillHrid)?.level) || 0;
  const boostedSkillLevel = (1 + acc.skillLevelRatio) * baseSkillLevel + acc.skillLevelFlat;
  const itemDetailMap = clientData?.itemDetailMap || {};

  if (actionFunc === "/action_functions/gathering" || actionFunc === "/action_functions/production") {
    const adjReq = (detail.levelRequirement?.level || 0) + acc.actionLevelFlat;
    if (boostedSkillLevel >= adjReq) acc.efficiency += 0.01 * (boostedSkillLevel - adjReq);
  } else if (actionFunc === "/action_functions/alchemy" || actionFunc === "/action_functions/enhancing") {
    const itemLevel = getItemLevelFromHash(action?.primaryItemHash, characterItems, itemDetailMap);
    if (itemLevel !== null && boostedSkillLevel > itemLevel) {
      const diff = (boostedSkillLevel - itemLevel) / 100;
      if (actionFunc === "/action_functions/alchemy") acc.efficiency += diff;
      else acc.actionSpeed += diff;
    }
  }

  const perAttemptSec = Math.max(3, baseSec / Math.max(0.1, 1 + acc.actionSpeed) / Math.max(0.1, 1 + taskActionSpeed));
  const efficiency = EFFICIENCY_FUNCS.has(actionFunc) ? Math.max(0, acc.efficiency) : 0;
  const effectiveSecPerCount = perAttemptSec / (1 + efficiency);
  const hasMax = Boolean(action?.hasMaxCount && (action?.maxCount || 0) > 0);
  const matLimit = !hasMax && typeof materialLimit === "number" && Number.isFinite(materialLimit) ? Math.max(0, Math.floor(materialLimit)) : null;
  const bounded = hasMax || matLimit !== null;
  const remainingActions = hasMax ? Math.max(0, action.maxCount - (action.currentCount || 0)) : (matLimit ?? 0);

  let elapsedFraction = 0;
  if (actionIndex === 0 && action?.startTime) {
    const startMs = new Date(action.startTime).getTime();
    if (Number.isFinite(startMs)) elapsedFraction = Math.min(perAttemptSec * 0.99, Math.max(0, (nowMs - startMs) / 1000) % perAttemptSec);
  }

  const baseExperience = Math.max(0, acc.baseExperience);
  const actionExperience = Math.max(0, acc.actionExperience);
  const experienceMultiplier = computeExperienceMultiplier(baseExperience, actionExperience);
  const rawXp = Number(detail.experienceGain?.value) || 0;
  const xpPerAction = rawXp > 0 ? rawXp * experienceMultiplier : 0;
  const xpPerHour = effectiveSecPerCount > 0 && xpPerAction > 0 ? (xpPerAction * 3600) / effectiveSecPerCount : 0;
  const processingChance = Math.max(0, Math.min(1, acc.processing));

  return {
    perAttemptSec, effectiveSecPerCount, actionSpeed: acc.actionSpeed, taskActionSpeed, efficiency, remainingActions,
    totalSec: bounded ? Math.max(0, remainingActions * effectiveSecPerCount - elapsedFraction) : 0,
    isInfinite: !bounded, materialLimited: matLimit !== null,
    baseExperience, actionExperience, experienceMultiplier, xpPerAction, xpPerHour, processingChance,
  };
}
