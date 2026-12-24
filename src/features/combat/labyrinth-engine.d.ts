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

export function resolveCombatSimUrls(
  initClientData?: any | null,
  hostname?: string | null
): { channel: "Test" | "dist"; baseUrl: string; vendorUrl: string; workerUrl: string };
export function computeSkillingSuccessChance(
  effLevel: number,
  roomLevel: number,
  successBonus?: number,
  baseRate?: number
): number;
export function extractEquipmentChallengeSuccess(totals: Record<string, unknown> | null | undefined, skillId: string): number;
export function computeFloorExitRewards(floor: number): {
  floor: number;
  tokens: number;
  skillingBoxes: number;
  combatBoxes: number;
  refiningChests: number;
};

export function createLabyrinthEngine(adapters: LabyrinthEngineAdapters): LabyrinthEngineController;
