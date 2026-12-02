import type { ActionTypeBuffSources } from "../../core/types";
import { parseItemHash, resolveActionDrinks } from "./material-limit";

export interface ActionEstimateInput {
  readonly action: any; readonly actionIndex: number; readonly currentActionLoadoutId?: number | null;
  readonly clientData: any; readonly buffSources: ActionTypeBuffSources;
  readonly characterSkills: readonly any[]; readonly characterItems: readonly any[];
  readonly characterQuests: readonly any[]; readonly characterLoadouts: Record<string, any>;
  readonly drinkSlotsMap: ReadonlyMap<string, readonly any[]>;
  readonly nowMs?: number; readonly materialLimit?: number | null;
}

export interface ActionTimingEstimate {
  readonly perAttemptSec: number; readonly effectiveSecPerCount: number;
  readonly actionSpeed: number; readonly taskActionSpeed: number; readonly efficiency: number;
  readonly remainingActions: number; readonly totalSec: number;
  readonly isInfinite: boolean; readonly materialLimited: boolean;
}

interface BuffAcc { actionSpeed: number; efficiency: number; actionLevelFlat: number; skillLevelFlat: number; skillLevelRatio: number; }

const EFFICIENCY_FUNCS = new Set(["/action_functions/gathering", "/action_functions/production", "/action_functions/alchemy"]);
const ZERO_ESTIMATE: ActionTimingEstimate = {
  perAttemptSec: 0, effectiveSecPerCount: 0, actionSpeed: 0, taskActionSpeed: 0,
  efficiency: 0, remainingActions: 0, totalSec: 0, isInfinite: false, materialLimited: false,
};

function getItemLevelFromHash(itemHash: unknown, characterItems: readonly any[], itemDetailMap: Record<string, any>): number | null {
  if (typeof itemHash !== "string" || !itemHash) return null;
  const hrid = characterItems.find((it) => it?.hash === itemHash && it.itemHrid)?.itemHrid || parseItemHash(itemHash)?.itemHrid;
  const lvl = hrid ? itemDetailMap[hrid]?.itemLevel : undefined;
  return typeof lvl === "number" ? lvl : null;
}

function accumulateBuffList(buffs: readonly any[] | undefined, skillLevelBuffHrid: string, acc: BuffAcc, scale = 1): void {
  if (!Array.isArray(buffs)) return;
  for (let i = 0; i < buffs.length; i++) {
    const b = buffs[i];
    if (!b?.typeHrid) continue;
    const flat = (typeof b.flatBoost === "number" ? b.flatBoost : 0) * scale;
    const ratio = (typeof b.ratioBoost === "number" ? b.ratioBoost : 0) * scale;
    if (b.typeHrid === "/buff_types/action_speed") acc.actionSpeed += flat + ratio;
    else if (b.typeHrid === "/buff_types/efficiency") acc.efficiency += flat + ratio;
    else if (b.typeHrid === "/buff_types/action_level") acc.actionLevelFlat += flat;
    else if (skillLevelBuffHrid && b.typeHrid === skillLevelBuffHrid) {
      acc.skillLevelFlat += flat;
      acc.skillLevelRatio += ratio;
    }
  }
}

function collectLoadoutBonuses(
  loadout: any, actionType: string, skillPart: string, skillLevelBuffHrid: string,
  clientData: any, drinkSlotsMap: ReadonlyMap<string, readonly any[]>, acc: BuffAcc
): number {
  const itemDetailMap = clientData?.itemDetailMap || {};
  const multTable: readonly number[] = clientData?.enhancementLevelTotalBonusMultiplierTable || [];
  let drinkConc = 0, taskSpeed = 0;

  if (loadout?.wearableMap && typeof loadout.wearableMap === "object") {
    for (const raw of Object.values(loadout.wearableMap)) {
      const parsed = parseItemHash(raw);
      const eq = parsed ? itemDetailMap[parsed.itemHrid]?.equipmentDetail : null;
      if (!parsed || !eq) continue;
      const stats = eq.noncombatStats || {}, enh = eq.noncombatEnhancementBonuses || {}, mult = multTable[parsed.enhancementLevel] || 0;
      const stat = (k: string) => (typeof stats[k] === "number" ? stats[k] : 0) + (typeof enh[k] === "number" ? enh[k] * mult : 0);
      acc.actionSpeed += stat(`${skillPart}Speed`) + stat("skillingSpeed");
      acc.efficiency += stat(`${skillPart}Efficiency`) + stat("skillingEfficiency");
      acc.skillLevelFlat += stat(`${skillPart}Level`);
      taskSpeed += stat("taskSpeed");
      drinkConc += stat("drinkConcentration");
    }
  }
  const teaScale = 1 + Math.max(0, drinkConc);
  for (const hrid of resolveActionDrinks(actionType, loadout, drinkSlotsMap)) {
    accumulateBuffList(itemDetailMap[hrid]?.consumableDetail?.buffs, skillLevelBuffHrid, acc, teaScale);
  }
  return taskSpeed;
}

export function estimateActionTiming(input: ActionEstimateInput): ActionTimingEstimate {
  const { action, actionIndex, currentActionLoadoutId, clientData, buffSources, characterSkills, characterItems, characterQuests, characterLoadouts, drinkSlotsMap, nowMs = Date.now(), materialLimit = null } = input;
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

  const acc: BuffAcc = { actionSpeed: 0, efficiency: 0, actionLevelFlat: 0, skillLevelFlat: 0, skillLevelRatio: 0 };
  for (const src of [buffSources.mooPass, buffSources.community, buffSources.house, buffSources.guild, buffSources.achievement, buffSources.personal]) {
    accumulateBuffList(src?.[actionType], skillLevelBuffHrid, acc);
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
    const ldTaskSpeed = collectLoadoutBonuses(switchedLoadout, actionType, skillPart, skillLevelBuffHrid, clientData, drinkSlotsMap, acc);
    if (onTask) taskActionSpeed = ldTaskSpeed;
  } else {
    accumulateBuffList(buffSources.equipment?.[actionType], skillLevelBuffHrid, acc);
    accumulateBuffList(buffSources.consumable?.[actionType], skillLevelBuffHrid, acc);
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

  return {
    perAttemptSec, effectiveSecPerCount, actionSpeed: acc.actionSpeed, taskActionSpeed, efficiency, remainingActions,
    totalSec: bounded ? Math.max(0, remainingActions * effectiveSecPerCount - elapsedFraction) : 0,
    isInfinite: !bounded, materialLimited: matLimit !== null,
  };
}
