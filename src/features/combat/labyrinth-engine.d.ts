export interface LabyrinthEngineAdapters {
  decompressFromUTF16: (raw: string) => string | null;
  getClientData: () => any | null;
}

export interface LabyrinthEngineController {
  start(): void;
  refresh(): void;
  onWsMessage(msg: any): void;
  isWorkerActive(): boolean;
  terminateWorker(reason?: string): void;
  dispose(): void;
}

export const BASE_SKILLING_SUCCESS_RATE: number;
export const SIMULATOR_SUPPORTED_EQUIPMENT_TYPES: Set<string>;
export const COMBAT_SIM_CHUNK_CACHE_BUST: string;
export const COMBAT_MODEL_SIGNATURE: string;

export function normalizeSimulatorBridgeBaseUrl(
  rawUrl: string | null | undefined,
  fallbackBaseUrl?: string
): string;
export function resolveCombatSimUrls(
  initClientData?: any | null,
  hostname?: string | null
): { channel: "dist"; baseUrl: string; vendorUrl: string; workerUrl: string };
export function computeSkillingSuccessChance(
  effLevel: number,
  roomLevel: number,
  successBonus?: number,
  baseRate?: number
): number;
export function extractEquipmentChallengeSuccess(totals: Record<string, unknown> | null | undefined, skillId: string): number;
export function extractEquipmentDoubleProgress(totals: Record<string, unknown> | null | undefined, skillId: string): number;
export function resolveLoadoutSlottedTalismans(
  loadout: any,
  state: any,
  initClientData: any,
  maxEnhByItem?: Map<string, number> | Record<string, number> | null
): Array<{
  talismanTypeHrid: string;
  modifiers: Array<{ hrid: string; grade: number }>;
  slotIndex: number;
}>;
export function applyLoadoutTalismanBonuses(
  totals: Record<string, number>,
  loadout: any,
  state: any,
  initClientData: any,
  maxEnhByItem?: Map<string, number> | Record<string, number> | null
): { talismanSlots: number; talismanPower: number; activeCount: number };
export function buildSkillingLoadoutBuffs(
  totals: Record<string, unknown> | null | undefined,
  skillId: string
): Array<{
  typeHrid: string;
  flatBoost: number;
  flatBoostLevelBonus: number;
  ratioBoost: number;
  ratioBoostLevelBonus: number;
}>;
export function evaluateSkillingBuffMetrics(
  skillId: string,
  buffs: readonly any[]
): {
  skillLevelBonus: number;
  efficiencyBonus: number;
  actionSpeedBonus: number;
  successBonus: number;
  experienceBonus: number;
  genericExperienceBonus: number;
  skillingExperienceBonus: number;
  skillExperienceBonus: number;
  crateDoubleProgressBonus: number;
  gatheringBonus: number;
};
export function computeFloorExitRewards(floor: number): {
  floor: number;
  tokens: number;
  skillingBoxes: number;
  combatBoxes: number;
  refiningChests: number;
};

export function createLabyrinthEngine(adapters: LabyrinthEngineAdapters): LabyrinthEngineController;
