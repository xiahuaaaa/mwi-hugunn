// Credit: Markov enhancement expectation model aligned with Toolasha (Celasha, https://greasyfork.org/scripts/562662, CC-BY-NC-SA-4.0) & Enhancelator/MWITools.
import type { GameDataAPI, MarketStore } from "../../core/types";

export const BASE_SUCCESS_RATES = [50, 45, 45, 40, 40, 40, 35, 35, 35, 35, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
export const ENHANCEMENT_BONUSES: Record<number, number> = {
  1: 0.02, 2: 0.042, 3: 0.066, 4: 0.092, 5: 0.12, 6: 0.15, 7: 0.182, 8: 0.216, 9: 0.252, 10: 0.29,
  11: 0.334, 12: 0.384, 13: 0.44, 14: 0.502, 15: 0.57, 16: 0.644, 17: 0.724, 18: 0.81, 19: 0.902, 20: 1.0,
};
export const ENHANCEMENT_MULTIPLIERS: Record<string, number> = {
  "/equipment_types/neck": 5, "/equipment_types/ring": 5, "/equipment_types/earring": 5,
  "/equipment_types/back": 5, "/equipment_types/trinket": 5, "/equipment_types/charm": 5,
};
export const MIN_ENHANCING_ACTION_TIME = 3;
export const BASE_ENHANCING_ACTION_TIME = 12;
const TEA_TIERS: Record<string, number> = {
  "/items/enhancing_tea": 1,
  "/items/super_enhancing_tea": 2,
  "/items/ultra_enhancing_tea": 3,
};

export function getEnhancementStatMultiplier(itemDetails: any, enhancementLevel: number): number {
  if (!enhancementLevel || enhancementLevel <= 0) return 1;
  return 1 + (ENHANCEMENT_BONUSES[enhancementLevel] || 0) * (ENHANCEMENT_MULTIPLIERS[itemDetails?.equipmentDetail?.type] || 1);
}

export function buildRecipeIndex(clientData: any): Map<string, any> | null {
  if (!clientData?.actionDetailMap) return null;
  const index = new Map<string, any>();
  for (const act of Object.values<any>(clientData.actionDetailMap)) {
    const outHrid = act?.outputItems?.[0]?.itemHrid;
    if (outHrid && !index.has(outHrid)) index.set(outHrid, act);
  }
  return index;
}

export function invertMatrix(matrix: number[][]): number[][] | null {
  const n = matrix.length;
  const aug: number[][] = Array.from({ length: n }, (_, i) => {
    const row = new Array<number>(2 * n).fill(0);
    for (let j = 0; j < n; j++) row[j] = matrix[i][j];
    row[n + i] = 1;
    return row;
  });
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxAbs = Math.abs(aug[col][col]);
    for (let r = col + 1; r < n; r++) {
      const abs = Math.abs(aug[r][col]);
      if (abs > maxAbs) {
        maxAbs = abs;
        pivotRow = r;
      }
    }
    if (maxAbs < 1e-12) return null;
    if (pivotRow !== col) [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
    const pivot = aug[col][col];
    for (let j = col; j < 2 * n; j++) aug[col][j] /= pivot;
    for (let r = 0; r < n; r++) {
      const factor = r === col ? 0 : aug[r][col];
      if (factor !== 0) {
        for (let j = col; j < 2 * n; j++) aug[r][j] -= factor * aug[col][j];
      }
    }
  }
  return aug.map((row) => row.slice(n));
}

const MARKOV_CACHE_LIMIT = 4096;
const markovCache = new Map<string, { readonly attempts: number; readonly protectionCount: number } | null>();

export function solveEnhancementMarkov(
  enhancingLevel: number, toolBonus: number, itemLevel: number, targetLevel: number,
  protectFrom: number, blessedTea: boolean, guzzlingBonus: number
): { readonly attempts: number; readonly protectionCount: number } | null {
  const cacheKey = `${enhancingLevel}|${toolBonus}|${itemLevel}|${targetLevel}|${protectFrom}|${blessedTea ? 1 : 0}|${guzzlingBonus}`;
  if (markovCache.has(cacheKey)) return markovCache.get(cacheKey)!;
  const totalBonus =
    enhancingLevel >= itemLevel
      ? 1 + (toolBonus + 0.05 * (enhancingLevel - itemLevel)) / 100
      : 1 - 0.5 * (1 - enhancingLevel / itemLevel) + toolBonus / 100;
  const iMinusQ: number[][] = Array.from({ length: targetLevel }, (_, i) => {
    const row = new Array<number>(targetLevel).fill(0);
    row[i] = 1;
    return row;
  });
  const skipRatio = blessedTea ? Math.max(0, Math.min(1, 0.01 * guzzlingBonus)) : 0;
  for (let i = 0; i < targetLevel; i++) {
    const pSuccess = Math.max(0, Math.min(1, ((BASE_SUCCESS_RATES[i] ?? 30) / 100) * totalBonus));
    const failDest = protectFrom > 0 && i >= protectFrom ? i - 1 : 0;
    if (blessedTea) {
      const pSkip = pSuccess * skipRatio;
      if (i + 1 < targetLevel) iMinusQ[i][i + 1] -= pSuccess - pSkip;
      if (i + 2 < targetLevel) iMinusQ[i][i + 2] -= pSkip;
    } else if (i + 1 < targetLevel) {
      iMinusQ[i][i + 1] -= pSuccess;
    }
    if (failDest < targetLevel) iMinusQ[i][failDest] -= 1 - pSuccess;
  }
  const M = invertMatrix(iMinusQ);
  if (markovCache.size >= MARKOV_CACHE_LIMIT) markovCache.clear();
  if (!M) {
    markovCache.set(cacheKey, null);
    return null;
  }
  let attempts = 0;
  let protectionCount = 0;
  for (let i = 0; i < targetLevel; i++) attempts += M[0][i];
  if (protectFrom > 0 && protectFrom < targetLevel) {
    for (let i = protectFrom; i < targetLevel; i++) protectionCount += M[0][i] * -iMinusQ[i][i - 1];
  }
  const res = { attempts, protectionCount };
  markovCache.set(cacheKey, res);
  return res;
}

export function calculateEnhancingActionTime(enhancingLevel: number, itemLevel: number, speedBonus: number): number {
  const speedMult = enhancingLevel > itemLevel ? 1 + (enhancingLevel - itemLevel + speedBonus) / 100 : 1 + speedBonus / 100;
  return Math.max(MIN_ENHANCING_ACTION_TIME, BASE_ENHANCING_ACTION_TIME / Math.max(0.1, speedMult));
}

export interface CharacterEnhancingSetup {
  baseEnhancingLevel: number; effectiveEnhancingLevel: number; houseLevel: number;
  toolBonus: number; speedBonus: number; drinkConcentration: number; guzzlingBonus: number;
  blessedTea: boolean; activeTeaHrids: string[]; equippedLabels: string[];
}

export function detectCharacterEnhancingSetup(gameData: GameDataAPI): CharacterEnhancingSetup {
  const itemMap = gameData.getClientData()?.itemDetailMap || {};
  const baseEnhancingLevel = gameData.getCharacterSkills().find((s) => s?.skillHrid === "/skills/enhancing")?.level || 1;
  const houseLevel = gameData.getHouseRooms().get("/house_rooms/observatory")?.level || 0;
  let equipSuccessBonus = 0;
  let equipSpeedBonus = 0;
  let drinkConcentration = 0;
  const equippedLabels: string[] = [];
  for (const eq of gameData.getCharacterItems()) {
    if (!eq || eq.itemLocationHrid === "/item_locations/inventory") continue;
    const details = itemMap[eq.itemHrid];
    const stats = details?.equipmentDetail?.noncombatStats;
    if (!stats) continue;
    const enhLv = eq.enhancementLevel || 0;
    const mult = getEnhancementStatMultiplier(details, enhLv);
    const succ = (stats.enhancingSuccess || 0) * 100 * mult;
    const spd = ((stats.enhancingSpeed || 0) + (stats.skillingSpeed || 0)) * 100 * mult;
    const conc = (stats.drinkConcentration || 0) * 100 * mult;
    if (succ > 0 || spd > 0 || conc > 0) {
      equipSuccessBonus += succ;
      equipSpeedBonus += spd;
      if (conc > drinkConcentration) drinkConcentration = conc;
      const baseName = details?.name || eq.itemHrid.replace("/items/", "");
      equippedLabels.push(enhLv > 0 ? `${baseName} +${enhLv}` : baseName);
    }
  }
  const guzzlingBonus = 1 + drinkConcentration / 100;
  const activeTeaHrids: string[] = [];
  let teaTier = 0;
  let blessedTea = false;
  for (const slot of gameData.getActionTypeDrinkSlots().get("/action_types/enhancing") || []) {
    const hrid = slot?.itemHrid;
    if (!hrid) continue;
    activeTeaHrids.push(hrid);
    if (TEA_TIERS[hrid]) teaTier = Math.max(teaTier, TEA_TIERS[hrid]);
    else if (hrid === "/items/blessed_tea") blessedTea = true;
  }
  const charData = gameData.getCharacterData();
  const commLv =
    charData?.communityBuffsMap?.["/community_buff_types/enhancing_speed"]?.level ??
    charData?.communityBuffs?.find?.((b: any) => b.typeHrid === "/community_buff_types/enhancing_speed")?.level ??
    0;
  return {
    baseEnhancingLevel,
    effectiveEnhancingLevel: baseEnhancingLevel + [0, 3, 6, 8][teaTier] * guzzlingBonus,
    houseLevel,
    toolBonus: equipSuccessBonus + houseLevel * 0.05,
    speedBonus: equipSpeedBonus + houseLevel + [0, 2, 4, 6][teaTier] * guzzlingBonus + (commLv > 0 ? 20 + (commLv - 1) * 0.5 : 0),
    drinkConcentration, guzzlingBonus, blessedTea, activeTeaHrids, equippedLabels,
  };
}

export interface EnhancementCostPlan {
  targetLevel: number; basePrice: number; baseCount: number; perActionMaterialCost: number;
  attempts: number; perActionTimeSec: number; totalTimeHours: number; materialCost: number;
  protectionCount: number; protectionCost: number; protectFrom: number; protectItemHrid: string | null;
  mirrorCount: number; mirrorCost: number; mirrorStartLevel: number | null;
  teaCostPerHour: number; teaCost: number; totalCost: number;
}

export function findCheapestProtection(
  itemHrid: string, itemDetails: any, getBasePrice: (hrid: string) => number
): { price: number; hrid: string | null } {
  let price = Infinity;
  let hrid: string | null = null;
  for (const opt of [itemHrid, "/items/mirror_of_protection", ...(itemDetails?.protectionItemHrids || [])]) {
    const p = getBasePrice(opt);
    if (p > 0 && p < price) {
      price = p;
      hrid = opt;
    }
  }
  return { price: price === Infinity ? 0 : price, hrid };
}

export function computeEnhancementPlan(
  itemHrid: string,
  targetLevel: number,
  setup: Pick<CharacterEnhancingSetup, "effectiveEnhancingLevel" | "toolBonus" | "speedBonus" | "blessedTea" | "guzzlingBonus" | "activeTeaHrids">,
  clientData: any,
  marketStore: MarketStore,
  getBasePrice: (hrid: string) => number,
  getMaterialAsk: (hrid: string) => number
): EnhancementCostPlan | null {
  const itemDetails = clientData?.itemDetailMap?.[itemHrid];
  if (!itemDetails?.enhancementCosts?.length || targetLevel < 1 || targetLevel > 20) return null;
  const itemLevel = itemDetails.itemLevel || 1;
  const basePrice = getBasePrice(itemHrid);
  let perActionMaterialCost = 0;
  for (const mat of itemDetails.enhancementCosts) perActionMaterialCost += getMaterialAsk(mat.itemHrid) * (mat.count || 0);
  const { price: protectUnitPrice, hrid: protectItemHrid } = findCheapestProtection(itemHrid, itemDetails, getBasePrice);
  let teaCostPerDrink = 0;
  for (const teaHrid of setup.activeTeaHrids) {
    const tp = marketStore.getPrice(teaHrid, 0);
    teaCostPerDrink += tp?.ask && tp.ask > 0 ? tp.ask : tp?.bid && tp.bid > 0 ? tp.bid : 0;
  }
  const teaCostPerHour = teaCostPerDrink * 12;
  const perActionTimeSec = calculateEnhancingActionTime(setup.effectiveEnhancingLevel, itemLevel, setup.speedBonus);
  const makePlan = (patch: Partial<EnhancementCostPlan> & { targetLevel: number; totalCost: number }): EnhancementCostPlan => ({
    basePrice, baseCount: 1, perActionMaterialCost, attempts: 0, perActionTimeSec, totalTimeHours: 0,
    materialCost: 0, protectionCount: 0, protectionCost: 0, protectFrom: 0, protectItemHrid,
    mirrorCount: 0, mirrorCost: 0, mirrorStartLevel: null, teaCostPerHour, teaCost: 0, ...patch,
  });
  const dp: EnhancementCostPlan[] = new Array(targetLevel + 1);
  dp[0] = makePlan({ targetLevel: 0, totalCost: basePrice });
  for (let lvl = 1; lvl <= targetLevel; lvl++) {
    let best: EnhancementCostPlan | null = null;
    for (let protectFrom = 0; protectFrom <= lvl; protectFrom++) {
      if (protectFrom === 1) continue;
      const res = solveEnhancementMarkov(setup.effectiveEnhancingLevel, setup.toolBonus, itemLevel, lvl, protectFrom, setup.blessedTea, setup.guzzlingBonus);
      if (!res) continue;
      const totalTimeHours = (res.attempts * perActionTimeSec) / 3600;
      const materialCost = perActionMaterialCost * res.attempts;
      const protectionCost = protectFrom > 0 && res.protectionCount > 0 ? protectUnitPrice * res.protectionCount : 0;
      const teaCost = teaCostPerHour * totalTimeHours;
      const totalCost = basePrice + materialCost + protectionCost + teaCost;
      if (!best || totalCost < best.totalCost) {
        best = makePlan({
          targetLevel: lvl, attempts: res.attempts, totalTimeHours, materialCost,
          protectionCount: res.protectionCount, protectionCost, protectFrom, teaCost, totalCost,
        });
      }
    }
    dp[lvl] = best ?? { ...dp[0], targetLevel: lvl };
  }
  const mirrorPrice = getBasePrice("/items/philosophers_mirror");
  if (mirrorPrice > 0) {
    let firstMirrorLevel: number | null = null;
    for (let lvl = 3; lvl <= targetLevel; lvl++) {
      const low = dp[lvl - 2];
      const high = dp[lvl - 1];
      const combinedCost = low.totalCost + high.totalCost + mirrorPrice;
      if (combinedCost < dp[lvl].totalCost) {
        if (firstMirrorLevel === null) firstMirrorLevel = lvl;
        dp[lvl] = makePlan({
          targetLevel: lvl, baseCount: low.baseCount + high.baseCount, attempts: low.attempts + high.attempts,
          totalTimeHours: low.totalTimeHours + high.totalTimeHours, materialCost: low.materialCost + high.materialCost,
          protectionCount: low.protectionCount + high.protectionCount, protectionCost: low.protectionCost + high.protectionCost,
          protectFrom: high.protectFrom || low.protectFrom, mirrorCount: low.mirrorCount + high.mirrorCount + 1,
          mirrorCost: low.mirrorCost + high.mirrorCost + mirrorPrice, mirrorStartLevel: firstMirrorLevel,
          teaCost: low.teaCost + high.teaCost, totalCost: combinedCost,
        });
      }
    }
  }
  return dp[targetLevel] ?? null;
}

export function createRealisticPriceResolvers(clientData: any, marketStore: MarketStore, fallbackBidInProd = true) {
  const prodCostCache = new Map<string, number>();
  let recipeIndex: Map<string, any> | null = null;
  const readMarket = (hrid: string): [number, number] => {
    const p = marketStore.getPrice(hrid, 0);
    return [p?.ask && p.ask > 0 ? p.ask : 0, p?.bid && p.bid > 0 ? p.bid : 0];
  };
  const readInput = (hrid: string): number => {
    const [ask, bid] = readMarket(hrid);
    return ask || (fallbackBidInProd ? bid : 0);
  };
  const getProductionCost = (itemHrid: string, visiting = new Set<string>()): number => {
    if (prodCostCache.has(itemHrid)) return prodCostCache.get(itemHrid)!;
    if (visiting.has(itemHrid)) return 0;
    if (!recipeIndex) recipeIndex = buildRecipeIndex(clientData);
    const action = recipeIndex?.get(itemHrid);
    if (!action) {
      prodCostCache.set(itemHrid, 0);
      return 0;
    }
    visiting.add(itemHrid);
    let total = 0;
    for (const inp of action.inputItems || []) {
      total += (readInput(inp.itemHrid) || getProductionCost(inp.itemHrid, visiting)) * (inp.count || 0);
    }
    total *= 0.9;
    if (action.upgradeItemHrid) total += readInput(action.upgradeItemHrid) || getProductionCost(action.upgradeItemHrid, visiting);
    const outCount = action.outputItems?.[0]?.count || 1;
    const perUnit = outCount > 0 ? total / outCount : 0;
    visiting.delete(itemHrid);
    prodCostCache.set(itemHrid, perUnit);
    return perUnit;
  };
  const getBasePrice = (hrid: string): number => {
    if (hrid === "/items/coin") return 1;
    if (hrid.startsWith("/items/trainee_")) return 250_000;
    const [ask, bid] = readMarket(hrid);
    const prod = getProductionCost(hrid);
    if (ask > 0 && bid > 0) return ask / bid > 1.3 ? Math.max(bid, prod) : ask;
    if (ask > 0) return prod > 0 && ask / prod > 1.3 ? prod : Math.max(ask, prod);
    return bid > 0 ? Math.max(bid, prod) : prod;
  };
  const getMaterialAsk = (hrid: string): number => {
    if (hrid === "/items/coin") return 1;
    if (hrid.startsWith("/items/trainee_")) return 250_000;
    const [ask, bid] = readMarket(hrid);
    if (ask > 0 && bid > 0) return ask / bid > 1.3 ? bid : ask;
    return ask || bid || getProductionCost(hrid) || clientData?.itemDetailMap?.[hrid]?.sellPrice || 0;
  };
  return { getBasePrice, getMaterialAsk, getProductionCost, clearProdCache: () => prodCostCache.clear() };
}
