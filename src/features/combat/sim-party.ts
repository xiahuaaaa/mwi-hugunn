import type { ShykaiSimulatorImportSet, SimExportInput } from "./sim-export";

export const SIM_SLOT_KEYS = ["1", "2", "3", "4", "5"] as const;
export type SimSlotKey = (typeof SIM_SLOT_KEYS)[number];
export type SimImportMode = "solo" | "group";
export type GroupPlayerMap = Partial<Record<SimSlotKey, string>>;

/** Strict upper bound (< 30 KB) for transient GM_setValue handoff payload. */
export const MAX_SIM_IMPORT_BYTES = 29 * 1024;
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

function extractUniqueNames(entries: unknown, maxCount = 5): string[] {
  if (!Array.isArray(entries)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of entries) {
    let raw = "";
    if (typeof item === "string") {
      raw = item;
    } else if (isPlainObject(item)) {
      raw =
        item.character?.name ||
        item.sharableCharacter?.name ||
        item.combatUnit?.name ||
        item.characterName ||
        item.name ||
        "";
    }
    const name = String(raw).trim();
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
  private partyMembers: string[] = [];

  constructor(maxEntries = DEFAULT_TEAMMATE_CACHE_MAX) {
    this.maxEntries = Math.max(1, Math.floor(maxEntries));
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
    const built = buildSoloFn(extracted.input);
    const entry: CachedTeammateProfile = {
      name: extracted.name,
      json: JSON.stringify(built),
      updatedAt: nowMs,
    };
    const key = extracted.name.toLowerCase();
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

  captureNewBattle(payload: any): string[] {
    const players = payload?.players;
    if (!Array.isArray(players) || players.length === 0) return this.partyMembers;
    const names = extractUniqueNames(players, 5);
    if (names.length > 0) {
      this.partyMembers = names;
    }
    return this.partyMembers;
  }

  getProfile(name: string): CachedTeammateProfile | null {
    if (!name) return null;
    return this.profiles.get(name.trim().toLowerCase()) ?? null;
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

  clear(): void {
    this.profiles.clear();
    this.partyMembers = [];
  }
}
