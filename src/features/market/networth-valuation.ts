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
const FALLBACK_DUNGEON_PREFIXES = ["chimerical", "sinister", "enchanted", "pirate", "constellation"] as const;
export const DUNGEON_TOKENS = new Set<string>(FALLBACK_DUNGEON_PREFIXES.map((p) => `/items/${p}_token`));
const TASK_SHOP_ITEMS = ["/items/large_meteorite_cache", "/items/large_artisans_crate", "/items/large_treasure_chest"];
const CHEST_PREFIX_RE = /^\/items\/([a-z0-9_]+?)_(?:refinement_)?chest$/;
const ENTRY_KEY_PREFIX_RE = /^\/items\/([a-z0-9_]+?)_entry_key$/;
const TOKEN_PREFIX_RE = /^\/items\/([a-z0-9_]+?)_token$/;
const COMBAT_ACTION_PREFIX_RE = /^\/actions\/combat\/([a-z0-9]+)_/;

interface DungeonMarketCatalog {
  readonly prefixes: ReadonlySet<string>;
  readonly tokenHrids: ReadonlySet<string>;
  readonly chestToKeyMap: ReadonlyMap<string, string>;
}

const dungeonCatalogCache = new WeakMap<object, DungeonMarketCatalog>();

function buildFallbackDungeonCatalog(): DungeonMarketCatalog {
  const prefixes = new Set<string>(FALLBACK_DUNGEON_PREFIXES);
  const tokenHrids = new Set<string>(DUNGEON_TOKENS);
  const chestToKeyMap = new Map<string, string>();
  for (const p of FALLBACK_DUNGEON_PREFIXES) {
    chestToKeyMap.set(`/items/${p}_chest`, `/items/${p}_chest_key`);
    chestToKeyMap.set(`/items/${p}_refinement_chest`, `/items/${p}_chest_key`);
  }
  return { prefixes, tokenHrids, chestToKeyMap };
}

const FALLBACK_DUNGEON_CATALOG = buildFallbackDungeonCatalog();

function getDungeonCatalog(clientData: any): DungeonMarketCatalog {
  if (!clientData || typeof clientData !== "object") return FALLBACK_DUNGEON_CATALOG;
  const cached = dungeonCatalogCache.get(clientData);
  if (cached) return cached;

  const prefixes = new Set<string>();
  const tokenHrids = new Set<string>();
  const chestToKeyMap = new Map<string, string>();
  const itemDetailMap = clientData.itemDetailMap || {};
  const actionDetailMap = clientData.actionDetailMap || {};
  const openableLootDropMap = clientData.openableLootDropMap || {};
  const shopItemDetailMap = clientData.shopItemDetailMap || {};

  for (const [hrid, act] of Object.entries<any>(actionDetailMap)) {
    if (!act?.combatZoneInfo?.isDungeon) continue;
    const actionHrid = typeof act.hrid === "string" ? act.hrid : hrid;
    const keyItemHrid = act.combatZoneInfo?.dungeonInfo?.keyItemHrid ?? act.dungeonInfo?.keyItemHrid;
    const keyMatch = typeof keyItemHrid === "string" ? keyItemHrid.match(ENTRY_KEY_PREFIX_RE) : null;
    if (keyMatch) prefixes.add(keyMatch[1]);
    else {
      const actMatch = actionHrid.match(COMBAT_ACTION_PREFIX_RE);
      if (actMatch) prefixes.add(actMatch[1]);
    }
    const rewardTables = [
      act.combatZoneInfo?.dungeonInfo?.rewardDropTable,
      act.combatZoneInfo?.rewardDropTable,
      act.dropTable,
    ];
    for (const table of rewardTables) {
      if (!Array.isArray(table)) continue;
      for (const drop of table) {
        const tm = typeof drop?.itemHrid === "string" ? drop.itemHrid.match(TOKEN_PREFIX_RE) : null;
        if (tm && drop.itemHrid !== "/items/task_token") {
          prefixes.add(tm[1]);
          tokenHrids.add(drop.itemHrid);
        }
      }
    }
  }

  for (const shopItem of Object.values<any>(shopItemDetailMap)) {
    if (!Array.isArray(shopItem?.costs)) continue;
    for (const cost of shopItem.costs) {
      const tm = typeof cost?.itemHrid === "string" ? cost.itemHrid.match(TOKEN_PREFIX_RE) : null;
      if (tm && cost.itemHrid !== "/items/task_token") {
        prefixes.add(tm[1]);
        tokenHrids.add(cost.itemHrid);
      }
    }
  }

  for (const containerHrid of Object.keys(openableLootDropMap)) {
    const explicitKey = itemDetailMap[containerHrid]?.openableDetail?.keyItemHrid;
    if (typeof explicitKey === "string" && explicitKey) {
      chestToKeyMap.set(containerHrid, explicitKey);
      continue;
    }
    const cm = containerHrid.match(CHEST_PREFIX_RE);
    if (!cm) continue;
    const candidateKey = `/items/${cm[1]}_chest_key`;
    if (itemDetailMap[candidateKey] || prefixes.has(cm[1])) {
      prefixes.add(cm[1]);
      chestToKeyMap.set(containerHrid, candidateKey);
    }
  }

  if (prefixes.size === 0) {
    for (const p of FALLBACK_DUNGEON_PREFIXES) prefixes.add(p);
  }

  for (const p of prefixes) {
    tokenHrids.add(`/items/${p}_token`);
    const keyHrid = `/items/${p}_chest_key`;
    if (!chestToKeyMap.has(`/items/${p}_chest`)) chestToKeyMap.set(`/items/${p}_chest`, keyHrid);
    if (!chestToKeyMap.has(`/items/${p}_refinement_chest`)) chestToKeyMap.set(`/items/${p}_refinement_chest`, keyHrid);
  }

  const catalog: DungeonMarketCatalog = { prefixes, tokenHrids, chestToKeyMap };
  dungeonCatalogCache.set(clientData, catalog);
  return catalog;
}

export function getDungeonPrefixes(clientData?: any): ReadonlySet<string> {
  return getDungeonCatalog(clientData).prefixes;
}

export function getDungeonTokenHrids(clientData?: any): ReadonlySet<string> {
  return getDungeonCatalog(clientData).tokenHrids;
}

export function getDungeonKeyHrid(chestHrid: string, clientData?: any): string | null {
  return getDungeonCatalog(clientData).chestToKeyMap.get(chestHrid) ?? null;
}

function isUntradableTalisman(itemHrid: string, clientData: any): boolean {
  const detail = clientData?.itemDetailMap?.[itemHrid];
  if (!detail || detail.isTradable !== false) return false;
  return (
    detail.categoryHrid === "/item_categories/talisman" ||
    Boolean(detail.talismanDetail) ||
    Boolean(clientData?.talismanDetailMap?.[itemHrid])
  );
}

function resolveMarketPriceForMode(
  itemHrid: string,
  clientData: any,
  marketStore: MarketStore,
  mode: NetWorthPricingMode | "tooltip"
): number {
  const detail = clientData?.itemDetailMap?.[itemHrid];
  if (detail?.isTradable === false) return 0;
  const p = marketStore.getPrice(itemHrid, 0);
  if (!p) return 0;
  if (mode === "tooltip") {
    const v = p.bid ?? p.ask ?? 0;
    return Number.isFinite(v) && v > 0 ? v : 0;
  }
  const mv = p[mode] && p[mode]! > 0 ? p[mode]! : p.ask ?? p.bid ?? 0;
  return Number.isFinite(mv) && mv > 0 ? mv : 0;
}

export function computeAlchemyDecomposeValue(
  itemHrid: string,
  clientData: any,
  marketStore: MarketStore,
  mode: NetWorthPricingMode | "tooltip"
): number {
  const decomposeItems = clientData?.itemDetailMap?.[itemHrid]?.alchemyDetail?.decomposeItems;
  if (!Array.isArray(decomposeItems) || !decomposeItems.length) return 0;
  let total = 0;
  for (const out of decomposeItems) {
    const cnt = Number(out?.count) || 0;
    if (!out?.itemHrid || cnt <= 0) continue;
    if (out.itemHrid === "/items/coin") {
      total += cnt;
      continue;
    }
    const raw = resolveMarketPriceForMode(out.itemHrid, clientData, marketStore, mode);
    if (raw <= 0) continue;
    const outDetail = clientData?.itemDetailMap?.[out.itemHrid];
    const unitVal = outDetail && outDetail.isTradable !== false ? raw * (1 - MARKET_TAX) : raw;
    total += cnt * unitVal;
  }
  return Number.isFinite(total) && total > 0 ? total : 0;
}

export function computeOpenableNetEv(
  itemHrid: string,
  clientData: any,
  marketStore: MarketStore,
  evMap: ReadonlyMap<string, number>,
  mode: NetWorthPricingMode | "tooltip"
): { readonly grossEv: number; readonly keyHrid: string | null; readonly keyCost: number; readonly netEv: number } | null {
  const grossEv = evMap.get(itemHrid) || 0;
  if (!(grossEv > 0) || !Number.isFinite(grossEv)) return null;
  const keyHrid = getDungeonKeyHrid(itemHrid, clientData);
  let keyCost = 0;
  if (keyHrid) {
    const kp = marketStore.getPrice(keyHrid, 0);
    const rawKey = mode === "tooltip" ? kp?.ask ?? kp?.bid ?? 0 : kp?.[mode] ?? kp?.ask ?? kp?.bid ?? 0;
    if (Number.isFinite(rawKey) && rawKey > 0) keyCost = rawKey;
  }
  return { grossEv, keyHrid, keyCost, netEv: grossEv - keyCost };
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
          const detail = clientData?.itemDetailMap?.[drop.itemHrid];
          const marketRaw = resolveMarketPriceForMode(drop.itemHrid, clientData, marketStore, mode);
          if (marketRaw > 0) {
            unitVal = detail && detail.isTradable !== false ? marketRaw * (1 - MARKET_TAX) : marketRaw;
          } else {
            const nestedEv = evMap.get(drop.itemHrid) ?? 0;
            unitVal = nestedEv > 0 ? nestedEv : computeAlchemyDecomposeValue(drop.itemHrid, clientData, marketStore, mode);
          }
        }
        if (Number.isFinite(unitVal) && unitVal > 0) ev += rate * avgCnt * unitVal;
      }
      evMap.set(containerHrid, Number.isFinite(ev) ? ev : 0);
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
    if (getDungeonTokenHrids(clientData).has(itemHrid)) {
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
    if (!itemHrid) return 0;
    if (isUntradableTalisman(itemHrid, clientData)) return 0;
    const currencyVal = this.getCurrencyValue(itemHrid, clientData, marketStore, mode);
    if (currencyVal !== null) return Number.isFinite(currencyVal) && currencyVal > 0 ? currencyVal : 0;
    const itemDetail = clientData?.itemDetailMap?.[itemHrid];
    const isTradable = itemDetail?.isTradable !== false;
    if (enhancementLevel >= 1) {
      if (isTradable && enhancementLevel < HIGH_ENH_MIN_LEVEL) {
        const direct = marketStore.getPrice(itemHrid, enhancementLevel)?.[mode];
        if (direct && Number.isFinite(direct) && direct > 0) return direct;
      }
      const enhCost = this.getEnhancementCost(itemHrid, enhancementLevel, clientData, marketStore);
      return enhCost && Number.isFinite(enhCost) && enhCost > 0
        ? enhCost
        : this.getUnitValue(itemHrid, 0, clientData, marketStore, mode);
    }
    if (isTradable) {
      const direct = marketStore.getPrice(itemHrid, 0)?.[mode];
      if (direct && Number.isFinite(direct) && direct > 0) return direct;
    }
    if (itemDetail?.isOpenable) {
      this.ensureContainerEvs(clientData, marketStore, mode);
      const netInfo = computeOpenableNetEv(itemHrid, clientData, marketStore, this.containerEvCache, mode);
      if (netInfo && netInfo.netEv > 0) return netInfo.netEv;
    }
    const decomposeVal = computeAlchemyDecomposeValue(itemHrid, clientData, marketStore, mode);
    if (decomposeVal > 0) return decomposeVal;
    const fallback = this.resolvers(clientData, marketStore).getProductionCost(itemHrid) || this.getShopCoinCost(itemHrid, clientData);
    return Number.isFinite(fallback) && fallback > 0 ? fallback : 0;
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
      const rawVal = this.getUnitValue(item.itemHrid, item.enhancementLevel || 0, clientData, marketStore, mode) * item.count;
      const val = Number.isFinite(rawVal) && rawVal > 0 ? rawVal : 0;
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
