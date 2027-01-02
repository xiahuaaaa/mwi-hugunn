import type { ShykaiSimulatorImportSet, SimExportInput, SimExportTrigger } from "./sim-export";

export const SIM_SLOT_KEYS = ["1", "2", "3", "4", "5"] as const;
export type SimSlotKey = (typeof SIM_SLOT_KEYS)[number];
export type SimImportMode = "solo" | "group";
export type GroupPlayerMap = Partial<Record<SimSlotKey, string>>;

/**
 * Upper bound (128 KB) for the transient cross-tab GM_setValue handoff buffer
 * (deleted immediately on simulator consumption or swept after 10 minutes if stale).
 */
export const MAX_SIM_IMPORT_BYTES = 128 * 1024;
export const DEFAULT_TEAMMATE_CACHE_MAX = 12;

export interface PendingSimImportPayload {
  mode?: SimImportMode;
  /** Legacy & v2 solo JSON string. */
  json?: string;
  soloJson?: string;
  characterName?: string;
  /** Full shykai playerDataMap JSON string: { "1": soloJsonStr, ... }. */
  groupAllJson?: string;
  /** Per-slot solo JSON strings ("1".."5") for #inputSetGroupCombatplayer1..5. */
  groupPlayers?: GroupPlayerMap;
  summaryLabel?: string;
  playerCount?: number;
  ts: number;
}

export interface CachedTeammateProfile {
  name: string;
  json: string;
  updatedAt: number;
}

export interface TeammateConsumablesCache {
  food: Array<{ itemHrid: string }>;
  drinks: Array<{ itemHrid: string }>;
  consumableTriggers: Record<string, SimExportTrigger[]>;
  updatedAt?: number;
}

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

function isPlainObject(v: unknown): v is Record<string, any> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function toEntries(container: unknown): Array<[string, any]> {
  if (!container) return [];
  if (container instanceof Map) return Array.from(container.entries()).map(([k, v]) => [String(k), v]);
  if (typeof container === "object") return Object.entries(container as Record<string, any>);
  return [];
}

/**
 * Estimates UTF-8 byte length of a JSON-serializable payload.
 */
export function estimatePayloadBytes(payload: unknown): number {
  const str = typeof payload === "string" ? payload : JSON.stringify(payload);
  if (typeof TextEncoder !== "undefined") {
    return new TextEncoder().encode(str).length;
  }
  return str.length * 2;
}

/**
 * Validates that `raw` is a JSON string representing a shykai Solo Import Set.
 */
export function validateSoloSetJson(raw: string): ValidationResult<{ normalized: string; parsed: Record<string, any> }> {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return { ok: false, error: "empty" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: "invalid_json" };
  }
  if (!isPlainObject(parsed) || !isPlainObject(parsed.player)) {
    return { ok: false, error: "invalid_solo_schema" };
  }
  return { ok: true, value: { normalized: JSON.stringify(parsed), parsed } };
}

/**
 * Builds shykai's All-Players `playerDataMap` JSON string:
 * `{ "1": soloJsonStr1, "2": soloJsonStr2, ... }`
 * where each value is a JSON string of a solo set.
 */
export function buildGroupAllJsonFromSlots(
  slots: GroupPlayerMap
): ValidationResult<{ json: string; count: number; normalizedSlots: GroupPlayerMap }> {
  const map: Record<string, string> = {};
  const normalizedSlots: GroupPlayerMap = {};
  let count = 0;

  for (const key of SIM_SLOT_KEYS) {
    const raw = slots[key];
    if (!raw || !String(raw).trim()) continue;
    const res = validateSoloSetJson(raw);
    if (!res.ok) {
      return { ok: false, error: `slot_${key}_${res.error}` };
    }
    map[key] = res.value.normalized;
    normalizedSlots[key] = res.value.normalized;
    count++;
  }

  if (count === 0) {
    return { ok: false, error: "empty_group" };
  }

  return {
    ok: true,
    value: {
      json: JSON.stringify(map),
      count,
      normalizedSlots,
    },
  };
}

/**
 * Parses & validates a shykai All-Players JSON string (`{ "1": soloJsonStr, ... }`).
 * Gracefully normalizes slot values if provided as either JSON strings (standard) or objects.
 */
export function parseGroupAllJson(
  raw: string
): ValidationResult<{ json: string; map: GroupPlayerMap; count: number }> {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return { ok: false, error: "empty" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: "invalid_json" };
  }
  if (!isPlainObject(parsed)) {
    return { ok: false, error: "invalid_group_schema" };
  }

  const normalizedSlots: GroupPlayerMap = {};
  const outMap: Record<string, string> = {};
  let count = 0;

  for (const key of SIM_SLOT_KEYS) {
    const entry = parsed[key];
    if (entry === undefined || entry === null || entry === "") continue;
    const rawSlot = typeof entry === "string" ? entry : isPlainObject(entry) ? JSON.stringify(entry) : "";
    const res = validateSoloSetJson(rawSlot);
    if (!res.ok) {
      return { ok: false, error: `slot_${key}_${res.error}` };
    }
    normalizedSlots[key] = res.value.normalized;
    outMap[key] = res.value.normalized;
    count++;
  }

  if (count === 0) {
    return { ok: false, error: "empty_group" };
  }

  return {
    ok: true,
    value: {
      json: JSON.stringify(outMap),
      map: normalizedSlots,
      count,
    },
  };
}

/**
 * Filters `houseRooms` inside a single player solo JSON string against DOM-supported rooms
 * so shykai's `doSoloImport` / `updateNextPlayer` never throws on unknown rooms.
 */
export function sanitizeSoloJsonHouseRooms(
  rawJson: string,
  hasHouseRoom: (roomHrid: string) => boolean
): string {
  try {
    const parsed = JSON.parse(rawJson);
    if (isPlainObject(parsed) && isPlainObject(parsed.houseRooms)) {
      const filtered: Record<string, number> = {};
      for (const [roomHrid, lv] of Object.entries(parsed.houseRooms)) {
        if (/^\/house_rooms\/[a-z0-9_]+$/i.test(roomHrid) && hasHouseRoom(roomHrid)) {
          filtered[roomHrid] = Number(lv) || 0;
        }
      }
      parsed.houseRooms = filtered;
      return JSON.stringify(parsed);
    }
  } catch {}
  return rawJson;
}

/**
 * Sanitizes `houseRooms` inside EVERY player JSON string within a shykai All-Players JSON map.
 */
export function sanitizeGroupAllJsonHouseRooms(
  rawGroupJson: string,
  hasHouseRoom: (roomHrid: string) => boolean
): { json: string; count: number } {
  try {
    const parsed = JSON.parse(rawGroupJson);
    if (!isPlainObject(parsed)) return { json: rawGroupJson, count: 0 };
    const out: Record<string, string> = {};
    let count = 0;
    for (const key of SIM_SLOT_KEYS) {
      const entry = parsed[key];
      if (entry === undefined || entry === null || entry === "") continue;
      const rawSolo = typeof entry === "string" ? entry : isPlainObject(entry) ? JSON.stringify(entry) : "";
      if (!rawSolo.trim()) continue;
      out[key] = sanitizeSoloJsonHouseRooms(rawSolo, hasHouseRoom);
      count++;
    }
    if (count > 0) {
      return { json: JSON.stringify(out), count };
    }
  } catch {}
  return { json: rawGroupJson, count: 0 };
}

/**
 * Converts a `profile_shared` WS payload into `SimExportInput` for `buildShykaiSimulatorImportJson`.
 */
export function extractProfileSharedSimInput(
  payload: any,
  clientData: any,
  zone?: string
): { name: string; input: SimExportInput } | null {
  const profile = payload?.profile || payload;
  if (!isPlainObject(profile)) return null;

  const rawName =
    profile.sharableCharacter?.name ||
    profile.character?.name ||
    payload?.character?.name ||
    profile.name ||
    payload?.name ||
    "";
  const name = String(rawName).trim();
  if (!name) return null;

  // Normalize wearableItemMap -> characterItems (preserving itemLocationHrid from map key if omitted on value)
  let characterItems: any[] = [];
  if (profile.wearableItemMap) {
    for (const [locKey, item] of toEntries(profile.wearableItemMap)) {
      if (!isPlainObject(item) || !item.itemHrid) continue;
      characterItems.push({
        ...item,
        itemLocationHrid: item.itemLocationHrid || locKey,
        count: item.count ?? 1,
      });
    }
  } else if (Array.isArray(profile.characterItems)) {
    characterItems = profile.characterItems;
  }

  // Normalize equippedAbilities -> characterAbilities with 1-based slotNumber
  const rawAbilities = Array.isArray(profile.equippedAbilities)
    ? profile.equippedAbilities
    : Array.isArray(profile.characterAbilities)
      ? profile.characterAbilities
      : [];
  const characterAbilities = rawAbilities.map((ab: any, idx: number) => {
    if (!isPlainObject(ab)) return ab;
    const slotNum = Number(ab.slotNumber);
    if (Number.isFinite(slotNum) && slotNum >= 1 && slotNum <= 5) return ab;
    return { ...ab, slotNumber: idx + 1 };
  });

  const foodSlots =
    profile.actionTypeFoodSlotsMap?.["/action_types/combat"] ??
    (profile.actionTypeFoodSlotsMap instanceof Map
      ? profile.actionTypeFoodSlotsMap.get("/action_types/combat")
      : undefined) ??
    profile.foodSlots ??
    [];

  const drinkSlots =
    profile.actionTypeDrinkSlotsMap?.["/action_types/combat"] ??
    (profile.actionTypeDrinkSlotsMap instanceof Map
      ? profile.actionTypeDrinkSlotsMap.get("/action_types/combat")
      : undefined) ??
    profile.drinkSlots ??
    [];

  const talismans = Array.isArray(profile.characterTalismans)
    ? profile.characterTalismans
    : Array.isArray(profile.equippedTalismans)
      ? profile.equippedTalismans
      : Array.isArray(profile.slottedTalismans)
        ? profile.slottedTalismans
        : [];

  const guildBuffs =
    profile.guild?.guildBuffMap ??
    profile.guildBuffMap ??
    profile.characterGuildBuffMap ??
    null;

  const achievements =
    profile.characterAchievements ??
    profile.characterAchievementMap ??
    profile.achievements ??
    null;

  const input: SimExportInput = {
    characterSkills: Array.isArray(profile.characterSkills) ? profile.characterSkills : [],
    characterItems,
    characterAbilities,
    abilityCombatTriggers: profile.abilityCombatTriggersMap ?? profile.abilityCombatTriggers ?? null,
    foodSlots: Array.isArray(foodSlots) ? foodSlots : [],
    drinkSlots: Array.isArray(drinkSlots) ? drinkSlots : [],
    consumableCombatTriggers: profile.consumableCombatTriggersMap ?? profile.consumableCombatTriggers ?? null,
    houseRooms: profile.characterHouseRoomMap ?? profile.houseRooms ?? null,
    achievements,
    characterTalismans: talismans,
    guildBuffs,
    labyrinthInfo: profile.characterInfo ?? profile.labyrinthInfo ?? null,
    clientData: clientData ?? null,
    zone: zone || "/actions/combat/fly",
    simulationTime: "24",
  };

  return { name, input };
}

function extractPlayerName(item: unknown): string {
  if (typeof item === "string") return item.trim();
  if (!isPlainObject(item)) return "";
  const raw =
    item.character?.name ||
    item.sharableCharacter?.name ||
    item.combatUnit?.name ||
    item.characterName ||
    item.name ||
    "";
  return String(raw).trim();
}

function normalizeConsumableTriggers(raw: unknown): SimExportTrigger[] {
  if (!Array.isArray(raw)) return [];
  const out: SimExportTrigger[] = [];
  for (const t of raw) {
    if (!isPlainObject(t)) continue;
    const dep = String(t.dependencyHrid || "");
    const cond = String(t.conditionHrid || "");
    const comp = String(t.comparatorHrid || "");
    if (!dep || !cond || !comp) continue;
    const val = Number(t.value);
    out.push({
      dependencyHrid: dep,
      conditionHrid: cond,
      comparatorHrid: comp,
      value: Number.isFinite(val) ? val : 0,
    });
  }
  return out;
}

function padConsumableSlots(items: Array<{ itemHrid: string }>): Array<{ itemHrid: string }> {
  const out: Array<{ itemHrid: string }> = [];
  for (let i = 0; i < 3; i++) {
    out.push({ itemHrid: items[i]?.itemHrid ? String(items[i].itemHrid) : "" });
  }
  return out;
}

function hasNonEmptyConsumables(slots: readonly any[] | undefined): boolean {
  if (!Array.isArray(slots)) return false;
  for (const slot of slots) {
    const hrid =
      typeof slot === "string"
        ? slot.trim()
        : isPlainObject(slot)
          ? String(slot.itemHrid || "").trim()
          : "";
    if (hrid) return true;
  }
  return false;
}

function getClientItemDetail(clientData: any, itemHrid: string): any {
  if (!clientData || !itemHrid) return null;
  return clientData.itemDetailMap?.[itemHrid] ?? clientData.itemDetailDict?.[itemHrid] ?? null;
}

/**
 * Pure helper: extracts equipped combat food & drinks (padded to 3 slots each)
 * and any consumable triggers from a `new_battle` player entry (`battlePlayer.combatConsumables`).
 */
export function extractConsumablesFromBattlePlayer(
  battlePlayer: any,
  clientData?: any
): TeammateConsumablesCache {
  const rawList = Array.isArray(battlePlayer?.combatConsumables) ? battlePlayer.combatConsumables : [];
  const foodList: Array<{ itemHrid: string }> = [];
  const drinkList: Array<{ itemHrid: string }> = [];
  const consumableTriggers: Record<string, SimExportTrigger[]> = {};

  for (const entry of rawList) {
    if (!isPlainObject(entry)) continue;
    const itemHrid = String(entry.itemHrid || "").trim();
    if (!itemHrid) continue;

    const itemDetail = getClientItemDetail(clientData, itemHrid);
    const categoryHrid = typeof itemDetail?.categoryHrid === "string" ? itemDetail.categoryHrid : "";
    const isDrink = categoryHrid
      ? categoryHrid === "/item_categories/drink"
      : /(coffee|tea|drink)/i.test(itemHrid);

    if (isDrink) {
      if (drinkList.length < 3) drinkList.push({ itemHrid });
    } else {
      if (foodList.length < 3) foodList.push({ itemHrid });
    }

    if (Array.isArray(entry.triggers)) {
      consumableTriggers[itemHrid] = normalizeConsumableTriggers(entry.triggers);
    }
  }

  return {
    food: padConsumableSlots(foodList),
    drinks: padConsumableSlots(drinkList),
    consumableTriggers,
  };
}

function extractUniqueNames(entries: unknown, maxCount = 5): string[] {
  if (!Array.isArray(entries)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of entries) {
    const name = extractPlayerName(item);
    if (!name) continue;
    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(name);
    if (out.length >= maxCount) break;
  }
  return out;
}

/**
 * Lightweight, strictly in-memory LRU cache for passively observed teammates & party members.
 * Never persisted to GM_setValue.
 */
export class SimPartyCache {
  private readonly maxEntries: number;
  private readonly profiles = new Map<string, CachedTeammateProfile>();
  private readonly consumablesByName = new Map<string, TeammateConsumablesCache>();
  private partyMembers: string[] = [];

  constructor(maxEntries = DEFAULT_TEAMMATE_CACHE_MAX) {
    this.maxEntries = Math.max(1, Math.floor(maxEntries));
  }

  private setConsumablesLru(key: string, consumables: TeammateConsumablesCache): void {
    if (this.consumablesByName.has(key)) {
      this.consumablesByName.delete(key);
    }
    this.consumablesByName.set(key, consumables);
    while (this.consumablesByName.size > this.maxEntries) {
      const oldestKey = this.consumablesByName.keys().next().value;
      if (oldestKey === undefined) break;
      this.consumablesByName.delete(oldestKey);
    }
  }

  private patchCachedProfileConsumables(
    key: string,
    consumables: TeammateConsumablesCache,
    clientData?: any,
    nowMs = Date.now()
  ): void {
    const existing = this.profiles.get(key);
    if (!existing) return;

    const hasFood = hasNonEmptyConsumables(consumables.food);
    const hasDrinks = hasNonEmptyConsumables(consumables.drinks);
    const triggerEntries = Object.entries(consumables.consumableTriggers);
    if (!hasFood && !hasDrinks && triggerEntries.length === 0) return;

    try {
      const parsed = JSON.parse(existing.json);
      if (!isPlainObject(parsed)) return;

      if (hasFood) {
        if (!isPlainObject(parsed.food)) parsed.food = {};
        parsed.food["/action_types/combat"] = padConsumableSlots(consumables.food);
      }
      if (hasDrinks) {
        if (!isPlainObject(parsed.drinks)) parsed.drinks = {};
        parsed.drinks["/action_types/combat"] = padConsumableSlots(consumables.drinks);
      }

      if (!isPlainObject(parsed.triggerMap)) parsed.triggerMap = {};
      for (const [itemHrid, triggers] of triggerEntries) {
        parsed.triggerMap[itemHrid] = triggers;
      }
      for (const slot of [...consumables.food, ...consumables.drinks]) {
        if (!slot.itemHrid || parsed.triggerMap[slot.itemHrid] !== undefined) continue;
        const defaultTriggers = normalizeConsumableTriggers(
          getClientItemDetail(clientData, slot.itemHrid)?.consumableDetail?.defaultCombatTriggers
        );
        if (defaultTriggers.length > 0) {
          parsed.triggerMap[slot.itemHrid] = defaultTriggers;
        }
      }

      existing.json = JSON.stringify(parsed);
      existing.updatedAt = nowMs;
    } catch {}
  }

  captureProfileShared(
    payload: any,
    clientData: any,
    buildSoloFn: (input: SimExportInput) => ShykaiSimulatorImportSet,
    zone?: string,
    nowMs = Date.now()
  ): CachedTeammateProfile | null {
    const extracted = extractProfileSharedSimInput(payload, clientData, zone);
    if (!extracted) return null;

    const key = extracted.name.toLowerCase();
    const cachedConsumables = this.consumablesByName.get(key);
    if (cachedConsumables) {
      if (!hasNonEmptyConsumables(extracted.input.foodSlots) && hasNonEmptyConsumables(cachedConsumables.food)) {
        extracted.input.foodSlots = padConsumableSlots(cachedConsumables.food);
      }
      if (!hasNonEmptyConsumables(extracted.input.drinkSlots) && hasNonEmptyConsumables(cachedConsumables.drinks)) {
        extracted.input.drinkSlots = padConsumableSlots(cachedConsumables.drinks);
      }
      const triggerEntries = Object.entries(cachedConsumables.consumableTriggers);
      if (triggerEntries.length > 0) {
        const mergedTriggers: Record<string, any> = {};
        for (const [k, v] of toEntries(extracted.input.consumableCombatTriggers)) {
          mergedTriggers[k] = v;
        }
        for (const [itemHrid, triggers] of triggerEntries) {
          if (mergedTriggers[itemHrid] === undefined) {
            mergedTriggers[itemHrid] = triggers;
          }
        }
        extracted.input.consumableCombatTriggers = mergedTriggers;
      }
    }

    const built = buildSoloFn(extracted.input);
    const entry: CachedTeammateProfile = {
      name: extracted.name,
      json: JSON.stringify(built),
      updatedAt: nowMs,
    };
    if (this.profiles.has(key)) {
      this.profiles.delete(key);
    }
    this.profiles.set(key, entry);
    while (this.profiles.size > this.maxEntries) {
      const oldestKey = this.profiles.keys().next().value;
      if (oldestKey === undefined) break;
      this.profiles.delete(oldestKey);
    }
    return entry;
  }

  capturePartyInfo(payload: any): string[] {
    const slots =
      payload?.partyInfo?.partySlots ??
      payload?.partyInfo?.party?.partySlots ??
      payload?.partySlots ??
      payload?.party?.partySlots ??
      payload?.partyInfo?.members ??
      payload?.members ??
      null;
    if (!Array.isArray(slots)) return this.partyMembers;
    this.partyMembers = extractUniqueNames(slots, 5);
    return this.partyMembers;
  }

  captureNewBattle(payload: any, clientData?: any, nowMs = Date.now()): string[] {
    const players = payload?.players;
    if (!Array.isArray(players) || players.length === 0) return this.partyMembers;
    const names = extractUniqueNames(players, 5);
    if (names.length > 0) {
      this.partyMembers = names;
    }

    for (const player of players) {
      if (!isPlainObject(player) || !Array.isArray(player.combatConsumables)) continue;
      const name = extractPlayerName(player);
      if (!name) continue;
      const consumables = extractConsumablesFromBattlePlayer(player, clientData);
      const hasAny =
        hasNonEmptyConsumables(consumables.food) ||
        hasNonEmptyConsumables(consumables.drinks) ||
        Object.keys(consumables.consumableTriggers).length > 0;
      if (!hasAny) continue;

      const key = name.toLowerCase();
      this.setConsumablesLru(key, { ...consumables, updatedAt: nowMs });
      this.patchCachedProfileConsumables(key, consumables, clientData, nowMs);
    }

    return this.partyMembers;
  }

  capturePartyMessage(payload: any, clientData?: any, nowMs = Date.now()): string[] {
    if (Array.isArray(payload?.players)) {
      return this.captureNewBattle(payload, clientData, nowMs);
    }
    return this.capturePartyInfo(payload);
  }

  getProfile(name: string): CachedTeammateProfile | null {
    if (!name) return null;
    return this.profiles.get(name.trim().toLowerCase()) ?? null;
  }

  getConsumables(name: string): TeammateConsumablesCache | null {
    if (!name) return null;
    return this.consumablesByName.get(name.trim().toLowerCase()) ?? null;
  }

  getCachedProfiles(): CachedTeammateProfile[] {
    return Array.from(this.profiles.values()).reverse();
  }

  getPartyMembers(): string[] {
    return [...this.partyMembers];
  }

  size(): number {
    return this.profiles.size;
  }

  consumablesSize(): number {
    return this.consumablesByName.size;
  }

  clear(): void {
    this.profiles.clear();
    this.consumablesByName.clear();
    this.partyMembers = [];
  }
}
