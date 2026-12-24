import {
  computeActiveBeltInfo,
  isTalismanEquipped,
  normalizeTalismanCollection,
  resolveLoadoutTalismansById,
  resolveTalismanModifierStats,
} from "../../core/game-data";
import type { TalismanCollection } from "../../core/types";

export interface MaterialLimitResult { readonly isInfinite: boolean; readonly max: number; readonly bottleneckHrid: string; }

export interface MaterialRequirementEntry {
  readonly itemHrid: string; readonly enhancementLevel: number; readonly isUpgradeItem: boolean;
  readonly perAction: number; readonly required: number; readonly available: number; readonly missing: number;
}

export interface MaterialRequirementsResult {
  readonly targetCount: number; readonly artisanSaving: number; readonly items: readonly MaterialRequirementEntry[];
}

export interface ProductionMaterialInput {
  readonly actionDetail: any; readonly clientData: any; readonly characterItems: readonly any[];
  readonly drinkSlotsMap: ReadonlyMap<string, readonly any[]>; readonly loadout: any | null;
  readonly upgradeItemHash?: string; readonly activeConsumableBuffs?: readonly any[];
  readonly characterTalismans?: TalismanCollection;
}

export interface MaterialLimitInput {
  readonly actionDetail: any; readonly clientData: any; readonly characterItems: readonly any[];
  readonly drinkSlotsMap: ReadonlyMap<string, readonly any[]>; readonly loadout: any | null;
  readonly actionInstance?: any; readonly activeConsumableBuffs?: readonly any[];
  readonly characterTalismans?: TalismanCollection;
}

interface CostEntry { readonly itemHrid: string; readonly enhancementLevel: number; readonly count: number; }
interface ItemStack { readonly itemHrid: string; readonly enhancementLevel: number; readonly count: number; readonly hash: string; }

const COIN_HRID = "/items/coin";
const UNLIMITED: MaterialLimitResult = Object.freeze({ isInfinite: true, max: Infinity, bottleneckHrid: "" });

export function parseItemHash(hash: unknown): { itemHrid: string; enhancementLevel: number } | null {
  if (typeof hash !== "string" || !hash) return null;
  const parts = hash.split("::");
  const itemHrid = parts.find((p) => p.startsWith("/items/"));
  if (!itemHrid) return null;
  const enh = Number(parts[parts.length - 1]);
  return { itemHrid, enhancementLevel: Number.isFinite(enh) && enh >= 0 ? Math.floor(enh) : 0 };
}

export function computeDrinkConcentrationScale(
  clientData: any,
  characterItems: readonly any[],
  loadout: any | null,
  characterTalismans?: TalismanCollection
): number {
  const itemDetailMap = clientData?.itemDetailMap || {};
  const multTable: readonly number[] = clientData?.enhancementLevelTotalBonusMultiplierTable || [];
  const beltPowerOf = (hrid: string, enh: number) => {
    const eq = itemDetailMap[hrid]?.equipmentDetail;
    if (!eq) return 0;
    const mult = multTable[enh] || 0;
    return (
      (typeof eq.combatStats?.talismanPower === "number" ? eq.combatStats.talismanPower : 0) +
      (typeof eq.combatEnhancementBonuses?.talismanPower === "number" ? eq.combatEnhancementBonuses.talismanPower * mult : 0) +
      (typeof eq.noncombatStats?.talismanPower === "number" ? eq.noncombatStats.talismanPower : 0) +
      (typeof eq.noncombatEnhancementBonuses?.talismanPower === "number" ? eq.noncombatEnhancementBonuses.talismanPower * mult : 0)
    );
  };
  const beltSlotsOf = (hrid: string): number | null => {
    const eq = itemDetailMap[hrid]?.equipmentDetail;
    if (!eq) return null;
    const s =
      (typeof eq.talismanSlots === "number" && Number.isFinite(eq.talismanSlots) ? eq.talismanSlots : null) ??
      (typeof eq.noncombatStats?.talismanSlots === "number" && Number.isFinite(eq.noncombatStats.talismanSlots) ? eq.noncombatStats.talismanSlots : null) ??
      (typeof eq.combatStats?.talismanSlots === "number" && Number.isFinite(eq.combatStats.talismanSlots) ? eq.combatStats.talismanSlots : null);
    return s !== null && s > 0 ? Math.trunc(s) : null;
  };
  const statOf = (hrid: string, enh: number) => {
    const detail = itemDetailMap[hrid];
    const eq = detail?.equipmentDetail;
    const td = detail?.talismanDetail;
    const mult = multTable[enh] || 0;
    let dc = 0;
    if (eq?.noncombatStats || eq?.noncombatEnhancementBonuses) {
      dc += (eq.noncombatStats?.drinkConcentration || 0) + (eq.noncombatEnhancementBonuses?.drinkConcentration || 0) * mult;
    } else if (td?.noncombatStats || td?.noncombatEnhancementBonuses) {
      dc += (td.noncombatStats?.drinkConcentration || 0) + (td.noncombatEnhancementBonuses?.drinkConcentration || 0) * mult;
    }
    const buffs = Array.isArray(td?.buffs) ? td.buffs : Array.isArray(eq?.buffs) ? eq.buffs : null;
    if (buffs) {
      for (const b of buffs) {
        if (b?.typeHrid === "/buff_types/drink_concentration") dc += (Number(b.flatBoost) || 0) + (Number(b.ratioBoost) || 0);
      }
    }
    return dc;
  };
  const isTalismanItem = (hrid: string, loc?: string) =>
    itemDetailMap[hrid]?.equipmentDetail?.type === "/equipment_types/talisman" ||
    Boolean(itemDetailMap[hrid]?.talismanDetail) ||
    (typeof loc === "string" && loc.includes("talisman"));

  let conc = 0;
  let beltPower = 0;
  if (
    loadout &&
    typeof loadout === "object" &&
    ((loadout.wearableMap && typeof loadout.wearableMap === "object") ||
      (loadout.talismanIdMap && typeof loadout.talismanIdMap === "object"))
  ) {
    let hasItem = false;
    let beltSlots: number | null = null;
    const wearableTalismans: Array<{ itemHrid: string; enhancementLevel: number }> = [];
    if (loadout.wearableMap && typeof loadout.wearableMap === "object") {
      for (const raw of Object.values(loadout.wearableMap)) {
        const p = parseItemHash(raw);
        if (!p) continue;
        hasItem = true;
        beltPower += beltPowerOf(p.itemHrid, p.enhancementLevel);
        const s = beltSlotsOf(p.itemHrid);
        if (s !== null) beltSlots = (beltSlots ?? 0) + s;
        if (isTalismanItem(p.itemHrid)) wearableTalismans.push(p);
        else conc += statOf(p.itemHrid, p.enhancementLevel);
      }
    }
    const slottedTalismans = resolveLoadoutTalismansById(loadout, characterTalismans, beltSlots);
    if (slottedTalismans.length) {
      hasItem = true;
      const { stats } = resolveTalismanModifierStats(slottedTalismans, beltPower, clientData);
      conc += stats.drinkConcentration || 0;
    }
    const extraRaw: unknown[] =
      loadout.talismanMap && typeof loadout.talismanMap === "object" ? Object.values(loadout.talismanMap)
      : loadout.talismanItemHashMap && typeof loadout.talismanItemHashMap === "object" ? Object.values(loadout.talismanItemHashMap)
      : Array.isArray(loadout.talismans) ? loadout.talismans
      : Array.isArray(loadout.talismanItemHrids) ? loadout.talismanItemHrids
      : [];
    const talScale = 1 + Math.max(0, beltPower);
    for (const t of wearableTalismans) conc += statOf(t.itemHrid, t.enhancementLevel) * talScale;
    for (const raw of extraRaw) {
      const p = typeof raw === "string"
        ? parseItemHash(raw)
        : raw && typeof raw === "object" && typeof (raw as any).itemHash === "string"
          ? parseItemHash((raw as any).itemHash)
          : raw && typeof raw === "object" && typeof (raw as any).itemHrid === "string"
            ? { itemHrid: (raw as any).itemHrid, enhancementLevel: Math.max(0, Math.floor(Number((raw as any).enhancementLevel) || 0)) }
            : null;
      if (p) {
        hasItem = true;
        conc += statOf(p.itemHrid, p.enhancementLevel) * talScale;
      }
    }
    if (hasItem) return 1 + Math.max(0, conc);
  }
  const equippedTalismans: Array<{ itemHrid: string; enhancementLevel: number }> = [];
  for (const it of characterItems) {
    if (it?.itemHrid && it.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") {
      const enh = it.enhancementLevel || 0;
      beltPower += beltPowerOf(it.itemHrid, enh);
      if (isTalismanItem(it.itemHrid, it.itemLocationHrid)) equippedTalismans.push({ itemHrid: it.itemHrid, enhancementLevel: enh });
      else conc += statOf(it.itemHrid, enh);
    }
  }
  const liveEquipped = normalizeTalismanCollection(characterTalismans).filter(isTalismanEquipped);
  if (liveEquipped.length) {
    const activeBelt = computeActiveBeltInfo(characterItems, clientData);
    const maxSlots = activeBelt.talismanSlots > 0 ? activeBelt.talismanSlots : null;
    const activeLive = maxSlots !== null
      ? liveEquipped.filter((t) => typeof t.slotIndex !== "number" || (t.slotIndex > 0 && t.slotIndex <= maxSlots)).slice(0, maxSlots)
      : liveEquipped;
    const effectivePower = beltPower > 0 ? beltPower : activeBelt.talismanPower;
    const { stats } = resolveTalismanModifierStats(activeLive, effectivePower, clientData);
    conc += stats.drinkConcentration || 0;
  }
  const talScale = 1 + Math.max(0, beltPower);
  for (const t of equippedTalismans) conc += statOf(t.itemHrid, t.enhancementLevel) * talScale;
  return 1 + Math.max(0, conc);
}

export function resolveActionDrinks(actionType: string, loadout: any | null, drinkSlotsMap: ReadonlyMap<string, readonly any[]>): string[] {
  if (loadout?.actionTypeHrid && Array.isArray(loadout.drinkItemHrids)) {
    return loadout.drinkItemHrids.filter((h: unknown): h is string => typeof h === "string" && h.length > 0);
  }
  return (drinkSlotsMap.get(actionType) || []).map((d: any) => d?.itemHrid).filter(Boolean);
}

function sumArtisanBuffs(buffs: readonly any[] | undefined): number {
  if (!Array.isArray(buffs)) return 0;
  let total = 0;
  for (const b of buffs) if (b?.typeHrid === "/buff_types/artisan") total += (Number(b.flatBoost) || 0) + (Number(b.ratioBoost) || 0);
  return total;
}

export function computeArtisanSaving(
  drinkHrids: readonly string[], clientData: any, characterItems: readonly any[],
  loadout: any | null, activeConsumableBuffs?: readonly any[], characterTalismans?: TalismanCollection
): number {
  const itemDetailMap = clientData?.itemDetailMap || {};
  let artisan = 0;
  for (const hrid of drinkHrids) artisan += sumArtisanBuffs(itemDetailMap[hrid]?.consumableDetail?.buffs);
  if (artisan > 0) return Math.min(0.99, artisan * computeDrinkConcentrationScale(clientData, characterItems, loadout, characterTalismans));
  if (!loadout?.actionTypeHrid) {
    const active = sumArtisanBuffs(activeConsumableBuffs);
    if (active > 0) return Math.min(0.99, active);
  }
  return 0;
}

function buildInventory(characterItems: readonly any[]) {
  const byKey = new Map<string, number>(), byHash = new Map<string, ItemStack>();
  for (const it of characterItems) {
    if (!it?.itemHrid || !it.count || it.count <= 0) continue;
    if (it.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") continue;
    const enhancementLevel = it.enhancementLevel || 0;
    const key = `${it.itemHrid}::${enhancementLevel}`;
    byKey.set(key, (byKey.get(key) || 0) + it.count);
    if (typeof it.hash === "string" && it.hash) byHash.set(it.hash, { itemHrid: it.itemHrid, enhancementLevel, count: it.count, hash: it.hash });
  }
  return { byKey, byHash };
}

function resolveStack(inv: ReturnType<typeof buildInventory>, hash: unknown): ItemStack | null {
  if (typeof hash !== "string" || !hash) return null;
  const direct = inv.byHash.get(hash);
  if (direct) return direct;
  const parsed = parseItemHash(hash);
  if (!parsed) return null;
  const count = inv.byKey.get(`${parsed.itemHrid}::${parsed.enhancementLevel}`) || 0;
  return count > 0 ? { ...parsed, count, hash } : null;
}

export function getAlchemyCoinCost(actionHrid: string, itemLevel: number, sellPrice: number): number {
  if (actionHrid === "/actions/alchemy/decompose" || actionHrid === "/actions/alchemy/unrefine") return Math.floor(5 * (10 + (itemLevel || 0)));
  if (actionHrid === "/actions/alchemy/transmute") {
    const fifth = (sellPrice || 0) / 5;
    return fifth > 50 ? Math.floor(fifth) : 50;
  }
  return 0;
}

export function computeMaterialLimit(input: MaterialLimitInput): MaterialLimitResult {
  const { actionDetail, clientData, characterItems, drinkSlotsMap, loadout, actionInstance, activeConsumableBuffs, characterTalismans } = input;
  if (!actionDetail) return UNLIMITED;
  const itemDetailMap = clientData?.itemDetailMap || {};
  const actionFunc: string = actionDetail.function || "";
  const isAlchemy = actionFunc === "/action_functions/alchemy";
  const isEnhancing = actionFunc === "/action_functions/enhancing";
  if ((isAlchemy || isEnhancing) && !actionInstance) return UNLIMITED;

  const inv = buildInventory(characterItems);
  let limit = Infinity, bottleneckHrid = "";
  const cap = (value: number, hrid: string) => { if (value < limit) { limit = value; bottleneckHrid = hrid; } };

  const upgradeHrid = typeof actionDetail.upgradeItemHrid === "string" ? actionDetail.upgradeItemHrid : "";
  if (upgradeHrid) {
    cap(actionInstance?.primaryItemHash ? resolveStack(inv, actionInstance.primaryItemHash)?.count || 0 : inv.byKey.get(`${upgradeHrid}::0`) || 0, upgradeHrid);
  }

  const costs: CostEntry[] = [];
  if (actionFunc === "/action_functions/production") {
    for (const inp of Array.isArray(actionDetail.inputItems) ? actionDetail.inputItems : []) {
      if (inp?.itemHrid) costs.push({ itemHrid: inp.itemHrid, enhancementLevel: 0, count: Number(inp.count) || 0 });
    }
  } else if (isAlchemy) {
    const item = resolveStack(inv, actionInstance.primaryItemHash);
    if (!item) return { isInfinite: false, max: 0, bottleneckHrid: parseItemHash(actionInstance.primaryItemHash)?.itemHrid || "" };
    const detail = itemDetailMap[item.itemHrid] || {};
    const bulk = Number(detail.alchemyDetail?.bulkMultiplier) || 1;
    cap(Math.floor(item.count / bulk) || 0, item.itemHrid);
    const cat = resolveStack(inv, actionInstance.secondaryItemHash);
    if (cat) cap(cat.hash === item.hash ? Math.floor(item.count / (bulk + 1)) : cat.count || 0, cat.hash === item.hash ? item.itemHrid : cat.itemHrid);
    costs.push({ itemHrid: item.itemHrid, enhancementLevel: item.enhancementLevel, count: bulk });
    const coin = getAlchemyCoinCost(actionDetail.hrid || "", Number(detail.itemLevel) || 0, Number(detail.sellPrice) || 0);
    if (coin) costs.push({ itemHrid: COIN_HRID, enhancementLevel: 0, count: coin * bulk });
  } else if (isEnhancing) {
    if ((Number(actionInstance.enhancingMaxLevel) || 0) > 0) return UNLIMITED;
    const item = resolveStack(inv, actionInstance.primaryItemHash);
    if (!item) return { isInfinite: false, max: 0, bottleneckHrid: parseItemHash(actionInstance.primaryItemHash)?.itemHrid || "" };
    for (const c of itemDetailMap[item.itemHrid]?.enhancementCosts || []) {
      if (c?.itemHrid) costs.push({ itemHrid: c.itemHrid, enhancementLevel: c.enhancementLevel || 0, count: Number(c.count) || 0 });
    }
  }

  if (costs.length) {
    const artisan = isAlchemy || isEnhancing ? 0 : computeArtisanSaving(resolveActionDrinks(actionDetail.type || "", loadout, drinkSlotsMap), clientData, characterItems, loadout, activeConsumableBuffs, characterTalismans);
    for (const c of costs) {
      const need = (1 - artisan) * c.count;
      if (need > 0) cap(Math.floor((inv.byKey.get(`${c.itemHrid}::${c.enhancementLevel}`) || 0) / need), c.itemHrid);
    }
  }
  return Number.isFinite(limit) ? { isInfinite: false, max: Math.max(0, limit), bottleneckHrid } : UNLIMITED;
}

export function computeProductionMaterialRequirements(input: ProductionMaterialInput, targetCount: number): MaterialRequirementsResult {
  if (!Number.isInteger(targetCount) || targetCount <= 0) return { targetCount: 0, artisanSaving: 0, items: [] };
  const { actionDetail, clientData, characterItems, drinkSlotsMap, loadout, upgradeItemHash, activeConsumableBuffs, characterTalismans } = input;
  if (!actionDetail || actionDetail.function !== "/action_functions/production") return { targetCount, artisanSaving: 0, items: [] };
  const upgradeHrid = typeof actionDetail.upgradeItemHrid === "string" ? actionDetail.upgradeItemHrid : "";
  const inputItems: readonly any[] = Array.isArray(actionDetail.inputItems) ? actionDetail.inputItems : [];
  if (!upgradeHrid && !inputItems.length) return { targetCount, artisanSaving: 0, items: [] };

  const inv = buildInventory(characterItems);
  const artisanSaving = computeArtisanSaving(resolveActionDrinks(actionDetail.type || "", loadout, drinkSlotsMap), clientData, characterItems, loadout, activeConsumableBuffs, characterTalismans);
  const items: MaterialRequirementEntry[] = [];

  if (upgradeHrid) {
    const selected = resolveStack(inv, upgradeItemHash);
    const enhancementLevel = selected?.enhancementLevel ?? parseItemHash(upgradeItemHash)?.enhancementLevel ?? 0;
    const available = upgradeItemHash ? selected?.count || 0 : inv.byKey.get(`${upgradeHrid}::0`) || 0;
    items.push({ itemHrid: upgradeHrid, enhancementLevel, isUpgradeItem: true, perAction: 1, required: targetCount, available, missing: Math.max(0, targetCount - available) });
  }
  for (const inp of inputItems) {
    const itemHrid = inp?.itemHrid, baseCount = Number(inp?.count) || 0;
    if (!itemHrid || !(baseCount > 0)) continue;
    const perAction = (1 - artisanSaving) * baseCount;
    const required = Math.max(0, Math.ceil(perAction * targetCount - 1e-9));
    const available = inv.byKey.get(`${itemHrid}::0`) || 0;
    items.push({ itemHrid, enhancementLevel: 0, isUpgradeItem: false, perAction, required, available, missing: Math.max(0, required - available) });
  }
  return { targetCount, artisanSaving, items };
}
