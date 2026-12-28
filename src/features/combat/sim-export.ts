import { createEl, isFastVisible } from "../../core/dom-utils";
import { computeActiveBeltInfo, isTalismanEquipped, resolveLoadoutTalismansById } from "../../core/game-data";
import { storage } from "../../core/storage";
import {
  DOM_SCOPE,
  type CharacterTalisman,
  type FeatureModule,
  type GameDataAPI,
  type KernelContext,
} from "../../core/types";

export const SIM_IMPORT_STORAGE_KEY = "mwi_hugunn_sim_import_v1";
export const SIM_IMPORT_MAX_AGE_MS = 60_000;
export const SIM_DIST_URL = "https://shykai.github.io/MWICombatSimulatorTest/dist/";
export const SIM_TEST_URL = SIM_DIST_URL;
export const SIM_IMPORT_HASH = "#mwiHugunnImport=1";

const SIM_EXPORT_BAR_CLASS = "mwi-lite-sim-export-bar";
const SIM_EXPORT_SLOT_CLASS = "mwi-lite-sim-export-slot";
const SIM_EXPORT_SETTINGS_ROW_ID = "mwi-lite-sim-export-settings-row";
const SIM_TOAST_ID = "mwi-hugunn-sim-import-toast";

declare const GM_registerMenuCommand: ((name: string, fn: () => void) => void) | undefined;

const SUPPORTED_EQUIPMENT_LOCATIONS = new Set<string>([
  "/item_locations/head",
  "/item_locations/body",
  "/item_locations/legs",
  "/item_locations/feet",
  "/item_locations/hands",
  "/item_locations/main_hand",
  "/item_locations/two_hand",
  "/item_locations/off_hand",
  "/item_locations/pouch",
  "/item_locations/neck",
  "/item_locations/earrings",
  "/item_locations/ring",
  "/item_locations/back",
  "/item_locations/belt",
  "/item_locations/charm",
]);

const COMBAT_SKILL_HRIDS: ReadonlyArray<[string, string]> = [
  ["/skills/stamina", "staminaLevel"],
  ["/skills/intelligence", "intelligenceLevel"],
  ["/skills/attack", "attackLevel"],
  ["/skills/melee", "meleeLevel"],
  ["/skills/defense", "defenseLevel"],
  ["/skills/ranged", "rangedLevel"],
  ["/skills/magic", "magicLevel"],
];

const LABYRINTH_EXPORT_KEYS = [
  "labyrinthAttackSpeedLevel",
  "labyrinthCastSpeedLevel",
  "labyrinthCombatDamageLevel",
  "labyrinthCriticalRateLevel",
  "labyrinthExperienceLevel",
] as const;

export interface SimExportTrigger {
  dependencyHrid: string;
  conditionHrid: string;
  comparatorHrid: string;
  value: number;
}

export interface SimExportEquipmentEntry {
  itemLocationHrid: string;
  itemHrid: string;
  enhancementLevel: number;
}

export interface SimExportTalismanEntry {
  talismanTypeHrid: string;
  modifiers: Array<{ hrid: string; grade: number }>;
  slotIndex: number;
}

export interface ShykaiSimulatorImportSet {
  player: {
    attackLevel: number;
    magicLevel: number;
    meleeLevel: number;
    rangedLevel: number;
    defenseLevel: number;
    staminaLevel: number;
    intelligenceLevel: number;
    equipment: SimExportEquipmentEntry[];
  };
  food: {
    "/action_types/combat": Array<{ itemHrid: string }>;
  };
  drinks: {
    "/action_types/combat": Array<{ itemHrid: string }>;
  };
  abilities: Array<{ abilityHrid: string; level: string }>;
  triggerMap: Record<string, SimExportTrigger[]>;
  zone: string;
  simulationTime: string;
  houseRooms: Record<string, number>;
  labyrinth: Record<string, number>;
  guildBuffs: Record<string, number>;
  achievements: Record<string, boolean>;
  slottedTalismans: SimExportTalismanEntry[];
}

export interface SimExportInput {
  characterSkills?: readonly any[];
  characterItems?: readonly any[];
  characterAbilities?: readonly any[];
  abilityCombatTriggers?: Record<string, any> | Map<string, any> | null;
  foodSlots?: readonly any[];
  drinkSlots?: readonly any[];
  consumableCombatTriggers?: Record<string, any> | Map<string, any> | null;
  houseRooms?: Map<string, any> | Record<string, any> | null;
  achievements?: readonly any[] | Map<string, any> | Record<string, any> | null;
  characterTalismans?: readonly CharacterTalisman[];
  guildBuffs?: Map<string, any> | Record<string, any> | null;
  labyrinthInfo?: Record<string, any> | null;
  clientData?: any;
  loadout?: any | null;
  zone?: string;
  simulationTime?: string | number;
}

export interface PendingSimImportPayload {
  json: string;
  characterName: string;
  ts: number;
}

function toPosInt(val: unknown, fallback = 1): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
}

function toNonNegInt(val: unknown, fallback = 0): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

function toEntries(container: unknown): Array<[string, any]> {
  if (!container) return [];
  if (container instanceof Map) return Array.from(container.entries()).map(([k, v]) => [String(k), v]);
  if (typeof container === "object") return Object.entries(container as Record<string, any>);
  return [];
}

function getContainerVal(container: unknown, key: string): any {
  if (!container || !key) return undefined;
  if (container instanceof Map) return container.get(key);
  if (typeof container === "object") return (container as Record<string, any>)[key];
  return undefined;
}

function normalizeTriggers(raw: unknown): SimExportTrigger[] {
  if (!Array.isArray(raw)) return [];
  const out: SimExportTrigger[] = [];
  for (const t of raw) {
    if (!t || typeof t !== "object") continue;
    const dep = String((t as any).dependencyHrid || "");
    const cond = String((t as any).conditionHrid || "");
    const comp = String((t as any).comparatorHrid || "");
    if (!dep || !cond || !comp) continue;
    const val = Number((t as any).value);
    out.push({
      dependencyHrid: dep,
      conditionHrid: cond,
      comparatorHrid: comp,
      value: Number.isFinite(val) ? val : 0,
    });
  }
  return out;
}

function parseWearableRef(raw: unknown): { itemHrid: string; enhancementLevel: number } | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    const parts = raw.split("::");
    if (parts.length >= 3) {
      const itemHrid = parts[2] || "";
      if (!itemHrid.startsWith("/items/")) return null;
      return { itemHrid, enhancementLevel: toNonNegInt(parts[3], 0) };
    }
    if (raw.startsWith("/items/")) return { itemHrid: raw, enhancementLevel: 0 };
    return null;
  }
  if (typeof raw === "object") {
    const obj = raw as Record<string, any>;
    const itemHrid = String(obj.itemHrid || obj.hrid || "");
    if (!itemHrid.startsWith("/items/")) return null;
    return { itemHrid, enhancementLevel: toNonNegInt(obj.enhancementLevel, 0) };
  }
  return null;
}

function isTaskBadge(itemHrid: string): boolean {
  return (itemHrid.split("/").pop() || "").includes("task_badge");
}

function resolveEquipmentLocation(itemLocationHrid: string, itemHrid: string, clientData: any): string | null {
  let loc = itemLocationHrid || "";
  if (!loc || loc === "/item_locations/inventory") {
    const eqType = clientData?.itemDetailMap?.[itemHrid]?.equipmentDetail?.type;
    if (typeof eqType === "string" && eqType.startsWith("/equipment_types/")) {
      loc = eqType.replace("/equipment_types/", "/item_locations/");
    }
  }
  if (!SUPPORTED_EQUIPMENT_LOCATIONS.has(loc)) return null;
  if (isTaskBadge(itemHrid)) return null;
  return loc;
}

function normalizeTalismanForExport(t: CharacterTalisman, forcedSlotIndex?: number): SimExportTalismanEntry | null {
  if (!t || typeof t !== "object") return null;
  const rawSlot = forcedSlotIndex ?? t.slotIndex ?? (t as any).talismanSlotIndex;
  const slotIndex = toPosInt(rawSlot, 0);
  if (slotIndex <= 0) return null;

  const rawMods = Array.isArray(t.modifiers)
    ? t.modifiers
    : Array.isArray((t as any).talismanModifiers)
      ? (t as any).talismanModifiers
      : [];
  const modifiers: Array<{ hrid: string; grade: number }> = [];
  for (const mod of rawMods) {
    if (!mod || typeof mod !== "object") continue;
    const hrid = String(
      mod.hrid || mod.talismanModifierHrid || mod.modifierHrid || mod.typeHrid || mod.statHrid || ""
    );
    if (!hrid) continue;
    modifiers.push({ hrid, grade: toPosInt(mod.grade, 1) });
  }

  return {
    talismanTypeHrid: String(t.talismanTypeHrid || "/talisman_types/combat"),
    modifiers,
    slotIndex,
  };
}

/**
 * Pure serializer: converts MWI character data (and optional loadout) into
 * shykai Combat Simulator's exact Solo Import JSON schema (2026/12/24 Belt + Talismans).
 */
export function buildShykaiSimulatorImportJson(params: SimExportInput): ShykaiSimulatorImportSet {
  const clientData = params.clientData || null;
  const loadout = params.loadout && typeof params.loadout === "object" ? params.loadout : null;

  // 1. Combat levels
  const skillLevelMap = new Map<string, number>();
  for (const sk of Array.isArray(params.characterSkills) ? params.characterSkills : []) {
    if (sk?.skillHrid) skillLevelMap.set(String(sk.skillHrid), toPosInt(sk.level, 1));
  }
  const levels: Record<string, number> = {};
  for (const [hrid, key] of COMBAT_SKILL_HRIDS) {
    levels[key] = skillLevelMap.get(hrid) ?? 1;
  }

  // Max enhancement per item in inventory/equipped (used when loadout.useExactEnhancement is false)
  const maxEnhByItem = new Map<string, number>();
  for (const item of Array.isArray(params.characterItems) ? params.characterItems : []) {
    if (!item?.itemHrid || (item.count !== undefined && item.count <= 0)) continue;
    const enh = toNonNegInt(item.enhancementLevel, 0);
    const prev = maxEnhByItem.get(item.itemHrid) ?? -1;
    if (enh > prev) maxEnhByItem.set(item.itemHrid, enh);
  }

  // 2. Equipment (current equipped or loadout wearableMap)
  const equipByLoc = new Map<string, SimExportEquipmentEntry>();
  if (loadout?.wearableMap && typeof loadout.wearableMap === "object") {
    const useExact = loadout.useExactEnhancement !== false;
    for (const [rawLoc, rawRef] of toEntries(loadout.wearableMap)) {
      const parsed = parseWearableRef(rawRef);
      if (!parsed) continue;
      const loc = resolveEquipmentLocation(rawLoc, parsed.itemHrid, clientData);
      if (!loc) continue;
      const enh = useExact ? parsed.enhancementLevel : (maxEnhByItem.get(parsed.itemHrid) ?? parsed.enhancementLevel);
      equipByLoc.set(loc, { itemLocationHrid: loc, itemHrid: parsed.itemHrid, enhancementLevel: enh });
    }
  } else {
    for (const item of Array.isArray(params.characterItems) ? params.characterItems : []) {
      if (!item?.itemHrid || (item.count !== undefined && item.count <= 0)) continue;
      if (!item.itemLocationHrid || item.itemLocationHrid === "/item_locations/inventory") continue;
      const loc = resolveEquipmentLocation(String(item.itemLocationHrid), String(item.itemHrid), clientData);
      if (!loc) continue;
      equipByLoc.set(loc, {
        itemLocationHrid: loc,
        itemHrid: String(item.itemHrid),
        enhancementLevel: toNonNegInt(item.enhancementLevel, 0),
      });
    }
  }
  const equipment = Array.from(equipByLoc.values()).sort((a, b) =>
    a.itemLocationHrid.localeCompare(b.itemLocationHrid)
  );

  // 3. Active belt & slottedTalismans (1-based slotIndex, capped by belt talismanSlots)
  const beltEq = equipByLoc.get("/item_locations/belt");
  const beltInfo = beltEq
    ? computeActiveBeltInfo(
        [{ itemHrid: beltEq.itemHrid, itemLocationHrid: "/item_locations/belt", enhancementLevel: beltEq.enhancementLevel, count: 1 }],
        clientData
      )
    : computeActiveBeltInfo([], clientData);
  const maxTalismanSlots = beltInfo.talismanSlots;

  const slottedTalismans: SimExportTalismanEntry[] = [];
  if (maxTalismanSlots > 0 && Array.isArray(params.characterTalismans) && params.characterTalismans.length > 0) {
    if (loadout?.talismanIdMap && typeof loadout.talismanIdMap === "object") {
      // Preserve explicit 1-based slotIndex from loadout.talismanIdMap
      const byId = new Map<string, CharacterTalisman>();
      for (const t of params.characterTalismans) {
        if (t && t.id != null) byId.set(String(t.id), t);
      }
      const seenSlots = new Set<number>();
      for (const [slotKey, rawId] of toEntries(loadout.talismanIdMap)) {
        const slotNum = toPosInt(slotKey, 0);
        if (slotNum <= 0 || slotNum > maxTalismanSlots || seenSlots.has(slotNum)) continue;
        const idNum = Number(rawId);
        if (!Number.isFinite(idNum) || idNum <= 0) continue;
        const found = byId.get(String(Math.trunc(idNum))) ?? byId.get(String(rawId));
        if (!found) continue;
        seenSlots.add(slotNum);
        const norm = normalizeTalismanForExport(found, slotNum);
        if (norm) slottedTalismans.push(norm);
      }
      // Fallback via shared resolver if map keys were non-numeric
      if (!slottedTalismans.length) {
        const resolved = resolveLoadoutTalismansById(loadout, params.characterTalismans, maxTalismanSlots);
        resolved.forEach((t, idx) => {
          const norm = normalizeTalismanForExport(t, idx + 1);
          if (norm) slottedTalismans.push(norm);
        });
      }
    } else {
      const seenSlots = new Set<number>();
      for (const t of params.characterTalismans) {
        if (!isTalismanEquipped(t)) continue;
        const slotNum = toPosInt(t.slotIndex ?? (t as any).talismanSlotIndex, 0);
        if (slotNum <= 0 || slotNum > maxTalismanSlots || seenSlots.has(slotNum)) continue;
        seenSlots.add(slotNum);
        const norm = normalizeTalismanForExport(t, slotNum);
        if (norm) slottedTalismans.push(norm);
      }
    }
    slottedTalismans.sort((a, b) => a.slotIndex - b.slotIndex);
  }

  // 4. Food & drinks (3 slots each)
  const extractConsumableSlots = (rawSlots: readonly any[] | undefined): Array<{ itemHrid: string }> => {
    const out: Array<{ itemHrid: string }> = [];
    for (let i = 0; i < 3; i++) {
      const entry = Array.isArray(rawSlots) ? rawSlots[i] : null;
      const itemHrid =
        typeof entry === "string"
          ? entry
          : entry && typeof entry === "object"
            ? String(entry.itemHrid || "")
            : "";
      out.push({ itemHrid });
    }
    return out;
  };
  const foodCombat = extractConsumableSlots(
    Array.isArray(loadout?.foodItemHrids) ? loadout.foodItemHrids : params.foodSlots
  );
  const drinksCombat = extractConsumableSlots(
    Array.isArray(loadout?.drinkItemHrids) ? loadout.drinkItemHrids : params.drinkSlots
  );

  // 5. Abilities (5 slots: index 0 = special / slotNumber 1, indices 1..4 = normal / slotNumber 2..5)
  const abilityLevelByHrid = new Map<string, number>();
  const equippedAbilityBySlot = new Map<number, string>();
  for (const ab of Array.isArray(params.characterAbilities) ? params.characterAbilities : []) {
    if (!ab?.abilityHrid) continue;
    const hrid = String(ab.abilityHrid);
    abilityLevelByHrid.set(hrid, toPosInt(ab.level, 1));
    const slotNum = Number(ab.slotNumber);
    if (Number.isFinite(slotNum) && slotNum >= 1 && slotNum <= 5) {
      equippedAbilityBySlot.set(Math.floor(slotNum), hrid);
    }
  }

  const abilities: Array<{ abilityHrid: string; level: string }> = [];
  for (let slot = 1; slot <= 5; slot++) {
    let hrid = "";
    if (loadout?.abilityMap && typeof loadout.abilityMap === "object") {
      hrid = String(loadout.abilityMap[slot] || loadout.abilityMap[String(slot)] || "");
    } else {
      hrid = equippedAbilityBySlot.get(slot) || "";
    }
    const level = hrid ? (abilityLevelByHrid.get(hrid) ?? 1) : 1;
    abilities.push({ abilityHrid: hrid, level: String(level) });
  }

  // 6. TriggerMap (abilities + food + drinks)
  const triggerMap: Record<string, SimExportTrigger[]> = {};
  const abilityTrigSource =
    loadout?.abilityCombatTriggersMap && toEntries(loadout.abilityCombatTriggersMap).length > 0
      ? loadout.abilityCombatTriggersMap
      : params.abilityCombatTriggers;
  for (const ab of abilities) {
    if (!ab.abilityHrid) continue;
    const raw = getContainerVal(abilityTrigSource, ab.abilityHrid);
    const list = Array.isArray(raw)
      ? normalizeTriggers(raw)
      : normalizeTriggers(clientData?.abilityDetailMap?.[ab.abilityHrid]?.defaultCombatTriggers);
    triggerMap[ab.abilityHrid] = list;
  }

  const consumableTrigSource =
    loadout?.consumableCombatTriggersMap && toEntries(loadout.consumableCombatTriggersMap).length > 0
      ? loadout.consumableCombatTriggersMap
      : params.consumableCombatTriggers;
  for (const slot of [...foodCombat, ...drinksCombat]) {
    if (!slot.itemHrid) continue;
    const raw = getContainerVal(consumableTrigSource, slot.itemHrid);
    const list = Array.isArray(raw)
      ? normalizeTriggers(raw)
      : normalizeTriggers(clientData?.itemDetailMap?.[slot.itemHrid]?.consumableDetail?.defaultCombatTriggers);
    if (list.length > 0 || Array.isArray(raw)) {
      triggerMap[slot.itemHrid] = list;
    }
  }

  // 7. House rooms
  const houseRooms: Record<string, number> = {};
  for (const [hrid, val] of toEntries(params.houseRooms)) {
    if (!hrid.startsWith("/house_rooms/")) continue;
    const lv = typeof val === "number" ? toNonNegInt(val, 0) : toNonNegInt(val?.level, 0);
    houseRooms[hrid] = lv;
  }

  // 8. Labyrinth upgrades
  const labyrinth: Record<string, number> = {};
  if (params.labyrinthInfo && typeof params.labyrinthInfo === "object") {
    for (const key of LABYRINTH_EXPORT_KEYS) {
      const lv = toNonNegInt(params.labyrinthInfo[key], 0);
      if (lv > 0) labyrinth[key] = lv;
    }
  }

  // 9. Guild buffs
  const guildBuffs: Record<string, number> = {};
  for (const [hrid, val] of toEntries(params.guildBuffs)) {
    if (!hrid.startsWith("/guild_buffs/")) continue;
    const lv = typeof val === "number" ? toNonNegInt(val, 0) : toNonNegInt(val?.level, 0);
    if (lv > 0) guildBuffs[hrid] = lv;
  }

  // 10. Achievements
  const achievements: Record<string, boolean> = {};
  if (Array.isArray(params.achievements)) {
    for (const entry of params.achievements) {
      if (entry?.achievementHrid && entry.isCompleted === true) {
        achievements[String(entry.achievementHrid)] = true;
      }
    }
  } else {
    for (const [hrid, val] of toEntries(params.achievements)) {
      if (!hrid.startsWith("/achievements/")) continue;
      if (val === true || val?.isCompleted === true) {
        achievements[hrid] = true;
      }
    }
  }

  return {
    player: {
      attackLevel: levels.attackLevel,
      magicLevel: levels.magicLevel,
      meleeLevel: levels.meleeLevel,
      rangedLevel: levels.rangedLevel,
      defenseLevel: levels.defenseLevel,
      staminaLevel: levels.staminaLevel,
      intelligenceLevel: levels.intelligenceLevel,
      equipment,
    },
    food: { "/action_types/combat": foodCombat },
    drinks: { "/action_types/combat": drinksCombat },
    abilities,
    triggerMap,
    zone: String(params.zone || "/actions/combat/fly"),
    simulationTime: String(params.simulationTime ?? "24"),
    houseRooms,
    labyrinth,
    guildBuffs,
    achievements,
    slottedTalismans,
  };
}

function readFoodSlotsFromState(charData: any, reactState: any): any[] {
  const fromChar = charData?.actionTypeFoodSlotsMap?.["/action_types/combat"];
  if (Array.isArray(fromChar)) return fromChar;
  if (reactState?.actionTypeFoodSlotsMap instanceof Map) {
    const v = reactState.actionTypeFoodSlotsMap.get("/action_types/combat");
    if (Array.isArray(v)) return v;
  }
  const fromDict = reactState?.actionTypeFoodSlotsDict?.["/action_types/combat"];
  return Array.isArray(fromDict) ? fromDict : [];
}

function readConsumableTriggersFromState(charData: any, reactState: any): Record<string, any> | Map<string, any> | null {
  if (charData?.consumableCombatTriggersMap && typeof charData.consumableCombatTriggersMap === "object") {
    return charData.consumableCombatTriggersMap;
  }
  if (reactState?.consumableCombatTriggersDict && typeof reactState.consumableCombatTriggersDict === "object") {
    return reactState.consumableCombatTriggersDict;
  }
  if (reactState?.consumableCombatTriggersMap instanceof Map) {
    return reactState.consumableCombatTriggersMap;
  }
  return null;
}

function readAchievementsFromState(charData: any, reactState: any): any {
  if (Array.isArray(charData?.characterAchievements) && charData.characterAchievements.length) {
    return charData.characterAchievements;
  }
  if (reactState?.characterAchievementMap) return reactState.characterAchievementMap;
  if (charData?.characterAchievementMap) return charData.characterAchievementMap;
  return null;
}

function readGuildBuffsFromState(charData: any, reactState: any): any {
  const candidates = [
    charData?.guild?.guildBuffMap,
    reactState?.guild?.guildBuffMap,
    charData?.guildBuffMap,
    reactState?.guildBuffMap,
    charData?.characterGuildBuffMap,
    reactState?.characterGuildBuffMap,
  ];
  for (const c of candidates) {
    if (c && toEntries(c).length > 0) return c;
  }
  return null;
}

function readActiveCombatZone(gameData: GameDataAPI): string {
  const actions = gameData.getCharacterActions();
  const combatAct = actions.find((a) => !a?.isDone && typeof a?.actionHrid === "string" && a.actionHrid.startsWith("/actions/combat/"));
  if (combatAct?.actionHrid) return String(combatAct.actionHrid);
  const partyZone = gameData.getCharacterData()?.partyInfo?.party?.actionHrid;
  if (typeof partyZone === "string" && partyZone.startsWith("/actions/combat/")) return partyZone;
  return "/actions/combat/fly";
}

export function collectSimExportInputFromGameData(gameData: GameDataAPI, loadoutId?: string | null): SimExportInput {
  const charData = gameData.getCharacterData();
  const reactState = gameData.getReactGameCore()?.state || null;
  const loadouts = gameData.getCharacterLoadouts() || {};
  const loadout = loadoutId && loadouts[loadoutId] ? loadouts[loadoutId] : null;
  const drinkSlots = gameData.getActionTypeDrinkSlots().get("/action_types/combat") || [];

  return {
    characterSkills: gameData.getCharacterSkills(),
    characterItems: gameData.getCharacterItems(),
    characterAbilities: gameData.getCharacterAbilities(),
    abilityCombatTriggers: gameData.getAbilityCombatTriggers(),
    foodSlots: readFoodSlotsFromState(charData, reactState),
    drinkSlots,
    consumableCombatTriggers: readConsumableTriggersFromState(charData, reactState),
    houseRooms: gameData.getHouseRooms(),
    achievements: readAchievementsFromState(charData, reactState),
    characterTalismans: gameData.getCharacterTalismans(),
    guildBuffs: readGuildBuffsFromState(charData, reactState),
    labyrinthInfo: charData?.characterInfo || reactState?.characterInfo || null,
    clientData: gameData.getClientData(),
    loadout,
    zone: readActiveCombatZone(gameData),
    simulationTime: "24",
  };
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {}
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "1");
    ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

const PANEL_SELECTORS: readonly string[] = [
  '[class*="BattlePanel_battlePanel"]',
  '[class*="CombatPanel_combatPanel"]',
  '[class*="DungeonPanel_dungeonPanel"]',
  '[class*="BattlePanel_"]',
  '[class*="CombatPanel_"]',
  '[class*="DungeonPanel_"]',
  '[class*="LoadoutsPanel_loadoutsPanel"]',
  '[class*="LoadoutsPanel_"]',
];

export function createCombatSimExportModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let selectedLoadoutId = "";
  let menuRegistered = false;

  const getCombatLoadouts = (): Array<{ id: string; name: string }> => {
    if (!ctx) return [];
    const map = ctx.gameData.getCharacterLoadouts() || {};
    const out: Array<{ id: string; name: string }> = [];
    for (const [id, l] of Object.entries<any>(map)) {
      if (!l || typeof l !== "object") continue;
      if (l.actionTypeHrid && l.actionTypeHrid !== "/action_types/combat") continue;
      out.push({ id: String(l.id ?? id), name: String(l.name || `#${id}`) });
    }
    return out;
  };

  const buildCurrentJson = (loadoutId?: string): { json: string; characterName: string } | null => {
    if (!ctx) return null;
    const input = collectSimExportInputFromGameData(ctx.gameData, loadoutId || selectedLoadoutId || null);
    const payload = buildShykaiSimulatorImportJson(input);
    const characterName = ctx.gameData.getCharacterName() || "Player";
    return { json: JSON.stringify(payload), characterName };
  };

  const handleOpenSimulator = async (btn?: HTMLButtonElement) => {
    const built = buildCurrentJson();
    if (!built || !ctx) return;
    const pending: PendingSimImportPayload = {
      json: built.json,
      characterName: built.characterName,
      ts: Date.now(),
    };
    ctx.storage.set(SIM_IMPORT_STORAGE_KEY, pending);
    void copyTextToClipboard(built.json);
    window.open(`${SIM_DIST_URL}${SIM_IMPORT_HASH}`, "_blank", "noopener");
    if (btn) {
      const orig = btn.textContent || "";
      btn.textContent = ctx.i18n.t("已发送 ✓", "Sent ✓");
      setTimeout(() => {
        if (btn.isConnected) btn.textContent = orig;
      }, 1800);
    }
  };

  const handleCopyJson = async (btn?: HTMLButtonElement) => {
    const built = buildCurrentJson();
    if (!built || !ctx) return;
    const ok = await copyTextToClipboard(built.json);
    if (btn) {
      const orig = btn.textContent || "";
      btn.textContent = ok ? ctx.i18n.t("已复制 ✓", "Copied ✓") : ctx.i18n.t("复制失败", "Failed");
      setTimeout(() => {
        if (btn.isConnected) btn.textContent = orig;
      }, 1800);
    }
  };

  const createActionBar = (compact: boolean): HTMLElement => {
    const bar = createEl("div", {
      className: `${SIM_EXPORT_BAR_CLASS}${compact ? " compact" : ""}`,
      "data-mwi-lite": "1",
    });

    const loadouts = getCombatLoadouts();
    if (loadouts.length > 0) {
      const sel = createEl("select", {
        className: "mwi-px-input mwi-lite-sim-select",
        title: ctx!.i18n.t("选择要导出的配装（默认当前装备）", "Select loadout to export (default: currently equipped)"),
      });
      sel.appendChild(createEl("option", { value: "", textContent: ctx!.i18n.t("当前装备", "Equipped") }));
      for (const l of loadouts) {
        sel.appendChild(createEl("option", { value: l.id, textContent: l.name }));
      }
      sel.value = selectedLoadoutId;
      sel.addEventListener("change", () => {
        selectedLoadoutId = sel.value;
      });
      bar.appendChild(sel);
    }

    const importBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn mwi-px-btn-green",
      title: ctx!.i18n.t(
        "导出当前角色（含腰带与护符）并在新标签页自动导入 shykai 新版战斗模拟器",
        "Export character (with Belt & Talismans) and auto-import into shykai Combat Simulator"
      ),
      textContent: ctx!.i18n.t("⚔ 导入新版模拟器", "⚔ Import to Sim"),
      onClick: () => {
        void handleOpenSimulator(importBtn);
      },
    });

    const copyBtn = createEl("button", {
      type: "button",
      className: "mwi-px-btn",
      title: ctx!.i18n.t("仅复制 shykai 战斗模拟器导入 JSON 到剪贴板", "Copy shykai Combat Simulator Import JSON to clipboard"),
      textContent: ctx!.i18n.t("复制模拟 JSON", "Copy Sim JSON"),
      onClick: () => {
        void handleCopyJson(copyBtn);
      },
    });

    bar.appendChild(importBtn);
    bar.appendChild(copyBtn);
    return bar;
  };

  const isLoadoutsPanel = (el: Element | null): boolean =>
    Boolean(el && typeof el.className === "string" && el.className.includes("LoadoutsPanel_"));

  const hasClass = (el: Element | null, cls: string): boolean =>
    Boolean(el && typeof el.className === "string" && el.className.split(/\s+/).includes(cls));

  const isUnsafeGridOrRowContainer = (el: Element | null): boolean => {
    if (!el) return false;
    const getCS =
      typeof globalThis.getComputedStyle === "function"
        ? globalThis.getComputedStyle
        : typeof window !== "undefined" && typeof window.getComputedStyle === "function"
          ? window.getComputedStyle
          : null;
    if (!getCS) return false;
    try {
      const cs = getCS(el);
      if (!cs) return false;
      const display = (cs.display || "").toLowerCase();
      if (display.includes("grid")) return true;
      if (display.includes("flex")) {
        const dir = (cs.flexDirection || "row").toLowerCase();
        if (!dir.startsWith("column")) return true;
      }
    } catch {}
    return false;
  };

  const findVisiblePanel = (doc: Document): Element | null => {
    for (const sel of PANEL_SELECTORS) {
      const matches = doc.querySelectorAll(sel);
      for (let i = 0; i < matches.length; i++) {
        if (isFastVisible(matches[i])) return matches[i];
      }
    }
    return null;
  };

  const findTopAnchor = (panel: Element): Element | null => {
    const isLoadoutsRoot = isLoadoutsPanel(panel);
    const children = Array.from(panel.children || []).filter(
      (ch) => !hasClass(ch, SIM_EXPORT_SLOT_CLASS) && !hasClass(ch, SIM_EXPORT_BAR_CLASS)
    );

    const directTabs = children.find(
      (ch) => typeof ch.className === "string" && ch.className.includes("TabsComponent_tabsContainer")
    );
    if (directTabs) return directTabs;

    if (isLoadoutsRoot) {
      // In LoadoutsPanel_, never descend into nested headers/rows; only anchor to direct flow children.
      // Prefer placing cleanly below the native newLoadout/createLoadout control row so it cannot overlap it.
      const directNewLoadout = children.find(
        (ch) => typeof ch.className === "string" && /(?:newLoadout|createLoadout)/i.test(ch.className)
      );
      if (directNewLoadout) return directNewLoadout;

      const directHeader = children.find(
        (ch) => typeof ch.className === "string" && /header/i.test(ch.className)
      );
      if (directHeader) return directHeader;

      return null;
    }

    const directHeader = children.find(
      (ch) => typeof ch.className === "string" && ch.className.includes("Header")
    );
    if (directHeader) return directHeader;

    const nestedTabs = panel.querySelector('[class*="TabsComponent_tabsContainer"]');
    if (nestedTabs && !nestedTabs.closest('[class*="LoadoutsPanel_"]')) {
      return nestedTabs;
    }

    const nestedHeader = panel.querySelector('[class*="Header"]');
    if (nestedHeader && !nestedHeader.closest('[class*="LoadoutsPanel_"]')) {
      return nestedHeader;
    }

    return children[0] ?? panel.firstElementChild;
  };

  const resolvePanelMountPoint = (
    doc: Document,
    panel: Element
  ): { parent: Element; beforeNode: ChildNode | null; wrapInSlot: boolean } => {
    if (isLoadoutsPanel(panel)) {
      const parent = panel.parentElement;
      if (
        isUnsafeGridOrRowContainer(panel) &&
        parent &&
        parent !== doc.body &&
        parent !== doc.documentElement &&
        !isUnsafeGridOrRowContainer(parent)
      ) {
        return { parent, beforeNode: panel, wrapInSlot: true };
      }

      const anchor = findTopAnchor(panel);
      if (anchor && anchor.parentElement === panel) {
        return { parent: panel, beforeNode: anchor.nextSibling, wrapInSlot: true };
      }
      return { parent: panel, beforeNode: panel.firstChild, wrapInSlot: true };
    }

    const anchor = findTopAnchor(panel);
    if (anchor?.parentElement && !isUnsafeGridOrRowContainer(anchor.parentElement)) {
      return { parent: anchor.parentElement, beforeNode: anchor.nextSibling, wrapInSlot: false };
    }
    return { parent: panel, beforeNode: panel.firstChild, wrapInSlot: false };
  };

  const createMountedBarNode = (wrapInSlot: boolean): HTMLElement => {
    const bar = createActionBar(true);
    if (!wrapInSlot) return bar;
    const slot = createEl("div", {
      className: SIM_EXPORT_SLOT_CLASS,
      "data-mwi-lite": "1",
    });
    slot.appendChild(bar);
    return slot;
  };

  const injectIntoPanel = (doc: Document, panel: Element | null) => {
    // Collect top-level panel mount roots (slots and bare bars outside Settings modal)
    const existingPanelRoots = Array.from(
      doc.querySelectorAll(`.${SIM_EXPORT_SLOT_CLASS}, .${SIM_EXPORT_BAR_CLASS}`)
    ).filter((el) => {
      if (el.closest(`#${SIM_EXPORT_SETTINGS_ROW_ID}`) || el.closest("#mwi-lite-settings-modal")) {
        return false;
      }
      if (!hasClass(el, SIM_EXPORT_SLOT_CLASS) && el.closest(`.${SIM_EXPORT_SLOT_CLASS}`)) {
        return false;
      }
      return true;
    });

    if (!panel || !isFastVisible(panel)) {
      // Clean up stale/orphaned bars when switching to tabs without a combat/loadout panel (e.g. Equipment / Labyrinth)
      for (const root of existingPanelRoots) {
        root.remove();
      }
      return;
    }

    const { parent, beforeNode, wrapInSlot } = resolvePanelMountPoint(doc, panel);

    const matchingRoot = existingPanelRoots.find(
      (el) =>
        el.parentElement === parent &&
        hasClass(el, SIM_EXPORT_SLOT_CLASS) === wrapInSlot &&
        isFastVisible(el)
    );
    if (matchingRoot) {
      // Deduplicate any stale or extra bars so at most 1 visible bar exists
      for (const root of existingPanelRoots) {
        if (root !== matchingRoot) root.remove();
      }
      return;
    }

    // Remove stale/mismatched panel bars from previously active tabs before mounting on the new visible panel
    for (const root of existingPanelRoots) {
      root.remove();
    }

    parent.insertBefore(createMountedBarNode(wrapInSlot), beforeNode);
  };

  const injectIntoSettingsModal = (doc: Document) => {
    const body = doc.querySelector<HTMLElement>("#mwi-lite-settings-modal .mwi-lite-body");
    if (!body || doc.getElementById(SIM_EXPORT_SETTINGS_ROW_ID)) return;
    const row = createEl("div", {
      id: SIM_EXPORT_SETTINGS_ROW_ID,
      className: "mwi-lite-sim-settings-box",
      "data-mwi-lite": "1",
    });
    row.appendChild(
      createEl("span", {
        className: "mwi-lite-sim-settings-label",
        textContent: ctx!.i18n.t("快捷操作 · 战斗模拟器", "Quick Action · Combat Simulator"),
      })
    );
    row.appendChild(createActionBar(false));
    body.insertBefore(row, body.firstChild);
  };

  return {
    id: "combat-sim-export",
    nameZh: "一键导入战斗模拟器",
    nameEn: "1-Click Combat Sim Export",
    descriptionZh: "一键导出当前角色或战斗配装（含腰带、护符、技能触发、房屋、迷宫升级、公会增益与成就）并自动导入 shykai 新版战斗模拟器",
    descriptionEn: "1-click export character or combat loadout (with Belt, Talismans, triggers, house, labyrinth, guild buffs & achievements) and auto-import to shykai Combat Simulator",
    category: "combat",
    defaultEnabled: false,
    routes: ["combat", "labyrinth", "production", "tasks", "other"],
    domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.MODAL,
    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        "combat-sim-export",
        `
        .${SIM_EXPORT_SLOT_CLASS} { display: flex; flex-wrap: wrap; align-items: center; flex: 0 0 auto; align-self: stretch; grid-column: 1 / -1; width: 100%; height: auto; min-height: 28px; box-sizing: border-box; margin: 4px 0 6px 0; position: relative; z-index: 1; }
        .${SIM_EXPORT_BAR_CLASS} { display: flex; flex-wrap: wrap; align-items: center; flex: 0 0 auto; box-sizing: border-box; gap: 5px; margin: 2px 0; }
        .${SIM_EXPORT_BAR_CLASS}.compact { display: flex; flex-wrap: wrap; align-items: center; flex: 0 0 auto; align-self: flex-start; grid-column: 1 / -1; width: fit-content; max-width: 100%; height: auto; min-height: 28px; box-sizing: border-box; gap: 4px; margin: 4px 0 6px 0; padding: 4px 6px; position: relative; z-index: 1; line-height: 1.2; background: rgba(14, 22, 52, 0.85); border: 1px solid var(--mwi-px-border-inner, #4f6fc4); border-radius: 0; }
        .${SIM_EXPORT_SLOT_CLASS} > .${SIM_EXPORT_BAR_CLASS}.compact { margin: 0; }
        .${SIM_EXPORT_BAR_CLASS}.compact .mwi-px-btn { padding: 2px 6px; font-size: 11px; line-height: 1.2; min-height: 22px; height: auto; box-sizing: border-box; flex: 0 0 auto; }
        .${SIM_EXPORT_BAR_CLASS} .mwi-lite-sim-select { max-width: 120px; font-size: 11px; padding: 2px 4px; min-height: 22px; height: auto; line-height: 1.2; box-sizing: border-box; flex: 0 0 auto; }
        .mwi-lite-sim-settings-box { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; background: #0e1736; border: 1px solid var(--mwi-px-border-inner, #4f6fc4); }
        .mwi-lite-sim-settings-label { font-size: 12px; font-weight: 700; color: var(--mwi-px-gold, #fde047); }
        `
      );
      if (!menuRegistered && typeof GM_registerMenuCommand === "function") {
        menuRegistered = true;
        try {
          GM_registerMenuCommand("⚔ 导入新版战斗模拟器 / Import to Combat Sim", () => {
            void handleOpenSimulator();
          });
        } catch {}
      }
      return () => {
        unregStyle?.();
        unregStyle = null;
        if (typeof document !== "undefined") {
          document
            .querySelectorAll(`.${SIM_EXPORT_SLOT_CLASS}, .${SIM_EXPORT_BAR_CLASS}, #${SIM_EXPORT_SETTINGS_ROW_ID}`)
            .forEach((el) => el.remove());
        }
        ctx = null;
      };
    },
    onDom(doc) {
      if (!ctx) return;
      const targetPanel = findVisiblePanel(doc);
      injectIntoPanel(doc, targetPanel);
      injectIntoSettingsModal(doc);
    },
  };
}

function showShykaiImportToast(doc: Document, message: string, durationMs = 3000): void {
  const host = doc.body || doc.documentElement;
  if (!host) return;
  doc.getElementById(SIM_TOAST_ID)?.remove();
  const toast = doc.createElement("div");
  toast.id = SIM_TOAST_ID;
  toast.textContent = message;
  toast.style.cssText = [
    "position:fixed",
    "top:16px",
    "right:16px",
    "z-index:999999",
    "padding:10px 16px",
    "background:#0f172a",
    "color:#4ade80",
    "border:2px solid #9dbbff",
    "box-shadow:0 6px 20px rgba(0,0,0,0.55)",
    "font:700 13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif",
    "letter-spacing:0.2px",
    "transition:opacity 0.25s ease",
  ].join(";");
  host.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 260);
  }, durationMs);
}

/**
 * Lightweight auto-import bridge that runs ONLY on shykai.github.io/MWICombatSimulatorTest/*.
 * Uses setInterval polling (zero MutationObserver, zero WS proxy, zero IndexedDB).
 */
export function runShykaiSimulatorAutoImport(opts?: {
  doc?: Document;
  win?: Window & typeof globalThis;
  storageApi?: Pick<typeof storage, "get" | "del">;
  pollIntervalMs?: number;
  timeoutMs?: number;
  nowFn?: () => number;
}): () => void {
  const doc = opts?.doc ?? document;
  const win = opts?.win ?? window;
  const store = opts?.storageApi ?? storage;
  const pollIntervalMs = opts?.pollIntervalMs ?? 120;
  const timeoutMs = opts?.timeoutMs ?? 15_000;
  const nowFn = opts?.nowFn ?? (() => Date.now());

  const hashRequested = (win.location?.hash || "").includes("mwiHugunnImport=1");
  const pending = store.get<PendingSimImportPayload | null>(SIM_IMPORT_STORAGE_KEY, null);
  if (!pending || typeof pending.json !== "string" || !pending.json.trim()) {
    return () => {};
  }

  const age = nowFn() - Number(pending.ts || 0);
  if (!hashRequested && (!Number.isFinite(age) || age < 0 || age > SIM_IMPORT_MAX_AGE_MS)) {
    return () => {};
  }
  if (Number.isFinite(age) && age > SIM_IMPORT_MAX_AGE_MS * 10) {
    // Discard stale payloads older than 10 minutes even if hash was bookmarked
    store.del(SIM_IMPORT_STORAGE_KEY);
    return () => {};
  }

  let finished = false;
  const startedAt = nowFn();

  const tryApply = (): boolean => {
    if (finished) return true;
    const inputEl = doc.getElementById("inputSetSolo") as HTMLInputElement | null;
    const importBtn = doc.getElementById("buttonImportSet") as HTMLButtonElement | null;
    const soloTab = doc.getElementById("solo-tab") as HTMLElement | null;
    const weaponSelect = doc.getElementById("selectEquipment_weapon") as HTMLSelectElement | null;

    // Wait until shykai bundle.js has populated dropdown options and wired handlers
    if (!inputEl || !importBtn || !soloTab) return false;
    if (weaponSelect && weaponSelect.options && weaponSelect.options.length <= 1) return false;

    // Sanitize houseRooms keys against actual simulator DOM fields so doSoloImport never throws on unknown rooms
    let finalJson = pending.json;
    try {
      const parsed = JSON.parse(pending.json);
      if (parsed?.houseRooms && typeof parsed.houseRooms === "object") {
        const filtered: Record<string, number> = {};
        for (const [roomHrid, lv] of Object.entries(parsed.houseRooms)) {
          if (doc.querySelector(`[data-house-hrid="${roomHrid}"]`)) {
            filtered[roomHrid] = Number(lv) || 0;
          }
        }
        parsed.houseRooms = filtered;
        finalJson = JSON.stringify(parsed);
      }
    } catch {}

    // Ensure Solo tab is active because buttonImportSet checks #importTab .nav-link.active
    const groupTab = doc.getElementById("group-combat-tab");
    if (!soloTab.classList.contains("active")) {
      soloTab.click();
      if (!soloTab.classList.contains("active")) {
        groupTab?.classList.remove("active");
        soloTab.classList.add("active");
      }
    }

    inputEl.value = finalJson;
    inputEl.dispatchEvent(new Event("input", { bubbles: true }));
    importBtn.click();

    finished = true;
    store.del(SIM_IMPORT_STORAGE_KEY);

    if (hashRequested && win.history?.replaceState) {
      try {
        const cleanUrl = (win.location.pathname || "/") + (win.location.search || "");
        win.history.replaceState(null, "", cleanUrl);
      } catch {}
    }

    const name = pending.characterName || "Player";
    showShykaiImportToast(doc, `MWI · Hugunn: 已自动导入角色 ${name}`, 3000);
    return true;
  };

  if (tryApply()) return () => {};

  const timer = setInterval(() => {
    if (tryApply() || nowFn() - startedAt >= timeoutMs) {
      clearInterval(timer);
    }
  }, pollIntervalMs);

  return () => {
    finished = true;
    clearInterval(timer);
  };
}
