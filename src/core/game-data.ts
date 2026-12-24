import { walkReactFiber } from "./dom-utils";
import { decompressFromUTF16 } from "./lz-utf16";
import type {
  ActionTypeBuffSources,
  ActiveBeltInfo,
  CharacterTalisman,
  GameDataAPI,
  LabyrinthMeta,
  TalismanCollection,
  TalismanModifierSummary,
} from "./types";
import { wsBus } from "./ws-bus";

const FALLBACK_ENHANCEMENT_MULT_TABLE: readonly number[] = [
  0, 1, 2.1, 3.3, 4.6, 6, 7.5, 9.1, 10.8, 12.6, 14.5, 16.7, 19.2, 22, 25.1, 28.5, 32.2, 36.2, 40.5, 45.1, 50,
];

const FALLBACK_BELT_SPECS: Readonly<Record<string, { readonly slots: number; readonly basePower: number; readonly enhPower: number }>> = {
  "/items/talisman_belt": { slots: 1, basePower: 0.1, enhPower: 0.002 },
  "/items/dragon_belt": { slots: 2, basePower: 0.15, enhPower: 0.003 },
  "/items/orions_belt": { slots: 3, basePower: 0.2, enhPower: 0.004 },
  "/items/orions_belt_refined": { slots: 3, basePower: 0.216, enhPower: 0.00432 },
};

const EMPTY_BELT: ActiveBeltInfo = {
  itemHrid: null,
  enhancementLevel: 0,
  talismanSlots: 0,
  talismanPower: 0,
};

function readFiniteNumber(val: unknown): number | null {
  return typeof val === "number" && Number.isFinite(val) ? val : null;
}

export function normalizeTalismanCollection(raw: unknown): CharacterTalisman[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((t): t is CharacterTalisman => Boolean(t && typeof t === "object"));
  if (raw instanceof Map) {
    return Array.from(raw.values()).filter((t): t is CharacterTalisman => Boolean(t && typeof t === "object"));
  }
  if (typeof raw === "object") {
    return Object.values(raw as Record<string, unknown>).filter((t): t is CharacterTalisman => Boolean(t && typeof t === "object"));
  }
  return [];
}

export function isTalismanEquipped(t: CharacterTalisman | null | undefined): boolean {
  if (!t || typeof t !== "object") return false;
  if (typeof t.slotIndex === "number" && Number.isFinite(t.slotIndex)) return t.slotIndex > 0;
  if (typeof t.talismanSlotIndex === "number" && Number.isFinite(t.talismanSlotIndex)) return t.talismanSlotIndex > 0;
  if (typeof t.isEquipped === "boolean") return t.isEquipped;
  if (typeof t.itemLocationHrid === "string" && t.itemLocationHrid && t.itemLocationHrid !== "/item_locations/inventory") return true;
  return false;
}

function toCamelStatKey(rawKey: string): string {
  return rawKey ? rawKey[0].toLowerCase() + rawKey.slice(1) : "";
}

export function resolveLoadoutTalismansById(
  loadout: any,
  characterTalismans: TalismanCollection,
  maxSlots?: number | null
): CharacterTalisman[] {
  const idMap = loadout?.talismanIdMap;
  if (!idMap || typeof idMap !== "object") return [];

  const byId = new Map<string, CharacterTalisman>();
  if (characterTalismans instanceof Map) {
    for (const [k, v] of characterTalismans.entries()) {
      if (!v || typeof v !== "object") continue;
      if (v.id != null) byId.set(String(v.id), v);
      byId.set(String(k), v);
    }
  } else if (Array.isArray(characterTalismans)) {
    for (const t of characterTalismans) {
      if (t && typeof t === "object" && t.id != null) byId.set(String(t.id), t);
    }
  } else if (characterTalismans && typeof characterTalismans === "object") {
    for (const [k, v] of Object.entries(characterTalismans as Record<string, CharacterTalisman>)) {
      if (!v || typeof v !== "object") continue;
      if (v.id != null) byId.set(String(v.id), v);
      byId.set(String(k), v);
    }
  }
  if (!byId.size) return [];

  const entries: Array<[string, unknown]> =
    idMap instanceof Map ? Array.from(idMap.entries()).map(([k, v]) => [String(k), v]) : Object.entries(idMap);
  const slotCap = typeof maxSlots === "number" && Number.isFinite(maxSlots) && maxSlots > 0 ? Math.trunc(maxSlots) : null;
  const out: CharacterTalisman[] = [];
  const seenSlots = new Set<number>();

  for (const [slotKey, rawId] of entries) {
    const slotNum = Number(slotKey);
    if (Number.isFinite(slotNum)) {
      if (slotNum <= 0) continue;
      if (slotCap !== null && slotNum > slotCap) continue;
      if (seenSlots.has(slotNum)) continue;
      seenSlots.add(slotNum);
    }
    const idNum = Number(rawId);
    if (!Number.isFinite(idNum) || idNum <= 0) continue;
    const found = byId.get(String(Math.trunc(idNum))) ?? byId.get(String(rawId));
    if (found) out.push(found);
  }
  return out;
}

export function resolveTalismanModifierStats(
  activeTalismans: readonly CharacterTalisman[],
  beltTalismanPower: number,
  clientData?: any
): { modifiers: Record<string, number>; stats: Record<string, number> } {
  const modifiers: Record<string, number> = {};
  const stats: Record<string, number> = {};
  if (!Array.isArray(activeTalismans) || !activeTalismans.length) return { modifiers, stats };

  const power = Number.isFinite(beltTalismanPower) && beltTalismanPower > 0 ? beltTalismanPower : 0;
  const scale = 1 + power;
  const modifierDetailMap = clientData?.talismanModifierDetailMap || {};
  const nonSpecialTotals: Record<string, number> = {};
  const specialBest: Record<string, { grade: number; value: number }> = {};

  for (const t of activeTalismans) {
    if (!t || typeof t !== "object") continue;
    const rawMods = Array.isArray(t.modifiers)
      ? t.modifiers
      : Array.isArray(t.talismanModifiers)
        ? t.talismanModifiers
        : [];
    const perTalisman = new Map<string, { grade: number; value: number }>();

    for (const mod of rawMods) {
      if (!mod || typeof mod !== "object") continue;
      const hrid =
        (typeof mod.hrid === "string" && mod.hrid) ||
        (typeof mod.talismanModifierHrid === "string" && mod.talismanModifierHrid) ||
        (typeof mod.modifierHrid === "string" && mod.modifierHrid) ||
        (typeof mod.typeHrid === "string" && mod.typeHrid) ||
        (typeof mod.statHrid === "string" && mod.statHrid) ||
        "";
      if (!hrid) continue;

      const detail = modifierDetailMap[hrid];
      const rawGrade = readFiniteNumber(mod.grade);
      const grade = rawGrade !== null && rawGrade >= 1 ? Math.trunc(rawGrade) : 0;
      const gradeVal =
        grade >= 1 && Array.isArray(detail?.gradeValues) ? readFiniteNumber(detail.gradeValues[grade - 1]) : null;
      const baseVal =
        gradeVal ??
        readFiniteNumber(mod.value) ??
        readFiniteNumber(mod.ratioBoost) ??
        readFiniteNumber(mod.flatBoost) ??
        readFiniteNumber(mod.amount) ??
        readFiniteNumber(detail?.baseValue) ??
        0;

      const prev = perTalisman.get(hrid);
      if (!prev || grade > prev.grade || (grade === prev.grade && baseVal > prev.value)) {
        perTalisman.set(hrid, { grade, value: baseVal });
      }
    }

    for (const [hrid, entry] of perTalisman.entries()) {
      const detail = modifierDetailMap[hrid];
      if (detail?.groupHrid === "/talisman_modifier_groups/special") {
        const prev = specialBest[hrid];
        if (!prev || entry.grade > prev.grade || (entry.grade === prev.grade && entry.value > prev.value)) {
          specialBest[hrid] = entry;
        }
      } else {
        nonSpecialTotals[hrid] = (nonSpecialTotals[hrid] || 0) + entry.value;
      }
    }
  }

  const applyScaled = (hrid: string, baseVal: number) => {
    const scaled = baseVal * scale;
    if (!Number.isFinite(scaled) || scaled === 0) return;
    modifiers[hrid] = (modifiers[hrid] || 0) + scaled;
    const keys = modifierDetailMap[hrid]?.keys;
    if (Array.isArray(keys)) {
      for (const rawKey of keys) {
        if (typeof rawKey !== "string" || !rawKey) continue;
        const statKey = toCamelStatKey(rawKey);
        if (statKey) stats[statKey] = (stats[statKey] || 0) + scaled;
      }
    }
  };

  for (const [hrid, baseVal] of Object.entries(nonSpecialTotals)) applyScaled(hrid, baseVal);
  for (const [hrid, entry] of Object.entries(specialBest)) applyScaled(hrid, entry.value);

  return { modifiers, stats };
}

function patchTalismans(target: CharacterTalisman[], delta: readonly CharacterTalisman[]): void {
  for (const t of delta) {
    if (!t || typeof t !== "object") continue;
    const key = t.id ?? t.talismanHrid ?? t.itemHrid;
    const idx = key != null ? target.findIndex((cur) => (cur.id ?? cur.talismanHrid ?? cur.itemHrid) === key) : -1;
    const removed = t.count === 0 || t.isDeleted === true || t.deleted === true;
    if (idx !== -1) {
      if (removed) target.splice(idx, 1);
      else target[idx] = { ...target[idx], ...t };
    } else if (!removed) {
      target.push(t);
    }
  }
}

export function computeActiveBeltInfo(characterItems: readonly any[], clientData: any): ActiveBeltInfo {
  if (!Array.isArray(characterItems) || !characterItems.length) return EMPTY_BELT;
  const itemDetailMap = clientData?.itemDetailMap || {};
  let beltItem: any = null;
  for (const item of characterItems) {
    if (!item || (item.count !== undefined && item.count <= 0)) continue;
    if (item.itemLocationHrid === "/item_locations/inventory") continue;
    const eqType = itemDetailMap[item.itemHrid]?.equipmentDetail?.type;
    if (item.itemLocationHrid === "/item_locations/belt" || eqType === "/equipment_types/belt") {
      beltItem = item;
      break;
    }
  }
  if (!beltItem?.itemHrid) return EMPTY_BELT;

  const itemHrid: string = beltItem.itemHrid;
  const enhLevel = Math.max(0, Math.trunc(Number(beltItem.enhancementLevel) || 0));
  const eq = itemDetailMap[itemHrid]?.equipmentDetail;
  const fallback = FALLBACK_BELT_SPECS[itemHrid];

  const slots =
    readFiniteNumber(eq?.talismanSlots) ??
    readFiniteNumber(eq?.noncombatStats?.talismanSlots) ??
    readFiniteNumber(eq?.combatStats?.talismanSlots) ??
    fallback?.slots ??
    0;
  const basePower =
    readFiniteNumber(eq?.talismanPower) ??
    readFiniteNumber(eq?.noncombatStats?.talismanPower) ??
    readFiniteNumber(eq?.combatStats?.talismanPower) ??
    fallback?.basePower ??
    0;
  const enhPowerBonus =
    readFiniteNumber(eq?.noncombatEnhancementBonuses?.talismanPower) ??
    readFiniteNumber(eq?.combatEnhancementBonuses?.talismanPower) ??
    readFiniteNumber(eq?.enhancementBonuses?.talismanPower) ??
    fallback?.enhPower ??
    0;

  const multTable = clientData?.enhancementLevelTotalBonusMultiplierTable;
  const mult =
    Array.isArray(multTable) && typeof multTable[enhLevel] === "number" && Number.isFinite(multTable[enhLevel])
      ? multTable[enhLevel]
      : FALLBACK_ENHANCEMENT_MULT_TABLE[enhLevel] ?? 0;

  const talismanPower = Math.max(0, basePower + enhPowerBonus * mult);
  return {
    itemHrid,
    enhancementLevel: enhLevel,
    talismanSlots: Math.max(0, Math.trunc(slots)),
    talismanPower: Number.isFinite(talismanPower) ? talismanPower : 0,
  };
}

export function computeTalismanModifiers(
  talismans: TalismanCollection,
  belt: ActiveBeltInfo,
  clientData?: any
): TalismanModifierSummary {
  const all = normalizeTalismanCollection(talismans);
  const equipped = all.filter(isTalismanEquipped);
  if (!equipped.length || belt.talismanSlots <= 0) {
    return { belt, equippedCount: equipped.length, activeCount: 0, modifiers: {}, stats: {} };
  }

  const active: CharacterTalisman[] = [];
  for (const t of equipped) {
    const slotIdx = readFiniteNumber(t.slotIndex) ?? readFiniteNumber(t.talismanSlotIndex);
    if (slotIdx !== null && (slotIdx <= 0 || slotIdx > belt.talismanSlots)) continue;
    if (active.length >= belt.talismanSlots) break;
    active.push(t);
  }

  const { modifiers, stats } = resolveTalismanModifierStats(active, belt.talismanPower, clientData);
  return {
    belt,
    equippedCount: equipped.length,
    activeCount: active.length,
    modifiers,
    stats,
  };
}

function mergeMarketListings(cur: any[] = [], upd: any[] = []): any[] {
  if (!upd.length) return [...cur];
  const map = new Map<number | string, any>();
  for (const l of cur) if (l?.id != null) map.set(l.id, l);
  for (const l of upd) if (l?.id != null) map.set(l.id, l);
  const merged: any[] = [];
  for (const l of map.values()) {
    if (!l || l.status === "/market_listing_status/cancelled" || l.status === "/market_listing_status/expired") continue;
    if (l.status === "/market_listing_status/filled" && (l.unclaimedCoinCount || 0) <= 0 && (l.unclaimedItemCount || 0) <= 0) {
      continue;
    }
    merged.push(l);
  }
  return merged;
}

function patchItems(target: any[], delta: any[]): void {
  for (const item of delta) {
    const idx = target.findIndex((i) => i.id === item.id);
    if (idx !== -1) {
      if (item.count === 0) target.splice(idx, 1);
      else target[idx] = { ...target[idx], ...item };
    } else if (item.count > 0) {
      target.push(item);
    }
  }
}

function readCoreArray(st: any, mapKey: string, arrKey?: string): any[] {
  if (st?.[mapKey] instanceof Map) return Array.from(st[mapKey].values());
  return arrKey && Array.isArray(st?.[arrKey]) ? st[arrKey] : [];
}

export function readLabyrinthAutoRestart(setting: Record<string, any> | null | undefined): boolean {
  if (!setting || typeof setting !== "object") return false;
  return Boolean(
    setting.labyrinthAutoStartNextRun ??
      setting.labyrinthAutoRestart ??
      setting.isLabyrinthAutoRestart ??
      setting.labyrinthAutoRestartEnabled ??
      false
  );
}

function extractSkipThresholds(setting: Record<string, any> | null | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!setting || typeof setting !== "object") return out;
  for (const [k, v] of Object.entries(setting)) {
    if (!k.startsWith("labyrinthSkip") || typeof v !== "number" || !Number.isFinite(v)) continue;
    const snake = k
      .slice("labyrinthSkip".length)
      .replace(/([A-Z])/g, "_$1")
      .replace(/^_/, "")
      .toLowerCase();
    if (snake) out[snake] = v;
  }
  return out;
}

const BUFF_EVENTS: ReadonlyArray<[string, string, keyof InMemoryGameData, boolean?]> = [
  ["personal_buffs_updated", "personalActionTypeBuffsMap", "personalBuffs", true],
  ["moo_pass_buffs_updated", "mooPassActionTypeBuffsMap", "mooPassBuffs"],
  ["community_buffs_updated", "communityActionTypeBuffsMap", "communityBuffs"],
  ["guild_buffs_updated", "guildActionTypeBuffsMap", "guildActionBuffs"],
  ["achievement_buffs_updated", "achievementActionTypeBuffsMap", "achievementBuffs"],
  ["consumable_buffs_updated", "consumableActionTypeBuffsMap", "consumableBuffs"],
  ["talisman_buffs_updated", "talismanActionTypeBuffsMap", "talismanBuffs"],
];

class InMemoryGameData implements GameDataAPI {
  private initialized = false;
  private clientData: any | null = null;
  private lastInitClientRaw: string | null = null;
  private characterData: any | null = null;
  private characterItems: any[] = [];
  private characterActions: any[] = [];
  private characterSkills: any[] = [];
  private characterQuests: any[] = [];
  private houseRooms = new Map<string, any>();
  private characterAbilities: any[] = [];
  private abilityCombatTriggersMap: Record<string, any> = {};
  private drinkSlotsMap = new Map<string, any[]>();
  personalBuffs: Record<string, any> = {};
  guildActionBuffs: Record<string, any[]> = {};
  mooPassBuffs: Record<string, any[]> = {};
  communityBuffs: Record<string, any[]> = {};
  houseBuffs: Record<string, any[]> = {};
  achievementBuffs: Record<string, any[]> = {};
  consumableBuffs: Record<string, any[]> = {};
  equipmentBuffs: Record<string, any[]> = {};
  talismanBuffs: Record<string, any[]> = {};
  private equipmentTaskActionBuffs: any[] = [];
  private characterLoadouts: Record<string, any> = {};
  private characterTalismans: CharacterTalisman[] = [];
  private hasInitCharTalismans = false;
  private hasInitCharBuffs = false;
  private labyrinthData: any | null = null;
  private labyrinthPathCap = 0;
  private labyrinthMaxAttempts = 0;
  private labyrinthFullAutoFloor = 0;
  private labyrinthAutoRestart = false;
  private labyrinthSkipThresholds: Record<string, number> = {};
  private hasLabyrinthSetting = false;
  private labyrinthRev = 0;
  private battleData: any | null = null;
  private listeners = new Map<string, Set<(data?: any) => void>>();
  private cachedCore: any | null = null;
  private cachedCoreEl: Element | null = null;
  private lastCoreMissTs = 0;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;
    this.tryDecodeLocalInitClientData();

    wsBus.on("init_client_data", (data) => {
      if (data?.itemDetailMap) {
        this.clientData = data;
        this.emit("client_data_ready", data);
      }
    });

    wsBus.on("init_character_data", (data) => {
      if (!data?.character?.id) return;
      this.characterData = data;
      this.characterItems = Array.isArray(data.characterItems) ? [...data.characterItems] : [];
      this.characterActions = Array.isArray(data.characterActions) ? [...data.characterActions] : [];
      this.characterSkills = Array.isArray(data.characterSkills) ? [...data.characterSkills] : [];
      this.characterQuests = Array.isArray(data.characterQuests) ? [...data.characterQuests] : [];
      this.characterAbilities = Array.isArray(data.characterAbilities) ? [...data.characterAbilities] : [];
      this.abilityCombatTriggersMap = data.abilityCombatTriggersMap ? { ...data.abilityCombatTriggersMap } : {};

      this.houseRooms.clear();
      if (data.characterHouseRoomMap) {
        for (const [k, v] of Object.entries(data.characterHouseRoomMap)) this.houseRooms.set(k, v);
      }
      this.drinkSlotsMap.clear();
      if (data.actionTypeDrinkSlotsMap) {
        for (const [k, v] of Object.entries(data.actionTypeDrinkSlotsMap)) {
          this.drinkSlotsMap.set(k, Array.isArray(v) ? v : []);
        }
      }

      this.personalBuffs = data.personalActionTypeBuffsMap || {};
      this.guildActionBuffs = data.guildActionTypeBuffsMap || {};
      this.mooPassBuffs = data.mooPassActionTypeBuffsMap || {};
      this.communityBuffs = data.communityActionTypeBuffsMap || {};
      this.houseBuffs = data.houseActionTypeBuffsMap || {};
      this.achievementBuffs = data.achievementActionTypeBuffsMap || {};
      this.consumableBuffs = data.consumableActionTypeBuffsMap || {};
      this.equipmentBuffs = data.equipmentActionTypeBuffsMap || {};
      this.talismanBuffs = data.talismanActionTypeBuffsMap || {};
      this.equipmentTaskActionBuffs = Array.isArray(data.equipmentTaskActionBuffs) ? data.equipmentTaskActionBuffs : [];
      this.characterLoadouts = data.characterLoadoutMap || {};
      this.characterTalismans = this.extractTalismansFromPayload(data);
      this.hasInitCharTalismans =
        "characterTalismans" in data || "characterTalismanMap" in data || "equippedTalismans" in data || "equippedTalismanMap" in data;
      this.hasInitCharBuffs = true;

      this.labyrinthData = data.labyrinth ?? null;
      this.labyrinthPathCap = Number(data.characterInfo?.labyrinthPathCap) || 0;
      this.labyrinthMaxAttempts = 0;
      this.labyrinthFullAutoFloor = 0;
      this.labyrinthAutoRestart = false;
      this.labyrinthSkipThresholds = {};
      this.hasLabyrinthSetting = false;
      this.labyrinthRev++;
      if (data.characterSetting) this.applyLabyrinthSetting(data.characterSetting);

      this.tryDecodeLocalInitClientData();
      this.emit("character_initialized", data);
    });

    wsBus.on("actions_updated", (data) => {
      if (this.characterData && Array.isArray(data?.endCharacterActions)) {
        for (const act of data.endCharacterActions) {
          this.characterActions = this.characterActions.filter((a) => a.id !== act.id);
          if (act.isDone === false) this.characterActions.push(act);
        }
      }
      this.emit("actions_updated", data);
    });

    wsBus.on("action_completed", (data) => {
      if (this.characterData) {
        const act = data?.endCharacterAction;
        if (act && act.isDone === false) {
          const idx = this.characterActions.findIndex((a) => a.id === act.id);
          if (idx !== -1) this.characterActions[idx] = act;
        }
        if (Array.isArray(data?.endCharacterItems)) patchItems(this.characterItems, data.endCharacterItems);
        if (Array.isArray(data?.endCharacterSkills)) this.patchSkills(data.endCharacterSkills);
      }
      if (Array.isArray(data?.endCharacterItems)) this.emit("items_updated", data);
      if (Array.isArray(data?.endCharacterSkills)) this.emit("skills_updated", data);
      this.emit("action_completed", data);
    });

    wsBus.on("items_updated", (data) => {
      if (Array.isArray(data?.endCharacterItems)) {
        if (this.characterData) patchItems(this.characterItems, data.endCharacterItems);
        this.emit("items_updated", data);
      }
    });

    wsBus.on("market_listings_updated", (data) => {
      if (!this.characterData || !Array.isArray(data?.endMarketListings)) return;
      const prev = Array.isArray(this.characterData.myMarketListings) ? this.characterData.myMarketListings : [];
      this.characterData.myMarketListings = mergeMarketListings(prev, data.endMarketListings);
      this.emit("market_listings_updated", this.characterData.myMarketListings);
    });

    wsBus.on("action_type_consumable_slots_updated", (data) => {
      if (!data?.actionTypeDrinkSlotsMap) return;
      for (const [k, v] of Object.entries(data.actionTypeDrinkSlotsMap)) {
        this.drinkSlotsMap.set(k, Array.isArray(v) ? v : []);
      }
      this.emit("consumables_updated", data);
    });

    for (const [ev, key, field, emitOwn] of BUFF_EVENTS) {
      wsBus.on(ev, (data) => {
        if (!data?.[key]) return;
        (this as any)[field] = data[key];
        this.hasInitCharBuffs = true;
        if (emitOwn) this.emit(ev, data);
        this.emit("buffs_updated", data);
      });
    }

    wsBus.on("equipment_buffs_updated", (data) => {
      if (data?.equipmentActionTypeBuffsMap) {
        this.equipmentBuffs = data.equipmentActionTypeBuffsMap;
        this.hasInitCharBuffs = true;
      }
      if (Array.isArray(data?.equipmentTaskActionBuffs)) this.equipmentTaskActionBuffs = data.equipmentTaskActionBuffs;
      this.emit("buffs_updated", data);
    });

    wsBus.on("loadouts_updated", (data) => {
      if (data?.characterLoadoutMap) {
        this.characterLoadouts = data.characterLoadoutMap;
        this.emit("buffs_updated", data);
      }
    });

    wsBus.on("house_rooms_updated", (data) => {
      if (this.characterData && data?.characterHouseRoomMap) {
        for (const [k, v] of Object.entries(data.characterHouseRoomMap)) this.houseRooms.set(k, v);
      }
      if (data?.houseActionTypeBuffsMap) {
        this.houseBuffs = data.houseActionTypeBuffsMap;
        this.hasInitCharBuffs = true;
      }
      this.emit("house_rooms_updated", data);
      this.emit("buffs_updated", data);
    });

    wsBus.on("abilities_updated", (data) => {
      if (this.characterData) {
        if (Array.isArray(data?.characterAbilities)) this.characterAbilities = [...data.characterAbilities];
        if (data?.abilityCombatTriggersMap) this.abilityCombatTriggersMap = { ...data.abilityCombatTriggersMap };
      }
      this.emit("abilities_updated", data);
    });

    wsBus.on("skills_updated", (data) => {
      if (this.characterData) {
        const delta = Array.isArray(data?.endCharacterSkills)
          ? data.endCharacterSkills
          : Array.isArray(data?.characterSkills)
            ? data.characterSkills
            : null;
        if (delta?.length) this.patchSkills(delta);
      }
      this.emit("skills_updated", data);
    });

    wsBus.on("quests_updated", (data) => {
      if (this.characterData && Array.isArray(data?.endCharacterQuests)) {
        const map = new Map<number | string, any>();
        for (const q of this.characterQuests) if (q?.id != null) map.set(q.id, q);
        for (const q of data.endCharacterQuests) if (q?.id != null) map.set(q.id, q);
        this.characterQuests = Array.from(map.values());
      }
      this.emit("quests_updated", data);
    });

    wsBus.on("character_info_updated", (data) => {
      const cap = data?.characterInfo?.labyrinthPathCap;
      if (typeof cap === "number" && cap > 0 && cap !== this.labyrinthPathCap) {
        this.labyrinthPathCap = cap;
        this.labyrinthRev++;
        this.emit("labyrinth_updated", data);
      }
    });

    wsBus.on("setting_updated", (data) => {
      if (data?.characterSetting) {
        this.applyLabyrinthSetting(data.characterSetting);
        this.labyrinthRev++;
        this.emit("labyrinth_updated", data);
      }
    });

    wsBus.on("labyrinth_updated", (data) => {
      this.labyrinthData = data && typeof data === "object" && "labyrinth" in data ? (data.labyrinth ?? null) : (data ?? null);
      this.labyrinthRev++;
      this.emit("labyrinth_updated", data);
    });

    for (const ev of [
      "talismans_updated",
      "talisman_updated",
      "character_talismans_updated",
      "equipped_talismans_updated",
      "talisman_slots_updated",
    ]) {
      wsBus.on(ev, (data) => {
        if (!data || typeof data !== "object") return;
        const delta = normalizeTalismanCollection(data.endCharacterTalismans ?? data.endCharacterTalismanMap);
        if (delta.length) {
          patchTalismans(this.characterTalismans, delta);
          this.hasInitCharTalismans = true;
        } else {
          const full = this.extractTalismansFromPayload(data);
          if (
            full.length ||
            "characterTalismans" in data ||
            "characterTalismanMap" in data ||
            "equippedTalismans" in data ||
            "equippedTalismanMap" in data
          ) {
            this.characterTalismans = full;
            this.hasInitCharTalismans = true;
          }
        }
        if (data.talismanActionTypeBuffsMap) {
          this.talismanBuffs = data.talismanActionTypeBuffsMap;
          this.hasInitCharBuffs = true;
          this.emit("buffs_updated", data);
        }
        this.emit("talismans_updated", data);
      });
    }

    wsBus.on("new_battle", (data) => {
      this.battleData = data;
      this.emit("new_battle", data);
    });
    wsBus.on("battle_updated", (data) => this.emit("battle_updated", data));
  }

  private patchSkills(delta: any[]): void {
    for (const sk of delta) {
      if (!sk?.skillHrid) continue;
      const idx = this.characterSkills.findIndex((s) => s.skillHrid === sk.skillHrid);
      if (idx !== -1) this.characterSkills[idx] = { ...this.characterSkills[idx], ...sk };
      else this.characterSkills.push(sk);
    }
  }

  private tryDecodeLocalInitClientData(): any | null {
    try {
      const raw = localStorage.getItem("initClientData");
      if (!raw) return null;
      if (this.clientData && this.lastInitClientRaw === raw) return this.clientData;
      const jsonStr = decompressFromUTF16(raw);
      const parsed = jsonStr ? JSON.parse(jsonStr) : null;
      if (parsed?.itemDetailMap) {
        this.lastInitClientRaw = raw;
        this.clientData = parsed;
        this.emit("client_data_ready", parsed);
        return parsed;
      }
    } catch {}
    return null;
  }

  private applyLabyrinthSetting(setting: Record<string, any>): void {
    this.labyrinthMaxAttempts = setting.labyrinthMaxAttemptsPerRoom ?? 1;
    this.labyrinthFullAutoFloor = setting.labyrinthFullAutoFloor || 0;
    this.labyrinthAutoRestart = readLabyrinthAutoRestart(setting);
    this.labyrinthSkipThresholds = extractSkipThresholds(setting);
    this.hasLabyrinthSetting = true;
  }

  private extractTalismansFromPayload(data: any): CharacterTalisman[] {
    if (!data || typeof data !== "object") return [];
    const primary = normalizeTalismanCollection(data.characterTalismanMap ?? data.characterTalismans ?? data.characterTalismanDict);
    if (primary.length) return primary;
    const equipped = normalizeTalismanCollection(data.equippedTalismans ?? data.equippedTalismanMap ?? data.talismanSlots);
    return equipped.map((t, idx) => (t.isEquipped !== undefined || t.slotIndex !== undefined ? t : { ...t, isEquipped: true, slotIndex: idx + 1 }));
  }

  getClientData(): any | null {
    return this.clientData || this.tryDecodeLocalInitClientData();
  }

  getCharacterData(): any | null {
    if (this.characterData) return this.characterData;
    const st = this.getReactGameCore()?.state;
    return st?.character ? st : null;
  }

  getCharacterId(): number | string | null {
    return this.getCharacterData()?.character?.id ?? null;
  }

  getCharacterName(): string | null {
    return this.getCharacterData()?.character?.name ?? null;
  }

  getCharacterItems(): any[] {
    return this.characterItems.length ? this.characterItems : readCoreArray(this.getReactGameCore()?.state, "characterItemMap");
  }

  getCharacterActions(): any[] {
    const coreActs = this.getReactGameCore()?.state?.characterActions;
    return Array.isArray(coreActs) && coreActs.length ? coreActs : this.characterActions;
  }

  getCharacterSkills(): any[] {
    return this.characterSkills.length
      ? this.characterSkills
      : readCoreArray(this.getReactGameCore()?.state, "characterSkillMap", "characterSkills");
  }

  getCharacterQuests(): any[] {
    if (this.characterData && this.characterQuests.length) return this.characterQuests;
    const fromCore = readCoreArray(this.getReactGameCore()?.state, "characterQuestMap", "characterQuests");
    return fromCore.length ? fromCore : this.characterQuests;
  }

  getMarketListings(): any[] {
    const data = this.getCharacterData();
    if (this.characterData && Array.isArray(data?.myMarketListings)) return data.myMarketListings;
    return readCoreArray(this.getReactGameCore()?.state, "myMarketListingMap");
  }

  getHouseRooms(): Map<string, any> {
    if (this.houseRooms.size) return this.houseRooms;
    const st = this.getReactGameCore()?.state;
    if (st?.characterHouseRoomMap instanceof Map) return st.characterHouseRoomMap;
    if (st?.characterHouseRoomDict && typeof st.characterHouseRoomDict === "object") {
      return new Map(Object.entries(st.characterHouseRoomDict));
    }
    return this.houseRooms;
  }

  getCharacterAbilities(): any[] {
    if (this.characterAbilities.length) return this.characterAbilities;
    const fromCore = readCoreArray(this.getReactGameCore()?.state, "characterAbilityMap", "characterAbilities");
    return fromCore.length ? fromCore : this.characterAbilities;
  }

  getAbilityCombatTriggers(): Record<string, any> {
    if (Object.keys(this.abilityCombatTriggersMap).length) return this.abilityCombatTriggersMap;
    const st = this.getReactGameCore()?.state;
    if (st?.abilityCombatTriggersDict && typeof st.abilityCombatTriggersDict === "object") return st.abilityCombatTriggersDict;
    if (st?.abilityCombatTriggersMap instanceof Map) return Object.fromEntries(st.abilityCombatTriggersMap);
    if (st?.abilityCombatTriggersMap && typeof st.abilityCombatTriggersMap === "object") return st.abilityCombatTriggersMap;
    return this.abilityCombatTriggersMap;
  }

  getActionTypeDrinkSlots(): Map<string, any[]> {
    if (this.drinkSlotsMap.size) return this.drinkSlotsMap;
    const st = this.getReactGameCore()?.state;
    if (st?.actionTypeDrinkSlotsMap instanceof Map) return st.actionTypeDrinkSlotsMap;
    if (st?.actionTypeDrinkSlotsDict && typeof st.actionTypeDrinkSlotsDict === "object") {
      return new Map(Object.entries(st.actionTypeDrinkSlotsDict).map(([k, v]) => [k, Array.isArray(v) ? v : []]));
    }
    return this.drinkSlotsMap;
  }

  getPersonalBuffs(): Record<string, any> {
    return this.hasInitCharBuffs ? this.personalBuffs : this.getReactGameCore()?.state?.personalActionTypeBuffsDict || this.personalBuffs;
  }

  getGuildActionBuffs(): Record<string, any[]> {
    return this.hasInitCharBuffs ? this.guildActionBuffs : this.getReactGameCore()?.state?.guildActionTypeBuffsDict || this.guildActionBuffs;
  }

  getActionTypeBuffSources(): ActionTypeBuffSources {
    const st = this.hasInitCharBuffs ? null : this.getReactGameCore()?.state;
    return {
      mooPass: st?.mooPassActionTypeBuffsDict || this.mooPassBuffs,
      community: st?.communityActionTypeBuffsDict || this.communityBuffs,
      house: st?.houseActionTypeBuffsDict || this.houseBuffs,
      guild: st?.guildActionTypeBuffsDict || this.guildActionBuffs,
      achievement: st?.achievementActionTypeBuffsDict || this.achievementBuffs,
      consumable: st?.consumableActionTypeBuffsDict || this.consumableBuffs,
      equipment: st?.equipmentActionTypeBuffsDict || this.equipmentBuffs,
      personal: st?.personalActionTypeBuffsDict || this.personalBuffs,
      talisman: st?.talismanActionTypeBuffsDict || this.talismanBuffs,
      equipmentTaskActionBuffs: Array.isArray(st?.equipmentTaskActionBuffs)
        ? st.equipmentTaskActionBuffs
        : this.equipmentTaskActionBuffs,
    };
  }

  getCharacterLoadouts(): Record<string, any> {
    return Object.keys(this.characterLoadouts).length
      ? this.characterLoadouts
      : this.getReactGameCore()?.state?.characterLoadoutDict || this.characterLoadouts;
  }

  getCharacterTalismans(): CharacterTalisman[] {
    if (this.hasInitCharTalismans || this.characterTalismans.length) return this.characterTalismans;
    const st = this.getReactGameCore()?.state;
    return this.extractTalismansFromPayload(st);
  }

  getEquippedTalismans(): CharacterTalisman[] {
    return this.getCharacterTalismans().filter(isTalismanEquipped);
  }

  getActiveBeltInfo(): ActiveBeltInfo {
    return computeActiveBeltInfo(this.getCharacterItems(), this.getClientData());
  }

  getTalismanModifiers(): TalismanModifierSummary {
    return computeTalismanModifiers(this.getCharacterTalismans(), this.getActiveBeltInfo(), this.getClientData());
  }

  getLabyrinthData(): any | null {
    const reactLab = this.getReactGameCore()?.state?.characterLabyrinth ?? null;
    if (!this.labyrinthData) return reactLab;
    if (reactLab && reactLab !== this.labyrinthData) {
      const memTs = Date.parse(this.labyrinthData.updatedAt || "");
      const reactTs = Date.parse(reactLab.updatedAt || "");
      if (
        (Number.isFinite(reactTs) && (!Number.isFinite(memTs) || reactTs > memTs)) ||
        (reactLab.characterID && this.labyrinthData.characterID && reactLab.characterID !== this.labyrinthData.characterID)
      ) {
        this.labyrinthData = reactLab;
        this.labyrinthRev++;
      }
    }
    return this.labyrinthData;
  }

  getLabyrinthMeta(): LabyrinthMeta {
    const st = this.getReactGameCore()?.state;
    return {
      pathCap: this.labyrinthPathCap > 0 ? this.labyrinthPathCap : Number(st?.characterInfo?.labyrinthPathCap) || 3,
      maxAttempts: this.hasLabyrinthSetting ? this.labyrinthMaxAttempts : st?.characterSetting?.labyrinthMaxAttemptsPerRoom ?? 1,
      fullAutoFloor: this.hasLabyrinthSetting ? this.labyrinthFullAutoFloor : st?.characterSetting?.labyrinthFullAutoFloor || 0,
      autoRestart: this.hasLabyrinthSetting
        ? this.labyrinthAutoRestart
        : readLabyrinthAutoRestart(st?.characterSetting),
      skipThresholds: this.hasLabyrinthSetting ? this.labyrinthSkipThresholds : extractSkipThresholds(st?.characterSetting),
      rev: this.labyrinthRev,
    };
  }

  getBattleData(): any | null {
    return this.battleData;
  }

  getReactGameCore(forceRefresh = false): any | null {
    if (!forceRefresh) {
      if (this.cachedCore && this.cachedCoreEl?.isConnected) return this.cachedCore;
      if (this.lastCoreMissTs > 0 && Date.now() - this.lastCoreMissTs < 500) return null;
    }
    const el =
      document.querySelector('[class^="GamePage_gamePage"]') ||
      document.querySelector('[class*="GamePage_gamePage"]') ||
      document.querySelector('[class^="GamePage"]');
    if (!el) {
      this.lastCoreMissTs = Date.now();
      return null;
    }
    const found = walkReactFiber(
      el,
      (f) => {
        const sn = f.stateNode;
        return sn &&
          typeof sn === "object" &&
          (sn.state?.character || sn.state?.skillingActionTypeBuffsDict || sn.props?.i18n || sn.handleMoveCharacterActionByOne)
          ? sn
          : null;
      },
      24
    );
    if (found) {
      this.cachedCoreEl = el;
      this.cachedCore = found;
      this.lastCoreMissTs = 0;
    } else {
      this.lastCoreMissTs = Date.now();
    }
    return found;
  }

  on(event: string, handler: (data?: any) => void): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(handler);
    return () => set!.delete(handler);
  }

  private emit(event: string, data?: any): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      try {
        fn(data);
      } catch (err) {
        console.error(`[MWI Lite gameData] listener error (${event}):`, err);
      }
    }
  }
}

export const gameData: GameDataAPI = new InMemoryGameData();
