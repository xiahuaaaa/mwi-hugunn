// Credit: Net worth valuation algorithm aligned with Toolasha (Celasha, https://greasyfork.org/scripts/562662, CC-BY-NC-SA-4.0) & MWITools (bot7420, shykai).
import type { GameDataAPI, MarketStore } from "../../core/types";
import {
  createRealisticPriceResolvers,
  findCheapestProtection,
  getEnhancementStatMultiplier,
  solveEnhancementMarkov,
} from "./enhancement-math";

export type NetWorthPricingMode = "ask" | "bid";
export interface NetWorthBreakdown {
  pricingMode: NetWorthPricingMode; coins: number; inventory: number; equipped: number; listings: number;
  currentAssets: number; houses: number; abilities: number; abilityBooks: number; fixedAssets: number; total: number;
}

const MARKET_TAX = 0.02;
const COWBELL_BAG_TAX = 0.18;
const HIGH_ENH_MIN_LEVEL = 13;
const STARTER_ABILITIES = ["poke", "scratch", "smack", "quick_shot", "water_strike", "fireball", "entangle", "minor_heal"];
const DUNGEON_PREFIXES = ["chimerical", "sinister", "enchanted", "pirate"];
export const DUNGEON_TOKENS = new Set(DUNGEON_PREFIXES.map((p) => `/items/${p}_token`));
const TASK_SHOP_ITEMS = ["/items/large_meteorite_cache", "/items/large_artisans_crate", "/items/large_treasure_chest"];

function getDungeonKeyHrid(chestHrid: string): string | null {
  const m = chestHrid.match(/^\/items\/(chimerical|sinister|enchanted|pirate)_(?:refinement_)?chest$/);
  return m ? `/items/${m[1]}_chest_key` : null;
}

export function computeOpenableEvMap(
  clientData: any,
  marketStore: MarketStore,
  mode: NetWorthPricingMode | "tooltip"
): Map<string, number> {
  const evMap = new Map<string, number>();
  const dropMap = clientData?.openableLootDropMap;
  if (!dropMap) return evMap;
  for (let pass = 0; pass < 3; pass++) {
    for (const [containerHrid, table] of Object.entries<any[]>(dropMap)) {
      if (!Array.isArray(table)) continue;
      let ev = 0;
      for (const drop of table) {
        const rate = drop.dropRate || 0;
        const avgCnt = ((drop.minCount || 0) + (drop.maxCount || 0)) / 2;
        if (rate <= 0 || avgCnt <= 0) continue;
        let unitVal = 1;
        if (drop.itemHrid !== "/items/coin") {
          const p = marketStore.getPrice(drop.itemHrid, 0);
          let raw: number;
          if (mode === "tooltip") {
            raw = p?.bid ?? p?.ask ?? evMap.get(drop.itemHrid) ?? 0;
          } else {
            const mv = p?.[mode] && p[mode]! > 0 ? p[mode]! : p?.ask ?? p?.bid ?? 0;
            raw = mv > 0 ? mv : evMap.get(drop.itemHrid) ?? 0;
          }
          const detail = clientData?.itemDetailMap?.[drop.itemHrid];
          unitVal = detail && detail.isTradable !== false ? raw * (1 - MARKET_TAX) : raw;
        }
        ev += rate * avgCnt * unitVal;
      }
      evMap.set(containerHrid, ev);
    }
  }
  return evMap;
}

export class ToolashaNetworthEvaluator {
  private containerEvCache = new Map<string, number>();
  private enhancementCostCache = new Map<string, number>();
  private shopCostCache: Map<string, number> | null = null;
  private resolverRef: { client: any; market: MarketStore; api: ReturnType<typeof createRealisticPriceResolvers> } | null = null;
  private setupRef: { client: any; setup: { enhancingLevel: number; toolBonus: number; guzzlingBonus: number } } | null = null;
  private cachePricingMode: NetWorthPricingMode = "ask";

  invalidate(): void {
    this.containerEvCache.clear();
    this.enhancementCostCache.clear();
    this.resolverRef?.api.clearProdCache();
  }

  private resolvers(clientData: any, marketStore: MarketStore) {
    if (!this.resolverRef || this.resolverRef.client !== clientData || this.resolverRef.market !== marketStore) {
      this.resolverRef = { client: clientData, market: marketStore, api: createRealisticPriceResolvers(clientData, marketStore, false) };
    }
    return this.resolverRef.api;
  }

  private getWeightedMidPrice(marketStore: MarketStore, itemHrid: string): number {
    const p = marketStore.getPrice(itemHrid, 0);
    if (!p) return 0;
    let ask = p.ask ?? -1;
    let bid = p.bid ?? -1;
    if (ask > 0 && bid <= 0) bid = ask;
    if (bid > 0 && ask <= 0) ask = bid;
    return ask <= 0 && bid <= 0 ? 0 : (ask + bid) / 2;
  }

  private getShopCoinCost(itemHrid: string, clientData: any): number {
    if (!this.shopCostCache) {
      this.shopCostCache = new Map<string, number>();
      for (const shopItem of Object.values<any>(clientData?.shopItemDetailMap || {})) {
        if (!shopItem?.itemHrid || !Array.isArray(shopItem.costs) || this.shopCostCache.has(shopItem.itemHrid)) continue;
        const coinCost = shopItem.costs.find((c: any) => c.itemHrid === "/items/coin");
        if (coinCost?.count > 0) this.shopCostCache.set(shopItem.itemHrid, coinCost.count);
      }
    }
    return this.shopCostCache.get(itemHrid) || 0;
  }

  private ensureContainerEvs(clientData: any, marketStore: MarketStore, mode: NetWorthPricingMode): void {
    if (this.containerEvCache.size > 0 && this.cachePricingMode === mode) return;
    this.cachePricingMode = mode;
    this.containerEvCache = computeOpenableEvMap(clientData, marketStore, mode);
  }

  private getCurrencyValue(itemHrid: string, clientData: any, marketStore: MarketStore, mode: NetWorthPricingMode): number | null {
    if (itemHrid === "/items/coin") return 1;
    if (itemHrid === "/items/task_token") {
      this.ensureContainerEvs(clientData, marketStore, mode);
      let best = 0;
      for (const hrid of TASK_SHOP_ITEMS) best = Math.max(best, this.containerEvCache.get(hrid) || 0);
      return best > 0 ? best / 30 : 30_000;
    }
    if (DUNGEON_TOKENS.has(itemHrid)) {
      this.ensureContainerEvs(clientData, marketStore, mode);
      let bestGpt = 0;
      for (const shopItem of Object.values<any>(clientData?.shopItemDetailMap || {})) {
        const tokCost = Array.isArray(shopItem?.costs) ? shopItem.costs.find((c: any) => c.itemHrid === itemHrid) : null;
        if (!tokCost?.count) continue;
        const p = marketStore.getPrice(shopItem.itemHrid, 0);
        const raw = (p?.[mode] && p[mode]! > 0 ? p[mode]! : p?.ask ?? p?.bid ?? 0) * (1 - MARKET_TAX);
        bestGpt = Math.max(bestGpt, (raw > 0 ? raw : this.containerEvCache.get(shopItem.itemHrid) ?? 0) / tokCost.count);
      }
      return bestGpt;
    }
    return null;
  }

  private getDefaultEnhancingSetup(clientData: any) {
    if (this.setupRef && this.setupRef.client === clientData) return this.setupRef.setup;
    const itemMap = clientData?.itemDetailMap || {};
    const enh = itemMap["/items/celestial_enhancer"];
    const enhancerSuccess = enh ? (enh.equipmentDetail?.noncombatStats?.enhancingSuccess || 0) * 100 * getEnhancementStatMultiplier(enh, 13) : 14.4;
    const guzz = itemMap["/items/guzzling_pouch"];
    const guzzlingBonus = 1 + (guzz ? (guzz.equipmentDetail?.noncombatStats?.drinkConcentration || 0) * getEnhancementStatMultiplier(guzz, 10) : 0.129);
    const setup = { enhancingLevel: 140 + 8 * guzzlingBonus, toolBonus: enhancerSuccess + 0.4, guzzlingBonus };
    this.setupRef = { client: clientData, setup };
    return setup;
  }

  private getEnhancementCost(itemHrid: string, targetLevel: number, clientData: any, marketStore: MarketStore): number | null {
    const cacheKey = `${itemHrid}:${targetLevel}`;
    if (this.enhancementCostCache.has(cacheKey)) return this.enhancementCostCache.get(cacheKey)!;
    const itemDetails = clientData?.itemDetailMap?.[itemHrid];
    if (!marketStore.isPricesLoaded() || !itemDetails?.enhancementCosts?.length || targetLevel < 1 || targetLevel > 20) return null;

    const resApi = this.resolvers(clientData, marketStore);
    const itemLevel = itemDetails.itemLevel || 1;
    const setup = this.getDefaultEnhancingSetup(clientData);
    let perActionCost = 0;
    for (const mat of itemDetails.enhancementCosts) {
      let unitPrice = 0;
      if (mat.itemHrid === "/items/coin") unitPrice = 1;
      else if (mat.itemHrid.startsWith("/items/trainee_")) unitPrice = 250_000;
      else {
        const mp = marketStore.getPrice(mat.itemHrid, 0);
        const rawAsk = mp?.ask ?? -1;
        const ask = rawAsk > 0 ? rawAsk : mp?.bid && mp.bid > 0 && rawAsk < 0 ? mp.bid : 0;
        unitPrice = ask || resApi.getProductionCost(mat.itemHrid) || clientData?.itemDetailMap?.[mat.itemHrid]?.sellPrice || 0;
      }
      perActionCost += unitPrice * (mat.count || 0);
    }

    const { price: protectPrice } = findCheapestProtection(itemHrid, itemDetails, resApi.getBasePrice);
    const targetCosts = new Array<number>(targetLevel + 1).fill(0);
    targetCosts[0] = resApi.getBasePrice(itemHrid);
    for (let lvl = 1; lvl <= targetLevel; lvl++) {
      let bestCost = Infinity;
      const maxProt = protectPrice > 0 ? lvl : 0;
      for (let protectFrom = 0; protectFrom <= maxProt; protectFrom++) {
        if (protectFrom === 1) continue;
        const res = solveEnhancementMarkov(setup.enhancingLevel, setup.toolBonus, itemLevel, lvl, protectFrom, true, setup.guzzlingBonus);
        if (!res) continue;
        const total = targetCosts[0] + perActionCost * res.attempts + (protectFrom > 0 && res.protectionCount > 0 ? protectPrice * res.protectionCount : 0);
        if (total < bestCost) bestCost = total;
      }
      targetCosts[lvl] = bestCost === Infinity ? targetCosts[0] : bestCost;
    }

    const mirrorPrice = resApi.getBasePrice("/items/philosophers_mirror");
    if (mirrorPrice > 0) {
      for (let lvl = 3; lvl <= targetLevel; lvl++) {
        const mirrorCost = targetCosts[lvl - 2] + targetCosts[lvl - 1] + mirrorPrice;
        if (mirrorCost < targetCosts[lvl]) targetCosts[lvl] = mirrorCost;
      }
    }
    for (let lvl = 1; lvl <= targetLevel; lvl++) this.enhancementCostCache.set(`${itemHrid}:${lvl}`, targetCosts[lvl]);
    return targetCosts[targetLevel];
  }

  getUnitValue(itemHrid: string, enhancementLevel: number, clientData: any, marketStore: MarketStore, mode: NetWorthPricingMode): number {
    const currencyVal = this.getCurrencyValue(itemHrid, clientData, marketStore, mode);
    if (currencyVal !== null) return currencyVal;
    if (enhancementLevel >= 1) {
      if (enhancementLevel < HIGH_ENH_MIN_LEVEL) {
        const direct = marketStore.getPrice(itemHrid, enhancementLevel)?.[mode];
        if (direct && direct > 0) return direct;
      }
      const enhCost = this.getEnhancementCost(itemHrid, enhancementLevel, clientData, marketStore);
      return enhCost && enhCost > 0 ? enhCost : this.getUnitValue(itemHrid, 0, clientData, marketStore, mode);
    }
    const direct = marketStore.getPrice(itemHrid, 0)?.[mode];
    if (direct && direct > 0) return direct;
    if (clientData?.itemDetailMap?.[itemHrid]?.isOpenable) {
      this.ensureContainerEvs(clientData, marketStore, mode);
      let ev = this.containerEvCache.get(itemHrid) || 0;
      if (ev > 0) {
        const keyHrid = getDungeonKeyHrid(itemHrid);
        if (keyHrid) {
          const kp = marketStore.getPrice(keyHrid, 0);
          ev -= kp?.[mode] ?? kp?.ask ?? 0;
        }
        if (ev > 0) return ev;
      }
    }
    return this.resolvers(clientData, marketStore).getProductionCost(itemHrid) || this.getShopCoinCost(itemHrid, clientData);
  }

  compute(gameData: GameDataAPI, marketStore: MarketStore, mode: NetWorthPricingMode): NetWorthBreakdown {
    const clientData = gameData.getClientData();
    const itemDetailMap = clientData?.itemDetailMap || {};
    let coins = 0;
    let inventory = 0;
    let equipped = 0;
    let abilityBooks = 0;
    let listingsVal = 0;
    let houses = 0;
    let abilities = 0;

    for (const item of gameData.getCharacterItems()) {
      if (!item?.count || item.count <= 0) continue;
      if (item.itemHrid === "/items/coin") {
        coins += item.count;
        continue;
      }
      const val = this.getUnitValue(item.itemHrid, item.enhancementLevel || 0, clientData, marketStore, mode) * item.count;
      if (item.itemLocationHrid === "/item_locations/inventory") {
        if (itemDetailMap[item.itemHrid]?.categoryHrid === "/item_categories/ability_book") abilityBooks += val;
        else inventory += val;
      } else equipped += val;
    }

    for (const l of gameData.getMarketListings()) {
      if (!l) continue;
      const remaining = Math.max(0, (l.orderQuantity || 0) - (l.filledQuantity || 0));
      if (l.isSell) {
        const fee = l.itemHrid === "/items/bag_of_10_cowbells" ? COWBELL_BAG_TAX : MARKET_TAX;
        listingsVal += remaining * this.getUnitValue(l.itemHrid, l.enhancementLevel || 0, clientData, marketStore, mode) * (1 - fee) + (l.unclaimedCoinCount || 0);
      } else {
        listingsVal += remaining * (l.price || 0) + (l.unclaimedItemCount || 0) * this.getUnitValue(l.itemHrid, l.enhancementLevel || 0, clientData, marketStore, mode);
      }
    }

    const houseDetailMap = clientData?.houseRoomDetailMap;
    if (houseDetailMap) {
      for (const [roomHrid, data] of gameData.getHouseRooms().entries()) {
        const level = data?.level || 0;
        const costMap = level > 0 ? houseDetailMap[roomHrid]?.upgradeCostsMap : null;
        if (!costMap) continue;
        for (let lv = 1; lv <= level; lv++) {
          for (const req of costMap[lv] || []) {
            houses += (req.count || 0) * (req.itemHrid === "/items/coin" ? 1 : this.getWeightedMidPrice(marketStore, req.itemHrid));
          }
        }
      }
    }

    const xpTable = clientData?.levelExperienceTable;
    if (xpTable) {
      for (const ab of gameData.getCharacterAbilities() || []) {
        if (!ab?.abilityHrid || !ab.level || ab.level <= 0) continue;
        const xpPerBook = STARTER_ABILITIES.some((s) => ab.abilityHrid.includes(s)) ? 50 : 500;
        abilities += ((xpTable[ab.level] || 0) / xpPerBook + 1) * this.getWeightedMidPrice(marketStore, ab.abilityHrid.replace("/abilities/", "/items/"));
      }
    }

    const currentAssets = coins + inventory + equipped + listingsVal;
    const fixedAssets = houses + abilities + abilityBooks;
    return {
      pricingMode: mode, coins, inventory, equipped, listings: listingsVal,
      currentAssets, houses, abilities, abilityBooks, fixedAssets, total: currentAssets + fixedAssets,
    };
  }
}
