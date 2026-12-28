// Extracted and refactored from Labyrinth Clear Rate Calculator 1.5.10 (https://greasyfork.org/scripts/566829)
// Original Author: dakonglong (@dakonlong3), MIT License
// Combat simulation workers bridged from MWICombatSimulatorTest by shykai (with contributions from amvoidguy, truthligh, etc.)

export const BASE_SKILLING_SUCCESS_RATE = 0.7;
export const SIMULATOR_SUPPORTED_EQUIPMENT_TYPES = new Set([
  "head", "body", "legs", "feet", "hands", "main_hand", "two_hand",
  "off_hand", "pouch", "back", "neck", "earrings", "ring", "charm", "belt",
].map((s) => `/equipment_types/${s}`));
export const COMBAT_SIM_CHUNK_CACHE_BUST = "20261224-1.8.3";
export const COMBAT_MODEL_SIGNATURE = "official-simulator-core-v3-1224";
const SIMULATOR_BASE_URL_DIST = "https://shykai.github.io/MWICombatSimulatorTest/dist/";
const RETIRED_SIMULATOR_PATH_RE = /^\/mwicombatsimulatortest(?:\/(?:test(?:\/(?:index\.html)?)?|index\.html)?)?\/?$/i;

export function normalizeSimulatorBridgeBaseUrl(rawUrl, fallbackBaseUrl = SIMULATOR_BASE_URL_DIST) {
  const fallback = String(fallbackBaseUrl || SIMULATOR_BASE_URL_DIST).trim() || SIMULATOR_BASE_URL_DIST;
  const trimmed = String(rawUrl ?? "").trim();
  if (!trimmed) return fallback;
  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return fallback;
  }
  if (!/^https?:$/i.test(parsed.protocol)) return fallback;
  if (
    parsed.hostname.toLowerCase() === "shykai.github.io" &&
    RETIRED_SIMULATOR_PATH_RE.test(parsed.pathname)
  ) {
    return SIMULATOR_BASE_URL_DIST;
  }
  return parsed.toString();
}

export function resolveCombatSimUrls(_initClientData = null, _hostname = null) {
  const channel = "dist";
  const baseUrl = SIMULATOR_BASE_URL_DIST;
  return {
    channel,
    baseUrl,
    vendorUrl: `${baseUrl}vendors-node_modules_heap-js_dist_heap-js_es5_js.bundle.js?v=${COMBAT_SIM_CHUNK_CACHE_BUST}`,
    workerUrl: `${baseUrl}src_worker_js.bundle.js?v=${COMBAT_SIM_CHUNK_CACHE_BUST}`,
  };
}

export function computeSkillingSuccessChance(effLevel, roomLevel, successBonus = 0, baseRate = BASE_SKILLING_SUCCESS_RATE) {
  const lv = Number.isFinite(effLevel) ? Number(effLevel) : 0;
  const target = Number.isFinite(roomLevel) ? Number(roomLevel) : 0;
  const bonus = Number.isFinite(successBonus) ? Number(successBonus) : 0;
  const base = Number.isFinite(baseRate) ? Number(baseRate) : BASE_SKILLING_SUCCESS_RATE;
  const d = lv - target;
  const levelBonus = d >= 0 ? d * 0.005 : d * 0.01;
  const raw = base * (1 + levelBonus + bonus);
  return !Number.isFinite(raw) ? 0 : raw < 0 ? 0 : raw > 1 ? 1 : raw;
}

export function extractEquipmentChallengeSuccess(totals, skillId) {
  if (!totals || typeof totals !== "object") return 0;
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  return (
    num(skillId ? totals[`${skillId}ChallengeSuccess`] : 0) +
    num(totals.skillingChallengeSuccess) +
    num(totals.challengeSuccess) +
    num(totals.successRate)
  );
}

export function extractEquipmentDoubleProgress(totals, skillId) {
  if (!totals || typeof totals !== "object") return 0;
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  return (
    num(skillId ? totals[`${skillId}ChallengeDoubleProgress`] : 0) +
    num(totals.skillingChallengeDoubleProgress) +
    num(totals.challengeDoubleProgress) +
    num(totals.labyrinthDoubleProgress) +
    num(totals.doubleProgress)
  );
}

function readFiniteNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function normalizeTalismanStatKey(rawKey, modifierDetail = null) {
  const candidate =
    (typeof modifierDetail?.noncombatStat === "string" && modifierDetail.noncombatStat) ||
    (typeof modifierDetail?.stat === "string" && modifierDetail.stat) ||
    (typeof modifierDetail?.statKey === "string" && modifierDetail.statKey) ||
    String(rawKey || "");
  if (!candidate) return "";
  const tail = candidate.includes("/") ? candidate.slice(candidate.lastIndexOf("/") + 1) : candidate;
  if (!tail) return "";
  if (tail.includes("_")) {
    return tail.toLowerCase().replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
  }
  return tail.charAt(0).toLowerCase() + tail.slice(1);
}

function parseLoadoutItemRef(rawValue) {
  if (!rawValue) return null;
  if (typeof rawValue === "object") {
    const itemHrid = typeof rawValue.itemHrid === "string" ? rawValue.itemHrid : (typeof rawValue.hrid === "string" ? rawValue.hrid : "");
    if (!itemHrid) return null;
    const enh = readFiniteNum(rawValue.enhancementLevel);
    return {
      itemHrid,
      enhancementLevel: enh !== null ? Math.max(0, Math.floor(enh)) : 0,
      fromCurrentEquipment: Boolean(rawValue.fromCurrentEquipment),
    };
  }
  const str = String(rawValue);
  if (str.includes("::")) {
    const parts = str.split("::");
    const itemHrid = parts[2] || "";
    if (!itemHrid) return null;
    const enh = readFiniteNum(parts[3]);
    return { itemHrid, enhancementLevel: enh !== null ? Math.max(0, Math.floor(enh)) : 0, fromCurrentEquipment: false };
  }
  if (str.startsWith("/items/")) {
    return { itemHrid: str, enhancementLevel: 0, fromCurrentEquipment: false };
  }
  return null;
}

function getItemDetailLookup(state, initClientData, itemHrid) {
  if (!itemHrid) return null;
  const fromState = state?.itemDetailDict instanceof Map ? state.itemDetailDict.get(itemHrid) : state?.itemDetailDict?.[itemHrid];
  if (fromState) return fromState;
  const fromClient = initClientData?.itemDetailMap instanceof Map ? initClientData.itemDetailMap.get(itemHrid) : initClientData?.itemDetailMap?.[itemHrid];
  return fromClient || null;
}

function resolveItemEnhancementLevel(entry, loadout, maxEnhByItem) {
  if (!entry) return 0;
  const baseEnh = Math.max(0, Math.floor(readFiniteNum(entry.enhancementLevel) ?? 0));
  if (entry.fromCurrentEquipment || loadout?.useExactEnhancement) return baseEnh;
  const highest = maxEnhByItem instanceof Map
    ? readFiniteNum(maxEnhByItem.get(entry.itemHrid))
    : (maxEnhByItem && typeof maxEnhByItem === "object" ? readFiniteNum(maxEnhByItem[entry.itemHrid]) : null);
  return highest !== null ? Math.max(0, Math.floor(highest)) : baseEnh;
}

function getEnhancementMultiplier(initClientData, lv) {
  const level = Math.max(0, Math.floor(readFiniteNum(lv) ?? 0));
  const tbl = initClientData?.enhancementLevelTotalBonusMultiplierTable;
  if (tbl && Object.hasOwn(tbl, level) && Number.isFinite(Number(tbl[level]))) return Number(tbl[level]);
  return level;
}

function iterContainerEntries(container) {
  if (!container) return [];
  if (container instanceof Map) return Array.from(container.entries());
  if (Array.isArray(container)) return container.map((v, i) => [String(i), v]);
  if (typeof container === "object") return Object.entries(container);
  return [];
}

function isCharacterTalismanEquipped(t) {
  if (!t || typeof t !== "object") return false;
  if (typeof t.isEquipped === "boolean") return t.isEquipped;
  const slotIdx = readFiniteNum(t.slotIndex) ?? readFiniteNum(t.talismanSlotIndex);
  if (slotIdx !== null) return slotIdx > 0;
  if (typeof t.itemLocationHrid === "string" && t.itemLocationHrid && t.itemLocationHrid !== "/item_locations/inventory") return true;
  return false;
}

function resolveBeltTalismanConfig(loadout, state, initClientData, maxEnhByItem) {
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  let beltEntry = null;
  const wearableTalismans = [];
  if (loadout?.wearableMap) {
    for (const [slotKey, rawRef] of iterContainerEntries(loadout.wearableMap)) {
      const parsed = parseLoadoutItemRef(rawRef);
      if (!parsed) continue;
      const eq = getItemDetailLookup(state, initClientData, parsed.itemHrid)?.equipmentDetail;
      if (eq?.type === "/equipment_types/talisman") {
        wearableTalismans.push({ entry: parsed, slotIdx: null, oneBased: true });
        continue;
      }
      const hasBeltSlots =
        (readFiniteNum(eq?.combatStats?.talismanSlots) ?? 0) > 0 ||
        (readFiniteNum(eq?.noncombatStats?.talismanSlots) ?? 0) > 0 ||
        (readFiniteNum(eq?.talismanSlots) ?? 0) > 0;
      if (!beltEntry && (slotKey === "/item_locations/belt" || eq?.type === "/equipment_types/belt" || hasBeltSlots)) {
        beltEntry = parsed;
      }
    }
  } else if (state) {
    const locMap = state.characterItemByLocationMap;
    const rawBelt = locMap instanceof Map ? locMap.get("/item_locations/belt") : locMap?.["/item_locations/belt"];
    if (rawBelt?.itemHrid && !(readFiniteNum(rawBelt.count) !== null && Number(rawBelt.count) <= 0)) {
      beltEntry = {
        itemHrid: String(rawBelt.itemHrid),
        enhancementLevel: Math.max(0, Math.floor(readFiniteNum(rawBelt.enhancementLevel) ?? 0)),
        fromCurrentEquipment: true,
      };
    }
  }

  let talismanSlots = 0;
  let talismanPower = 0;
  if (beltEntry) {
    const eq = getItemDetailLookup(state, initClientData, beltEntry.itemHrid)?.equipmentDetail;
    if (eq) {
      const lv = resolveItemEnhancementLevel(beltEntry, loadout, maxEnhByItem);
      const mult = getEnhancementMultiplier(initClientData, lv);
      const rawSlots =
        readFiniteNum(eq.combatStats?.talismanSlots) ??
        readFiniteNum(eq.noncombatStats?.talismanSlots) ??
        readFiniteNum(eq.talismanSlots) ??
        0;
      talismanSlots = Math.max(0, Math.trunc(rawSlots));

      const hasNestedPower = eq.combatStats?.talismanPower != null || eq.noncombatStats?.talismanPower != null;
      const basePower = hasNestedPower
        ? num(eq.combatStats?.talismanPower) + num(eq.noncombatStats?.talismanPower)
        : num(eq.talismanPower);
      const hasNestedEnhPower = eq.combatEnhancementBonuses?.talismanPower != null || eq.noncombatEnhancementBonuses?.talismanPower != null;
      const enhPower = hasNestedEnhPower
        ? num(eq.combatEnhancementBonuses?.talismanPower) + num(eq.noncombatEnhancementBonuses?.talismanPower)
        : num(eq.enhancementBonuses?.talismanPower);
      talismanPower = Math.max(0, basePower + enhPower * mult);
    }
  }

  return { talismanSlots, talismanPower, wearableTalismans };
}

function resolveLoadoutTalismanEntries(loadout, state, initClientData, maxEnhByItem) {
  const { talismanSlots, talismanPower, wearableTalismans } = resolveBeltTalismanConfig(
    loadout,
    state,
    initClientData,
    maxEnhByItem
  );
  if (talismanSlots <= 0) {
    return { talismanSlots: 0, talismanPower, entries: [] };
  }

  const charTalismanLookup = new Map();
  const charTalismans = [];
  for (const [k, t] of iterContainerEntries(state?.characterTalismanMap)) {
    if (!t || typeof t !== "object") continue;
    charTalismans.push(t);
    charTalismanLookup.set(String(k), t);
    if (t.id != null) charTalismanLookup.set(String(t.id), t);
    if (typeof t.itemHash === "string" && t.itemHash) charTalismanLookup.set(t.itemHash, t);
    if (typeof t.talismanHash === "string" && t.talismanHash) charTalismanLookup.set(t.talismanHash, t);
    if (typeof t.talismanHrid === "string" && t.talismanHrid) charTalismanLookup.set(t.talismanHrid, t);
    if (typeof t.itemHrid === "string" && t.itemHrid) charTalismanLookup.set(t.itemHrid, t);
  }

  const rawEntries = [...wearableTalismans];
  let hasExplicitLoadoutTalismans = false;
  if (loadout && typeof loadout === "object") {
    const idMapSource = loadout.talismanIdMap;
    const legacyMapSource = loadout.talismanMap ?? loadout.talismanItemHashMap;
    const arrSource = Array.isArray(loadout.talismans)
      ? loadout.talismans
      : Array.isArray(loadout.talismanItemHrids)
        ? loadout.talismanItemHrids
        : Array.isArray(loadout.talismanIds)
          ? loadout.talismanIds
          : null;

    if (idMapSource && typeof idMapSource === "object") {
      const mapEntries = iterContainerEntries(idMapSource);
      if (mapEntries.length > 0) {
        hasExplicitLoadoutTalismans = true;
        mapEntries.sort((a, b) => (readFiniteNum(a[0]) ?? 999) - (readFiniteNum(b[0]) ?? 999));
        for (const [slotKey, val] of mapEntries) {
          if (val == null || val === "" || val === 0 || val === "0") continue;
          const slotIdx = /^\d+$/.test(String(slotKey)) ? Number(slotKey) : null;
          rawEntries.push({ entry: val, slotIdx, oneBased: true });
        }
      }
    } else if (legacyMapSource && typeof legacyMapSource === "object") {
      const mapEntries = iterContainerEntries(legacyMapSource);
      if (mapEntries.length > 0) {
        hasExplicitLoadoutTalismans = true;
        const isZeroBased = mapEntries.some(
          ([k, v]) => String(k) === "0" || (v && typeof v === "object" && readFiniteNum(v.slotIndex) === 0)
        );
        mapEntries.sort((a, b) => (readFiniteNum(a[0]) ?? 999) - (readFiniteNum(b[0]) ?? 999));
        for (const [slotKey, val] of mapEntries) {
          if (val == null || val === "" || val === 0 || val === "0") continue;
          const slotIdx = /^\d+$/.test(String(slotKey)) ? Number(slotKey) : null;
          rawEntries.push({ entry: val, slotIdx, oneBased: !isZeroBased });
        }
      }
    } else if (arrSource) {
      hasExplicitLoadoutTalismans = true;
      for (const val of arrSource) {
        if (val == null || val === "" || val === 0 || val === "0") continue;
        rawEntries.push({ entry: val, slotIdx: null, oneBased: true });
      }
    }
  }

  if (!hasExplicitLoadoutTalismans && rawEntries.length === 0 && charTalismans.length > 0) {
    const equipped = charTalismans
      .filter((t) => isCharacterTalismanEquipped(t))
      .sort((a, b) => (readFiniteNum(a.slotIndex) ?? readFiniteNum(a.talismanSlotIndex) ?? 999) - (readFiniteNum(b.slotIndex) ?? readFiniteNum(b.talismanSlotIndex) ?? 999));
    for (const t of equipped) {
      const tSlot = readFiniteNum(t.slotIndex) ?? readFiniteNum(t.talismanSlotIndex);
      const isZeroBasedLegacy = t.isEquipped === true && tSlot === 0;
      rawEntries.push({ entry: t, slotIdx: tSlot, oneBased: !isZeroBasedLegacy });
    }
  }

  const entries = [];
  for (const item of rawEntries) {
    if (entries.length >= talismanSlots) break;
    let tal = item.entry;
    if (typeof tal === "number" || typeof tal === "string") {
      const lookedUp = charTalismanLookup.get(String(tal));
      tal = lookedUp || parseLoadoutItemRef(tal);
    } else if (tal && typeof tal === "object" && !tal.modifiers && !tal.talismanModifiers && !tal.modifierMap) {
      const lookupKey =
        tal.id != null
          ? String(tal.id)
          : tal.talismanId != null
            ? String(tal.talismanId)
            : typeof tal.itemHash === "string"
              ? tal.itemHash
              : "";
      const lookedUp = lookupKey ? charTalismanLookup.get(lookupKey) : null;
      if (lookedUp) tal = { ...lookedUp, ...tal };
    }
    if (!tal || typeof tal !== "object") continue;

    // Prefer loadout slot index over talisman's current character slotIndex when explicitly slotted
    const slotIdx = item.slotIdx ?? readFiniteNum(tal.slotIndex) ?? readFiniteNum(tal.talismanSlotIndex);
    if (slotIdx !== null) {
      if (item.oneBased) {
        if (slotIdx < 1 || slotIdx > talismanSlots) continue;
      } else {
        if (slotIdx < 0 || slotIdx >= talismanSlots) continue;
      }
    }
    const dtoSlotIndex =
      slotIdx !== null
        ? item.oneBased
          ? Math.trunc(slotIdx)
          : Math.trunc(slotIdx) + 1
        : entries.length + 1;

    entries.push({ tal, slotIndex: dtoSlotIndex });
  }

  return { talismanSlots, talismanPower, entries };
}

export function resolveLoadoutSlottedTalismans(loadout, state, initClientData, maxEnhByItem) {
  const { entries } = resolveLoadoutTalismanEntries(loadout, state, initClientData, maxEnhByItem);
  const slotted = [];
  for (const { tal, slotIndex } of entries) {
    const rawMods = Array.isArray(tal.modifiers)
      ? tal.modifiers
      : Array.isArray(tal.talismanModifiers)
        ? tal.talismanModifiers
        : [];
    const modifiers = [];
    for (const mod of rawMods) {
      if (!mod || typeof mod !== "object") continue;
      const hrid =
        (typeof mod.hrid === "string" && mod.hrid) ||
        (typeof mod.talismanModifierHrid === "string" && mod.talismanModifierHrid) ||
        (typeof mod.modifierHrid === "string" && mod.modifierHrid) ||
        "";
      const grade = readFiniteNum(mod.grade);
      if (!hrid || grade === null || grade < 1) continue;
      modifiers.push({ hrid, grade: Math.trunc(grade) });
    }
    slotted.push({
      talismanTypeHrid: typeof tal.talismanTypeHrid === "string" ? tal.talismanTypeHrid : "",
      modifiers,
      slotIndex,
    });
  }
  return slotted;
}

export function applyLoadoutTalismanBonuses(totals, loadout, state, initClientData, maxEnhByItem) {
  if (!totals || typeof totals !== "object") {
    return { talismanSlots: 0, talismanPower: 0, activeCount: 0 };
  }
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const { talismanSlots, talismanPower, entries } = resolveLoadoutTalismanEntries(
    loadout,
    state,
    initClientData,
    maxEnhByItem
  );
  if (talismanSlots <= 0) {
    return { talismanSlots: 0, talismanPower, activeCount: 0 };
  }

  const scale = 1 + talismanPower;
  const modDetailMap = initClientData?.talismanModifierDetailMap || {};
  const specialModsByHrid = new Map();
  let activeCount = 0;

  const resolveModifierKeys = (rawKey, detail) => {
    if (Array.isArray(detail?.keys) && detail.keys.length > 0) {
      return detail.keys.map((k) => normalizeTalismanStatKey(k, null)).filter(Boolean);
    }
    const single = normalizeTalismanStatKey(rawKey, detail);
    return single ? [single] : [];
  };

  const resolveModifierValue = (mod, detail) => {
    if (mod && typeof mod === "object") {
      const grade = readFiniteNum(mod.grade);
      if (grade !== null && Array.isArray(detail?.gradeValues)) {
        const idx = Math.trunc(grade) - 1;
        if (idx >= 0 && idx < detail.gradeValues.length) {
          const gv = readFiniteNum(detail.gradeValues[idx]);
          if (gv !== null) return gv;
        }
      }
      return (
        readFiniteNum(mod.value) ??
        readFiniteNum(mod.amount) ??
        readFiniteNum(mod.ratioBoost) ??
        readFiniteNum(mod.flatBoost) ??
        readFiniteNum(detail?.baseValue) ??
        readFiniteNum(detail?.value) ??
        readFiniteNum(detail?.ratioBoost) ??
        readFiniteNum(detail?.flatBoost) ??
        0
      );
    }
    return readFiniteNum(mod) ?? readFiniteNum(detail?.baseValue) ?? 0;
  };

  const applyModifierList = (rawMods) => {
    if (!rawMods) return;
    const seenHrids = new Set();
    if (Array.isArray(rawMods)) {
      for (const mod of rawMods) {
        if (!mod || typeof mod !== "object") continue;
        const rawKey =
          (typeof mod.hrid === "string" && mod.hrid) ||
          (typeof mod.talismanModifierHrid === "string" && mod.talismanModifierHrid) ||
          (typeof mod.modifierHrid === "string" && mod.modifierHrid) ||
          (typeof mod.typeHrid === "string" && mod.typeHrid) ||
          (typeof mod.statHrid === "string" && mod.statHrid) ||
          (typeof mod.stat === "string" && mod.stat) ||
          (typeof mod.key === "string" && mod.key) ||
          (typeof mod.name === "string" && mod.name) ||
          "";
        if (!rawKey || seenHrids.has(rawKey)) continue;
        seenHrids.add(rawKey);
        const detail = modDetailMap[rawKey] || null;
        const val = resolveModifierValue(mod, detail);
        const keys = resolveModifierKeys(rawKey, detail);
        if (keys.length === 0 || val === 0) continue;
        if (detail?.groupHrid === "/talisman_modifier_groups/special") {
          const grade = readFiniteNum(mod.grade) ?? 0;
          const prev = specialModsByHrid.get(rawKey);
          if (!prev || grade > prev.grade || (grade === prev.grade && val > prev.val)) {
            specialModsByHrid.set(rawKey, { grade, val, keys });
          }
          continue;
        }
        for (const statKey of keys) {
          totals[statKey] = num(totals[statKey]) + val * scale;
        }
      }
      return;
    }
    if (typeof rawMods === "object") {
      for (const [rawKey, rawVal] of Object.entries(rawMods)) {
        if (!rawKey || seenHrids.has(rawKey)) continue;
        seenHrids.add(rawKey);
        const detail = modDetailMap[rawKey] || null;
        const val = resolveModifierValue(rawVal, detail);
        const keys = resolveModifierKeys(rawKey, detail);
        if (keys.length === 0 || val === 0) continue;
        if (detail?.groupHrid === "/talisman_modifier_groups/special") {
          const grade = rawVal && typeof rawVal === "object" ? (readFiniteNum(rawVal.grade) ?? 0) : 0;
          const prev = specialModsByHrid.get(rawKey);
          if (!prev || grade > prev.grade || (grade === prev.grade && val > prev.val)) {
            specialModsByHrid.set(rawKey, { grade, val, keys });
          }
          continue;
        }
        for (const statKey of keys) {
          totals[statKey] = num(totals[statKey]) + val * scale;
        }
      }
    }
  };

  for (const { tal } of entries) {
    if (tal.talismanTypeHrid && tal.talismanTypeHrid !== "/talisman_types/skilling") continue;
    activeCount += 1;
    applyModifierList(tal.modifiers ?? tal.talismanModifiers ?? tal.modifierMap);

    const itemHrid = typeof tal.itemHrid === "string" ? tal.itemHrid : (typeof tal.talismanHrid === "string" ? tal.talismanHrid : "");
    if (itemHrid) {
      const detail = getItemDetailLookup(state, initClientData, itemHrid);
      const td = detail?.talismanDetail;
      const eq = detail?.equipmentDetail;
      const lv = resolveItemEnhancementLevel(tal, loadout, maxEnhByItem);
      const mult = getEnhancementMultiplier(initClientData, lv);
      if (td?.modifiers) applyModifierList(td.modifiers);
      const statsSrc = eq?.type === "/equipment_types/talisman" && eq.noncombatStats ? eq.noncombatStats : td?.noncombatStats;
      const enhSrc = eq?.type === "/equipment_types/talisman" && eq.noncombatEnhancementBonuses ? eq.noncombatEnhancementBonuses : td?.noncombatEnhancementBonuses;
      for (const [k, v] of Object.entries(statsSrc || {})) {
        if (Number.isFinite(Number(v))) totals[k] = num(totals[k]) + Number(v) * scale;
      }
      for (const [k, v] of Object.entries(enhSrc || {})) {
        if (Number.isFinite(Number(v))) totals[k] = num(totals[k]) + Number(v) * mult * scale;
      }
    }
  }

  for (const spec of specialModsByHrid.values()) {
    for (const statKey of spec.keys) {
      totals[statKey] = num(totals[statKey]) + spec.val * scale;
    }
  }

  return { talismanSlots, talismanPower, activeCount };
}

export function buildSkillingLoadoutBuffs(totals, skillId) {
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const src = totals && typeof totals === "object" ? totals : {};
  const buffs = [];
  const pushBuff = (typeHrid, val, isRatio) => {
    const n = num(val);
    if (typeHrid && n !== 0) {
      buffs.push({
        typeHrid,
        flatBoost: isRatio ? 0 : n,
        flatBoostLevelBonus: 0,
        ratioBoost: isRatio ? n : 0,
        ratioBoostLevelBonus: 0,
      });
    }
  };
  if (skillId) {
    pushBuff(`/buff_types/${skillId}_level`, num(src[`${skillId}Level`]) + num(src.skillingLevel), false);
    pushBuff(`/buff_types/${skillId}_success`, src[`${skillId}Success`], true);
  }
  pushBuff("/buff_types/action_speed", num(skillId ? src[`${skillId}Speed`] : 0) + num(src.skillingSpeed), false);
  pushBuff("/buff_types/efficiency", num(skillId ? src[`${skillId}Efficiency`] : 0) + num(src.skillingEfficiency), false);
  pushBuff("/buff_types/gathering", src.gatheringQuantity, false);
  pushBuff("/buff_types/success_rate", extractEquipmentChallengeSuccess(src, skillId), true);
  pushBuff("/buff_types/labyrinth_double_progress", extractEquipmentDoubleProgress(src, skillId), false);
  pushBuff("/buff_types/wisdom", num(src.wisdom) + num(src.skillingExperience), true);
  pushBuff(
    "/buff_types/action_experience",
    num(skillId ? src[`${skillId}Experience`] : 0) + num(src.actionExperience) + num(skillId ? src[`${skillId}ActionExperience`] : 0),
    true
  );
  return buffs;
}

export function evaluateSkillingBuffMetrics(skillId, buffs) {
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const m = {
    skillLevelBonus: 0,
    efficiencyBonus: 0,
    actionSpeedBonus: 0,
    successBonus: 0,
    experienceBonus: 0,
    genericExperienceBonus: 0,
    skillingExperienceBonus: 0,
    skillExperienceBonus: 0,
    crateDoubleProgressBonus: 0,
    gatheringBonus: 0,
  };
  const lvlType = `/buff_types/${skillId}_level`;
  const succType = `/buff_types/${skillId}_success`;
  const expType = `/buff_types/${skillId}_experience`;
  const dblType = `/buff_types/${skillId}_challenge_double_progress`;
  const isGatherOrGourmet = (type) => {
    if (type === "/buff_types/gathering") return skillId === "milking" || skillId === "foraging" || skillId === "woodcutting";
    if (type === "/buff_types/gourmet") return skillId === "cooking" || skillId === "brewing";
    return false;
  };
  for (const buff of Array.isArray(buffs) ? buffs : []) {
    const type = buff?.typeHrid;
    if (!type) continue;
    const amt =
      num(buff.flatBoost) +
      num(buff.flatBoostLevelBonus) +
      num(buff.ratioBoost) +
      num(buff.ratioBoostLevelBonus);
    if (!Number.isFinite(amt) || amt === 0) continue;
    if (type === lvlType) m.skillLevelBonus += amt;
    else if (type === "/buff_types/efficiency") m.efficiencyBonus += amt;
    else if (type === "/buff_types/action_speed") m.actionSpeedBonus += amt;
    else if (
      type === "/buff_types/labyrinth_double_progress" ||
      type === "/buff_types/skilling_challenge_double_progress" ||
      type === dblType ||
      type === "/buff_types/double_progress"
    ) m.crateDoubleProgressBonus += amt;
    else if (type === "/buff_types/experience" || type === "/buff_types/wisdom") {
      m.experienceBonus += amt;
      m.genericExperienceBonus += amt;
    } else if (type === "/buff_types/skilling_experience") {
      m.experienceBonus += amt;
      m.skillingExperienceBonus += amt;
    } else if (type === expType || type === "/buff_types/action_experience") {
      m.experienceBonus += amt;
      m.skillExperienceBonus += amt;
    } else if (isGatherOrGourmet(type)) m.gatheringBonus += amt;
    else if (
      type === "/buff_types/success_rate" ||
      type === succType ||
      type === `/buff_types/${skillId}_challenge_success` ||
      type === "/buff_types/skilling_challenge_success" ||
      type === "/buff_types/challenge_success"
    ) m.successBonus += amt;
  }
  return m;
}

export function computeFloorExitRewards(floor) {
  const f = Math.max(1, Math.floor(Number.isFinite(floor) ? Number(floor) : 1));
  const tokens = f >= 6 ? 5 * f + (5 * (f - 5) * (f - 4)) / 2 : 5 * f;
  const box = f >= 4 ? (f - 3) / 2 : 0;
  const refiningChests = f >= 6 ? 1 + (f - 6) / 5 : 0;
  return { floor: f, tokens, skillingBoxes: box, combatBoxes: box, refiningChests };
}

export function createLabyrinthEngine(adapters) {
    "use strict";

  const ROOM_DURATION_SECONDS = 120;
  const ROOM_ENTRY_SECONDS = 1;
  const BASE_ACTION_SECONDS = 10;
  const BASE_ENHANCING_ACTION_SECONDS = 8;
  const LABYRINTH_COMBAT_ROOM_TYPE = "/labyrinth_room_types/combat";
  const LABYRINTH_SKILLING_ROOM_TYPE = "/labyrinth_room_types/skilling";
  const LABYRINTH_TREASURE_ROOM_TYPE = "/labyrinth_room_types/treasure";
  const LABYRINTH_DESCEND_ROOM_TYPE = "/labyrinth_room_types/descend";
  const DEFAULT_COMBAT_SIM_TRIALS = 100;
  const DEFAULT_AUTOMATION_COMBAT_SIM_TRIALS = 500;
  const DEFAULT_AUTOMATION_TARGET_WIN_RATE = 70;
  const MIN_COMBAT_SIM_TRIALS = 1;
  const MAX_COMBAT_SIM_TRIALS = 2000;
  const COMBAT_SIM_TRIALS_STORAGE_KEY = "mwi_lab_clear_rate_combat_trials";
  const AUTOMATION_COMBAT_SIM_TRIALS_STORAGE_KEY = "mwi_lab_auto_combat_trials";
  const AUTOMATION_TARGET_WIN_RATE_STORAGE_KEY = "mwi_lab_auto_target_win_rate";
  const COMBAT_SIM_CACHE_LIMIT = 500;
  const COMBAT_ONE_SECOND_NS = 1e9;
  const COMBAT_SLOT_COUNT = 5;
  const ABILITY_ZH_BY_TAIL = {
    critical_aura: "暴击光环", elusiveness: "闪避", rain_of_arrows: "箭雨",
    penetrating_shot: "贯穿射击", steady_shot: "稳定射击", precision: "精确",
    flame_arrow: "烈焰箭", silencing_shot: "沉默之箭", aqua_arrow: "流水箭",
    quick_shot: "快速射击", mystic_aura: "元素光环", elemental_affinity: "元素增幅",
    frost_surge: "冰霜爆裂", mana_spring: "法力喷泉", water_strike: "流水冲击",
    firestorm: "火焰风暴", smoke_burst: "烟爆灭影", fireball: "火球",
    guardian_aura: "守护光环", toxic_pollen: "剧毒粉尘", natures_veil: "自然菌幕",
    life_drain: "生命吸取", entangle: "缠绕", fierce_aura: "物理光环",
    berserk: "狂暴", impale: "透骨之刺", puncture: "破甲之刺",
    penetrating_strike: "贯心之刺", cleave: "分裂斩", maim: "血刃斩",
    crippling_slash: "致残斩", toughness: "坚韧", sweep: "重扫",
    stunning_blow: "重锤", fracturing_impact: "碎裂冲击", speed_aura: "速度光环",
    frenzy: "狂速",
  };
  const MONSTER_ZH_BY_TAIL = {
    shadow_archer: "暗影弓手", pyre_hunter: "火焰猎手", frost_sniper: "霜冻狙击手", siren: "海妖",
    salamander: "火蜥蜴", dryad: "树精", giant_scorpion: "巨蝎", giant_mantis: "巨螳螂",
    cyclops: "独眼巨人", mimic: "宝箱怪",
  };
  const COMBAT_SKILL_KEYS = ["stamina", "intelligence", "attack", "melee", "defense", "ranged", "magic"];

  // Core DOM IDs & root cleanup classes (preserved verbatim)
  const STYLE_ID = "mwi-lab-clear-rate-style";
  const CONTROL_ID = "mwi-lab-clear-rate-control";
  const PREVIEW_TOOLTIP_ID = "mwi-lab-clear-rate-preview";
  const ROOM_LOG_FLOAT_ID = "mwi-lab-room-log-floating";
  const LIVE_ACTION_RATE_ID = "mwi-lab-live-action-rate";
  const AUTOMATION_ESTIMATE_CONTROL_ID = "mwi-lab-auto-estimate-control";
  const BADGE_CLASS = "mwi-lab-clear-rate-badge";
  const CTRL_CLS = "mwi-lab-clear-rate-control";
  const LOG_CLS = "mwi-lab-room-log-floating";
  const AUTO_CLS = "mwi-lab-auto-estimate-control";
  const TIP_CLS = "mwi-lab-clear-rate-preview";
  const AUTO_TABLE_CLASSES = [
    "mwi-lab-auto-floor-header", "mwi-lab-auto-floor-cell",
    "mwi-lab-auto-estimate-header", "mwi-lab-auto-estimate-cell",
    "mwi-lab-auto-recommend-header", "mwi-lab-auto-recommend-cell",
  ];
  const ROOM_LOG_STORAGE_KEY = "mwi_lab_skilling_room_logs_v1";
  const ROOM_LOG_POSITION_STORAGE_KEY = "mwi_lab_skilling_room_logs_position_v1";
  const ROOM_LOG_MAX_SESSIONS = 30;
  const AUTOMATION_RECOMMEND_COMBAT_TRIALS = Math.max(MIN_COMBAT_SIM_TRIALS, Math.min(MAX_COMBAT_SIM_TRIALS, Math.floor(3600 / ROOM_DURATION_SECONDS)));
  const LABYRINTH_UPGRADE_LEVELS_STORAGE_KEY = "mwi_labyrinth_upgrade_levels_v1";
  const LABYRINTH_UPGRADE_INFO_FIELDS = [
    ["/labyrinth_upgrades/skill_action_speed", "labyrinthSkillActionSpeedLevel"],
    ["/labyrinth_upgrades/skilling_efficiency", "labyrinthSkillingEfficiencyLevel"],
    ["/labyrinth_upgrades/skilling_success", "labyrinthSkillingSuccessLevel"],
    ["/labyrinth_upgrades/skilling_double_progress", "labyrinthSkillingDoubleProgressLevel"],
    ["/labyrinth_upgrades/combat_damage", "labyrinthCombatDamageLevel"],
    ["/labyrinth_upgrades/attack_speed", "labyrinthAttackSpeedLevel"],
    ["/labyrinth_upgrades/cast_speed", "labyrinthCastSpeedLevel"],
    ["/labyrinth_upgrades/critical_rate", "labyrinthCriticalRateLevel"],
    ["/labyrinth_upgrades/labyrinth_experience", "labyrinthExperienceLevel"],
  ];
  const LABYRINTH_UPGRADE_KEYS = LABYRINTH_UPGRADE_INFO_FIELDS.map(([k]) => k);
  const LABYRINTH_SKILL_DEFS = [
    ["milking", "挤奶", "Milking"], ["foraging", "采摘", "Foraging"], ["woodcutting", "伐木", "Woodcutting"],
    ["cheesesmithing", "奶酪锻造", "Cheesesmithing"], ["crafting", "制作", "Crafting"], ["tailoring", "缝纫", "Tailoring"],
    ["cooking", "烹饪", "Cooking"], ["brewing", "冲泡", "Brewing"], ["alchemy", "炼金", "Alchemy"], ["enhancing", "强化", "Enhancing"],
  ];
  const LABYRINTH_AUTOMATION_SKILL_ROOM_TYPES = LABYRINTH_SKILL_DEFS.map(([key]) => ({ key, skillHrid: `/skills/${key}` }));
  const LABYRINTH_AUTOMATION_COMBAT_ROOM_TYPES = Object.keys(MONSTER_ZH_BY_TAIL).map((key) => ({ key, monsterHrid: `/monsters/${key}` }));
  const LABYRINTH_SKILL_NAME_BY_KEY = Object.fromEntries(LABYRINTH_SKILL_DEFS.map(([k, zh, en]) => [k, { zh, en }]));
  const LABYRINTH_LOAN_SEAL_EFFECTS = [
    ["seal_of_efficiency", "efficiency", 0.14, "flat", false],
    ["seal_of_action_speed", "action_speed", 0.15, "flat", false],
    ["seal_of_gourmet", "gourmet", 0.1, "flat", false],
    ["seal_of_gathering", "gathering", 0.18, "flat", false],
    ["seal_of_damage", "damage", 0.08, "ratio", true],
    ["seal_of_attack_speed", "attack_speed", 0.15, "ratio", true],
    ["seal_of_cast_speed", "cast_speed", 0.15, "flat", true],
    ["seal_of_critical_rate", "critical_rate", 0.1, "flat", true],
  ].map(([item, buff, amount, boostMode, isCombat]) => ({
    itemHrid: `/items/${item}`,
    buffTypeHrid: `/buff_types/${buff}`,
    amount,
    boostMode,
    isCombat,
  }));
  const SEAL_ZH_BY_TAIL = {
    seal_of_gathering: "卷轴·采集", seal_of_gourmet: "卷轴·美食", seal_of_processing: "卷轴·加工",
    seal_of_efficiency: "卷轴·效率", seal_of_action_speed: "卷轴·行动速度", seal_of_combat_drop: "卷轴·战利品",
    seal_of_attack_speed: "卷轴·攻击速度", seal_of_cast_speed: "卷轴·施法速度", seal_of_damage: "卷轴·伤害",
    seal_of_critical_rate: "卷轴·暴击率", seal_of_wisdom: "卷轴·智慧", seal_of_rare_find: "卷轴·稀有掉落",
  };
  const SIMULATOR_BRIDGE_URL_STORAGE_KEY = "mwi_lab_simulator_bridge_url";
  const ETA_INFINITE_TEXT = "999+";
  const UI_LANGUAGE_STORAGE_KEY = "i18nextLng";
  const UI_TEXT_PAIRS = {
    pending: ["Pending", "待计算"],
    tokenExpected: ["Token Expected", "代币期望"],
    experiencePerRoom: ["EXP / Room", "每场经验"],
    experiencePerHour: ["EXP / Hour", "每小时经验"],
    skillingBoxExpected: ["Skilling Box Expected", "生活紫盒期望"],
    combatBoxExpected: ["Combat Box Expected", "战斗紫盒期望"],
    refiningChestExpected: ["Refining Chest Expected", "精炼宝箱期望"],
    skillingRoomPreview: ["Skilling Room Preview", "生活房间预览"],
    combatRoomPreview: ["Combat Room Preview", "战斗房间预览"],
    treasureRoomPreview: ["Treasure Room Preview", "宝箱房间预览"],
    floorExitPreview: ["Floor Exit Preview", "楼层出口预览"],
    roomPreview: ["Room Preview", "房间预览"],
    styleStab: ["Stab", "刺击"],
    styleSlash: ["Slash", "斩击"],
    styleSmash: ["Smash", "钝击"],
    styleRanged: ["Ranged", "远程"],
    styleMagic: ["Magic", "魔法"],
    unknown: ["Unknown", "未知"],
    accuracySuffix: ["Accuracy", "精准度"],
    damageSuffix: ["Damage", "伤害"],
    evasionSuffix: ["Evasion", "闪避"],
    water: ["Water", "水系"],
    nature: ["Nature", "自然系"],
    fire: ["Fire", "火系"],
    physical: ["Physical", "物理"],
    waterResistance: ["Water Resistance", "水系抗性"],
    natureResistance: ["Nature Resistance", "自然系抗性"],
    fireResistance: ["Fire Resistance", "火系抗性"],
    armor: ["Armor", "护甲"],
    failureDefense: ["Insufficient Defense", "防御不足"],
    failureDamage: ["Insufficient Damage", "伤害不足"],
    targetEnhancement: ["Target Enhancement", "目标强化"],
    successRate: ["Success Rate", "成功率"],
    doubleProgress: ["Double Progress", "双倍进度"],
    twoMinuteActions: ["Actions in 2m", "2分钟次数"],
    actionDuration: ["Action Duration", "单次时长"],
    needSpeedForOneMoreAction: ["Speed for +1 Action", "多1次行动需速度"],
    workPower: ["Work Power", "工作能力"],
    needEfficiencyForOneLessProgress: ["Efficiency for -1 Progress", "减1次进度需效率"],
    nextLevelClearChance: ["Next Level Clear %", "等级提升胜率"],
    efficiencyTierClearChance: ["Efficiency Tier Clear %", "效率升档胜率"],
    speedTierClearChance: ["Speed Tier Clear %", "速度升档胜率"],
    nextSkillingSuccessClearChance: ["Next Skilling Success Clear %", "下一级专业成功率胜率"],
    nextSkillingDoubleProgressClearChance: ["Next Double Progress Clear %", "下一级专业双倍进度胜率"],
    alreadyOptimal: ["Already Optimal", "已最优"],
    combatStyle: ["Combat Style", "战斗风格"],
    damageType: ["Damage Type", "伤害类型"],
    attackInterval: ["Attack Interval", "攻击间隔"],
    castSpeed: ["Cast Speed", "施法速度"],
    maxHp: ["Max HP", "最大HP"],
    operation: ["Action", "操作"],
    rightClickOpenSimulator: ["Right-click to open simulator", "右键打开模拟器"],
    failureReason: ["Failure Reason", "失败原因"],
    accuracyDefault: ["Accuracy", "精准度"],
    damageDefault: ["Damage", "伤害"],
    evasionDefault: ["Evasion", "闪避"],
    mitigationDefault: ["Armor", "护甲"],
    automationPreview: ["Automation Preview", "自动化预览"],
    status: ["Status", "状态"],
    level: ["Level", "等级"],
    maxFloor: ["Max Floor", "最高层数"],
    chanceEta: ["Chance / ETA", "胜率/耗时"],
    targetWinRate: ["Target Win %", "目标胜率"],
    recommendDelta: ["Recommend Level", "推荐等级"],
    recommendSettingLevel: ["Recommend Setting Level", "推荐设置等级"],
    skipLevel: ["Skip Level", "跳过等级"],
    skipLevelLong: ["Skip if above level", "跳过如果高出等级"],
    combatTrials: ["Combat Trials", "战斗次数"],
    calcChance: ["Calculate", "计算胜率"],
    calculating: ["Calculating...", "计算中..."],
    calcMaze: ["Calculate Labyrinth", "计算迷宫"],
    automationListNotFound: ["Automation list not found", "未识别到自动化列表"],
    noCalculableRooms: ["No calculable rooms", "无可计算房间"],
    missingClientData: ["Missing client data", "缺少客户端数据"],
    preparing: ["Preparing...", "准备中..."],
    calculatingProgressFmt: ["Calculating {current}/{total}", "计算中 {current}/{total}"],
    skipRoom: ["Skip Room", "跳过房间"],
    calcFailed: ["Calculation failed", "计算失败"],
    calcDone: ["Calculation complete", "计算完成"],
    loanNoOptions: ["No usable scrolls", "没有可用卷轴"],
    loanAlreadyActive: ["Active", "已生效"],
    loanCannotApply: ["No effect data", "无效果数据"],
    roomLog: ["Logs", "日志"],
    roomLogTitleFmt: ["Room Logs (Last {count})", "房间日志（最近{count}场）"],
    roomLogEmpty: ["No logs yet", "暂无日志"],
    roomLogIncomplete: ["Incomplete", "不完整"],
    roomLogModeCombat: ["Combat", "战斗"],
    roomLogActionGap: ["Missed action records", "行动记录缺失"],
    roomLogComingSoon: ["Coming Soon", "敬请期待"],
    roomLogRateFmt: ["Success {success}% / Double {double}%", "成功率 {success}% / 双倍 {double}%"],
    roomLogWorkFmt: ["Work {value}", "工作能力 {value}"],
    roomLogExpFmt: ["EXP {value}", "经验 {value}"],
    roomLogProgressFmt: ["Progress {current}% / {target}%", "进度 {current}% / {target}%"],
    roomLogEnhFmt: ["Enh +{current}/+{target}", "强化 +{current}/+{target}"],
    roomLogDurationFmt: ["{seconds}s", "持续{seconds}秒"],
    roomLogClear: ["Clear", "清理"],
    roomLogClose: ["Close", "关闭"],
    skippedRooms: ["Rooms skipped", "已跳过房间"],
    progressFmt: ["Progress {percent}%", "进度 {percent}%"],
    notInLabyrinth: ["Not in labyrinth", "不在迷宫"],
    noLabyrinthData: ["No labyrinth data", "无迷宫数据"],
    cellsNotFound: ["Grid cells not found", "未找到格子"],
    noNewTiles: ["No new tiles", "无新增地块"],
    roomFmt: ["Room {current}/{total}", "房间 {current}/{total}"],
    combatFmt: ["Combat {current}/{total}", "战斗 {current}/{total}"],
    autoNewTiles: ["New tiles found, auto calculating", "发现新地块，自动计算"],
    readGameDataFailed: ["Unable to read game data. Refresh and try again.", "无法读取游戏数据，请刷新页面后重试。"],
    exportableCombatRoomNotFound: ["Could not identify an exportable combat room.", "未识别到可导出的战斗房间。"],
    skippedCannotExport: ["This room is skipped and cannot be exported.", "该房间当前设置会跳过，无法导出模拟器。"],
    simulatorExportNoLoadout: ["Simulator export failed: missing usable loadout.", "导出模拟器数据失败：缺少可用配装。"],
    combatFlowFailedFmt: ["Labyrinth combat full-flow calculation failed: {message}", "迷宫战斗全流程计算失败：{message}"],
    liveEnhFmt: [" [Clear {chance}% | +{current}/+{target} | {left} left]", " [胜率 {chance}% | +{current}/+{target} | 剩余{left}次]"],
    liveBasicFmt: [" [Clear {chance}% | {left} left]", " [胜率 {chance}% | 剩余{left}次]"],
    liveSuccessFmt: ["Success {chance}%", "成功率 {chance}%"],
    liveDoubleFmt: ["Double {chance}%", "双倍 {chance}%"],
    liveActionsFmt: ["Actions {current}/{total}", "已行动 {current}/{total}"],
    liveEnhTitleFmt: ["Enhance +{current}/+{target}", "强化 +{current}/+{target}"],
    liveProgressFmt: ["Progress {current}/{target}", "进度 {current}/{target}"],
  };

  function getUiLanguage() {
    try {
      const raw = String(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY) || "").trim().toLowerCase();
      if (raw.startsWith("zh")) return "zh";
    } catch (_e) {}
    return "en";
  }

  function isChineseUi() {
    return getUiLanguage() === "zh";
  }

  function t(key, vars) {
    const pair = UI_TEXT_PAIRS[key];
    const template = pair ? pair[isChineseUi() ? 1 : 0] : key;
    if (!vars || typeof vars !== "object") return template;
    return String(template).replace(/\{([a-zA-Z0-9_]+)\}/g, (_, name) =>
      Object.hasOwn(vars, name) ? String(vars[name]) : ""
    );
  }

  // Runtime state & caches
  let cachedInitClientDataRaw = "";
  let cachedInitClientData = null;
  let cachedGamePageEl = null;
  let cachedLabPanelEl = null;
  let cachedAutoTableEl = null;
  let cachedRoomGridParentEl = null;
  let roomLogResizeHandler = null;
  let combatEstimateCache = new Map();
  let manualUpdateRunning = false;
  let combatWorkerScriptPromise = null;
  let combatWorkerScriptChannel = "";
  let combatSimulatorWorker = null;
  let combatSimulatorWorkerUrl = "";
  let combatWorkerRequestId = 0;
  let lastLabyrinthDisplaySignature = "";
  let lastProgressRoomKey = "";
  let wasRoomChallengeRunning = false;
  let lastObservedPathRoomKey = "";
  let autoRecalcArmed = false;
  let autoRecalcLabyrinthSignature = "";
  let lastCalculatedCalculableRoomEntries = new Set();
  let pendingAutoRecalcRoomKeys = new Set();
  let autoRecalcTimerId = 0;
  const combatWorkerPendingRequests = new Map();
  let skillingPreviewByCell = new WeakMap();
  let combatPreviewByCell = new WeakMap();
  const activeEstimateRoomKeys = new Set();
  let lastLiveActionRateToken = "";
  let automationEstimateByRoomTypeKey = new Map();
  let automationEstimateSignatureByRoomTypeKey = new Map();
  let automationRecommendByRoomTypeKey = new Map();
  let automationRecommendSignatureByRoomTypeKey = new Map();
  let automationEstimateRunning = false;
  let automationEstimateRunningMode = "";
  let automationEstimateStatusText = t("pending");
  let automationEstimateColumnEnabled = false;
  let automationRecommendColumnEnabled = false;
  let automationWideLayoutNodes = [];
  let loanSealSelectionByItemHrid = new Map();
  let latestLabyrinthUpgradeLevels = null;
  let roomLogSessions = [];
  let activeRoomLogSession = null;

  // Shared micro-helpers
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "className") node.className = String(v);
        else if (k === "textContent") node.textContent = String(v);
        else if (k === "title") node.title = String(v);
        else if (k === "type") node.type = String(v);
        else if (k === "value") node.value = String(v);
        else if (k === "disabled") node.disabled = Boolean(v);
        else if (k === "checked") node.checked = Boolean(v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, v === true ? "" : String(v));
      }
    }
    for (const ch of children) {
      if (ch !== null && ch !== undefined && ch !== false) {
        if (typeof ch === "string" || typeof ch === "number") node.append(String(ch));
        else node.appendChild(ch);
      }
    }
    return node;
  }

  function stopEvent(event) {
    if (!event) return;
    event.preventDefault();
    if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
    event.stopPropagation();
  }

  function clamp01(value) {
    return !Number.isFinite(value) ? 0 : value < 0 ? 0 : value > 1 ? 1 : value;
  }

  function finiteNumber(value, fallback = 0) {
    return Number.isFinite(value) ? Number(value) : fallback;
  }

  function positiveNumber(value, fallback = 0) {
    const n = finiteNumber(value, fallback);
    return n > 0 ? n : fallback;
  }

  function nonNegInt(value, fallback = 0) {
    return Math.max(0, Math.floor(finiteNumber(value, fallback)));
  }

  function normalizeChance(value) {
    const n = finiteNumber(value);
    return clamp01(n > 1 && n <= 100 ? n / 100 : n);
  }

  function formatTrimNumber(value, digits = 1) {
    const n = Math.max(0, finiteNumber(value));
    return Math.abs(n - Math.round(n)) < 1e-9 ? `${Math.round(n)}` : n.toFixed(digits).replace(/\.?0+$/, "");
  }

  function bindNumberInput(input, { load, save, fallback, intSync = false, capture = false }) {
    if (!input || input.dataset.bound) return;
    input.dataset.bound = "1";
    input.value = String(load());
    const sync = (finalize) => {
      const raw = String(input.value ?? "").trim();
      const parsed = raw ? Number(raw) : NaN;
      if (!Number.isFinite(parsed)) {
        if (finalize) input.value = String(save(fallback));
        return;
      }
      const norm = save(parsed);
      if (finalize || (intSync && /^\d+$/.test(raw))) input.value = String(norm);
    };
    const wrap = (fin) => (event) => {
      if (capture && event && typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
      sync(fin);
    };
    input.addEventListener("input", wrap(false), capture);
    input.addEventListener("change", wrap(true), capture);
    input.addEventListener("blur", wrap(true), capture);
  }

  // Labyrinth upgrades cache
  function normalizeLabyrinthUpgradeLevels(raw) {
    const res = {};
    for (const key of LABYRINTH_UPGRADE_KEYS) res[key] = nonNegInt(raw?.[key]);
    return res;
  }

  function readLabyrinthUpgradeLevelsFromState(state) {
    const info = state?.characterInfo;
    if (!info || typeof info !== "object") return null;
    const res = {};
    let matched = 0;
    for (const [key, field] of LABYRINTH_UPGRADE_INFO_FIELDS) {
      if (Number.isFinite(Number(info[field]))) {
        res[key] = Math.max(0, Math.floor(Number(info[field])));
        matched++;
      }
    }
    return matched > 0 ? res : null;
  }

  function getLabyrinthUpgradeLevels() {
    if (!latestLabyrinthUpgradeLevels) {
      try {
        latestLabyrinthUpgradeLevels = normalizeLabyrinthUpgradeLevels(JSON.parse(localStorage.getItem(LABYRINTH_UPGRADE_LEVELS_STORAGE_KEY) || "null"));
      } catch (_e) {
        latestLabyrinthUpgradeLevels = normalizeLabyrinthUpgradeLevels(null);
      }
    }
    const fromState = readLabyrinthUpgradeLevelsFromState(getGameState());
    if (!fromState) return latestLabyrinthUpgradeLevels;
    let changed = false;
    const merged = { ...latestLabyrinthUpgradeLevels };
    for (const key of LABYRINTH_UPGRADE_KEYS) {
      if (Object.hasOwn(fromState, key) && fromState[key] !== merged[key]) {
        merged[key] = fromState[key];
        changed = true;
      }
    }
    if (changed) {
      latestLabyrinthUpgradeLevels = merged;
      try { localStorage.setItem(LABYRINTH_UPGRADE_LEVELS_STORAGE_KEY, JSON.stringify(merged)); } catch (_e) {}
    }
    return latestLabyrinthUpgradeLevels;
  }

  function getLabyrinthUpgradeLevel(levels, key) {
    return nonNegInt(levels?.[key]);
  }

  function resolveLabyrinthUpgradeLevels(options = null) {
    return options?.labyrinthUpgradeLevels && typeof options.labyrinthUpgradeLevels === "object"
      ? normalizeLabyrinthUpgradeLevels(options.labyrinthUpgradeLevels)
      : getLabyrinthUpgradeLevels();
  }

  // Room Log backend
  function formatRoomLogPercent(pct) {
    const one = Math.round(Math.max(0, finiteNumber(pct)) * 10) / 10;
    return Math.abs(one - Math.round(one)) < 0.0001 ? String(Math.round(one)) : one.toFixed(1);
  }

  function getSkillNameByHrid(skillHrid) {
    const key = String(skillHrid || "").split("/").pop() || "";
    const rec = LABYRINTH_SKILL_NAME_BY_KEY[key];
    return (rec ? (isChineseUi() ? rec.zh : rec.en) : key) || "--";
  }

  function getMonsterDisplayName(monsterHrid, initClientData, fallback = "--") {
    const hrid = String(monsterHrid || "");
    if (!hrid) return fallback;
    const tail = hrid.split("/").pop() || hrid;
    if (isChineseUi() && MONSTER_ZH_BY_TAIL[tail]) return MONSTER_ZH_BY_TAIL[tail];
    return String(initClientData?.combatMonsterDetailMap?.[hrid]?.name || tail || hrid);
  }

  function getSkillExperienceValue(skillMap, skillHrid) {
    const entry = getContainerValue(skillMap, String(skillHrid || ""));
    return Number.isFinite(entry?.experience) ? Number(entry.experience) : NaN;
  }

  function trimRoomLogSessions(sessions) {
    return Array.isArray(sessions) ? sessions.filter((e) => e && typeof e === "object").slice(0, ROOM_LOG_MAX_SESSIONS) : [];
  }

  const ROOM_LOG_NUM_FIELDS = [
    "progressPerAction", "experiencePerAction", "actualExperienceGain",
    "startSkillExperience", "endSkillExperience", "totalExperience",
    "targetWorkValue", "currentWorkValue", "currentProgressPct",
  ];
  const ROOM_LOG_INT_FIELDS = ["endedAt", "recommendedLevel", "targetLevel", "currentEnhLevel"];

  function sanitizeRoomLogSession(session) {
    if (!session || typeof session !== "object") return null;
    const startedAt = nonNegInt(session.startedAt);
    const actions = Array.isArray(session.actions)
      ? session.actions.map((a) => (!a || typeof a !== "object"
          ? { counter: 0, outcome: "unknown", text: "?", missing: true }
          : { counter: nonNegInt(a.counter), outcome: String(a.outcome || "unknown"), text: String(a.text || "?"), missing: a.missing === true }))
      : [];
    const out = {
      id: String(session.id || `room-log-${startedAt}`),
      startedAt,
      runKey: String(session.runKey || ""),
      roomKey: String(session.roomKey || ""),
      mode: String(session.mode || "skilling"),
      skillHrid: String(session.skillHrid || ""),
      skillName: String(session.skillName || "--"),
      successRate: clamp01(finiteNumber(session.successRate)),
      doubleChance: clamp01(finiteNumber(session.doubleChance)),
      predictedExperience: Math.max(0, finiteNumber(session.predictedExperience, finiteNumber(session.experiencePerAction))),
      actions,
      incomplete: session.incomplete === true,
      incompleteReasons: Array.isArray(session.incompleteReasons)
        ? Array.from(new Set(session.incompleteReasons.map((r) => String(r || "").trim()).filter(Boolean)))
        : [],
      completed: session.completed === true,
    };
    for (const k of ROOM_LOG_INT_FIELDS) out[k] = nonNegInt(session[k]);
    for (const k of ROOM_LOG_NUM_FIELDS) out[k] = Math.max(0, finiteNumber(session[k]));
    return out;
  }

  function persistRoomLogStorage() {
    try {
      localStorage.setItem(ROOM_LOG_STORAGE_KEY, JSON.stringify({
        sessions: trimRoomLogSessions(roomLogSessions),
        active: sanitizeRoomLogSession(activeRoomLogSession),
      }));
    } catch (_e) {}
  }

  function refreshRoomLogPanelIfVisible() {
    const panel = document.getElementById(ROOM_LOG_FLOAT_ID);
    if (panel && !panel.hasAttribute("hidden")) renderRoomLogPanel();
  }

  function markRoomLogSessionIncomplete(session, reason) {
    if (!session || typeof session !== "object") return;
    session.incomplete = true;
    if (!Array.isArray(session.incompleteReasons)) session.incompleteReasons = [];
    const norm = String(reason || "").trim();
    if (norm && !session.incompleteReasons.includes(norm)) session.incompleteReasons.push(norm);
  }

  function getRoomLogRunKey(state) {
    const lab = state?.characterLabyrinth;
    return lab ? `${String(lab.startedAt || "")}|${nonNegInt(lab.currentFloor)}` : "";
  }

  function getCurrentRoomContext(state, expectedType) {
    const roomKey = getCurrentPathRoomKey(state);
    const room = roomKey ? getRoomAtKey(state, roomKey) : null;
    if (!room || room.roomType !== expectedType) return null;
    const isCombat = expectedType === LABYRINTH_COMBAT_ROOM_TYPE;
    const skillHrid = isCombat ? "" : String(room.skillHrid || "");
    return {
      roomKey,
      roomType: String(room.roomType || ""),
      skillHrid,
      skillName: isCombat
        ? getMonsterDisplayName(room.monsterHrid, getInitClientData(), t("roomLogModeCombat"))
        : getSkillNameByHrid(skillHrid),
      recommendedLevel: nonNegInt(room.recommendedLevel),
    };
  }

  function buildRoomLogSnapshot(rp) {
    if (!rp || typeof rp !== "object") return null;
    const targetWorkValue = Math.max(0, finiteNumber(rp.targetWorkValue));
    let ratio = clamp01(finiteNumber(rp.currentProgress));
    let currentWorkValue = Math.max(0, finiteNumber(rp.currentWorkValue));
    if (targetWorkValue > 0 && currentWorkValue <= 0 && ratio > 0) currentWorkValue = targetWorkValue * ratio;
    if (targetWorkValue > 0) ratio = clamp01(currentWorkValue / targetWorkValue);
    return {
      isEnhancing: rp.targetLevel !== null && rp.targetLevel !== undefined,
      actionCounter: nonNegInt(rp.actionCounter),
      successRate: normalizeChance(rp.successRate),
      doubleChance: normalizeChance(rp.doubleProgressChance),
      progressPerAction: Math.max(0, finiteNumber(rp.progressPerAction)),
      targetWorkValue,
      currentWorkValue,
      currentProgressRatio: ratio,
      targetLevel: nonNegInt(rp.targetLevel),
      currentEnhLevel: nonNegInt(rp.currentEnhLevel),
      actionTimeMs: Math.max(1, finiteNumber(rp.actionTimeMs, 1)),
    };
  }

  function refreshRoomLogSessionExperience(session, state, roomContext) {
    if (!session || !roomContext) return;
    let predicted = 0;
    const skillId = skillHridToSkillId(roomContext.skillHrid);
    const actionTypeHrid = skillIdToActionTypeHrid(skillId);
    if (state && skillId && actionTypeHrid) {
      const liveRoom = getRoomAtKey(state, roomContext.roomKey);
      const baseExp = Math.max(0, finiteNumber(liveRoom?.recommendedLevel, roomContext.recommendedLevel)) * 50;
      if (baseExp > 0) {
        const eqM = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "equipmentActionTypeBuffsDict");
        const talM = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "talismanActionTypeBuffsDict");
        const conM = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "consumableActionTypeBuffsDict");
        const detail = computeSkillingExperienceBonusForRoom(
          state, skillId, actionTypeHrid, [eqM, talM, conM], true, getLabyrinthUpgradeExperienceBonus(getLabyrinthUpgradeLevels())
        );
        predicted = Math.max(0, baseExp * Math.max(0, finiteNumber(detail?.multiplier, 1)));
      }
    }
    session.experiencePerAction = predicted;
    session.predictedExperience = predicted;
    let actualGain = NaN;
    if (state && session.skillHrid) {
      const latest = getSkillExperienceValue(state.characterSkillMap, session.skillHrid);
      if (Number.isFinite(latest)) session.endSkillExperience = latest;
      const startExp = finiteNumber(session.startSkillExperience, NaN);
      const endExp = finiteNumber(session.endSkillExperience, NaN);
      if (Number.isFinite(startExp) && Number.isFinite(endExp)) {
        actualGain = Math.max(0, endExp - startExp);
        session.actualExperienceGain = actualGain;
      }
    }
    session.totalExperience = Number.isFinite(actualGain) && (actualGain > 0 || session.completed)
      ? actualGain
      : Math.max(0, finiteNumber(session.predictedExperience, finiteNumber(session.experiencePerAction, finiteNumber(session.totalExperience))));
  }

  function applyRoomLogSnapshot(session, snap) {
    if (!session || !snap) return;
    session.lastSnapshot = snap;
    session.lastActionCounter = snap.actionCounter;
    session.successRate = snap.successRate;
    session.doubleChance = snap.doubleChance;
    session.progressPerAction = snap.progressPerAction;
    session.targetWorkValue = snap.targetWorkValue;
    session.currentWorkValue = snap.currentWorkValue;
    session.currentProgressPct = snap.currentProgressRatio * 100;
    session.targetLevel = snap.targetLevel;
    session.currentEnhLevel = snap.currentEnhLevel;
    session.totalExperience = Math.max(0, finiteNumber(session.totalExperience, finiteNumber(session.experiencePerAction)));
  }

  function deriveRoomLogAction(prev, next, counter) {
    if (!next) return { counter: nonNegInt(counter), outcome: "unknown", text: "?", missing: true };
    if (next.isEnhancing) {
      const delta = nonNegInt(next.currentEnhLevel) - nonNegInt(prev?.currentEnhLevel);
      return { counter: nonNegInt(counter), outcome: delta >= 2 ? "double" : delta >= 1 ? "success" : "fail", text: `+${nonNegInt(next.currentEnhLevel)}`, missing: false };
    }
    const workDelta = Math.max(0, finiteNumber(next.currentWorkValue)) - Math.max(0, finiteNumber(prev?.currentWorkValue));
    const progDelta = clamp01(finiteNumber(next.currentProgressRatio)) - clamp01(finiteNumber(prev?.currentProgressRatio));
    const single = Math.max(0, finiteNumber(prev?.progressPerAction));
    const outcome = workDelta > 0.0001 || progDelta > 0.0001
      ? (single > 0 && workDelta >= single * 1.8 ? "double" : "success") : "fail";
    return { counter: nonNegInt(counter), outcome, text: `${formatRoomLogPercent(next.currentProgressRatio * 100)}%`, missing: false };
  }

  function finalizeActiveRoomLogSession(options = {}) {
    if (!activeRoomLogSession) return;
    const session = activeRoomLogSession;
    const latestState = getGameState();
    if (latestState && session.skillHrid) {
      refreshRoomLogSessionExperience(session, latestState, {
        roomKey: String(session.roomKey || ""),
        roomType: LABYRINTH_SKILLING_ROOM_TYPE,
        skillHrid: String(session.skillHrid),
        skillName: String(session.skillName || getSkillNameByHrid(session.skillHrid)),
        recommendedLevel: nonNegInt(session.recommendedLevel),
      });
    }
    if (options.forceIncompleteReason) markRoomLogSessionIncomplete(session, options.forceIncompleteReason);
    let completed = typeof options.completed === "boolean" ? options.completed : (
      session.mode === "combat" ? true
      : session.mode === "enhancing" ? nonNegInt(session.targetLevel) > 0 && nonNegInt(session.currentEnhLevel) >= nonNegInt(session.targetLevel)
      : (session.targetWorkValue > 0 ? session.currentWorkValue >= session.targetWorkValue - 0.0001 || session.currentProgressPct >= 99.9 : session.currentProgressPct >= 99.9)
    );
    if (!completed) markRoomLogSessionIncomplete(session, "not_complete");
    session.endedAt = Date.now();
    session.completed = completed && !session.incomplete;
    const stored = sanitizeRoomLogSession(session);
    if (stored) {
      roomLogSessions.unshift(stored);
      roomLogSessions = trimRoomLogSessions(roomLogSessions);
    }
    activeRoomLogSession = null;
    persistRoomLogStorage();
    refreshRoomLogPanelIfVisible();
  }

  function ensureRoomLogSession(state, roomContext, snapshot = null) {
    if (!roomContext) return null;
    const mode = snapshot ? (snapshot.isEnhancing ? "enhancing" : "skilling") : "combat";
    const sessionKey = [getRoomLogRunKey(state), String(roomContext.roomKey || ""), String(roomContext.skillHrid || ""), mode].join("|");
    if (!sessionKey) return null;
    if (activeRoomLogSession && activeRoomLogSession.sessionKey !== sessionKey) {
      finalizeActiveRoomLogSession({ forceIncompleteReason: "room_switch" });
    }
    if (activeRoomLogSession) return activeRoomLogSession;
    const now = Date.now();
    const startExp = snapshot ? getSkillExperienceValue(state?.characterSkillMap, roomContext.skillHrid) : 0;
    const safeStartExp = Number.isFinite(startExp) ? startExp : 0;
    activeRoomLogSession = {
      id: `room-log-${now}-${Math.random().toString(36).slice(2, 8)}`,
      startedAt: now, endedAt: 0, runKey: getRoomLogRunKey(state), sessionKey,
      roomKey: String(roomContext.roomKey || ""), mode,
      skillHrid: String(roomContext.skillHrid || ""),
      skillName: String(roomContext.skillName || (mode === "combat" ? t("roomLogModeCombat") : "--")),
      recommendedLevel: nonNegInt(roomContext.recommendedLevel),
      successRate: snapshot ? snapshot.successRate : 0,
      doubleChance: snapshot ? snapshot.doubleChance : 0,
      progressPerAction: snapshot ? snapshot.progressPerAction : 0,
      experiencePerAction: 0, predictedExperience: 0, actualExperienceGain: 0,
      startSkillExperience: safeStartExp, endSkillExperience: safeStartExp, totalExperience: 0,
      targetWorkValue: snapshot ? snapshot.targetWorkValue : 0,
      currentWorkValue: snapshot ? snapshot.currentWorkValue : 0,
      currentProgressPct: snapshot ? snapshot.currentProgressRatio * 100 : 0,
      targetLevel: snapshot ? snapshot.targetLevel : 0,
      currentEnhLevel: snapshot ? snapshot.currentEnhLevel : 0,
      actions: [], lastActionCounter: snapshot ? snapshot.actionCounter : 0, lastSnapshot: snapshot,
      incomplete: false, incompleteReasons: [], completed: false,
    };
    if (snapshot) {
      refreshRoomLogSessionExperience(activeRoomLogSession, state, roomContext);
      if (snapshot.actionCounter > 0) markRoomLogSessionIncomplete(activeRoomLogSession, "start_midway");
    }
    persistRoomLogStorage();
    if (!snapshot) refreshRoomLogPanelIfVisible();
    return activeRoomLogSession;
  }

  function handleRoomLogProgressMessage(msg) {
    if (!msg || typeof msg !== "object") return;
    const state = getGameState();
    const roomContext = getCurrentRoomContext(state, LABYRINTH_SKILLING_ROOM_TYPE);
    const snapshot = roomContext ? buildRoomLogSnapshot(msg) : null;
    const session = snapshot ? ensureRoomLogSession(state, roomContext, snapshot) : null;
    if (!session) return;
    const prev = session.lastSnapshot || null;
    const prevC = nonNegInt(prev?.actionCounter);
    const nextC = nonNegInt(snapshot.actionCounter);
    if (prev && nextC > prevC) {
      if (!Array.isArray(session.actions)) session.actions = [];
      if (nextC - prevC > 1) {
        markRoomLogSessionIncomplete(session, "action_gap");
        for (let c = prevC + 1; c < nextC; c++) session.actions.push({ counter: c, outcome: "unknown", text: "?", missing: true });
      }
      session.actions.push(deriveRoomLogAction(prev, snapshot, nextC));
      if (session.actions.length > 200) {
        markRoomLogSessionIncomplete(session, "action_overflow");
        session.actions = session.actions.slice(-200);
      }
    }
    applyRoomLogSnapshot(session, snapshot);
    refreshRoomLogSessionExperience(session, state, roomContext);
    persistRoomLogStorage();
    refreshRoomLogPanelIfVisible();
  }

  function syncRoomLogSessionState(state) {
    if (!state?.characterLabyrinth) {
      if (activeRoomLogSession) finalizeActiveRoomLogSession({ forceIncompleteReason: "left_labyrinth", completed: false });
      return;
    }
    const combatCtx = getCurrentRoomContext(state, LABYRINTH_COMBAT_ROOM_TYPE);
    if (combatCtx && Array.isArray(state.labyrinthBattleMonsters) && state.labyrinthBattleMonsters.length > 0) {
      ensureRoomLogSession(state, combatCtx, null);
      return;
    }
    if (!activeRoomLogSession) return;
    if (activeRoomLogSession.mode === "combat") {
      finalizeActiveRoomLogSession({ completed: true });
      return;
    }
    const skillCtx = getCurrentRoomContext(state, LABYRINTH_SKILLING_ROOM_TYPE);
    if (!skillCtx || !state.labyrinthRoomProgress) {
      finalizeActiveRoomLogSession();
      return;
    }
    const snapshot = buildRoomLogSnapshot(state.labyrinthRoomProgress);
    if (!snapshot) return;
    const key = [getRoomLogRunKey(state), skillCtx.roomKey, skillCtx.skillHrid, snapshot.isEnhancing ? "enhancing" : "skilling"].join("|");
    if (activeRoomLogSession.sessionKey !== key) {
      finalizeActiveRoomLogSession({ forceIncompleteReason: "room_switch" });
      return;
    }
    applyRoomLogSnapshot(activeRoomLogSession, snapshot);
    refreshRoomLogSessionExperience(activeRoomLogSession, state, skillCtx);
  }

  function initializeRoomLogState() {
    let loaded = { sessions: [], active: null };
    try {
      const parsed = JSON.parse(localStorage.getItem(ROOM_LOG_STORAGE_KEY) || "null");
      if (parsed && typeof parsed === "object") {
        loaded = {
          sessions: Array.isArray(parsed.sessions) ? trimRoomLogSessions(parsed.sessions.map(sanitizeRoomLogSession).filter(Boolean)) : [],
          active: sanitizeRoomLogSession(parsed.active),
        };
      }
    } catch (_e) {}
    roomLogSessions = loaded.sessions;
    activeRoomLogSession = null;
    if (loaded.active) {
      markRoomLogSessionIncomplete(loaded.active, "reload_recovered");
      loaded.active.completed = false;
      loaded.active.endedAt = Date.now();
      const stored = sanitizeRoomLogSession(loaded.active);
      if (stored) {
        roomLogSessions.unshift(stored);
        roomLogSessions = trimRoomLogSessions(roomLogSessions);
      }
    }
    persistRoomLogStorage();
  }

  // Simulator bridge URL & numeric settings
  function migrateStoredSimulatorBridgeUrl(fallbackBaseUrl) {
    const fallback = fallbackBaseUrl || resolveCombatSimUrls(getInitClientData()).baseUrl;
    try {
      const raw = String(localStorage.getItem(SIMULATOR_BRIDGE_URL_STORAGE_KEY) || "").trim();
      if (!raw) return fallback;
      const normalized = normalizeSimulatorBridgeBaseUrl(raw, fallback);
      if (normalized !== raw && (normalized === SIMULATOR_BASE_URL_DIST || normalized === fallback)) {
        localStorage.removeItem(SIMULATOR_BRIDGE_URL_STORAGE_KEY);
      }
      return normalized;
    } catch (_e) {
      return fallback;
    }
  }

  function buildSimulatorBridgeLaunchUrl(payload) {
    const baseUrl = migrateStoredSimulatorBridgeUrl(resolveCombatSimUrls(getInitClientData()).baseUrl);
    const url = new URL(baseUrl, window.location.href);
    url.hash = `mwiLabBridge=${encodeURIComponent(JSON.stringify(payload || {}))}`;
    return url.toString();
  }

  function normalizeCombatSimTrials(value) {
    const n = Math.floor(Number(value));
    if (!Number.isFinite(n)) return DEFAULT_COMBAT_SIM_TRIALS;
    return Math.min(MAX_COMBAT_SIM_TRIALS, Math.max(MIN_COMBAT_SIM_TRIALS, n));
  }

  function normalizeAutomationTargetWinRate(value) {
    let n = Number(value);
    if (!Number.isFinite(n)) return DEFAULT_AUTOMATION_TARGET_WIN_RATE;
    if (n >= 0 && n <= 1) n *= 100;
    return Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
  }

  function readNumSetting(key, fallback, normalize) {
    try {
      const raw = String(localStorage.getItem(key) ?? "").trim();
      return raw ? normalize(raw) : fallback;
    } catch (_e) {
      return fallback;
    }
  }

  function writeNumSetting(key, value, normalize) {
    const norm = normalize(value);
    try { localStorage.setItem(key, String(norm)); } catch (_e) {}
    return norm;
  }

  const loadCombatSimTrialsSetting = () => readNumSetting(COMBAT_SIM_TRIALS_STORAGE_KEY, DEFAULT_COMBAT_SIM_TRIALS, normalizeCombatSimTrials);
  const saveCombatSimTrialsSetting = (v) => writeNumSetting(COMBAT_SIM_TRIALS_STORAGE_KEY, Number(v), normalizeCombatSimTrials);
  const loadAutomationCombatSimTrialsSetting = () => readNumSetting(AUTOMATION_COMBAT_SIM_TRIALS_STORAGE_KEY, DEFAULT_AUTOMATION_COMBAT_SIM_TRIALS, normalizeCombatSimTrials);
  const saveAutomationCombatSimTrialsSetting = (v) => writeNumSetting(AUTOMATION_COMBAT_SIM_TRIALS_STORAGE_KEY, Number(v), normalizeCombatSimTrials);
  const loadAutomationTargetWinRateSetting = () => readNumSetting(AUTOMATION_TARGET_WIN_RATE_STORAGE_KEY, DEFAULT_AUTOMATION_TARGET_WIN_RATE, normalizeAutomationTargetWinRate);
  const saveAutomationTargetWinRateSetting = (v) => writeNumSetting(AUTOMATION_TARGET_WIN_RATE_STORAGE_KEY, v, normalizeAutomationTargetWinRate);

  // React Fiber / Game state & Client Data extraction (with connected DOM caching)
  function isLikelyGameState(state) {
    return Boolean(state && typeof state === "object" && (
      Object.hasOwn(state, "characterLabyrinth") ||
      Object.hasOwn(state, "combatUnit") ||
      Object.hasOwn(state, "gameConn")
    ));
  }

  let cachedFiberKey = null;

  // MWI strips "__react*" from Object.keys and Object.getOwnPropertyNames on Elements; Reflect.ownKeys stays native.
  function findFiber(elNode) {
    if (!elNode) return null;
    if (cachedFiberKey && elNode[cachedFiberKey]) return elNode[cachedFiberKey];
    const k = Reflect.ownKeys(elNode).find(
      (key) => typeof key === "string" && (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$"))
    );
    if (k) {
      cachedFiberKey = k;
      return elNode[k];
    }
    return null;
  }

  function getGameState() {
    if (!cachedGamePageEl || !cachedGamePageEl.isConnected) {
      cachedGamePageEl = document.querySelector('[class^="GamePage"]');
    }
    const direct = findFiber(cachedGamePageEl)?.return?.stateNode?.state || null;
    if (isLikelyGameState(direct)) return direct;

    let rootContainer = document.getElementById("root")?._reactRootContainer || null;
    if (!rootContainer) {
      const fb = Array.from(document.querySelectorAll("div")).find((n) => Object.hasOwn(n, "_reactRootContainer"));
      rootContainer = fb?._reactRootContainer || null;
    }
    const rootFiber = rootContainer?.current || null;
    if (!rootFiber) return null;
    const queue = [rootFiber];
    const visited = new Set();
    for (let steps = 0; queue.length > 0 && steps < 20000; ) {
      const f = queue.shift();
      if (!f || typeof f !== "object" || visited.has(f)) continue;
      visited.add(f);
      steps++;
      if (isLikelyGameState(f.stateNode?.state)) return f.stateNode.state;
      if (f.child) queue.push(f.child);
      if (f.sibling) queue.push(f.sibling);
    }
    return null;
  }

  function getInitClientData() {
    const raw = localStorage.getItem("initClientData");
    if (!raw) return null;
    if (cachedInitClientData && cachedInitClientDataRaw === raw) return cachedInitClientData;
    const preloaded = adapters.getClientData?.();
    if (preloaded && typeof preloaded === "object") {
      cachedInitClientData = preloaded;
      cachedInitClientDataRaw = raw;
      return cachedInitClientData;
    }
    const parseDecompressed = () => {
      const d = adapters.decompressFromUTF16(raw);
      return d ? JSON.parse(d) : null;
    };
    for (const parse of [() => JSON.parse(raw), parseDecompressed]) {
      try {
        const parsed = parse();
        if (parsed && typeof parsed === "object") {
          cachedInitClientData = parsed;
          cachedInitClientDataRaw = raw;
          return cachedInitClientData;
        }
      } catch (_e) {}
    }
    console.error("[Lab Clear Rate] Failed to parse initClientData with all parsers.");
    return null;
  }

  function getContainerValue(container, key) {
    if (!container || key === undefined || key === null) return undefined;
    return container instanceof Map ? container.get(key) : container[key];
  }

  function getContainerEntries(container) {
    if (!container) return [];
    if (container instanceof Map) return Array.from(container.entries());
    return typeof container === "object" ? Object.entries(container) : [];
  }

  function deepCloneJson(value) {
    if (value === null || value === undefined) return value;
    if (typeof structuredClone === "function") return structuredClone(value);
    try { return JSON.parse(JSON.stringify(value)); } catch (_e) { return value; }
  }

  function stableStringify(value) {
    if (value === null || value === undefined) return String(value);
    if (typeof value !== "object") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
    if (value instanceof Map) {
      return stableStringify(Array.from(value.entries()).sort((a, b) => String(a[0]).localeCompare(String(b[0]))));
    }
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
  }

  function hashString(text) {
    const s = String(text || "");
    let hash = 2166136261;
    for (let i = 0; i < s.length; i++) {
      hash ^= s.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  function normalizeTriggerList(rawList) {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .map((tr) => ({
        dependencyHrid: String(tr?.dependencyHrid || ""),
        conditionHrid: String(tr?.conditionHrid || ""),
        comparatorHrid: String(tr?.comparatorHrid || ""),
        value: finiteNumber(tr?.value),
      }))
      .filter((tr) => tr.dependencyHrid && tr.conditionHrid && tr.comparatorHrid);
  }

  function skillHridToSkillId(skillHrid) {
    return typeof skillHrid === "string" && skillHrid ? skillHrid.split("/").pop() || "" : "";
  }

  function skillIdToActionTypeHrid(skillId) {
    return skillId ? `/action_types/${skillId}` : "";
  }

  function isDoubleProgressBuffApplicable(skillId, buffTypeHrid) {
    if (buffTypeHrid === "/buff_types/gathering") return skillId === "milking" || skillId === "foraging" || skillId === "woodcutting";
    if (buffTypeHrid === "/buff_types/gourmet") return skillId === "cooking" || skillId === "brewing";
    return false;
  }

  function getBuffAmount(buff) {
    if (!buff) return 0;
    return finiteNumber(buff.flatBoost) + finiteNumber(buff.flatBoostLevelBonus) +
      finiteNumber(buff.ratioBoost) + finiteNumber(buff.ratioBoostLevelBonus);
  }

  const SKILLING_METRIC_KEYS = [
    "skillLevelBonus",
    "efficiencyBonus",
    "actionSpeedBonus",
    "successBonus",
    "experienceBonus",
    "genericExperienceBonus",
    "skillingExperienceBonus",
    "skillExperienceBonus",
    "crateDoubleProgressBonus",
    "gatheringBonus",
  ];
  const LAB_UPGRADE_SKILLING_MAP = [
    ["/labyrinth_upgrades/skill_action_speed", "actionSpeedBonus", 0.01],
    ["/labyrinth_upgrades/skilling_efficiency", "efficiencyBonus", 0.01],
    ["/labyrinth_upgrades/skilling_success", "successBonus", 0.005],
    ["/labyrinth_upgrades/skilling_double_progress", "crateDoubleProgressBonus", 0.01],
  ];

  function createEmptySkillingMetrics() {
    const m = {};
    for (const k of SKILLING_METRIC_KEYS) m[k] = 0;
    return m;
  }

  function cloneSkillingMetrics(metrics) {
    const m = {};
    for (const k of SKILLING_METRIC_KEYS) m[k] = finiteNumber(metrics?.[k]);
    return m;
  }

  function mergeSkillingMetrics(target, source, sign = 1) {
    if (!target || !source) return target;
    for (const k of SKILLING_METRIC_KEYS) target[k] += sign * finiteNumber(source[k]);
    return target;
  }

  function addSkillingMetrics(target, source) {
    return mergeSkillingMetrics(target, source, 1);
  }

  function subtractSkillingMetrics(target, source) {
    return mergeSkillingMetrics(target, source, -1);
  }

  function buildLabyrinthUpgradeSkillingMetrics(levels) {
    const m = createEmptySkillingMetrics();
    for (const [key, field, step] of LAB_UPGRADE_SKILLING_MAP) {
      m[field] += getLabyrinthUpgradeLevel(levels, key) * step;
    }
    return m;
  }

  function getLabyrinthUpgradeExperienceBonus(levels) {
    return getLabyrinthUpgradeLevel(levels, "/labyrinth_upgrades/labyrinth_experience") * 0.01;
  }

  function getSkillingBuffMetrics(skillId, buffs) {
    return evaluateSkillingBuffMetrics(skillId, buffs);
  }

  function getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, stateKey) {
    const buffs = state?.[stateKey]?.[actionTypeHrid];
    return getSkillingBuffMetrics(skillId, Array.isArray(buffs) ? buffs : []);
  }

  function getSkillingGlobalMetrics(state, skillId, actionTypeHrid, options = {}) {
    const includePersonal = options?.includePersonalBuffs !== false;
    const equipmentMetrics = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "equipmentActionTypeBuffsDict");
    const talismanMetrics = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "talismanActionTypeBuffsDict");
    if (!Array.isArray(state?.skillingActionTypeBuffsDict?.[actionTypeHrid])) {
      const globalMetrics = createEmptySkillingMetrics();
      const keys = [
        ...(includePersonal ? ["personalActionTypeBuffsDict"] : []),
        "communityActionTypeBuffsDict",
        "houseActionTypeBuffsDict",
        "achievementActionTypeBuffsDict",
        "mooPassActionTypeBuffsDict",
      ];
      for (const k of keys) addSkillingMetrics(globalMetrics, getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, k));
      return { equipmentMetrics, talismanMetrics, globalMetrics };
    }
    const globalMetrics = cloneSkillingMetrics(getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "skillingActionTypeBuffsDict"));
    subtractSkillingMetrics(globalMetrics, equipmentMetrics);
    subtractSkillingMetrics(globalMetrics, talismanMetrics);
    subtractSkillingMetrics(globalMetrics, getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "consumableActionTypeBuffsDict"));
    if (!includePersonal) {
      subtractSkillingMetrics(globalMetrics, getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "personalActionTypeBuffsDict"));
    }
    return { equipmentMetrics, talismanMetrics, globalMetrics };
  }

  function buildLoanSealEffectCatalog(state, initClientData = null) {
    const itemDetails = state?.itemDetailDict || initClientData?.itemDetailMap || {};
    const buffTypeDetails = state?.buffTypeDetailDict || initClientData?.buffTypeDetailMap || {};
    const itemCountByHrid = new Map();
    const itemMap = state?.characterItemMap;
    const items = itemMap instanceof Map ? Array.from(itemMap.values()) : (itemMap && typeof itemMap === "object" ? Object.values(itemMap) : []);
    for (const item of items) {
      const hrid = String(item?.itemHrid || item?.hrid || "");
      if (!hrid.startsWith("/items/seal_of_")) continue;
      itemCountByHrid.set(hrid, (itemCountByHrid.get(hrid) || 0) + nonNegInt(item?.count ?? item?.quantity ?? item?.amount));
    }
    const activeByHrid = new Map();
    for (const b of Array.isArray(state?.characterBuffs) ? state.characterBuffs : []) {
      const hrid = String(b?.hrid || "");
      if (hrid.startsWith("/personal_buff_types/")) activeByHrid.set(hrid, b);
    }
    return LABYRINTH_LOAN_SEAL_EFFECTS.map((effect) => {
      const itemHrid = String(effect.itemHrid || "");
      const tail = itemHrid.split("/").pop() || "";
      const personalBuffHrid = tail.startsWith("seal_of_") ? `/personal_buff_types/${tail.slice(8)}` : "";
      const itemDetail = getContainerValue(itemDetails, itemHrid) || null;
      const buffDetail = effect.buffTypeHrid ? getContainerValue(buffTypeDetails, effect.buffTypeHrid) : null;
      const activeBuff = personalBuffHrid ? activeByHrid.get(personalBuffHrid) || null : null;
      const rawName = (isChineseUi() ? SEAL_ZH_BY_TAIL[tail] : "") || itemDetail?.name || buffDetail?.name || tail || itemHrid;
      const displayName = String(rawName || "").trim().replace(/^卷轴[·.．]/, "");
      const amount = Math.max(0, finiteNumber(effect.amount));
      return {
        itemHrid,
        displayName,
        sortIndex: nonNegInt(itemDetail?.sortIndex, 9999),
        quantity: nonNegInt(itemCountByHrid.get(itemHrid), 0),
        buffTypeHrid: String(effect.buffTypeHrid || ""),
        amount,
        boostMode: effect.boostMode === "ratio" ? "ratio" : "flat",
        isCombat: effect.isCombat === true,
        personalBuffHrid,
        isActive: Boolean(activeBuff),
        activeBuff,
        canApply: Boolean(effect.buffTypeHrid) && amount > 0,
        labelText: `${displayName} (+${formatTrimNumber(amount * 100, 1)}%)`,
      };
    }).sort((a, b) => (a.sortIndex - b.sortIndex) || a.displayName.localeCompare(b.displayName));
  }

  function buildLoanSimulationOptions(state, catalog, selectedItemHrids) {
    if (!Array.isArray(catalog) || !catalog.length || !Array.isArray(selectedItemHrids) || !selectedItemHrids.length) return null;
    const selectedSet = new Set(selectedItemHrids.map(String));
    const selectedEffects = catalog.filter((e) => selectedSet.has(e.itemHrid) && !e.isActive && e.canApply);
    if (!selectedEffects.length) return null;
    const src = state?.personalActionTypeBuffsDict || state?.skillingActionTypeBuffsDict || {};
    const actionTypes = Object.keys(src)
      .filter((k) => k.startsWith("/action_types/") && k !== "/action_types/combat" && k !== "/action_types/labyrinth" && k !== "/action_types/special")
      .sort();
    const skillingTypes = actionTypes.length ? actionTypes : LABYRINTH_AUTOMATION_SKILL_ROOM_TYPES.map((e) => `/action_types/${e.key}`);
    const loanPersonalActionTypeBuffsDict = {};
    selectedEffects.forEach((effect, idx) => {
      if (effect.isCombat || !effect.buffTypeHrid || effect.amount <= 0) return;
      const useRatio = effect.boostMode === "ratio";
      const entry = {
        uniqueHrid: `/buff_uniques/loan_seal_${effect.itemHrid.split("/").pop() || idx}`,
        typeHrid: effect.buffTypeHrid,
        ratioBoost: useRatio ? effect.amount : 0, ratioBoostLevelBonus: 0,
        flatBoost: useRatio ? 0 : effect.amount, flatBoostLevelBonus: 0,
        startTime: "0001-01-01T00:00:00Z", duration: 0,
      };
      for (const at of skillingTypes) {
        (loanPersonalActionTypeBuffsDict[at] ||= []).push({ ...entry });
      }
    });
    return {
      loanPersonalActionTypeBuffsDict,
      selectedSealItemHrids: selectedEffects.map((e) => e.itemHrid).filter(Boolean),
      selectedEffects,
    };
  }

  function getSkillLevel(skillMap, skillHrid) {
    return Number(getContainerValue(skillMap, skillHrid)?.level || 0);
  }

  function getCrateBuffs(initClientData, itemHrid) {
    const buffs = initClientData && itemHrid ? initClientData.labyrinthCrateDetailMap?.[itemHrid] : null;
    return Array.isArray(buffs) ? buffs : [];
  }

  function normalizeCombatBuffEntry(buff) {
    if (!buff?.typeHrid) return null;
    return {
      uniqueHrid: String(buff.uniqueHrid || ""),
      typeHrid: String(buff.typeHrid),
      ratioBoost: finiteNumber(buff.ratioBoost),
      ratioBoostLevelBonus: finiteNumber(buff.ratioBoostLevelBonus),
      flatBoost: finiteNumber(buff.flatBoost),
      flatBoostLevelBonus: finiteNumber(buff.flatBoostLevelBonus),
      startTime: String(buff.startTime || "0001-01-01T00:00:00Z"),
      duration: Math.max(0, finiteNumber(buff.duration)),
    };
  }

  function buildLabyrinthCombatBuffs(levels) {
    const defs = [
      ["/labyrinth_upgrades/combat_damage", "combat_damage", "/buff_types/damage", "ratioBoost"],
      ["/labyrinth_upgrades/attack_speed", "attack_speed", "/buff_types/attack_speed", "ratioBoost"],
      ["/labyrinth_upgrades/cast_speed", "cast_speed", "/buff_types/cast_speed", "flatBoost"],
      ["/labyrinth_upgrades/critical_rate", "critical_rate", "/buff_types/critical_rate", "flatBoost"],
    ];
    const buffs = [];
    for (const [upgKey, uqKey, typeHrid, valKey] of defs) {
      const lv = getLabyrinthUpgradeLevel(levels, upgKey);
      if (lv > 0) {
        buffs.push(normalizeCombatBuffEntry({ uniqueHrid: `/buff_uniques/labyrinth_upgrade_${uqKey}`, typeHrid, [valKey]: lv * 0.01 }));
      }
    }
    return buffs;
  }

  function getLabyrinthCrateSelection(state) {
    const lab = state?.characterLabyrinth || {};
    const set = state?.characterSetting || {};
    const runActive = Boolean(state?.characterLabyrinth && (
      (Array.isArray(lab.roomData) && lab.roomData.length > 0) ||
      parseLabyrinthPathData(lab.pathData).length > 0 ||
      state.labyrinthRoomProgress ||
      (Array.isArray(state.labyrinthBattleMonsters) && state.labyrinthBattleMonsters.length > 0)
    ));
    const hasSettingKeys = ["labyrinthTeaCrateHrid", "labyrinthCoffeeCrateHrid", "labyrinthFoodCrateHrid"]
      .some((k) => Object.hasOwn(set, k));
    if (!runActive && hasSettingKeys) {
      return {
        teaCrateItemHrid: String(set.labyrinthTeaCrateHrid || ""),
        coffeeCrateItemHrid: String(set.labyrinthCoffeeCrateHrid || ""),
        foodCrateItemHrid: String(set.labyrinthFoodCrateHrid || ""),
        source: "setting",
      };
    }
    return {
      teaCrateItemHrid: String(lab.teaCrateItemHrid || ""),
      coffeeCrateItemHrid: String(lab.coffeeCrateItemHrid || ""),
      foodCrateItemHrid: String(lab.foodCrateItemHrid || ""),
      source: "labyrinth",
    };
  }

  function getCombatCrateBuffs(state, initClientData) {
    const sel = getLabyrinthCrateSelection(state);
    const hrids = [sel.coffeeCrateItemHrid, sel.foodCrateItemHrid].filter(Boolean);
    if (!hrids.length && sel.teaCrateItemHrid && (sel.teaCrateItemHrid.includes("coffee_crate") || sel.teaCrateItemHrid.includes("food_crate"))) {
      hrids.push(sel.teaCrateItemHrid);
    }
    const combatBuffs = [];
    const seen = new Set();
    for (const itemHrid of hrids) {
      for (const raw of getCrateBuffs(initClientData, itemHrid)) {
        const b = normalizeCombatBuffEntry(raw);
        if (!b) continue;
        const k = [b.typeHrid, b.ratioBoost, b.ratioBoostLevelBonus, b.flatBoost, b.flatBoostLevelBonus, b.duration].join("|");
        if (!seen.has(k)) {
          seen.add(k);
          combatBuffs.push(b);
        }
      }
    }
    return { ...sel, combatCrateItemHrids: hrids, combatCrateSignature: hrids.join("+"), combatBuffs };
  }

  function computeMarkovClearStats({ target, start = 0, attempts, successChance, doubleChance, failDelta = 0 }) {
    if (target <= 0) return { clearChance: 1, expectedAttemptsOnClear: 0 };
    if (!Number.isFinite(attempts) || attempts <= 0) return { clearChance: 0, expectedAttemptsOnClear: null };
    const p = clamp01(successChance);
    const d = clamp01(doubleChance);
    if (failDelta === 0 && (p <= 0 || target > attempts * 2)) return { clearChance: 0, expectedAttemptsOnClear: null };
    const q0 = 1 - p;
    const q1 = p * (1 - d);
    const q2 = p * d;
    let dist = new Float64Array(target + 1);
    dist[Math.min(Math.max(0, start), target)] = 1;
    let expNum = 0;
    for (let step = 1; step <= attempts; step++) {
      const next = new Float64Array(target + 1);
      for (let s = 0; s <= target; s++) {
        const prob = dist[s];
        if (prob <= 0) continue;
        if (s === target) {
          next[target] += prob;
          continue;
        }
        next[Math.max(0, s + failDelta)] += prob * q0;
        next[Math.min(target, s + 1)] += prob * q1;
        next[Math.min(target, s + 2)] += prob * q2;
      }
      const gained = next[target] - dist[target];
      if (gained > 0) expNum += step * gained;
      dist = next;
    }
    const clearChance = clamp01(dist[target]);
    return { clearChance, expectedAttemptsOnClear: clearChance > 0 ? expNum / clearChance : null };
  }

  function computeNonEnhancingClearStats({ attempts, successChance, doubleChance, progressPerSuccess, targetProgress }) {
    const eff = getEffectiveSkillingProgressPerSuccess(progressPerSuccess);
    if (!Number.isFinite(targetProgress) || targetProgress <= 0) return { clearChance: 1, expectedAttemptsOnClear: 0 };
    if (!Number.isFinite(eff) || eff <= 0) return { clearChance: 0, expectedAttemptsOnClear: null };
    const neededUnits = Math.ceil(targetProgress / eff - 1e-9);
    return computeMarkovClearStats({ target: neededUnits, start: 0, attempts, successChance, doubleChance, failDelta: 0 });
  }

  function computeEnhancingClearStats({ attempts, successChance, doubleChance, targetLevel, startLevel }) {
    const target = Math.max(0, Math.floor(finiteNumber(targetLevel)));
    const start = Math.max(0, Math.floor(finiteNumber(startLevel)));
    return computeMarkovClearStats({ target, start, attempts, successChance, doubleChance, failDelta: -1 });
  }

  function getBadgeColor(probability) {
    if (probability >= 0.95) return "#1fbf60";
    if (probability >= 0.8) return "#77b82a";
    if (probability >= 0.6) return "#d2ac19";
    if (probability >= 0.4) return "#d27a1f";
    return "#d84b4b";
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.setAttribute("data-mwi-lite", "1");
    style.textContent = `
.mwi-lab-clear-rate-badge {
  position: absolute; right: 1px; bottom: 1px; z-index: 9; max-width: calc(100% - 2px); max-height: 24%;
  padding: 1px 3px; border-radius: 3px; box-sizing: border-box; display: flex; align-items: baseline;
  justify-content: flex-end; gap: 2px; white-space: nowrap; background: rgba(0,0,0,0.35); color: #fff;
  text-shadow: 0 1px 1px rgba(0,0,0,0.55); pointer-events: none; user-select: none;
}
.mwi-lab-clear-rate-badge__chance { font-size: 9px; font-weight: 700; line-height: 1; flex: 0 0 auto; }
.mwi-lab-clear-rate-badge__eta { font-size: 8px; font-weight: 600; line-height: 1; opacity: 0.95; flex: 0 0 auto; }
.mwi-lab-live-action-rate {
  display: inline-block; margin-left: 6px; font-size: 0.875rem; font-weight: 500;
  line-height: 1.2; color: #ffffff; white-space: nowrap; text-shadow: 0 1px 1px rgba(0,0,0,0.35);
}
.mwi-lab-clear-rate-control {
  position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 4px;
  width: min(372px, calc(100vw - 16px)); box-sizing: border-box; padding: 3px 6px; border-radius: 6px;
  background: rgba(0,0,0,0.62); color: var(--mwi-px-text, #f0f4ff); box-shadow: 0 2px 8px rgba(0,0,0,0.28);
  user-select: none; overflow: visible;
}
.mwi-lab-clear-rate-control--inline { margin-left: auto; flex: 0 0 auto; }
.mwi-lab-clear-rate-control--block { margin: 0 0 8px 0; }
.mwi-lab-clear-rate-control__button, .mwi-lab-clear-rate-control__loan-toggle, .mwi-lab-clear-rate-control__log-toggle,
.mwi-lab-auto-estimate-control__button, .mwi-lab-clear-rate-control__loan-calc {
  width: auto; padding: 0 10px; height: 18px; border: 0; border-radius: 5px; background: #3a88ff; color: #fff;
  font-size: 11px; font-weight: 700; line-height: 1; white-space: nowrap; cursor: pointer; flex: 0 0 auto;
}
.mwi-lab-clear-rate-control__button { min-width: 96px; }
.mwi-lab-clear-rate-control__loan-toggle { min-width: 74px; background: rgba(84,126,224,0.95); margin-left: auto; }
.mwi-lab-clear-rate-control__log-toggle { min-width: 54px; background: rgba(77,151,255,0.95); }
.mwi-lab-clear-rate-control__loan-calc { margin-top: 8px; width: 100%; height: 22px; }
.mwi-lab-auto-estimate-control__button { min-width: 74px; height: 24px; }
.mwi-lab-auto-estimate-control__recommend-button { min-width: 88px; }
.mwi-lab-clear-rate-control__button:disabled, .mwi-lab-clear-rate-control__loan-toggle:disabled, .mwi-lab-clear-rate-control__log-toggle:disabled,
.mwi-lab-clear-rate-control__settings-input:disabled, .mwi-lab-auto-estimate-control__button:disabled { opacity: 0.75; cursor: wait; }
.mwi-lab-clear-rate-control__loan-calc:disabled { opacity: 0.72; cursor: not-allowed; }
.mwi-lab-clear-rate-control__loan-panel, .mwi-lab-room-log-floating, .mwi-lab-clear-rate-preview {
  box-sizing: border-box; border: 1px solid rgba(128,170,255,0.45); border-radius: 6px;
  background: rgba(12,16,24,0.96); color: var(--mwi-px-text, #f2f7ff); box-shadow: 0 8px 20px rgba(0,0,0,0.45);
}
.mwi-lab-clear-rate-control__loan-panel {
  position: absolute; top: 0; left: calc(100% + 8px); width: 250px; max-height: 320px; padding: 8px;
  z-index: 2147483645; pointer-events: auto;
}
.mwi-lab-clear-rate-control__loan-panel[hidden], .mwi-lab-room-log-floating[hidden],
.mwi-lab-clear-rate-control__log-panel__title, .mwi-lab-clear-rate-control__text { display: none !important; }
.mwi-lab-clear-rate-control__loan-panel * { pointer-events: auto; }
.mwi-lab-clear-rate-control__loan-panel__title, .mwi-lab-room-log-floating__title, .mwi-lab-clear-rate-preview__title {
  color: var(--mwi-px-sub, #9ec4ff); font-size: 12px; font-weight: 700;
}
.mwi-lab-clear-rate-control__loan-panel__title { margin-bottom: 6px; }
.mwi-lab-clear-rate-control__loan-list, .mwi-lab-clear-rate-control__log-list {
  overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; padding-right: 2px;
}
.mwi-lab-clear-rate-control__loan-list { max-height: 230px; gap: 4px; }
.mwi-lab-clear-rate-control__loan-item { display: grid; grid-template-columns: auto 1fr auto; gap: 6px; align-items: center; font-size: 11px; line-height: 1.2; }
.mwi-lab-clear-rate-control__loan-item input[type="checkbox"] { margin: 0; }
.mwi-lab-clear-rate-control__loan-item__name, .mwi-lab-room-log-floating__title { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mwi-lab-clear-rate-control__loan-item-status { font-size: 10px; opacity: 0.85; white-space: nowrap; }
.mwi-lab-clear-rate-control__loan-item-status--warn { color: #ff7b7b; opacity: 1; font-weight: 700; }
.mwi-lab-room-log-floating {
  position: fixed; top: 92px; right: 14px; width: 340px; max-height: min(62vh, 470px);
  border-radius: 8px; background: rgba(10,14,22,0.97); z-index: 2147483646; pointer-events: auto; user-select: none;
}
.mwi-lab-room-log-floating__header {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 10px 6px; border-bottom: 1px solid rgba(146,182,255,0.24); cursor: move;
}
.mwi-lab-room-log-floating__actions { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; }
.mwi-lab-room-log-floating__clear, .mwi-lab-room-log-floating__close {
  height: 18px; border: 0; border-radius: 4px; background: rgba(255,255,255,0.12); color: #fff; line-height: 1; cursor: pointer;
}
.mwi-lab-room-log-floating__clear { min-width: 40px; font-size: 10px; padding: 0 6px; }
.mwi-lab-room-log-floating__clear:hover { background: rgba(255,181,94,0.45); }
.mwi-lab-room-log-floating__close { width: 18px; font-size: 13px; flex: 0 0 auto; }
.mwi-lab-room-log-floating__close:hover { background: rgba(255,108,108,0.45); }
.mwi-lab-clear-rate-control__log-panel { display: flex; flex-direction: column; gap: 6px; box-sizing: border-box; padding: 8px; }
.mwi-lab-clear-rate-control__log-list { max-height: calc(min(62vh, 470px) - 60px); gap: 6px; }
.mwi-lab-clear-rate-control__log-item {
  border: 1px solid rgba(146,182,255,0.25); border-radius: 5px; background: rgba(22,31,45,0.92);
  padding: 6px 7px; font-size: 11px; line-height: 1.25;
}
.mwi-lab-clear-rate-control__log-item__header { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-weight: 700; color: #eef6ff; }
.mwi-lab-clear-rate-control__log-item__time { opacity: 0.85; font-weight: 600; }
.mwi-lab-clear-rate-control__log-meta { font-size: 10px; color: rgba(221,232,255,0.9); margin-bottom: 4px; }
.mwi-lab-clear-rate-control__log-incomplete {
  display: inline-flex; align-items: center; border-radius: 999px; padding: 0 6px;
  background: rgba(244,124,71,0.22); color: #ffba92; font-size: 10px; font-weight: 700; line-height: 1.4;
}
.mwi-lab-clear-rate-control__log-item__actions { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; }
.mwi-lab-clear-rate-control__log-item__sep { opacity: 0.65; }
.mwi-lab-clear-rate-control__log-action { font-weight: 700; }
.mwi-lab-clear-rate-control__log-action--success { color: #3ddc84; }
.mwi-lab-clear-rate-control__log-action--fail { color: #ff6464; }
.mwi-lab-clear-rate-control__log-action--double {
  color: #ffcf5c;
  background-image: linear-gradient(90deg,#ff5e7e 0%,#ffb55e 24%,#ffe45e 42%,#63e67c 60%,#59c8ff 78%,#d78bff 100%);
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.mwi-lab-clear-rate-control__log-action--unknown { color: #9ab0d8; }
.mwi-lab-clear-rate-control__settings { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; }
.mwi-lab-clear-rate-control__settings-label { font-size: 10px; line-height: 1; opacity: 0.92; }
.mwi-lab-clear-rate-control__settings-input, .mwi-lab-auto-estimate-control__trials-input,
.mwi-lab-auto-estimate-control__target-rate-input {
  height: 22px; box-sizing: border-box; border: 1px solid rgba(150,190,255,0.45); border-radius: 4px;
  background: rgba(20,28,42,0.9); color: #fff; font-size: 11px; font-weight: 700; text-align: center; outline: none;
}
.mwi-lab-clear-rate-control__settings-input { width: 46px; height: 18px; }
.mwi-lab-auto-estimate-control__trials-input { width: 68px; }
.mwi-lab-auto-estimate-control__target-rate-input { width: 64px; }
.mwi-lab-clear-rate-control__progress { flex: 1 1 100%; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.mwi-lab-clear-rate-control__track { width: 100%; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.2); overflow: hidden; }
.mwi-lab-clear-rate-control__bar { width: 0%; height: 100%; background: linear-gradient(90deg,#57d08a 0%,#8ed447 100%); transition: width 0.08s linear; }
.mwi-lab-auto-estimate-control { margin: 6px 0 8px 0; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mwi-lab-auto-estimate-control__settings { display: inline-flex; align-items: center; gap: 6px; }
.mwi-lab-auto-estimate-control__settings-label, .mwi-lab-auto-estimate-control__target-rate-label {
  font-size: 11px; color: rgba(240,244,255,0.92);
}
.mwi-lab-auto-estimate-control__status { font-size: 12px; line-height: 1.2; color: rgba(240,244,255,0.9); }
.mwi-lab-auto-floor-header, .mwi-lab-auto-floor-cell { width: 64px; min-width: 64px; max-width: 64px; white-space: nowrap; text-align: right; }
.mwi-lab-auto-estimate-header, .mwi-lab-auto-estimate-cell { width: 84px; min-width: 84px; max-width: 84px; white-space: nowrap; text-align: right; }
.mwi-lab-auto-recommend-header, .mwi-lab-auto-recommend-cell { width: 96px; min-width: 96px; max-width: 96px; white-space: nowrap; text-align: right; }
.mwi-lab-auto-floor-cell, .mwi-lab-auto-estimate-cell, .mwi-lab-auto-recommend-cell { font-size: 11px; font-weight: 700; padding-right: 6px; color: rgba(240,244,255,0.95); }
.mwi-lab-auto-estimate-cell { color: #fff; font-weight: 600; cursor: default; }
.mwi-lab-auto-estimate-cell__text { color: rgba(240,244,255,0.95); font-weight: 600; }
.mwi-lab-auto-estimate-cell__chance { font-size: 11px; font-weight: 700; }
.mwi-lab-auto-estimate-cell__eta { font-size: 11px; font-weight: 600; opacity: 0.92; }
.mwi-lab-auto-estimate-cell__eta--danger { color: #ff5a5a; opacity: 1; font-weight: 700; }
div[class*="LabyrinthPanel_automationSection"] table[class*="LabyrinthPanel_automationTable"] { width: 100%; max-width: 100%; }
table[class*="LabyrinthPanel_automationTable"] thead th:nth-child(3),
table[class*="LabyrinthPanel_automationTable"] tbody td:nth-child(3) { white-space: nowrap; }
.mwi-lab-clear-rate-preview {
  position: fixed; z-index: 2147483646; min-width: 140px; max-width: 220px; padding: 6px 8px;
  font-size: 11px; line-height: 1.35; pointer-events: none; display: none;
}
.mwi-lab-clear-rate-preview__title { margin-bottom: 4px; font-size: 11px; }
.mwi-lab-clear-rate-preview__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; white-space: nowrap; }
.mwi-lab-clear-rate-preview__label { opacity: 0.78; }
.mwi-lab-clear-rate-preview__value { font-weight: 700; color: #fff; }
`;
    document.head.appendChild(style);
  }

  const STYLE_TEXT_KEY = {
    "/combat_styles/stab": "styleStab", "/combat_styles/slash": "styleSlash", "/combat_styles/smash": "styleSmash",
    "/combat_styles/ranged": "styleRanged", "/combat_styles/magic": "styleMagic",
  };
  const DMG_TEXT_KEY = {
    "/damage_types/water": ["water", "waterResistance"],
    "/damage_types/nature": ["nature", "natureResistance"],
    "/damage_types/fire": ["fire", "fireResistance"],
    "/damage_types/physical": ["physical", "armor"],
  };
  const ROOM_TITLE_KEY = {
    [LABYRINTH_SKILLING_ROOM_TYPE]: "skillingRoomPreview",
    [LABYRINTH_COMBAT_ROOM_TYPE]: "combatRoomPreview",
    [LABYRINTH_TREASURE_ROOM_TYPE]: "treasureRoomPreview",
    [LABYRINTH_DESCEND_ROOM_TYPE]: "floorExitPreview",
  };

  function ensurePreviewTooltip() {
    return document.getElementById(PREVIEW_TOOLTIP_ID) || document.body.appendChild(el("div", { id: PREVIEW_TOOLTIP_ID, className: TIP_CLS }));
  }

  function hidePreviewTooltip() {
    const tt = document.getElementById(PREVIEW_TOOLTIP_ID);
    if (!tt) return;
    tt.style.display = "none";
    tt.style.left = "-9999px";
    tt.style.top = "-9999px";
    tt.textContent = "";
  }

  const formatPreviewPercent = (v) => `${(clamp01(v) * 100).toFixed(1)}%`;
  const formatPreviewDeltaPercent = (v, d = 2) => (Number.isFinite(v) ? `+${(Math.max(0, finiteNumber(v)) * 100).toFixed(nonNegInt(d, 2))}%` : "--");
  const getEffectiveSkillingProgressPerSuccess = (wp) => nonNegInt(wp);

  function computeEfficiencyDeltaForOneLessProgressUnit(targetProgress, effLevel, curEff, neededUnits) {
    const units = Math.floor(finiteNumber(neededUnits));
    if (!(targetProgress > 0) || !(effLevel > 0) || units <= 1) return null;
    const req = Math.ceil(targetProgress / (units - 1) - 1e-9) / effLevel - 1;
    return Number.isFinite(req) ? Math.max(0, req - finiteNumber(curEff)) : null;
  }

  function computeActionSpeedDeltaForOneMoreAttempt(baseSec, curSpeed, attempts) {
    if (!(baseSec > 0)) return null;
    const req = (baseSec * (nonNegInt(attempts) + 1)) / ROOM_DURATION_SECONDS - 1;
    return Number.isFinite(req) ? Math.max(0, req - finiteNumber(curSpeed)) : null;
  }

  function createRoomRewardPreview(state, room) {
    const rt = String(room?.roomType || "");
    const floor = Math.max(1, Math.floor(finiteNumber(state?.characterLabyrinth?.currentFloor, 1)));
    const fmt = (v) => formatTrimNumber(v, 2);
    let rows;
    if (rt === LABYRINTH_COMBAT_ROOM_TYPE || rt === LABYRINTH_SKILLING_ROOM_TYPE) {
      rows = [
        { label: t("tokenExpected"), value: fmt(Math.min(floor * 0.05, 0.5)) },
        { label: t(rt === LABYRINTH_SKILLING_ROOM_TYPE ? "skillingBoxExpected" : "combatBoxExpected"), value: fmt(Math.min(floor * 0.01, 0.1)) },
      ];
    } else if (rt === LABYRINTH_TREASURE_ROOM_TYPE) {
      const box = fmt(Math.min(floor * 0.05, 0.5));
      rows = [
        { label: t("tokenExpected"), value: fmt(Math.min(floor, 10)) },
        { label: t("skillingBoxExpected"), value: box },
        { label: t("combatBoxExpected"), value: box },
      ];
    } else if (rt === LABYRINTH_DESCEND_ROOM_TYPE) {
      const exitRewards = computeFloorExitRewards(floor);
      const box = fmt(exitRewards.skillingBoxes);
      rows = [
        { label: t("tokenExpected"), value: fmt(exitRewards.tokens) },
        { label: t("skillingBoxExpected"), value: box },
        { label: t("combatBoxExpected"), value: box },
        { label: t("refiningChestExpected"), value: fmt(exitRewards.refiningChests) },
      ];
    } else {
      return null;
    }
    return { floor, rows };
  }

  function buildRewardOnlyPreview(state, room) {
    const rewardPreview = createRoomRewardPreview(state, room);
    return rewardPreview ? { type: "reward-only", title: t(ROOM_TITLE_KEY[room?.roomType] || "roomPreview"), rewardPreview } : null;
  }

  function appendPreviewRow(tooltip, label, value) {
    tooltip.appendChild(el("div", { className: `${TIP_CLS}__row` },
      el("span", { className: `${TIP_CLS}__label`, textContent: label }),
      el("span", { className: `${TIP_CLS}__value`, textContent: value })
    ));
  }

  function renderTooltipWithRows(titleText, rows, rewardPreview) {
    const tt = ensurePreviewTooltip();
    tt.textContent = "";
    tt.appendChild(el("div", { className: `${TIP_CLS}__title`, textContent: titleText }));
    for (const [label, value] of rows) appendPreviewRow(tt, String(label), String(value ?? "--"));
    for (const r of rewardPreview?.rows || []) {
      if (r?.label) appendPreviewRow(tt, String(r.label), String(r.value ?? "--"));
    }
    return tt;
  }

  function deriveCombatFailureReasonFromCounts(totalFailures, failedByTimeout, failedByDeath) {
    if (nonNegInt(totalFailures) <= 0) return "";
    return nonNegInt(failedByDeath) > nonNegInt(failedByTimeout) ? t("failureDefense") : t("failureDamage");
  }

  function renderCellPreviewTooltip(preview) {
    if (preview?.type === "reward-only") {
      return renderTooltipWithRows(String(preview.title || t("roomPreview")), [], preview.rewardPreview);
    }
    if (preview?.type === "combat") {
      const rows = [
        [t("combatStyle"), preview.styleLabel || "--"],
        [t("damageType"), preview.damageTypeLabel || "--"],
        [t("attackInterval"), `${finiteNumber(preview.attackIntervalSeconds).toFixed(2)}s`],
        [t("castSpeed"), `${Math.round(finiteNumber(preview.totalCastSpeed) * 100)}%`],
        [preview.styleAccuracyLabel || t("accuracyDefault"), `${Math.round(finiteNumber(preview.styleAccuracy))}`],
        [preview.styleDamageLabel || t("damageDefault"), `${Math.round(finiteNumber(preview.styleDamage))}`],
        [t("maxHp"), `${Math.round(finiteNumber(preview.maxHitpoints))}`],
        [preview.targetEvasionLabel || t("evasionDefault"), `${Math.round(finiteNumber(preview.targetEvasionRating))}`],
        [preview.targetMitigationLabel || t("mitigationDefault"), `${Math.round(finiteNumber(preview.targetMitigationValue))}`],
        ...(Array.isArray(preview.abilities) ? preview.abilities.map((ab) => [`Lv.${Math.max(1, nonNegInt(ab.level, 1))}`, ab.name || "--"]) : []),
      ];
      const tt = renderTooltipWithRows(String(preview.monsterName || "--"), rows, preview.rewardPreview);
      appendPreviewRow(tt, t("operation"), t("rightClickOpenSimulator"));
      if (preview.failureReason) appendPreviewRow(tt, t("failureReason"), String(preview.failureReason));
      return tt;
    }
    const isEnh = preview.type === "enhancing";
    const fmtOptPct = (v, fb = "--") => (Number.isFinite(v) ? formatPreviewPercent(v) : fb);
    const workRaw = finiteNumber(preview.workPower);
    const workEff = getEffectiveSkillingProgressPerSuccess(preview.effectiveProgressPerSuccess ?? workRaw);
    const workText = Math.abs(workRaw - workEff) < 1e-9 ? workRaw.toFixed(2) : `${workRaw.toFixed(2)} -> ${workEff}`;
    const expPerHr = `${(Math.max(0, finiteNumber(preview.experiencePerHour)) / 1000).toFixed(1)}K`;
    const rows = [
      isEnh ? [t("targetEnhancement"), `+${nonNegInt(preview.targetLevel)}`] : [t("workPower"), workText],
      [t("successRate"), formatPreviewPercent(preview.successChance)],
      [t("doubleProgress"), formatPreviewPercent(preview.doubleChance)],
      [t("twoMinuteActions"), `${nonNegInt(preview.attempts)}`],
      [t("actionDuration"), `${finiteNumber(preview.actionSeconds).toFixed(2)}s`],
      [t("experiencePerRoom"), formatTrimNumber(preview.experiencePerRoom, 1)],
      [t("experiencePerHour"), expPerHr],
      ...(isEnh
        ? [
            [t("needSpeedForOneMoreAction"), formatPreviewDeltaPercent(preview.speedDeltaForOneMoreAttempt, 2)],
            [t("speedTierClearChance"), fmtOptPct(preview.speedTierClearChance)],
            [t("nextLevelClearChance"), fmtOptPct(preview.nextLevelClearChance)],
          ]
        : [
            [t("needEfficiencyForOneLessProgress"), preview.efficiencyDeltaForOneLessProgressUnit === null ? t("alreadyOptimal") : formatPreviewDeltaPercent(preview.efficiencyDeltaForOneLessProgressUnit, 2)],
            [t("needSpeedForOneMoreAction"), formatPreviewDeltaPercent(preview.speedDeltaForOneMoreAttempt, 2)],
            [t("nextLevelClearChance"), fmtOptPct(preview.nextLevelClearChance)],
            [t("efficiencyTierClearChance"), fmtOptPct(preview.efficiencyTierClearChance, t("alreadyOptimal"))],
            [t("speedTierClearChance"), fmtOptPct(preview.speedTierClearChance)],
          ]),
      ...(Number.isFinite(preview.nextSkillingSuccessClearChance) ? [[t("nextSkillingSuccessClearChance"), formatPreviewPercent(preview.nextSkillingSuccessClearChance)]] : []),
      ...(Number.isFinite(preview.nextSkillingDoubleProgressClearChance) ? [[t("nextSkillingDoubleProgressClearChance"), formatPreviewPercent(preview.nextSkillingDoubleProgressClearChance)]] : []),
    ];
    return renderTooltipWithRows(t("skillingRoomPreview"), rows, preview.rewardPreview);
  }

  function buildCombatPreview(state, room, initClientData, result = null) {
    if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) return null;
    const monster = initClientData?.combatMonsterDetailMap?.[room.monsterHrid];
    const baseDetails = monster?.combatDetails;
    if (!baseDetails?.combatStats) return null;

    const cs = baseDetails.combatStats;
    const styleHrid = getCombatStyleHrid(cs);
    const dmgHrid = getDamageTypeHrid(cs);
    const roomLevel = positiveNumber(room.recommendedLevel, positiveNumber(baseDetails.combatLevel, 100));
    const scale = roomLevel / 100;
    const abilityScale = roomLevel / Math.max(1, positiveNumber(baseDetails.combatLevel, Math.max(1, Math.floor(roomLevel))));

    const loadout = resolveCombatRoomLoadout(state, room)?.loadout;
    let wStyle = "";
    let wDmg = "";
    if (isCombatLoadout(loadout)) {
      for (const slot of ["/item_locations/two_hand", "/item_locations/main_hand"]) {
        const entry = parseWearableReference(loadout.wearableMap?.[slot]);
        const bs = entry?.itemHrid ? getItemDetailByHrid(state, initClientData, entry.itemHrid)?.equipmentDetail?.combatStats : null;
        if (!bs) continue;
        if (!wStyle) wStyle = (Array.isArray(bs.combatStyleHrids) && bs.combatStyleHrids[0]) || (typeof bs.combatStyleHrid === "string" ? bs.combatStyleHrid : "");
        if (!wDmg && typeof bs.damageType === "string") wDmg = bs.damageType;
        if (wStyle && wDmg) break;
      }
    }
    const pStats = state?.combatUnit?.combatDetails?.combatStats || null;
    const targetStyle = wStyle || getCombatStyleHrid(pStats);
    const targetDmg = wDmg || getDamageTypeHrid(pStats);

    // Direct scaled monster stats (bit-identical to scaled template)
    const lv = (k) => positiveNumber(baseDetails[`${k}Level`], 1) * scale;
    const attack = lv("attack");
    const defense = lv("defense");
    const mult = (k) => Math.max(0.05, 1 + (Number(cs[k]) || 0));
    const styleKey = STYLE_STAT_KEY[styleHrid] || "smash";
    const targetStyleKey = STYLE_STAT_KEY[targetStyle] || "smash";
    const dmgStatLv = styleKey === "ranged" ? lv("ranged") : styleKey === "magic" ? lv("magic") : lv("melee");
    const baseInterval = positiveNumber(baseDetails.attackInterval || cs.attackInterval, COMBAT_ONE_SECOND_NS);
    const attackIntervalNs = baseInterval / (1 + attack / 2000) / Math.max(0.05, 1 + (Number(cs.attackSpeed) || 0));
    const scaledHp = finiteNumber(baseDetails.maxHitpoints, NaN) * scale;
    const maxHitpoints = Number.isFinite(scaledHp) && scaledHp > 0
      ? Math.max(1, Math.floor(scaledHp))
      : Math.floor(10 * (10 + lv("stamina")) + (Number(cs.maxHitpoints) || 0));
    const [resTotalKey, resStatKey] = RESISTANCE_KEYS[targetDmg] || RESISTANCE_KEYS["/damage_types/physical"];
    const targetMitigationValue = finiteNumber(baseDetails[resTotalKey], 0.2 * defense + (Number(cs[resStatKey]) || 0)) * scale;

    const joiner = isChineseUi() ? "" : " ";
    const styleLabelOf = (h) => t(STYLE_TEXT_KEY[h] || "unknown");
    const dmgPair = (h) => DMG_TEXT_KEY[h] || ["unknown", "armor"];
    const abilities = (Array.isArray(monster.abilities) ? monster.abilities : [])
      .filter((a) => a?.abilityHrid)
      .map((a) => {
        const hrid = String(a.abilityHrid);
        const abDetail = getAbilityDetailByHrid(state, initClientData, hrid) || getContainerValue(initClientData?.abilityDetailMap, hrid);
        return {
          level: Math.max(1, Math.round(positiveNumber(a.level, 1) * abilityScale)),
          name: String((isChineseUi() ? ABILITY_ZH_BY_TAIL[hrid.split("/").pop()] : "") || abDetail?.name || hrid.split("/").pop() || hrid),
        };
      });

    return {
      type: "combat",
      monsterName: getMonsterDisplayName(room.monsterHrid, initClientData),
      styleLabel: styleLabelOf(styleHrid),
      damageTypeLabel: t(dmgPair(dmgHrid)[0]),
      attackIntervalSeconds: positiveNumber(attackIntervalNs, COMBAT_ONE_SECOND_NS) / COMBAT_ONE_SECOND_NS,
      totalCastSpeed: finiteNumber(baseDetails.totalCastSpeed),
      styleAccuracyLabel: `${styleLabelOf(styleHrid)}${joiner}${t("accuracySuffix")}`,
      styleDamageLabel: `${styleLabelOf(styleHrid)}${joiner}${t("damageSuffix")}`,
      maxHitpoints: positiveNumber(maxHitpoints, 1),
      styleAccuracy: positiveNumber((10 + attack) * mult(`${styleKey}Accuracy`), 1),
      styleDamage: positiveNumber((10 + dmgStatLv) * mult(`${styleKey}Damage`), 1),
      targetEvasionLabel: `${styleLabelOf(targetStyle)}${joiner}${t("evasionSuffix")}`,
      targetEvasionRating: positiveNumber((10 + defense) * mult(`${targetStyleKey}Evasion`), 1),
      targetMitigationLabel: t(dmgPair(targetDmg)[1]),
      targetMitigationValue,
      rewardPreview: createRoomRewardPreview(state, room),
      failureReason: String(result?.combatMeta?.failureReason || ""),
      abilities,
    };
  }

  function positionPreviewTooltip(tooltip, x, y) {
    tooltip.style.display = "block";
    tooltip.style.left = "0px";
    tooltip.style.top = "0px";
    const w = tooltip.offsetWidth || 180;
    const h = tooltip.offsetHeight || 100;
    let left = x + 12;
    let top = y + 12;
    if (left + w + 8 > window.innerWidth) left = Math.max(8, x - w - 12);
    if (top + h + 8 > window.innerHeight) top = Math.max(8, y - h - 12);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function bindSkillingPreviewEvents(cell) {
    if (!cell || cell["__mwiLabPreviewBound"]) return;
    cell["__mwiLabPreviewBound"] = true;
    const getPreview = () => combatPreviewByCell.get(cell) || skillingPreviewByCell.get(cell) || null;
    const show = (ev) => {
      const p = getPreview();
      if (!p) {
        hidePreviewTooltip();
        return;
      }
      positionPreviewTooltip(renderCellPreviewTooltip(p), ev.clientX, ev.clientY);
    };
    cell.addEventListener("mouseenter", show);
    cell.addEventListener("mousemove", show);
    cell.addEventListener("mouseleave", hidePreviewTooltip);
    cell.addEventListener("contextmenu", (ev) => {
      if (getPreview()?.type !== "combat") return;
      ev.preventDefault();
      ev.stopPropagation();
      openCombatRoomSimulatorFromCell(cell);
    });
  }

  function setCellSkillingPreview(cell, preview) {
    if (!cell || !preview) return;
    bindSkillingPreviewEvents(cell);
    skillingPreviewByCell.set(cell, preview);
  }

  function setCellCombatPreview(cell, preview) {
    if (!cell || !preview) return;
    bindSkillingPreviewEvents(cell);
    combatPreviewByCell.set(cell, preview);
  }


  function getLabyrinthPanelEl() {
    if (!cachedLabPanelEl || !cachedLabPanelEl.isConnected) {
      cachedLabPanelEl = document.querySelector('div[class*="LabyrinthPanel_labyrinthPanel"]');
    }
    return cachedLabPanelEl;
  }

  function getLabyrinthPanelInstance() {
    const rootFiber = findFiber(getLabyrinthPanelEl());
    if (!rootFiber) return null;
    const queue = [rootFiber];
    const visited = new Set();
    for (let steps = 0; queue.length > 0 && steps < 12000; ) {
      const f = queue.shift();
      if (!f || typeof f !== "object" || visited.has(f)) continue;
      visited.add(f);
      steps++;
      const sn = f.stateNode;
      if (sn && typeof sn === "object" && typeof sn.getSkillingRoomTypes === "function" &&
          typeof sn.getCombatRoomTypes === "function" && typeof sn.getEffectiveLevelForRoom === "function") {
        return sn;
      }
      if (f.child) queue.push(f.child);
      if (f.sibling) queue.push(f.sibling);
      if (f.return) queue.push(f.return);
    }
    return null;
  }

  function getAutomationEstimateTable() {
    if (cachedAutoTableEl && cachedAutoTableEl.isConnected) return cachedAutoTableEl;
    const direct = document.querySelector('table[class*="LabyrinthPanel_automationTable"]');
    if (direct) {
      cachedAutoTableEl = direct;
      return direct;
    }
    const panel = getLabyrinthPanelEl();
    if (!panel) return null;
    for (const table of panel.querySelectorAll("table")) {
      const headers = Array.from(table.querySelectorAll("thead th"), (th) => String(th.textContent || "").trim());
      if (headers.some((x) => /房间类型|room\s*type/i.test(x)) && headers.some((x) => /跳过如果高出等级|跳过等级|skip.*level|skip\s*if/i.test(x))) {
        cachedAutoTableEl = table;
        return table;
      }
    }
    return null;
  }

  function clearAutomationWideLayout() {
    for (const node of automationWideLayoutNodes) {
      if (!node?.style) continue;
      node.style.removeProperty("width");
      node.style.removeProperty("max-width");
      node.style.removeProperty("min-width");
    }
    automationWideLayoutNodes = [];
  }

  function applyAutomationWideLayout(section, table) {
    clearAutomationWideLayout();
    if (!section) return;
    const curW = nonNegInt(section.getBoundingClientRect().width, 0);
    if (!curW) return;
    const targetW = Math.min(Math.max(320, Math.floor(window.innerWidth - 24)), curW + 100);
    section.style.setProperty("width", `${targetW}px`, "important");
    section.style.setProperty("max-width", `${targetW}px`, "important");
    section.style.setProperty("min-width", "0px", "important");
    if (table?.style) {
      table.style.setProperty("width", "100%", "important");
      table.style.setProperty("max-width", "100%", "important");
    }
    automationWideLayoutNodes = table ? [section, table] : [section];
  }

  function getAutomationRoomTypeEntries(panel) {
    const skillingRaw = typeof panel?.getSkillingRoomTypes === "function" ? panel.getSkillingRoomTypes() : null;
    const combatRaw = typeof panel?.getCombatRoomTypes === "function" ? panel.getCombatRoomTypes() : null;
    const sList = Array.isArray(skillingRaw) && skillingRaw.length ? skillingRaw : LABYRINTH_AUTOMATION_SKILL_ROOM_TYPES;
    const cList = Array.isArray(combatRaw) && combatRaw.length ? combatRaw : LABYRINTH_AUTOMATION_COMBAT_ROOM_TYPES;
    const out = [];
    for (const r of sList) {
      if (r?.key && r?.skillHrid) out.push({ key: String(r.key), isCombat: false, skillHrid: String(r.skillHrid) });
    }
    for (const r of cList) {
      if (r?.key && r?.monsterHrid) out.push({ key: String(r.key), isCombat: true, monsterHrid: String(r.monsterHrid) });
    }
    return out;
  }

  function getAutomationRoomTypeEntryByKey(key, panel = null) {
    const k = String(key || "");
    return k ? getAutomationRoomTypeEntries(panel || getLabyrinthPanelInstance()).find((e) => e.key === k) || null : null;
  }

  function createAutomationRoomFromEntry(entry, roomLevel) {
    const level = Math.max(1, Math.floor(finiteNumber(roomLevel, 1)));
    return entry?.isCombat
      ? { roomType: LABYRINTH_COMBAT_ROOM_TYPE, monsterHrid: String(entry.monsterHrid || ""), recommendedLevel: level }
      : { roomType: LABYRINTH_SKILLING_ROOM_TYPE, skillHrid: String(entry?.skillHrid || ""), recommendedLevel: level };
  }

  function resolveAutomationRoomLoadoutId(panel, key, state) {
    let val = typeof panel?.getLoadoutIdForRoomType === "function" ? panel.getLoadoutIdForRoomType(key) : null;
    if (!Number.isFinite(Number(val))) val = state?.characterSetting?.[`labyrinthLoadout${toPascalCase(key)}`];
    return nonNegInt(val);
  }

  function resolveAutomationSkipThreshold(panel, key, state, overrides = null) {
    let val = overrides instanceof Map && overrides.has(String(key || "")) ? overrides.get(String(key || "")) : null;
    if (!Number.isFinite(Number(val)) && typeof panel?.getSkipThresholdForRoomType === "function") {
      val = panel.getSkipThresholdForRoomType(key);
    }
    if (!Number.isFinite(Number(val))) val = state?.characterSetting?.[`labyrinthSkip${toPascalCase(key)}`];
    return Math.floor(finiteNumber(Number.isFinite(Number(val)) ? Number(val) : 100, 100));
  }

  const COMBAT_CRATE_SKILL_LEVEL_TYPES = new Set(COMBAT_SKILL_KEYS.map((k) => `/buff_types/${k}_level`));

  function resolveAutomationEffectiveLevel(panel, entry, state, initClientData, options = {}) {
    if (!entry?.isCombat) {
      if (options?.includePersonalBuffs !== false && typeof panel?.getEffectiveLevelForRoom === "function") {
        const fromPanel = finiteNumber(panel.getEffectiveLevelForRoom(createAutomationRoomFromEntry(entry, 1)), NaN);
        if (Number.isFinite(fromPanel)) return Math.max(0, fromPanel);
      }
      const base = positiveNumber(getSkillLevel(state?.characterSkillMap, entry.skillHrid), 1);
      const tea = String(getLabyrinthCrateSelection(state)?.teaCrateItemHrid || "");
      const crateM = getSkillingBuffMetrics(skillHridToSkillId(entry.skillHrid), getCrateBuffs(initClientData, tea));
      return Math.max(0, base + finiteNumber(crateM.skillLevelBonus));
    }
    const candidates = [
      getSkillLevel(state?.characterSkillMap, "/skills/combat"),
      state?.combatUnit?.combatDetails?.combatLevel,
      state?.combatUnit?.combatLevel,
      state?.character?.combatLevel,
    ];
    let baseCombat = candidates.find((v) => Number.isFinite(v) && v > 0);
    if (baseCombat === undefined) {
      const levels = getCombatSkillLevelsFromState(state);
      baseCombat = Math.max(0, COMBAT_SKILL_KEYS.reduce((s, k) => s + finiteNumber(levels[k], 1), 0) / 7);
    }
    let directBonus = 0, skillSum = 0, skillCnt = 0;
    if (state && initClientData) {
      for (const buff of getCombatCrateBuffs(state, initClientData).combatBuffs) {
        const amt = getBuffAmount(buff);
        if (!Number.isFinite(amt) || amt === 0) continue;
        if (buff.typeHrid === "/buff_types/combat_level" || buff.typeHrid === "/buff_types/action_level") directBonus += amt;
        else if (COMBAT_CRATE_SKILL_LEVEL_TYPES.has(buff.typeHrid)) {
          skillSum += amt;
          skillCnt++;
        }
      }
    }
    return Math.max(0, baseCombat + Math.max(0, directBonus + (skillCnt > 0 ? skillSum / skillCnt : 0)));
  }

  function computeAutomationTargetRoomLevel(eff, skipThreshold) {
    return Math.floor(finiteNumber(eff) + Math.floor(finiteNumber(skipThreshold, 100)) - 1);
  }

  function getAutomationRoomLabel(entry, initClientData = null) {
    if (entry?.isCombat) return getMonsterDisplayName(entry.monsterHrid, initClientData, "--");
    const rec = LABYRINTH_SKILL_NAME_BY_KEY[String(entry?.key || "")];
    return (rec ? (isChineseUi() ? rec.zh : rec.en) : entry?.key) || "--";
  }

  function buildAutomationSkipThresholdOverrideMap(entries) {
    const map = new Map();
    const table = entries?.length ? getAutomationEstimateTable() : null;
    if (!table) return map;
    const rows = table.querySelectorAll("tbody tr");
    const n = Math.min(entries.length, rows.length);
    for (let i = 0; i < n; i++) {
      if (!entries[i]?.key) continue;
      const m = String(rows[i].querySelectorAll("td")[2]?.textContent || "").match(/-?\d+/);
      if (m && Number.isFinite(Number(m[0]))) map.set(entries[i].key, Math.floor(Number(m[0])));
    }
    return map;
  }

  function buildAutomationSharedSig(state, targetWinRate = null) {
    if (!state?.characterLabyrinth) return "";
    const s = getLabyrinthCrateSelection(state);
    const base = `crate=${s.teaCrateItemHrid}|${s.coffeeCrateItemHrid}|${s.foodCrateItemHrid}|trials=${getSelectedAutomationCombatTrials()}`;
    return targetWinRate === null ? base : `${base}|target=${normalizeAutomationTargetWinRate(targetWinRate)}`;
  }

  function renderAutomationEstimateTooltip(estimate) {
    if (!estimate || estimate.status !== "ready") {
      return renderTooltipWithRows(String(estimate?.roomLabel || t("automationPreview")), [[t("status"), String(estimate?.message || t("pending"))]]);
    }
    const tt = estimate.detailPreview ? renderCellPreviewTooltip(estimate.detailPreview) : ensurePreviewTooltip();
    const hidden = new Set([t("combatTrials"), "Combat Trials", "战斗次数", t("successRate"), "胜率", "ETA", "耗时", t("tokenExpected"), "代币期望"]);
    const hiddenParts = ["Box Expected", "盒子期望", "盒期望", "紫盒期望", "宝箱期望"];
    for (const row of Array.from(tt.querySelectorAll(`.${TIP_CLS}__row`))) {
      const label = String(row.querySelector(`.${TIP_CLS}__label`)?.textContent || "").trim();
      if (label && (hidden.has(label) || hiddenParts.some((p) => label.includes(p)))) row.remove();
    }
    if (!estimate.detailPreview) {
      tt.textContent = "";
      tt.appendChild(el("div", { className: `${TIP_CLS}__title`, textContent: String(estimate.roomLabel || t("automationPreview")) }));
    }
    appendPreviewRow(tt, t("level"), `Lv.${Math.max(1, nonNegInt(estimate.roomLevel, 1))}`);
    if (!estimate.detailPreview && estimate.isCombat && estimate.failureReason) {
      appendPreviewRow(tt, t("failureReason"), String(estimate.failureReason));
    }
    return tt;
  }

  const getAutomationEstimateFromCell = (cell) => automationEstimateByRoomTypeKey.get(String(cell?.getAttribute("data-mwi-auto-room-key") || "")) || null;
  const getAutomationRecommendFromCell = (cell) => automationRecommendByRoomTypeKey.get(String(cell?.getAttribute("data-mwi-auto-room-key") || "")) || null;

  function bindAutomationCellEvents(cell, isRecommend) {
    const flag = isRecommend ? "__mwiLabAutoRecommendCellBound" : "__mwiLabAutoEstimateCellBound";
    if (!cell || cell[flag]) return;
    cell[flag] = true;
    const read = () => (isRecommend ? getAutomationRecommendFromCell(cell) : getAutomationEstimateFromCell(cell));
    const show = (ev) => {
      const est = read();
      if (!est) {
        hidePreviewTooltip();
        return;
      }
      positionPreviewTooltip(renderAutomationEstimateTooltip(est), ev.clientX, ev.clientY);
    };
    cell.addEventListener("mouseenter", show);
    cell.addEventListener("mousemove", show);
    cell.addEventListener("mouseleave", hidePreviewTooltip);
    cell.addEventListener("contextmenu", (ev) => {
      const key = String(cell.getAttribute("data-mwi-auto-room-key") || "");
      if (!key) return;
      if (!(read()?.isCombat || getAutomationRoomTypeEntryByKey(key)?.isCombat)) return;
      ev.preventDefault();
      ev.stopPropagation();
      openCombatRoomSimulatorFromAutomationCell(cell);
    });
  }

  function ensureTableHeader(table, cls, text, beforeCls = null) {
    const headRow = table?.querySelector("thead tr");
    if (!headRow) return;
    const existing = headRow.querySelector(`.${cls}`);
    if (existing) {
      if (existing.textContent !== text) existing.textContent = text;
      return;
    }
    const th = el("th", { className: cls, textContent: text });
    const ref = beforeCls ? headRow.querySelector(`.${beforeCls}`) : null;
    if (ref) headRow.insertBefore(th, ref);
    else headRow.appendChild(th);
  }

  function removeTableColumns(table, classes) {
    if (!table) return;
    const sel = classes.map((c) => `.${c}`).join(",");
    for (const node of Array.from(table.querySelectorAll(sel))) node.remove();
  }

  function upsertAutomationEstimateCellContent(cell, estimate) {
    if (!cell) return;
    const token = !estimate ? "none"
      : estimate.status !== "ready" ? `status:${estimate.status || ""}:${estimate.message || ""}`
      : `ready:${Math.max(1, nonNegInt(estimate.roomLevel, 1))}:${Math.round(clamp01(estimate.clearChance) * 100)}:${estimate.etaText || ETA_INFINITE_TEXT}`;
    if (cell.getAttribute("data-mwi-auto-render-token") === token) return;
    cell.setAttribute("data-mwi-auto-render-token", token);
    cell.classList.add("mwi-lab-auto-estimate-cell");
    cell.removeAttribute("title");
    cell.textContent = "";
    if (!estimate || estimate.status !== "ready") {
      cell.appendChild(el("span", { className: `mwi-lab-auto-estimate-cell__text`, textContent: estimate ? String(estimate.message || t("pending")) : "--" }));
      return;
    }
    const etaText = String(estimate.etaText || ETA_INFINITE_TEXT);
    const danger = etaText === ETA_INFINITE_TEXT || finiteNumber(estimate.expectedSeconds, Infinity) > 999;
    const dCls = danger ? ` mwi-lab-auto-estimate-cell__eta--danger` : "";
    cell.appendChild(el("span", { className: `mwi-lab-auto-estimate-cell__chance${dCls}`, textContent: `${Math.round(clamp01(estimate.clearChance) * 100)}%` }));
    cell.appendChild(el("span", { className: `mwi-lab-auto-estimate-cell__eta${dCls}`, textContent: ` / ${etaText}` }));
  }

  function upsertAutomationRecommendCellContent(cell, estimate) {
    if (!cell) return;
    const token = !estimate ? "none"
      : estimate.status !== "ready" ? `status:${estimate.status || ""}:${estimate.message || ""}`
      : `ready:${Math.floor(finiteNumber(estimate.levelDelta))}:${Math.max(1, nonNegInt(estimate.roomLevel, 1))}:${Math.round(clamp01(finiteNumber(estimate.clearChance)) * 1000) / 10}`;
    if (cell.getAttribute("data-mwi-auto-recommend-token") === token) return;
    cell.setAttribute("data-mwi-auto-recommend-token", token);
    cell.classList.add("mwi-lab-auto-recommend-cell");
    cell.removeAttribute("title");
    if (!estimate) {
      cell.textContent = "--";
      return;
    }
    if (estimate.status !== "ready") {
      cell.textContent = String(estimate.message || t("pending"));
      return;
    }
    const settingLevel = Math.floor(finiteNumber(estimate.levelDelta)) + 1;
    cell.textContent = settingLevel > 0 ? `+${settingLevel}` : String(settingLevel);
  }

  function ensureAutomationEstimateControl(section) {
    if (!section) return null;
    let root = section.querySelector(`#${AUTOMATION_ESTIMATE_CONTROL_ID}`);
    if (root && root.getAttribute("data-mwi-lab-auto-schema") !== "4") {
      root.remove();
      root = null;
    }
    if (!root) {
      root = el("div", {
        id: AUTOMATION_ESTIMATE_CONTROL_ID,
        className: AUTO_CLS,
        ["data-mwi-lab-auto-schema"]: "4",
      });
      root.innerHTML = `
<div class="${AUTO_CLS}__settings">
  <span class="${AUTO_CLS}__settings-label">${t("combatTrials")}</span>
  <input type="number" class="mwi-lab-auto-estimate-control__trials-input" min="${MIN_COMBAT_SIM_TRIALS}" max="${MAX_COMBAT_SIM_TRIALS}" step="1" value="${loadAutomationCombatSimTrialsSetting()}" inputmode="numeric" />
</div>
<button type="button" class="${AUTO_CLS}__button">${t("calcChance")}</button>
<div class="${AUTO_CLS}__settings">
  <span class="mwi-lab-auto-estimate-control__target-rate-label">${t("targetWinRate")}</span>
  <input type="number" class="mwi-lab-auto-estimate-control__target-rate-input" min="0" max="100" step="0.1" value="${loadAutomationTargetWinRateSetting()}" inputmode="decimal" />
</div>
<button type="button" class="${AUTO_CLS}__button mwi-lab-auto-estimate-control__recommend-button">${t("recommendDelta")}</button>
<span class="${AUTO_CLS}__status">${t("pending")}</span>`;
      section.insertBefore(root, section.firstChild);
    }
    const q = (cls) => root.querySelector(`.${cls}`);
    const setTxt = (node, txt) => { if (node && node.textContent !== txt) node.textContent = txt; };
    setTxt(q(`${AUTO_CLS}__settings-label`), t("combatTrials"));
    setTxt(q("mwi-lab-auto-estimate-control__target-rate-label"), t("targetWinRate"));
    const statusNode = q(`${AUTO_CLS}__status`);
    if (statusNode && !String(statusNode.textContent || "").trim()) statusNode.textContent = t("pending");

    const calcBtn = q(`${AUTO_CLS}__button`);
    if (calcBtn && !calcBtn.dataset.bound) {
      calcBtn.dataset.bound = "1";
      calcBtn.addEventListener("click", () => runAutomationCalculation("estimate"));
    }
    setTxt(calcBtn, t("calcChance"));

    const recBtn = q("mwi-lab-auto-estimate-control__recommend-button");
    if (recBtn && !recBtn.dataset.bound) {
      recBtn.dataset.bound = "1";
      recBtn.addEventListener("click", () => runAutomationCalculation("recommend"));
    }
    setTxt(recBtn, t("recommendDelta"));

    bindNumberInput(q("mwi-lab-auto-estimate-control__trials-input"), {
      load: loadAutomationCombatSimTrialsSetting, save: saveAutomationCombatSimTrialsSetting,
      fallback: DEFAULT_AUTOMATION_COMBAT_SIM_TRIALS, intSync: true,
    });
    bindNumberInput(q("mwi-lab-auto-estimate-control__target-rate-input"), {
      load: loadAutomationTargetWinRateSetting, save: saveAutomationTargetWinRateSetting,
      fallback: DEFAULT_AUTOMATION_TARGET_WIN_RATE,
    });
    return root;
  }

  function readInputOrSetting(rootId, inputCls, load, normalize) {
    const input = document.getElementById(rootId)?.querySelector(`.${inputCls}`);
    if (!input) return load();
    const norm = normalize(Number(input.value));
    if (input.value !== String(norm)) input.value = String(norm);
    return norm;
  }

  const getSelectedAutomationCombatTrials = () =>
    readInputOrSetting(AUTOMATION_ESTIMATE_CONTROL_ID, "mwi-lab-auto-estimate-control__trials-input", loadAutomationCombatSimTrialsSetting, normalizeCombatSimTrials);
  const getSelectedAutomationTargetWinRate = () =>
    readInputOrSetting(AUTOMATION_ESTIMATE_CONTROL_ID, "mwi-lab-auto-estimate-control__target-rate-input", loadAutomationTargetWinRateSetting, normalizeAutomationTargetWinRate);

  function setAutomationEstimateControlStatus(status = {}) {
    const root = document.getElementById(AUTOMATION_ESTIMATE_CONTROL_ID);
    if (!root) return;
    const calcBtn = root.querySelector(`.${AUTO_CLS}__button`);
    const recBtn = root.querySelector(`.mwi-lab-auto-estimate-control__recommend-button`);
    const text = root.querySelector(`.${AUTO_CLS}__status`);
    if (calcBtn && Object.hasOwn(status, "running")) {
      const running = Boolean(status.running);
      for (const node of [calcBtn, recBtn, root.querySelector(`.mwi-lab-auto-estimate-control__trials-input`), root.querySelector(`.mwi-lab-auto-estimate-control__target-rate-input`)]) {
        if (node && node.disabled !== running) node.disabled = running;
      }
      const nextCalc = running && automationEstimateRunningMode === "estimate" ? t("calculating") : t("calcChance");
      const nextRec = running && automationEstimateRunningMode === "recommend" ? t("calculating") : t("recommendDelta");
      if (calcBtn.textContent !== nextCalc) calcBtn.textContent = nextCalc;
      if (recBtn && recBtn.textContent !== nextRec) recBtn.textContent = nextRec;
    }
    if (text && typeof status.message === "string" && text.textContent !== status.message) text.textContent = status.message;
  }

  function renderAutomationEstimateTable(entries) {
    const table = getAutomationEstimateTable();
    if (!table) return;
    const showEst = automationEstimateColumnEnabled;
    const showRec = automationRecommendColumnEnabled;
    const nextSkipTxt = showEst || showRec ? t("skipLevel") : t("skipLevelLong");
    for (const th of table.querySelectorAll("thead th")) {
      const txt = String(th.textContent || "").trim();
      if (txt === nextSkipTxt) break;
      if (/跳过如果高出等级|跳过等级|skip.*level|skip\s*if/i.test(txt)) {
        th.textContent = nextSkipTxt;
        break;
      }
    }
    if (!showEst || !entries?.length) removeTableColumns(table, ["mwi-lab-auto-floor-header", "mwi-lab-auto-estimate-header", "mwi-lab-auto-floor-cell", "mwi-lab-auto-estimate-cell"]);
    if (!showRec || !entries?.length) removeTableColumns(table, ["mwi-lab-auto-recommend-header", "mwi-lab-auto-recommend-cell"]);
    if ((!showEst && !showRec) || !entries?.length) return;

    const rows = Array.from(table.querySelectorAll("tbody tr"));
    if (showEst) {
      ensureTableHeader(table, "mwi-lab-auto-floor-header", t("maxFloor"), "mwi-lab-auto-estimate-header");
      ensureTableHeader(table, "mwi-lab-auto-estimate-header", t("chanceEta"));
    }
    if (showRec) {
      ensureTableHeader(table, "mwi-lab-auto-recommend-header", t("recommendSettingLevel"));
    }
    rows.forEach((row, i) => {
      const entry = entries[i] || null;
      const attrKey = entry ? entry.key : "";
      if (showEst) {
        const est = entry ? automationEstimateByRoomTypeKey.get(entry.key) || null : null;
        let estCell = row.querySelector("td.mwi-lab-auto-estimate-cell");
        let flCell = row.querySelector("td.mwi-lab-auto-floor-cell");
        if (!flCell) {
          flCell = el("td", { className: "mwi-lab-auto-floor-cell" });
          if (estCell) row.insertBefore(flCell, estCell);
          else row.appendChild(flCell);
        }
        if (!estCell) estCell = row.appendChild(el("td", { className: "mwi-lab-auto-estimate-cell" }));
        const flText = !est
          ? "--"
          : (est.status === "skipped" || !(finiteNumber(est.roomLevel, NaN) > 0) || Math.floor(est.roomLevel / 20) < 1)
            ? t("skipRoom")
            : String(Math.floor(est.roomLevel / 20));
        if (flCell.textContent !== flText) flCell.textContent = flText;
        flCell.removeAttribute("title");
        if (estCell.getAttribute("data-mwi-auto-room-key") !== attrKey) estCell.setAttribute("data-mwi-auto-room-key", attrKey);
        if (entry) bindAutomationCellEvents(estCell, false);
        upsertAutomationEstimateCellContent(estCell, entry ? est : null);
      }
      if (showRec) {
        const rec = entry ? automationRecommendByRoomTypeKey.get(entry.key) || null : null;
        const recCell = row.querySelector("td.mwi-lab-auto-recommend-cell") || row.appendChild(el("td", { className: "mwi-lab-auto-recommend-cell" }));
        if (recCell.getAttribute("data-mwi-auto-room-key") !== attrKey) recCell.setAttribute("data-mwi-auto-room-key", attrKey);
        if (entry) bindAutomationCellEvents(recCell, true);
        upsertAutomationRecommendCellContent(recCell, entry ? rec : null);
      }
    });
  }

  const AUTO_STEP_TABLE = [[70, 64], [55, 48], [40, 32], [25, 20], [15, 12], [8, 6], [4, 3], [2, 2]];
  function getAutomationRecommendStep(chanceDiff) {
    const dp = Math.abs(clamp01(finiteNumber(chanceDiff))) * 100;
    return (AUTO_STEP_TABLE.find(([th]) => dp >= th) || [0, 1])[1];
  }

  async function findAutomationRecommendedLevelDelta(params) {
    const targetChance = clamp01(finiteNumber(params.targetChance));
    const targetPct = targetChance * 100;
    const effLevel = Math.max(0, finiteNumber(params.effectiveLevel));
    const maxD = Math.max(0, Math.floor(300));
    const minD = Math.min(-1, Math.floor(-300));
    const isCombat = Boolean(params?.entry?.isCombat);
    const cache = new Map();
    let best = null;
    const pctOf = (c) => Math.round(clamp01(finiteNumber(c)) * 100);
    const passes = (s) => Boolean(s) && pctOf(s.clearChance) >= targetPct;

    const evalDelta = async (rawD) => {
      const d = Math.max(minD, Math.min(maxD, Math.floor(finiteNumber(rawD))));
      if (cache.has(d)) return cache.get(d);
      const roomLevel = Math.max(1, Math.floor(effLevel + d));
      const room = createAutomationRoomFromEntry(params.entry, roomLevel);
      const res = isCombat
        ? await computeCombatRoomClearChance(
            params.state, params.initClientData, room, params.maxEnhancementByItem, null,
            normalizeCombatSimTrials(params.recommendCombatTrials),
            `auto:recommend:${params.entry.key}:${roomLevel}:target${Math.round(targetChance * 1000)}`,
            { includePersonalBuffs: false }
          )
        : computeRoomClearChance(params.state, params.initClientData, room, params.maxEnhancementByItem, { includePersonalBuffs: false });
      const sample = res ? { levelDelta: d, roomLevel, clearChance: clamp01(finiteNumber(res.clearChance)), result: res } : null;
      cache.set(d, sample);
      if (sample) {
        const dp = pctOf(sample.clearChance);
        const diff = Math.abs(dp - targetPct);
        if (!best || diff < best.diff - 1e-9 || (Math.abs(diff - best.diff) <= 1e-9 && d > best.levelDelta)) {
          best = { ...sample, displayChancePercent: dp, diff };
        }
      }
      return sample;
    };

    const nextProbeStep = (cur, diff) => Math.max(getAutomationRecommendStep(diff), Math.min(isCombat ? 96 : 64, Math.max(1, cur * 2)));
    const bisect = async (lo, hi) => {
      while (hi - lo > 1) {
        const mid = Math.floor((lo + hi) / 2);
        if (passes(await evalDelta(mid))) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      await evalDelta(lo);
      await evalDelta(hi);
      return lo;
    };
    const sweepUp = async (startD) => {
      let hiPass = Math.max(minD, Math.min(maxD, startD));
      let streak = 0;
      const maxSteps = isCombat ? 14 : 48;
      const maxStreak = isCombat ? 5 : 14;
      for (let step = 0, p = hiPass + 1; p <= maxD && step < maxSteps; p++, step++) {
        if (passes(await evalDelta(p))) {
          hiPass = p;
          streak = 0;
        } else if (++streak >= maxStreak) {
          break;
        }
      }
      await evalDelta(hiPass);
    };

    const base = await evalDelta(0);
    if (!base) return null;
    const basePass = passes(base);
    let passD = basePass ? 0 : minD - 1;
    let failD = basePass ? maxD + 1 : 0;
    let step = Math.max(isCombat ? 8 : 4, getAutomationRecommendStep(base.clearChance - targetChance));
    const dir = basePass ? 1 : -1;
    const bound = basePass ? maxD : minD;

    for (let p = basePass ? Math.min(maxD, step) : Math.max(minD, -step); basePass ? p <= maxD : p >= minD; ) {
      const s = await evalDelta(p);
      if (basePass) {
        if (!passes(s)) {
          failD = p;
          break;
        }
        passD = p;
        if (passD >= maxD) break;
      } else {
        if (!s) break;
        if (passes(s)) {
          passD = p;
          break;
        }
        if (p === minD) break;
        failD = p;
      }
      step = nextProbeStep(step, s.clearChance - targetChance);
      const anchor = basePass ? passD : failD;
      const next = basePass ? Math.min(bound, anchor + dir * step) : Math.max(bound, anchor + dir * step);
      if (basePass ? next <= anchor : next >= anchor) break;
      p = next;
    }

    const hasBracket = basePass ? failD <= maxD : passD >= minD;
    if (hasBracket) {
      passD = await bisect(passD, failD);
    } else {
      const edge = basePass ? passD : failD;
      await evalDelta(edge);
      if (edge !== bound) await evalDelta(bound);
    }
    if (targetPct >= 99 && (basePass || hasBracket) && passD < maxD) {
      await sweepUp(passD);
    }
    return best;
  }

  async function runAutomationCalculation(mode) {
    if (automationEstimateRunning) return;
    automationEstimateRunningMode = "";
    const state = getGameState();
    const panel = getLabyrinthPanelInstance();
    const failEarly = (msgKey) => {
      automationEstimateStatusText = t(msgKey);
      setAutomationEstimateControlStatus({ running: false, message: automationEstimateStatusText });
    };
    if (!state?.characterLabyrinth || !getAutomationEstimateTable()) {
      failEarly("automationListNotFound");
      return;
    }
    const entries = getAutomationRoomTypeEntries(panel);
    if (!entries.length) {
      failEarly("noCalculableRooms");
      return;
    }

    const isRec = mode === "recommend";
    automationEstimateColumnEnabled = !isRec;
    automationRecommendColumnEnabled = isRec;
    if (!isRec) {
      automationRecommendByRoomTypeKey.clear();
      automationRecommendSignatureByRoomTypeKey.clear();
    }
    renderAutomationEstimateTable(entries);
    const initClientData = getInitClientData();
    if (!initClientData) {
      failEarly("missingClientData");
      return;
    }

    automationEstimateRunning = true;
    automationEstimateRunningMode = mode;
    setAutomationEstimateControlStatus({ running: true, message: t("preparing") });
    try {
      const maxEnh = buildMaxEnhancementByItem(state);
      const targetMap = isRec ? automationRecommendByRoomTypeKey : automationEstimateByRoomTypeKey;
      targetMap.clear();
      const combatTrials = isRec ? normalizeCombatSimTrials(AUTOMATION_RECOMMEND_COMBAT_TRIALS) : saveAutomationCombatSimTrialsSetting(getSelectedAutomationCombatTrials());
      const targetChance = isRec ? clamp01(saveAutomationTargetWinRateSetting(getSelectedAutomationTargetWinRate()) / 100) : 0;
      const skipOverrides = isRec ? null : buildAutomationSkipThresholdOverrideMap(entries);
      let computed = 0, skipped = 0;

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        automationEstimateStatusText = t("calculatingProgressFmt", { current: i + 1, total: entries.length });
        setAutomationEstimateControlStatus({ running: true, message: automationEstimateStatusText });
        const roomLabel = getAutomationRoomLabel(entry, initClientData);
        const eff = resolveAutomationEffectiveLevel(panel, entry, state, initClientData, { includePersonalBuffs: false });

        try {
          if (isRec) {
            const match = await findAutomationRecommendedLevelDelta({
              state, initClientData, entry, maxEnhancementByItem: maxEnh,
              recommendCombatTrials: combatTrials, effectiveLevel: eff, targetChance,
            });
            if (!match) {
              targetMap.set(entry.key, { status: "error", roomLabel, isCombat: entry.isCombat, message: t("calcFailed") });
            } else {
              const roomLevel = Math.max(1, nonNegInt(match.roomLevel, 1));
              const room = createAutomationRoomFromEntry(entry, roomLevel);
              targetMap.set(entry.key, {
                status: "ready", roomLabel, isCombat: entry.isCombat,
                levelDelta: Math.floor(finiteNumber(match.levelDelta)), roomLevel,
                clearChance: clamp01(finiteNumber(match.clearChance)),
                detailPreview: entry.isCombat ? buildCombatPreview(state, room, initClientData, match.result) : match.result?.skillingPreview || null,
                failureReason: String(match.result?.failureReason || ""),
              });
              computed++;
            }
          } else {
            const skip = resolveAutomationSkipThreshold(panel, entry.key, state, skipOverrides);
            const roomLevel = computeAutomationTargetRoomLevel(eff, skip);
            if (roomLevel < 1) {
              targetMap.set(entry.key, { status: "skipped", roomLabel, roomLevel, isCombat: entry.isCombat, message: t("skipRoom") });
              skipped++;
            } else {
              const room = createAutomationRoomFromEntry(entry, roomLevel);
              const res = entry.isCombat
                ? await computeCombatRoomClearChance(state, initClientData, room, maxEnh, null, combatTrials, `auto:${entry.key}:${roomLevel}`, { disableCache: true, includePersonalBuffs: false })
                : computeRoomClearChance(state, initClientData, room, maxEnh, { includePersonalBuffs: false });
              if (!res) {
                targetMap.set(entry.key, { status: "error", roomLabel, roomLevel, isCombat: entry.isCombat, message: t("calcFailed") });
              } else {
                const clearChance = clamp01(finiteNumber(res.clearChance));
                const expectedSeconds = finiteNumber(res.expectedSecondsPerClear, Infinity);
                targetMap.set(entry.key, {
                  status: "ready", roomLabel, roomLevel, isCombat: entry.isCombat, clearChance, expectedSeconds,
                  etaText: formatEtaText(expectedSeconds, Math.round(clearChance * 100)),
                  failureReason: String(res?.combatMeta?.failureReason || ""),
                  combatTrials: entry.isCombat ? combatTrials : 0,
                  detailPreview: entry.isCombat ? buildCombatPreview(state, room, initClientData, res) : res.skillingPreview || null,
                });
                computed++;
              }
            }
          }
        } catch (err) {
          console.error(`[Lab Clear Rate] automation ${mode} failed:`, err);
          targetMap.set(entry.key, { status: "error", roomLabel, isCombat: entry.isCombat, message: t("calcFailed") });
        }
        renderAutomationEstimateTable(entries);
        if ((i + 1) % 2 === 0) await nextFrame();
      }
      automationEstimateStatusText = !isRec && computed === 0 && skipped > 0 ? t("skippedRooms") : t("calcDone");
    } finally {
      automationEstimateRunning = false;
      automationEstimateRunningMode = "";
      setAutomationEstimateControlStatus({ running: false, message: automationEstimateStatusText });
    }
  }

  function refreshAutomationEstimatePanel(state) {
    const table = getAutomationEstimateTable();
    if (!table) {
      clearAutomationWideLayout();
      return;
    }
    const panel = getLabyrinthPanelInstance();
    const entries = getAutomationRoomTypeEntries(panel);
    if (entries.length) {
      const estShared = buildAutomationSharedSig(state);
      const recShared = buildAutomationSharedSig(state, getSelectedAutomationTargetWinRate());
      const overrides = buildAutomationSkipThresholdOverrideMap(entries);
      const nextEst = new Map(), nextRec = new Map();
      let invalidated = false;
      for (const entry of entries) {
        const lid = resolveAutomationRoomLoadoutId(panel, entry.key, state);
        const eff = Math.round(resolveAutomationEffectiveLevel(panel, entry, state, null, { includePersonalBuffs: false }) * 100) / 100;
        const th = resolveAutomationSkipThreshold(panel, entry.key, state, overrides);
        const eSig = `${estShared}|${entry.key}:${th}:${lid}:${eff}`;
        const rSig = `${recShared}|${entry.key}:${lid}:${eff}`;
        nextEst.set(entry.key, eSig);
        nextRec.set(entry.key, rSig);
        if (!automationEstimateRunning) {
          const prevE = automationEstimateSignatureByRoomTypeKey.get(entry.key);
          if (prevE && prevE !== eSig) {
            automationEstimateByRoomTypeKey.delete(entry.key);
            invalidated = true;
          }
          const prevR = automationRecommendSignatureByRoomTypeKey.get(entry.key);
          if (prevR && prevR !== rSig) {
            automationRecommendByRoomTypeKey.delete(entry.key);
            invalidated = true;
          }
        }
      }
      for (const [oldMap, nextMap, dataMap] of [
        [automationEstimateSignatureByRoomTypeKey, nextEst, automationEstimateByRoomTypeKey],
        [automationRecommendSignatureByRoomTypeKey, nextRec, automationRecommendByRoomTypeKey],
      ]) {
        for (const k of Array.from(oldMap.keys())) {
          if (!nextMap.has(k) && dataMap.delete(k)) invalidated = true;
        }
      }
      automationEstimateSignatureByRoomTypeKey = nextEst;
      automationRecommendSignatureByRoomTypeKey = nextRec;
      if (!automationEstimateRunning && invalidated) automationEstimateStatusText = t("pending");
    } else {
      automationEstimateSignatureByRoomTypeKey.clear();
      automationRecommendSignatureByRoomTypeKey.clear();
    }
    const section = table.closest('div[class*="LabyrinthPanel_automationSection"]') || table.parentElement || null;
    applyAutomationWideLayout(section, table);
    ensureAutomationEstimateControl(section);
    setAutomationEstimateControlStatus({ running: automationEstimateRunning, message: automationEstimateStatusText });
    renderAutomationEstimateTable(entries);
  }

  const getSelectedCombatSimTrials = () =>
    readInputOrSetting(CONTROL_ID, `${CTRL_CLS}__settings-input`, loadCombatSimTrialsSetting, normalizeCombatSimTrials);

  function updateLoanCalcButtonState(root = document.getElementById(CONTROL_ID)) {
    const btn = root?.querySelector(`.mwi-lab-clear-rate-control__loan-calc`);
    if (btn) btn.disabled = root.querySelectorAll(`.mwi-lab-clear-rate-control__loan-list input[type="checkbox"]:not(:disabled):checked`).length <= 0;
  }

  function isLoanSealPanelOpen(root = document.getElementById(CONTROL_ID)) {
    const p = root?.querySelector(`.mwi-lab-clear-rate-control__loan-panel`);
    return Boolean(p) && !p.hasAttribute("hidden");
  }

  function positionLoanSealPanel(root = document.getElementById(CONTROL_ID)) {
    const panel = root?.querySelector(`.mwi-lab-clear-rate-control__loan-panel`);
    const list = root?.querySelector(`.mwi-lab-clear-rate-control__loan-list`);
    if (!panel || panel.hasAttribute("hidden")) return;
    const roomRows = Array.isArray(getGameState()?.characterLabyrinth?.roomData) ? getGameState().characterLabyrinth.roomData : [];
    const total = roomRows.flat().length;
    const grid = (total > 0 ? findRoomGridParent(total) : null) || document.querySelector('div[class*="LabyrinthPanel_roomCell"]')?.parentElement || null;
    if (!grid) {
      Object.assign(panel.style, { position: "absolute", top: "0", left: "calc(100% + 8px)", right: "auto", maxHeight: "320px" });
      if (list) list.style.maxHeight = "230px";
      return;
    }
    const r = grid.getBoundingClientRect();
    const vw = Math.max(0, window.innerWidth || document.documentElement.clientWidth || 0);
    const vh = Math.max(0, window.innerHeight || document.documentElement.clientHeight || 0);
    const pw = Math.max(240, Math.ceil(panel.getBoundingClientRect().width || 250));
    let left = Math.round(r.right + 10);
    if (left + pw > vw - 8) left = Math.round(Math.max(8, r.left - pw - 10));
    let top = Math.round(Math.max(8, r.top));
    if (vh > 0) top = Math.min(top, Math.max(8, vh - 140));
    const maxH = Math.max(180, Math.min(420, Math.floor(Math.max(240, vh - top - 8))));
    Object.assign(panel.style, { position: "fixed", left: `${left}px`, top: `${top}px`, right: "auto", maxHeight: `${maxH}px` });
    if (list) list.style.maxHeight = `${Math.max(110, maxH - 90)}px`;
  }

  function renderLoanSealPanel(root = document.getElementById(CONTROL_ID)) {
    const list = root?.querySelector(`.mwi-lab-clear-rate-control__loan-list`);
    const calcBtn = root?.querySelector(`.mwi-lab-clear-rate-control__loan-calc`);
    if (!root?.querySelector(`.mwi-lab-clear-rate-control__loan-panel`) || !list || !calcBtn) return;
    const catalog = buildLoanSealEffectCatalog(getGameState(), getInitClientData());
    const valid = new Set(catalog.map((e) => e.itemHrid));
    if (valid.size) {
      for (const k of Array.from(loanSealSelectionByItemHrid.keys())) if (!valid.has(k)) loanSealSelectionByItemHrid.delete(k);
    }
    list.textContent = "";
    if (!catalog.length) {
      list.appendChild(el("div", { className: "mwi-lab-clear-rate-control__loan-item-status", textContent: t("loanNoOptions") }));
      calcBtn.disabled = true;
      positionLoanSealPanel(root);
      return;
    }
    for (const eff of catalog) {
      const canSel = !eff.isActive && eff.canApply;
      if (!canSel && loanSealSelectionByItemHrid.get(eff.itemHrid)) loanSealSelectionByItemHrid.set(eff.itemHrid, false);
      const cb = el("input", {
        type: "checkbox", disabled: !canSel, checked: canSel && loanSealSelectionByItemHrid.get(eff.itemHrid) === true,
        onChange: (ev) => {
          loanSealSelectionByItemHrid.set(eff.itemHrid, Boolean(ev?.target?.checked));
          updateLoanCalcButtonState(root);
        },
      });
      const warn = eff.isActive || !eff.canApply;
      const statusText = eff.isActive ? `${t("loanAlreadyActive")} x${eff.quantity}`
        : !eff.canApply ? `${t("loanCannotApply")} x${eff.quantity}` : `x${eff.quantity}`;
      const row = el("div", {
        className: "mwi-lab-clear-rate-control__loan-item",
        onClick: (ev) => {
          if (ev?.target?.closest?.('input[type="checkbox"]') || !canSel || cb.disabled) return;
          cb.checked = !cb.checked;
          loanSealSelectionByItemHrid.set(eff.itemHrid, cb.checked);
          updateLoanCalcButtonState(root);
        },
      },
        cb,
        el("span", { className: `mwi-lab-clear-rate-control__loan-item__name`, textContent: eff.labelText }),
        el("span", {
          className: warn ? `mwi-lab-clear-rate-control__loan-item-status mwi-lab-clear-rate-control__loan-item-status--warn` : "mwi-lab-clear-rate-control__loan-item-status",
          textContent: statusText,
          title: eff.isActive && eff.activeBuff?.expiresAt ? String(eff.activeBuff.expiresAt) : null,
        })
      );
      list.appendChild(row);
    }
    updateLoanCalcButtonState(root);
    positionLoanSealPanel(root);
  }

  // Room Log floating panel
  function loadRoomLogPanelPosition() {
    const fb = { left: Math.max(10, (window.innerWidth || 1280) - 360), top: 92 };
    try {
      const p = JSON.parse(localStorage.getItem(ROOM_LOG_POSITION_STORAGE_KEY) || "null");
      if (p && typeof p === "object") return { left: Math.floor(finiteNumber(p.left, fb.left)), top: Math.floor(finiteNumber(p.top, fb.top)) };
    } catch (_e) {}
    return fb;
  }

  function applyRoomLogPanelPosition(panel, pos, persist = false) {
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    const pw = Math.max(280, Math.ceil(rect?.width || 340));
    const ph = Math.max(180, Math.ceil(rect?.height || 320));
    const vw = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 1280);
    const vh = Math.max(240, window.innerHeight || document.documentElement.clientHeight || 720);
    const left = Math.min(Math.max(8, vw - pw - 8), Math.max(8, Math.floor(finiteNumber(pos?.left, 8))));
    const top = Math.min(Math.max(8, vh - ph - 8), Math.max(8, Math.floor(finiteNumber(pos?.top, 8))));
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
    panel.style.right = "auto";
    if (persist) {
      try { localStorage.setItem(ROOM_LOG_POSITION_STORAGE_KEY, JSON.stringify({ left, top })); } catch (_e) {}
    }
  }

  function ensureRoomLogFloatingPanel() {
    let root = document.getElementById(ROOM_LOG_FLOAT_ID);
    if (root) return root;
    const clearBtn = el("button", {
      type: "button", className: "mwi-lab-room-log-floating__clear", textContent: t("roomLogClear"),
      onClick: (ev) => {
        stopEvent(ev);
        roomLogSessions = [];
        activeRoomLogSession = null;
        persistRoomLogStorage();
        refreshRoomLogPanelIfVisible();
      },
    });
    const closeBtn = el("button", {
      type: "button", className: "mwi-lab-room-log-floating__close", title: t("roomLogClose"), textContent: "×",
      onClick: (ev) => {
        stopEvent(ev);
        root.setAttribute("hidden", "hidden");
      },
    });
    const header = el("div", { className: "mwi-lab-room-log-floating__header" },
      el("div", { className: "mwi-lab-room-log-floating__title", textContent: t("roomLogTitleFmt", { count: ROOM_LOG_MAX_SESSIONS }) }),
      el("div", { className: "mwi-lab-room-log-floating__actions" }, clearBtn, closeBtn)
    );
    root = el("div", { id: ROOM_LOG_FLOAT_ID, className: LOG_CLS, hidden: "hidden" },
      header,
      el("div", { className: "mwi-lab-clear-rate-control__log-panel" }, el("div", { className: "mwi-lab-clear-rate-control__log-list" }))
    );
    document.body.appendChild(root);
    applyRoomLogPanelPosition(root, loadRoomLogPanelPosition(), false);

    header.addEventListener("pointerdown", (ev) => {
      if (ev?.target?.closest?.(`.mwi-lab-room-log-floating__close`) || !(ev instanceof PointerEvent) || ev.button !== 0) return;
      ev.preventDefault();
      const init = root.getBoundingClientRect();
      const sx = ev.clientX, sy = ev.clientY;
      const onMove = (m) => applyRoomLogPanelPosition(root, { left: init.left + m.clientX - sx, top: init.top + m.clientY - sy }, false);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        const r = root.getBoundingClientRect();
        applyRoomLogPanelPosition(root, { left: r.left, top: r.top }, true);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });

    if (!roomLogResizeHandler) {
      roomLogResizeHandler = () => {
        const panel = document.getElementById(ROOM_LOG_FLOAT_ID);
        if (!panel || panel.hasAttribute("hidden")) return;
        const r = panel.getBoundingClientRect();
        applyRoomLogPanelPosition(panel, { left: r.left, top: r.top }, true);
      };
      window.addEventListener("resize", roomLogResizeHandler);
    }
    return root;
  }

  function setRoomLogPanelOpen(opening) {
    const panel = opening ? ensureRoomLogFloatingPanel() : document.getElementById(ROOM_LOG_FLOAT_ID);
    if (!panel) return;
    if (opening) {
      panel.removeAttribute("hidden");
      applyRoomLogPanelPosition(panel, loadRoomLogPanelPosition(), false);
      renderRoomLogPanel();
    } else {
      panel.setAttribute("hidden", "hidden");
    }
  }

  function renderRoomLogPanel() {
    const root = ensureRoomLogFloatingPanel();
    const title = root?.querySelector(`.mwi-lab-room-log-floating__title`);
    const list = root?.querySelector(`.mwi-lab-clear-rate-control__log-list`);
    if (!title || !list) return;
    title.textContent = t("roomLogTitleFmt", { count: ROOM_LOG_MAX_SESSIONS });
    const clearBtn = root.querySelector(`.mwi-lab-room-log-floating__clear`);
    if (clearBtn) {
      clearBtn.textContent = t("roomLogClear");
      clearBtn.title = t("roomLogClear");
    }
    const closeBtn = root.querySelector(`.mwi-lab-room-log-floating__close`);
    if (closeBtn) closeBtn.title = t("roomLogClose");
    list.textContent = "";
    if (!roomLogSessions.length) {
      list.appendChild(el("div", { className: "mwi-lab-clear-rate-control__log-meta", textContent: t("roomLogEmpty") }));
      return;
    }
    for (const s of roomLogSessions.slice(0, ROOM_LOG_MAX_SESSIONS)) {
      const lv = nonNegInt(s?.recommendedLevel);
      const rawName = String(s?.skillName || "").trim();
      const cleanName = rawName ? (rawName.replace(/^(技能|skill|skilling|强化|enhancing)\s*[·.:：\-]?\s*/i, "").trim() || rawName) : "--";
      const durText = nonNegInt(s?.startedAt)
        ? t("roomLogDurationFmt", { seconds: Math.max(0, Math.round(Math.max(0, (nonNegInt(s.endedAt) || Date.now()) - nonNegInt(s.startedAt)) / 1000)) })
        : "--";
      const timeText = s?.mode === "combat" ? durText : `${durText} | ${t("roomLogExpFmt", { value: formatTrimNumber(s?.totalExperience) })}`;
      const metaText = s?.mode === "combat" ? t("roomLogComingSoon") : [
        t("roomLogRateFmt", { success: formatRoomLogPercent(clamp01(finiteNumber(s?.successRate)) * 100), double: formatRoomLogPercent(clamp01(finiteNumber(s?.doubleChance)) * 100) }),
        ...(s?.mode === "enhancing"
          ? [t("roomLogEnhFmt", { current: nonNegInt(s.currentEnhLevel), target: nonNegInt(s.targetLevel) })]
          : [t("roomLogWorkFmt", { value: getEffectiveSkillingProgressPerSuccess(s?.progressPerAction) }), t("roomLogProgressFmt", { current: formatRoomLogPercent(Math.max(0, finiteNumber(s?.currentProgressPct))), target: 100 })]),
      ].join(" | ");

      const actionRow = el("div", { className: `mwi-lab-clear-rate-control__log-item__actions` });
      const actions = Array.isArray(s?.actions) ? s.actions : [];
      if (!actions.length) {
        actionRow.appendChild(el("span", { className: `mwi-lab-clear-rate-control__log-action mwi-lab-clear-rate-control__log-action--unknown`, textContent: "--" }));
      } else {
        actions.forEach((a, i) => {
          if (i > 0) actionRow.appendChild(el("span", { className: `mwi-lab-clear-rate-control__log-item__sep`, textContent: " - " }));
          const oc = ["double", "success", "fail"].includes(a?.outcome) ? a.outcome : "unknown";
          actionRow.appendChild(el("span", { className: `mwi-lab-clear-rate-control__log-action mwi-lab-clear-rate-control__log-action--${oc}`, textContent: String(a?.text || "?") }));
        });
      }
      const incReasons = Array.isArray(s?.incompleteReasons) ? s.incompleteReasons : [];
      const incBadge = s?.incomplete || !s?.completed
        ? el("span", { className: "mwi-lab-clear-rate-control__log-incomplete", textContent: incReasons.includes("action_gap") ? `${t("roomLogIncomplete")} · ${t("roomLogActionGap")}` : t("roomLogIncomplete") })
        : null;
      list.appendChild(el("div", { className: "mwi-lab-clear-rate-control__log-item" },
        el("div", { className: `mwi-lab-clear-rate-control__log-item__header` },
          el("span", { textContent: lv > 0 ? `${cleanName} Lv.${lv}` : cleanName }),
          el("span", { className: `mwi-lab-clear-rate-control__log-item__time`, textContent: timeText }),
          incBadge
        ),
        el("div", { className: "mwi-lab-clear-rate-control__log-meta", textContent: metaText }),
        actionRow
      ));
    }
  }

  // Control panel
  function bindControlPanelInteractions(root) {
    if (!root || root["__mwiLabControlBound"]) return;
    const onClick = (cls, fn) => {
      const btn = root.querySelector(`.${cls}`);
      if (btn) {
        btn.addEventListener("click", (ev) => {
          stopEvent(ev);
          fn();
        }, true);
      }
    };
    onClick(`${CTRL_CLS}__button`, () => runManualUpdate());
    onClick("mwi-lab-clear-rate-control__loan-toggle", () => {
      const panel = root.querySelector(`.mwi-lab-clear-rate-control__loan-panel`);
      if (!panel) return;
      if (panel.hasAttribute("hidden")) {
        setRoomLogPanelOpen(false);
        panel.removeAttribute("hidden");
        renderLoanSealPanel(root);
        window.setTimeout(() => { if (root.isConnected && isLoanSealPanelOpen(root)) renderLoanSealPanel(root); }, 180);
      } else {
        panel.setAttribute("hidden", "hidden");
      }
    });
    onClick("mwi-lab-clear-rate-control__log-toggle", () => {
      root.querySelector(`.mwi-lab-clear-rate-control__loan-panel`)?.setAttribute("hidden", "hidden");
      const p = document.getElementById(ROOM_LOG_FLOAT_ID);
      setRoomLogPanelOpen(!(Boolean(p) && !p.hasAttribute("hidden")));
    });
    onClick("mwi-lab-clear-rate-control__loan-calc", () => {
      const state = getGameState();
      const selected = Array.from(loanSealSelectionByItemHrid.entries()).filter(([, on]) => on).map(([k]) => String(k));
      const opts = buildLoanSimulationOptions(state, buildLoanSealEffectCatalog(state, getInitClientData()), selected);
      if (opts) runManualUpdate({ loanPersonalActionTypeBuffsDict: opts.loanPersonalActionTypeBuffsDict, selectedSealItemHrids: opts.selectedSealItemHrids });
    });
    bindNumberInput(root.querySelector(`.${CTRL_CLS}__settings-input`), {
      load: loadCombatSimTrialsSetting, save: saveCombatSimTrialsSetting,
      fallback: DEFAULT_COMBAT_SIM_TRIALS, intSync: true, capture: true,
    });
    root["__mwiLabControlBound"] = true;
  }

  function createControlPanel() {
    let root = document.getElementById(CONTROL_ID);
    if (root && root.getAttribute("data-mwi-lab-clear-schema") !== "6") {
      root.remove();
      root = null;
    }
    if (root) {
      const lbl = root.querySelector(`.${CTRL_CLS}__settings-label`);
      if (lbl) lbl.textContent = t("combatTrials");
      const logBtn = root.querySelector(`.mwi-lab-clear-rate-control__log-toggle`);
      if (logBtn) logBtn.textContent = t("roomLog");
      const txt = root.querySelector(`.${CTRL_CLS}__text`);
      if (txt && !String(txt.textContent || "").trim()) txt.textContent = t("pending");
    } else {
      root = el("div", { id: CONTROL_ID, className: CTRL_CLS, "data-mwi-lab-clear-schema": "6" });
      root.innerHTML = `
<button type="button" class="${CTRL_CLS}__button">${t("calcMaze")}</button>
<div class="${CTRL_CLS}__settings">
  <span class="${CTRL_CLS}__settings-label">${t("combatTrials")}</span>
  <input type="number" class="${CTRL_CLS}__settings-input" min="${MIN_COMBAT_SIM_TRIALS}" max="${MAX_COMBAT_SIM_TRIALS}" step="1" value="${DEFAULT_COMBAT_SIM_TRIALS}" inputmode="numeric" />
</div>
<button type="button" class="mwi-lab-clear-rate-control__log-toggle">${t("roomLog")}</button>
<div class="${CTRL_CLS}__progress">
  <div class="${CTRL_CLS}__track"><div class="${CTRL_CLS}__bar"></div></div>
  <div class="${CTRL_CLS}__text">${t("pending")}</div>
</div>`;
    }
    bindControlPanelInteractions(root);
    refreshRoomLogPanelIfVisible();
    return root;
  }

  function findLongestPathControlHost(gridParent) {
    if (!gridParent) return null;
    const searchRoot = gridParent.closest('div[class*="LabyrinthPanel_activeRun"]') || gridParent.parentElement || gridParent;
    let marker = null;
    for (const xp of [
      ".//*[contains(normalize-space(text()), '最长路径')]",
      ".//*[contains(translate(normalize-space(text()), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'longest path')]",
    ]) {
      const snap = document.evaluate(xp, searchRoot, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
      for (let i = 0; i < snap.snapshotLength; i++) {
        const node = snap.snapshotItem(i);
        const txt = String(node?.textContent || "").trim();
        if (txt && txt.length <= 96) {
          marker = node;
          break;
        }
      }
      if (marker) break;
    }
    if (!marker) {
      marker = Array.from(searchRoot.querySelectorAll("div, span, p, strong")).find((n) => {
        if (n.childElementCount > 0) return false;
        const txt = String(n.textContent || "").replace(/\s+/g, "").toLowerCase();
        return txt.includes("最长路径") || txt.includes("longestpath");
      });
    }
    if (!marker) return null;
    for (let d = 0, host = marker.parentElement; d < 4 && host; d++, host = host.parentElement) {
      if (getComputedStyle(host).display.includes("flex")) return host;
    }
    return marker.parentElement;
  }

  function ensureControlPanel(gridParent) {
    if (!gridParent) return document.getElementById(CONTROL_ID);
    const root = createControlPanel();
    const inlineHost = findLongestPathControlHost(gridParent);
    if (inlineHost) {
      root.classList.add(`${CTRL_CLS}--inline`);
      root.classList.remove(`${CTRL_CLS}--block`);
      if (root.parentElement !== inlineHost) inlineHost.appendChild(root);
    } else {
      const gridContainer = gridParent.parentElement || gridParent;
      const host = gridContainer.parentElement || gridContainer;
      if (!host) return document.getElementById(CONTROL_ID);
      root.classList.add(`${CTRL_CLS}--block`);
      root.classList.remove(`${CTRL_CLS}--inline`);
      if (root.parentElement !== host || root.nextElementSibling !== gridContainer) host.insertBefore(root, gridContainer);
    }
    if (isLoanSealPanelOpen(root)) positionLoanSealPanel(root);
    return root;
  }

  function setControlStatus(status) {
    const root = document.getElementById(CONTROL_ID);
    if (!root) return;
    const btn = root.querySelector(`.${CTRL_CLS}__button`);
    if (btn && Object.hasOwn(status, "running")) {
      const running = Boolean(status.running);
      btn.disabled = running;
      btn.textContent = running ? t("calculating") : t("calcMaze");
      for (const cls of ["mwi-lab-clear-rate-control__loan-toggle", "mwi-lab-clear-rate-control__log-toggle", `${CTRL_CLS}__settings-input`]) {
        const node = root.querySelector(`.${cls}`);
        if (node) node.disabled = running;
      }
      const loanCalc = root.querySelector(`.mwi-lab-clear-rate-control__loan-calc`);
      if (loanCalc) {
        if (running) loanCalc.disabled = true;
        else updateLoanCalcButtonState(root);
      }
    }
    const bar = root.querySelector(`.${CTRL_CLS}__bar`);
    if (bar && Object.hasOwn(status, "ratio")) {
      bar.style.width = `${(clamp01(finiteNumber(status.ratio)) * 100).toFixed(1)}%`;
    }
    const text = root.querySelector(`.${CTRL_CLS}__text`);
    if (text && typeof status.message === "string") text.textContent = status.message;
  }

  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

  function createProgressTracker(totalUnits) {
    const safeTotal = Math.max(1, Math.floor(finiteNumber(totalUnits, 1)));
    let completed = 0;
    const update = (msg) => {
      const ratio = clamp01(completed / safeTotal);
      setControlStatus({ running: true, ratio, message: msg || t("progressFmt", { percent: Math.round(ratio * 100) }) });
    };
    update(t("preparing"));
    return {
      add(units = 1, msg) {
        completed = Math.min(safeTotal, completed + nonNegInt(units));
        update(msg);
      },
      finish(msg) {
        completed = safeTotal;
        update(msg || t("calcDone"));
      },
    };
  }

  async function fetchCombatWorkerChunkText(url) {
    const res = await fetch(url, { cache: "force-cache", credentials: "omit" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.text();
  }

  function buildCombatSimulatorWorkerSource(vendorChunkSource, workerChunkSource) {
    const prelude = `"use strict";
var __webpack_modules__ = {}, __webpack_module_cache__ = {};
function __webpack_require__(id) {
  if (__webpack_module_cache__[id] !== undefined) return __webpack_module_cache__[id].exports;
  var mod = (__webpack_module_cache__[id] = { exports: {} });
  if (!__webpack_modules__[id]) throw new Error("Missing webpack module: " + id);
  __webpack_modules__[id](mod, mod.exports, __webpack_require__);
  return mod.exports;
}
__webpack_require__.o = function (o, p) { return Object.hasOwn(o, p); };
__webpack_require__.d = function (e, def) {
  for (var k in def) if (__webpack_require__.o(def, k) && !__webpack_require__.o(e, k)) Object.defineProperty(e, k, { enumerable: true, get: def[k] });
};
__webpack_require__.r = function (e) {
  if (typeof Symbol !== "undefined" && Symbol.toStringTag) Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  Object.defineProperty(e, "__esModule", { value: true });
};
var __webpack_chunk_array__ = [];
__webpack_chunk_array__.push = function (data) {
  var mods = data[1] || {}, rt = data[2];
  for (var id in mods) if (__webpack_require__.o(mods, id)) __webpack_modules__[id] = mods[id];
  if (rt) rt(__webpack_require__);
};
self["webpackChunkmwicombatsimulator"] = __webpack_chunk_array__;`;

    const suffix = `
(function () {
  var Player = __webpack_require__("./src/combatsimulator/player.js").default;
  var CombatSimulator = __webpack_require__("./src/combatsimulator/combatSimulator.js").default;
  var Labyrinth = __webpack_require__("./src/combatsimulator/labyrinth.js").default;
  var ONE_SEC_NS = 1e9, ONE_HOUR_NS = 3600 * ONE_SEC_NS;
  var PERSONAL_SEAL_DETAILS = {
    "/items/seal_of_combat_drop": { typeHrid: "/buff_types/combat_drop_quantity", flatBoost: 0.15, ratioBoost: 0 },
    "/items/seal_of_attack_speed": { typeHrid: "/buff_types/attack_speed", flatBoost: 0, ratioBoost: 0.15 },
    "/items/seal_of_cast_speed": { typeHrid: "/buff_types/cast_speed", flatBoost: 0.15, ratioBoost: 0 },
    "/items/seal_of_damage": { typeHrid: "/buff_types/damage", flatBoost: 0, ratioBoost: 0.08 },
    "/items/seal_of_critical_rate": { typeHrid: "/buff_types/critical_rate", flatBoost: 0.1, ratioBoost: 0 },
    "/items/seal_of_wisdom": { typeHrid: "/buff_types/wisdom", flatBoost: 0.2, ratioBoost: 0 },
    "/items/seal_of_rare_find": { typeHrid: "/buff_types/rare_find", flatBoost: 0.6, ratioBoost: 0 }
  };

  function clone(v) {
    if (v === null || v === undefined) return v;
    return typeof structuredClone === "function" ? structuredClone(v) : JSON.parse(JSON.stringify(v));
  }
  function finite(v, fb) { var n = Number(v); return Number.isFinite(n) ? n : fb; }
  function uniqueStrings(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null), out = [];
    for (var i = 0; i < raw.length; i++) {
      var s = String(raw[i] || "");
      if (s && !seen[s]) { seen[s] = true; out.push(s); }
    }
    return out;
  }
  function normalizeBuffs(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null), out = [];
    for (var i = 0; i < raw.length; i++) {
      var b = raw[i], typeHrid = String((b && b.typeHrid) || "");
      if (!typeHrid) continue;
      var norm = {
        uniqueHrid: String((b && b.uniqueHrid) || ""),
        typeHrid: typeHrid,
        ratioBoost: finite(b && b.ratioBoost, 0),
        ratioBoostLevelBonus: finite(b && b.ratioBoostLevelBonus, 0),
        flatBoost: finite(b && b.flatBoost, 0),
        flatBoostLevelBonus: finite(b && b.flatBoostLevelBonus, 0),
        startTime: String((b && b.startTime) || "0001-01-01T00:00:00Z"),
        duration: Math.max(0, finite(b && b.duration, 0))
      };
      var key = [norm.typeHrid, norm.ratioBoost, norm.ratioBoostLevelBonus, norm.flatBoost, norm.flatBoostLevelBonus, norm.duration].join("|");
      if (!seen[key]) { seen[key] = true; out.push(norm); }
    }
    return out;
  }
  function buildPersonalBuffs(raw) {
    var items = uniqueStrings(raw), buffs = [];
    for (var i = 0; i < items.length; i++) {
      var hrid = items[i], d = PERSONAL_SEAL_DETAILS[hrid];
      if (!d) continue;
      buffs.push({
        uniqueHrid: "/buff_uniques/personal_" + hrid.split("/").pop(),
        typeHrid: d.typeHrid,
        ratioBoost: d.ratioBoost,
        ratioBoostLevelBonus: 0,
        flatBoost: d.flatBoost,
        flatBoostLevelBonus: 0,
        startTime: "0001-01-01T00:00:00Z",
        duration: 0
      });
    }
    return normalizeBuffs(buffs);
  }
  function patchEncounterRecorder() {
    var proto = CombatSimulator && CombatSimulator.prototype;
    if (!proto || proto.__mwiLabEncounterRecorderPatched) return;
    var origStart = proto.startNewEncounter, origEnd = proto.checkEncounterEnd;
    if (typeof origStart !== "function" || typeof origEnd !== "function") return;
    proto.startNewEncounter = function () {
      var res = origStart.apply(this, arguments);
      if (this && this.labyrinth) {
        if (!this.__mwiLabEncounterStats || !Array.isArray(this.__mwiLabEncounterStats.completed)) {
          this.__mwiLabEncounterStats = { completed: [], currentStartNs: null };
        }
        this.__mwiLabEncounterStats.currentStartNs = Math.max(0, finite(this.simulationTime, 0));
      }
      return res;
    };
    proto.checkEncounterEnd = function () {
      var before = Math.max(0, Math.floor(finite(this && this.simResult ? this.simResult.encounters : 0, 0)));
      var stats = this && this.__mwiLabEncounterStats;
      var startNs = stats ? finite(stats.currentStartNs, NaN) : NaN;
      var ended = origEnd.apply(this, arguments);
      if (ended && this && this.labyrinth) {
        if (!stats || !Array.isArray(stats.completed)) stats = this.__mwiLabEncounterStats = { completed: [], currentStartNs: null };
        var after = Math.max(0, Math.floor(finite(this && this.simResult ? this.simResult.encounters : 0, 0)));
        var reason = after > before ? "success" : (this.allPlayersDead === true ? "death" : "timeout");
        var endNs = Math.max(0, finite(this.simulationTime, 0));
        var beginNs = Number.isFinite(startNs) ? Math.max(0, startNs) : endNs;
        stats.completed.push({ reason: reason, startNs: beginNs, endNs: endNs, durationNs: Math.max(0, endNs - beginNs) });
        stats.currentStartNs = null;
      }
      return ended;
    };
    proto.__mwiLabEncounterRecorderPatched = true;
  }
  function getDeathCount(simResult, playerHrid) {
    var deaths = simResult && simResult.deaths;
    if (!deaths || typeof deaths !== "object") return 0;
    var direct = Math.floor(finite(deaths[playerHrid], 0));
    if (direct > 0) return direct;
    var total = 0;
    for (var k in deaths) {
      if (Object.hasOwn(deaths, k) && String(k).indexOf("player") === 0) {
        total += Math.max(0, Math.floor(finite(deaths[k], 0)));
      }
    }
    return total;
  }
  async function simulateSingleRoomBatch(params) {
    var roomSec = Math.max(1, Number(params.roomDurationSeconds) || 120);
    var trials = Math.max(1, Math.floor(Number(params.trials) || 1));
    var roomLevel = Math.max(1, Math.floor(Number(params.mazeDifficulty) || 100));
    var monsterHrid = String(params.monsterHrid || "");
    var playerDto = clone(params.playerDto);
    if (!playerDto || !monsterHrid) throw new Error("Missing playerDto or monsterHrid");

    var player;
    try {
      player = Player.createFromDTO(playerDto);
    } catch (beltErr) {
      if (playerDto && playerDto.equipment && playerDto.equipment["/equipment_types/belt"]) {
        var fallbackDto = clone(playerDto);
        delete fallbackDto.equipment["/equipment_types/belt"];
        player = Player.createFromDTO(fallbackDto);
      } else {
        throw beltErr;
      }
    }
    player.food = [null, null, null];
    player.drinks = [null, null, null];
    player.extraBuffs = normalizeBuffs(buildPersonalBuffs(params.playerPersonalBuffItemHrids).concat(params.labyrinthCombatBuffs || []));
    var labyrinth = new Labyrinth(monsterHrid, roomLevel, uniqueStrings(params.mazeCrateItemHrids));
    player.zoneBuffs = labyrinth && Array.isArray(labyrinth.buffs) ? labyrinth.buffs : [];

    patchEncounterRecorder();
    var simulator = new CombatSimulator([player], null, labyrinth, { enableHpMpVisualization: false });
    var limitNs = Math.max(1, Math.floor(roomSec * trials * ONE_SEC_NS));
    simulator.__mwiLabEncounterStats = { completed: [], currentStartNs: null };
    var simResult = await simulator.simulate(limitNs);

    var encounters = Math.max(0, Math.floor(finite(simResult && simResult.encounters, 0)));
    var deaths = clone((simResult && simResult.deaths) || {});
    var completedEnc = Array.isArray(simulator.__mwiLabEncounterStats && simulator.__mwiLabEncounterStats.completed)
      ? simulator.__mwiLabEncounterStats.completed.slice() : [];
    var failedByDeath = Math.max(0, getDeathCount(simResult, String(player.hrid || "player1")));
    var failedByTimeout = Math.max(0, completedEnc.length - encounters - failedByDeath);
    var completedTrials = Math.max(0, encounters + failedByDeath + failedByTimeout);
    var simulatedNs = Math.max(0, finite(simResult && simResult.simulatedTime, limitNs));
    var completedSpentNs = 0, minSec = Infinity, maxSec = 0;
    for (var i = 0; i < completedEnc.length; i++) {
      var durNs = Math.max(0, finite(completedEnc[i] && completedEnc[i].durationNs, 0));
      completedSpentNs += durNs;
      var sec = durNs / ONE_SEC_NS;
      if (sec < minSec) minSec = sec;
      if (sec > maxSec) maxSec = sec;
    }
    if (!Number.isFinite(minSec)) minSec = 0;
    var lastFinishNs = Math.max(0, finite(simResult && simResult.lastEncounterFinishTime, 0));
    var completedTimeNs = lastFinishNs > 0 ? lastFinishNs : completedSpentNs;
    return {
      successes: encounters,
      trials: completedTrials,
      totalSpentSeconds: Math.max(0, completedTimeNs / ONE_SEC_NS),
      minElapsedSeconds: minSec,
      maxElapsedSeconds: maxSec,
      failedByTimeout: failedByTimeout,
      failedByDeath: failedByDeath,
      debug: {
        encounters: encounters,
        simulatedTime: simulatedNs,
        deaths: deaths
      }
    };
  }
  self.onmessage = async function (event) {
    var data = event && event.data ? event.data : {};
    if (data.type !== "simulate_room") return;
    try {
      var trials = Math.max(1, Math.floor(Number(data.trials) || 1));
      var run = await simulateSingleRoomBatch({
        playerDto: data.playerDto,
        playerPersonalBuffItemHrids: data.playerPersonalBuffItemHrids,
        labyrinthCombatBuffs: data.labyrinthCombatBuffs,
        monsterHrid: data.monsterHrid,
        mazeDifficulty: data.mazeDifficulty,
        roomDurationSeconds: data.roomDurationSeconds,
        mazeCrateItemHrids: data.mazeCrateItemHrids,
        trials: trials
      });
      self.postMessage({ type: "room_progress", requestId: data.requestId, completed: trials, trials: trials });
      self.postMessage({
        type: "room_result",
        requestId: data.requestId,
        successes: Math.max(0, Math.floor(finite(run.successes, 0))),
        trials: Math.max(1, Math.floor(finite(run.trials, trials))),
        totalSpentSeconds: Math.max(0, finite(run.totalSpentSeconds, 0)),
        minElapsedSeconds: Math.max(0, finite(run.minElapsedSeconds, 0)),
        maxElapsedSeconds: Math.max(0, finite(run.maxElapsedSeconds, 0)),
        failedByTimeout: Math.max(0, Math.floor(finite(run.failedByTimeout, 0))),
        failedByDeath: Math.max(0, Math.floor(finite(run.failedByDeath, 0))),
        firstRunDebug: run.debug || null
      });
    } catch (err) {
      self.postMessage({ type: "room_error", requestId: data.requestId, error: err && err.message ? err.message : String(err) });
    }
  };
})();`;

    return [prelude, vendorChunkSource, workerChunkSource, suffix].join("\n\n");
  }

  function resetCombatSimulatorWorker(error) {
    if (combatSimulatorWorker) {
      try { combatSimulatorWorker.terminate(); } catch (_e) {}
    }
    combatSimulatorWorker = null;
    if (combatSimulatorWorkerUrl) {
      URL.revokeObjectURL(combatSimulatorWorkerUrl);
      combatSimulatorWorkerUrl = "";
    }
    if (combatWorkerPendingRequests.size > 0) {
      const reason = error || new Error("Combat worker reset");
      for (const pending of combatWorkerPendingRequests.values()) pending.reject(reason);
      combatWorkerPendingRequests.clear();
    }
  }

  async function ensureCombatSimulatorWorker() {
    const simUrls = resolveCombatSimUrls(getInitClientData());
    if (combatSimulatorWorker && combatWorkerScriptChannel === simUrls.channel) return combatSimulatorWorker;
    if (combatSimulatorWorker && combatWorkerScriptChannel !== simUrls.channel) {
      resetCombatSimulatorWorker(new Error("Combat simulator channel switched"));
      combatWorkerScriptPromise = null;
    }
    if (!combatWorkerScriptPromise || combatWorkerScriptChannel !== simUrls.channel) {
      combatWorkerScriptChannel = simUrls.channel;
      combatWorkerScriptPromise = Promise.all([
        fetchCombatWorkerChunkText(simUrls.vendorUrl),
        fetchCombatWorkerChunkText(simUrls.workerUrl),
      ]).then(([vendor, worker]) => buildCombatSimulatorWorkerSource(vendor, worker));
    }
    const workerSource = await combatWorkerScriptPromise;
    combatSimulatorWorkerUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
    const worker = new Worker(combatSimulatorWorkerUrl);
    worker.addEventListener("message", (event) => {
      const msg = event?.data || {};
      const pending = combatWorkerPendingRequests.get(msg.requestId);
      if (!pending) return;
      if (msg.type === "room_progress") {
        const target = Math.min(pending.trials, Math.max(0, Math.floor(finiteNumber(msg.completed))));
        const delta = Math.max(0, target - pending.completed);
        pending.completed = target;
        if (delta > 0 && pending.progressTracker) pending.progressTracker.add(delta);
        return;
      }
      combatWorkerPendingRequests.delete(msg.requestId);
      if (msg.type === "room_result") {
        if (pending.progressTracker && pending.completed < pending.trials) pending.progressTracker.add(pending.trials - pending.completed);
        pending.resolve(msg);
      } else {
        pending.reject(new Error(String(msg.error || "Unknown combat worker error")));
      }
    });
    worker.addEventListener("error", (event) => {
      resetCombatSimulatorWorker(new Error(event?.message || "Combat simulator worker crashed"));
      combatWorkerScriptPromise = null;
    });
    combatSimulatorWorker = worker;
    return combatSimulatorWorker;
  }

  async function simulateCombatRoomWithWorker(params, progressTracker) {
    const worker = await ensureCombatSimulatorWorker();
    const requestId = ++combatWorkerRequestId;
    const trials = Math.max(1, Math.floor(finiteNumber(params?.trials, 1)));
    return new Promise((resolve, reject) => {
      combatWorkerPendingRequests.set(requestId, { resolve, reject, completed: 0, trials, progressTracker });
      try {
        worker.postMessage({
          type: "simulate_room",
          requestId,
          playerDto: deepCloneJson(params.playerDto),
          playerPersonalBuffItemHrids: deepCloneJson(params.playerPersonalBuffItemHrids),
          labyrinthCombatBuffs: deepCloneJson(params.labyrinthCombatBuffs),
          monsterHrid: params.monsterHrid,
          mazeDifficulty: params.mazeDifficulty,
          roomDurationSeconds: params.roomDurationSeconds,
          mazeCrateItemHrids: deepCloneJson(params.mazeCrateItemHrids),
          trials,
        });
      } catch (err) {
        combatWorkerPendingRequests.delete(requestId);
        reject(err);
      }
    });
  }

  function getGridRoomCells(parent) {
    return Array.from(parent.children).filter((n) => String(n.className || "").includes("LabyrinthPanel_roomCell"));
  }

  function findRoomGridParent(totalCells) {
    if (cachedRoomGridParentEl && cachedRoomGridParentEl.isConnected && getGridRoomCells(cachedRoomGridParentEl).length === totalCells) {
      return cachedRoomGridParentEl;
    }
    const parentCount = new Map();
    for (const cell of document.querySelectorAll('div[class*="LabyrinthPanel_roomCell"]')) {
      if (cell.parentElement) parentCount.set(cell.parentElement, (parentCount.get(cell.parentElement) || 0) + 1);
    }
    const candidates = Array.from(parentCount.entries()).filter(([, c]) => c === totalCells).map(([p]) => p);
    if (!candidates.length) return null;
    cachedRoomGridParentEl =
      candidates.find((p) => p.querySelector('svg[aria-label="Exit"], use[href$="#flag"], use[xlink\\:href$="#flag"]')) || candidates[0];
    return cachedRoomGridParentEl;
  }

  function findRoomGridCells(totalCells) {
    const p = findRoomGridParent(totalCells);
    return p ? getGridRoomCells(p) : [];
  }

  function parseRoomKey(roomKey) {
    if (!roomKey) return null;
    const [x, y] = String(roomKey).split(",").map(Number);
    return Number.isInteger(x) && Number.isInteger(y) ? { x, y } : null;
  }

  function getRoomKeyFromCell(cell) {
    if (!cell) return "";
    const x = Number(cell.getAttribute("data-room-x"));
    const y = Number(cell.getAttribute("data-room-y"));
    return Number.isInteger(x) && Number.isInteger(y) ? `${x},${y}` : "";
  }

  function parseLabyrinthPathData(pathData) {
    if (Array.isArray(pathData)) return pathData;
    if (typeof pathData === "string" && pathData) {
      try {
        const p = JSON.parse(pathData);
        return Array.isArray(p) ? p : [];
      } catch (_e) {}
    }
    return [];
  }

  function getCurrentPathRoomKey(state) {
    const pt = parseLabyrinthPathData(state?.characterLabyrinth?.pathData)[0];
    if (!pt) return "";
    const x = Number(pt.x), y = Number(pt.y);
    return Number.isInteger(x) && Number.isInteger(y) ? `${x},${y}` : "";
  }

  // Live action rate
  function clearLiveActionRateDisplay() {
    document.getElementById(LIVE_ACTION_RATE_ID)?.remove();
    lastLiveActionRateToken = "";
  }

  function refreshLiveActionRateDisplay(state, roomProgressOverride = null) {
    const rp = roomProgressOverride || (state && typeof state === "object" ? state.labyrinthRoomProgress || null : null);
    if (!rp || typeof rp !== "object") {
      clearLiveActionRateDisplay();
      return;
    }
    const isEnh = rp.targetLevel !== null && rp.targetLevel !== undefined;
    const sc = normalizeChance(rp.successRate);
    const dc = normalizeChance(rp.doubleProgressChance);
    const ac = nonNegInt(rp.actionCounter);
    const token = isEnh
      ? ["enh", ac, nonNegInt(rp.currentEnhLevel), nonNegInt(rp.targetLevel), Math.round(sc * 10000), Math.round(dc * 10000)].join("|")
      : ["skill", ac, Math.round(clamp01(finiteNumber(rp.currentProgress)) * 10000), Math.round(finiteNumber(rp.currentWorkValue) * 1000),
          Math.round(finiteNumber(rp.targetWorkValue) * 1000), Math.round(finiteNumber(rp.progressPerAction) * 1000), Math.round(sc * 10000), Math.round(dc * 10000)].join("|");
    if (token === lastLiveActionRateToken && document.getElementById(LIVE_ACTION_RATE_ID)) return;

    const actionMs = Math.max(1, finiteNumber(rp.actionTimeMs, (isEnh ? BASE_ENHANCING_ACTION_SECONDS : BASE_ACTION_SECONDS) * 1000));
    const totalAttempts = nonNegInt((ROOM_DURATION_SECONDS * 1000) / actionMs, 0);
    const attemptsLeft = Math.max(0, totalAttempts - ac);
    let clearChance, text, extraTitle;
    if (isEnh) {
      const targetLevel = nonNegInt(rp.targetLevel);
      if (targetLevel <= 0) {
        clearLiveActionRateDisplay();
        return;
      }
      const curLevel = nonNegInt(rp.currentEnhLevel);
      clearChance = clamp01(finiteNumber(computeEnhancingClearStats({ attempts: attemptsLeft, successChance: sc, doubleChance: dc, targetLevel, startLevel: curLevel })?.clearChance, 0));
      text = t("liveEnhFmt", { chance: (clearChance * 100).toFixed(1), current: curLevel, target: targetLevel, left: attemptsLeft });
      extraTitle = t("liveEnhTitleFmt", { current: curLevel, target: targetLevel });
    } else {
      const targetWork = Math.max(0, finiteNumber(rp.targetWorkValue));
      if (targetWork <= 0) {
        clearLiveActionRateDisplay();
        return;
      }
      let curWork = Math.max(0, finiteNumber(rp.currentWorkValue));
      if (curWork <= 0) {
        const pr = clamp01(finiteNumber(rp.currentProgress));
        if (pr > 0) curWork = targetWork * pr;
      }
      const pps = getEffectiveSkillingProgressPerSuccess(Math.max(0, finiteNumber(rp.progressPerAction)));
      clearChance = clamp01(finiteNumber(computeNonEnhancingClearStats({ attempts: attemptsLeft, successChance: sc, doubleChance: dc, progressPerSuccess: pps, targetProgress: Math.max(0, targetWork - curWork) })?.clearChance, 0));
      text = t("liveBasicFmt", { chance: (clearChance * 100).toFixed(1), left: attemptsLeft });
      extraTitle = t("liveProgressFmt", { current: Math.round(curWork), target: Math.round(targetWork) });
    }
    const title = [
      t("liveSuccessFmt", { chance: (sc * 100).toFixed(1) }),
      t("liveDoubleFmt", { chance: (dc * 100).toFixed(1) }),
      t("liveActionsFmt", { current: ac, total: totalAttempts }),
      extraTitle,
    ].join(" | ");
    const actionName = document.querySelector("div[class*='Header_actionName']");
    const host = actionName ? actionName.querySelector("div[class*='Header_displayName']") || actionName : null;
    if (!host) return;
    let node = document.getElementById(LIVE_ACTION_RATE_ID);
    if (!node || node.parentElement !== host) {
      node?.remove();
      node = host.appendChild(el("span", { id: LIVE_ACTION_RATE_ID, className: "mwi-lab-live-action-rate" }));
    }
    node.textContent = text;
    node.style.color = "#ffffff";
    node.style.fontSize = "0.875rem";
    node.title = title;
    lastLiveActionRateToken = token;
  }

  function handleLiveActionRateWsObject(msg) {
    if (!msg || msg.type !== "labyrinth_room_progress") return;
    refreshLiveActionRateDisplay(null, msg);
    handleRoomLogProgressMessage(msg);
  }

  // Room display cleanup, transition & auto-recalc
  function getRoomAtKey(state, roomKey) {
    const pt = parseRoomKey(roomKey);
    return pt ? state?.characterLabyrinth?.roomData?.[pt.y]?.[pt.x] || null : null;
  }

  function clearSingleRoomDisplay(state, roomKey) {
    const rows = state?.characterLabyrinth?.roomData;
    const pt = parseRoomKey(roomKey);
    if (!pt || !Array.isArray(rows) || !rows.length) return;
    const cols = Array.isArray(rows[0]) ? rows[0].length : 0;
    if (!cols || pt.x < 0 || pt.y < 0 || pt.x >= cols || pt.y >= rows.length) return;
    const cell = findRoomGridCells(rows.length * cols)[pt.y * cols + pt.x];
    if (!cell) return;
    cell.querySelector(`.${BADGE_CLASS}`)?.remove();
    skillingPreviewByCell.delete(cell);
    combatPreviewByCell.delete(cell);
    activeEstimateRoomKeys.delete(roomKey);
  }

  function syncCompletedRoomCleanup(state) {
    if (!state?.characterLabyrinth) {
      lastProgressRoomKey = "";
      wasRoomChallengeRunning = false;
      lastObservedPathRoomKey = "";
      return;
    }
    const curKey = getCurrentPathRoomKey(state);
    const running = Boolean(state.labyrinthRoomProgress || (Array.isArray(state.labyrinthBattleMonsters) && state.labyrinthBattleMonsters.length > 0));
    if (running) {
      if (!wasRoomChallengeRunning) lastProgressRoomKey = curKey || lastObservedPathRoomKey || lastProgressRoomKey;
      else if (!lastProgressRoomKey && curKey) lastProgressRoomKey = curKey;
      wasRoomChallengeRunning = true;
      if (curKey) lastObservedPathRoomKey = curKey;
      return;
    }
    const toCheck = wasRoomChallengeRunning && lastProgressRoomKey ? lastProgressRoomKey
      : (!wasRoomChallengeRunning && lastObservedPathRoomKey && curKey && curKey !== lastObservedPathRoomKey ? lastObservedPathRoomKey : "");
    if (toCheck && !isCalculableRoom(getRoomAtKey(state, toCheck))) clearSingleRoomDisplay(state, toCheck);
    lastProgressRoomKey = "";
    wasRoomChallengeRunning = false;
    lastObservedPathRoomKey = curKey || "";
  }

  function getLabyrinthDisplaySignature(state) {
    const lab = state?.characterLabyrinth;
    return lab ? hashString(stableStringify({ startedAt: String(lab.startedAt || ""), currentFloor: nonNegInt(lab.currentFloor) })) : "";
  }

  function getCalculableRoomEntries(state) {
    const roomData = state?.characterLabyrinth?.roomData;
    if (!Array.isArray(roomData) || !roomData.length) return [];
    const parts = [];
    roomData.forEach((row, y) => {
      if (!Array.isArray(row)) return;
      row.forEach((room, x) => {
        const rt = String(room?.roomType || "");
        if (rt === LABYRINTH_COMBAT_ROOM_TYPE || rt === LABYRINTH_SKILLING_ROOM_TYPE) {
          parts.push(`${x},${y}|${rt}|${room.monsterHrid || ""}|${room.skillHrid || ""}|${nonNegInt(room.recommendedLevel)}`);
        }
      });
    });
    return parts.sort();
  }

  function resetAutoRecalcState() {
    autoRecalcArmed = false;
    autoRecalcLabyrinthSignature = "";
    lastCalculatedCalculableRoomEntries = new Set();
    pendingAutoRecalcRoomKeys = new Set();
    if (autoRecalcTimerId) {
      window.clearTimeout(autoRecalcTimerId);
      autoRecalcTimerId = 0;
    }
  }

  function getNewCalculableRoomKeys(state) {
    if (!autoRecalcArmed || manualUpdateRunning || !Array.isArray(state?.characterLabyrinth?.roomData)) return [];
    const sig = getLabyrinthDisplaySignature(state);
    if (!sig) return [];
    if (autoRecalcLabyrinthSignature && sig !== autoRecalcLabyrinthSignature) {
      resetAutoRecalcState();
      return [];
    }
    const added = new Set();
    for (const entry of getCalculableRoomEntries(state)) {
      if (!lastCalculatedCalculableRoomEntries.has(entry)) {
        const k = entry.split("|")[0];
        if (k) added.add(k);
      }
    }
    return Array.from(added);
  }

  function scheduleAutoRecalcIfNeeded(state) {
    const keys = getNewCalculableRoomKeys(state);
    if (!keys.length) return;
    for (const k of keys) pendingAutoRecalcRoomKeys.add(k);
    if (autoRecalcTimerId) return;
    autoRecalcTimerId = window.setTimeout(() => {
      autoRecalcTimerId = 0;
      for (const k of getNewCalculableRoomKeys(getGameState())) pendingAutoRecalcRoomKeys.add(k);
      const list = Array.from(pendingAutoRecalcRoomKeys);
      pendingAutoRecalcRoomKeys.clear();
      if (list.length) runManualUpdate({ trigger: "auto-new-tiles", roomKeys: list });
    }, 600);
  }

  function markLabyrinthTransition(nextSignature = "", preserveTooltip = false) {
    if (!preserveTooltip) hidePreviewTooltip();
    skillingPreviewByCell = new WeakMap();
    combatPreviewByCell = new WeakMap();
    activeEstimateRoomKeys.clear();
    const cells = cachedRoomGridParentEl?.isConnected
      ? getGridRoomCells(cachedRoomGridParentEl)
      : Array.from(document.querySelectorAll('div[class*="LabyrinthPanel_roomCell"]'));
    for (const cell of cells) cell.querySelector(`.${BADGE_CLASS}`)?.remove();
    lastProgressRoomKey = "";
    wasRoomChallengeRunning = false;
    lastObservedPathRoomKey = "";
    lastLabyrinthDisplaySignature = String(nextSignature || "");
    resetAutoRecalcState();
  }

  function formatEtaText(expectedSeconds, shownPercent) {
    if (shownPercent === 0 || expectedSeconds === Infinity) return ETA_INFINITE_TEXT;
    if (!Number.isFinite(expectedSeconds)) return "--";
    const s = Math.max(0, Math.ceil(expectedSeconds));
    return s > 999 ? "999+" : `${s}s`;
  }

  function upsertBadge(cell, probability, expectedSeconds, details) {
    let badge = cell.querySelector(`.${BADGE_CLASS}`);
    if (!badge) {
      cell.style.position = "relative";
      badge = cell.appendChild(el("div", { className: BADGE_CLASS },
        el("div", { className: `${BADGE_CLASS}__chance` }),
        el("div", { className: `${BADGE_CLASS}__eta` })
      ));
    }
    const chanceNode = badge.querySelector(`.${BADGE_CLASS}__chance`) || badge.appendChild(el("div", { className: `${BADGE_CLASS}__chance` }));
    const etaNode = badge.querySelector(`.${BADGE_CLASS}__eta`) || badge.appendChild(el("div", { className: `${BADGE_CLASS}__eta` }));
    const shownPercent = Math.round(probability * 100);
    chanceNode.textContent = `${shownPercent}%`;
    etaNode.textContent = formatEtaText(expectedSeconds, shownPercent);
    badge.style.backgroundColor = getBadgeColor(probability);
    badge.title = details;
  }

  function computeRoomClearChance(state, initClientData, room, maxEnhancementByItem, options = {}) {
    if (!room || room.roomType !== LABYRINTH_SKILLING_ROOM_TYPE || !room.skillHrid) return null;
    const skillId = skillHridToSkillId(room.skillHrid);
    if (!skillId) return null;
    const actionTypeHrid = skillIdToActionTypeHrid(skillId);
    const isEnh = skillId === "enhancing";
    const crateSel = getLabyrinthCrateSelection(state);
    const upgLevels = resolveLabyrinthUpgradeLevels(options);
    const upgMetrics = buildLabyrinthUpgradeSkillingMetrics(upgLevels);
    const labExpBonus = getLabyrinthUpgradeExperienceBonus(upgLevels);
    const { equipmentMetrics, talismanMetrics, globalMetrics } = getSkillingGlobalMetrics(state, skillId, actionTypeHrid, { includePersonalBuffs: false });
    const fallbackLoadoutMetrics = addSkillingMetrics(cloneSkillingMetrics(equipmentMetrics), talismanMetrics);
    const roomLoadout = getSkillingRoomLoadoutMetrics(state, initClientData, room, skillId, actionTypeHrid, maxEnhancementByItem, fallbackLoadoutMetrics);
    const crateMetrics = getSkillingBuffMetrics(skillId, getCrateBuffs(initClientData, String(crateSel?.teaCrateItemHrid || "")));
    const combined = createEmptySkillingMetrics();
    for (const part of [globalMetrics, roomLoadout.metrics, crateMetrics, upgMetrics]) {
      addSkillingMetrics(combined, part);
    }

    const baseSkillLevel = getSkillLevel(state.characterSkillMap, room.skillHrid);
    const { skillLevelBonus, efficiencyBonus, actionSpeedBonus, successBonus, crateDoubleProgressBonus, gatheringBonus } = combined;
    const expDetail = computeSkillingExperienceBonusForRoom(
      state, skillId, actionTypeHrid, [roomLoadout.metrics, crateMetrics], false, labExpBonus, globalMetrics
    );
    const experienceBonus = finiteNumber(expDetail?.totalBonus);
    const effLevel = baseSkillLevel + skillLevelBonus;
    const roomLevel = Number(room.recommendedLevel || 0);
    const levelBonusOf = (lv) => {
      const d = lv - roomLevel;
      return d >= 0 ? d * 0.005 : d * 0.01;
    };
    const levelBonus = levelBonusOf(effLevel);
    const successChance = computeSkillingSuccessChance(effLevel, roomLevel, successBonus, BASE_SKILLING_SUCCESS_RATE);
    const doubleChance = clamp01(crateDoubleProgressBonus + gatheringBonus);
    const baseSec = isEnh ? BASE_ENHANCING_ACTION_SECONDS : BASE_ACTION_SECONDS;
    const actionSeconds = baseSec / Math.max(0.05, 1 + actionSpeedBonus);
    const attempts = Math.max(1, Math.floor(ROOM_DURATION_SECONDS / actionSeconds));
    const experiencePerRoom = Math.max(0, Math.max(0, roomLevel * 50) * Math.max(0, finiteNumber(expDetail?.multiplier, 1)));
    const speedDelta = computeActionSpeedDeltaForOneMoreAttempt(baseSec, actionSpeedBonus, attempts);

    const targetEnhLevel = isEnh ? 5 : null;
    const workPower = isEnh ? null : Math.max(0, effLevel * (1 + efficiencyBonus));
    const progressPerSuccess = isEnh ? null : nonNegInt(workPower);
    const targetProgress = isEnh ? null : roomLevel * 10;
    const neededUnits = !isEnh && progressPerSuccess > 0 ? Math.ceil(targetProgress / progressPerSuccess - 1e-9) : 0;
    const effDelta = isEnh ? null : computeEfficiencyDeltaForOneLessProgressUnit(targetProgress, effLevel, efficiencyBonus, neededUnits);

    const runStats = (att, sc, dc, pps = progressPerSuccess) => (
      isEnh
        ? computeEnhancingClearStats({ attempts: att, successChance: sc, doubleChance: dc, targetLevel: targetEnhLevel, startLevel: 0 })
        : computeNonEnhancingClearStats({ attempts: att, successChance: sc, doubleChance: dc, progressPerSuccess: pps, targetProgress })
    );
    const clearStats = runStats(attempts, successChance, doubleChance);
    const chanceOf = (st) => clamp01(finiteNumber(st?.clearChance));
    const nextLvlSucc = computeSkillingSuccessChance(effLevel + 1, roomLevel, successBonus, BASE_SKILLING_SUCCESS_RATE);
    const nextLvlPps = isEnh ? null : nonNegInt((effLevel + 1) * (1 + efficiencyBonus), 0);
    const nextUpgSucc = computeSkillingSuccessChance(effLevel, roomLevel, successBonus + 0.005, BASE_SKILLING_SUCCESS_RATE);
    const nextUpgDbl = clamp01(doubleChance + 0.01);
    const succUpgLv = getLabyrinthUpgradeLevel(upgLevels, "/labyrinth_upgrades/skilling_success");
    const dblUpgLv = getLabyrinthUpgradeLevel(upgLevels, "/labyrinth_upgrades/skilling_double_progress");

    const clearChance = clearStats.clearChance;
    const expSecSuccess = Number.isFinite(clearStats.expectedAttemptsOnClear) ? clearStats.expectedAttemptsOnClear * actionSeconds : null;
    const expectedSecondsPerClear = clearChance > 0 && Number.isFinite(expSecSuccess)
      ? (clearChance * expSecSuccess + (1 - clearChance) * ROOM_DURATION_SECONDS) / clearChance
      : Infinity;
    const expSecWithEntry = clearChance > 0 && Number.isFinite(expSecSuccess)
      ? (clearChance * (expSecSuccess + ROOM_ENTRY_SECONDS) + (1 - clearChance) * (ROOM_DURATION_SECONDS + ROOM_ENTRY_SECONDS)) / clearChance
      : Infinity;
    const experiencePerHour = Number.isFinite(expSecWithEntry) && expSecWithEntry > 0
      ? Math.max(0, experiencePerRoom * (3600 / expSecWithEntry))
      : 0;

    const preview = {
      type: isEnh ? "enhancing" : "skilling",
      ...(isEnh
        ? { targetLevel: targetEnhLevel }
        : {
            workPower,
            effectiveProgressPerSuccess: progressPerSuccess,
            efficiencyDeltaForOneLessProgressUnit: effDelta,
            efficiencyTierClearChance: effDelta === null
              ? null
              : chanceOf(runStats(attempts, successChance, doubleChance, nonNegInt(effLevel * (1 + efficiencyBonus + effDelta), 0))),
          }),
      successChance,
      doubleChance,
      attempts,
      actionSeconds,
      speedDeltaForOneMoreAttempt: speedDelta,
      speedTierClearChance: Number.isFinite(speedDelta) ? chanceOf(runStats(attempts + 1, successChance, doubleChance)) : null,
      nextLevelClearChance: chanceOf(runStats(attempts, nextLvlSucc, doubleChance, nextLvlPps)),
      nextSkillingSuccessClearChance: succUpgLv < 12
        ? chanceOf(runStats(attempts, nextUpgSucc, doubleChance))
        : null,
      nextSkillingDoubleProgressClearChance: dblUpgLv < 12
        ? chanceOf(runStats(attempts, successChance, nextUpgDbl))
        : null,
      experiencePerRoom,
      experiencePerHour,
      rewardPreview: createRoomRewardPreview(state, room),
    };

    const pct1 = (v) => `${(v * 100).toFixed(1)}%`;
    return {
      clearChance,
      expectedSecondsPerClear,
      skillingPreview: preview,
      debug: [
        `skill=${skillId}`,
        `loadout=${roomLoadout.loadoutInfo.loadout?.name || roomLoadout.loadoutInfo.loadoutId || "current"}`,
        `mode=${roomLoadout.mode}`,
        `base=${baseSkillLevel.toFixed(2)}`,
        `skill+${skillLevelBonus.toFixed(2)}`,
        `globalSkill+${globalMetrics.skillLevelBonus.toFixed(2)}`,
        `lvlBonus=${pct1(levelBonus)}`,
        `eff+${pct1(efficiencyBonus)}`,
        `globalEff+${pct1(globalMetrics.efficiencyBonus)}`,
        upgMetrics.actionSpeedBonus > 0 ? `labAct+${pct1(upgMetrics.actionSpeedBonus)}` : "",
        upgMetrics.efficiencyBonus > 0 ? `labEff+${pct1(upgMetrics.efficiencyBonus)}` : "",
        upgMetrics.successBonus > 0 ? `labSuccess+${pct1(upgMetrics.successBonus)}` : "",
        upgMetrics.crateDoubleProgressBonus > 0 ? `labDouble+${pct1(upgMetrics.crateDoubleProgressBonus)}` : "",
        `exp+${pct1(experienceBonus)}`,
        `exp(wisdom)=${pct1(finiteNumber(expDetail?.genericBonus))}`,
        `exp(skilling)=${pct1(finiteNumber(expDetail?.skillingBonus))}`,
        `exp(skill)=${pct1(finiteNumber(expDetail?.skillBonus))}`,
        labExpBonus > 0 ? `labExp+${pct1(labExpBonus)}` : "",
        `success=${pct1(successChance)}`,
        `globalSuccess+${pct1(globalMetrics.successBonus)}`,
        `double=${pct1(doubleChance)}`,
        isEnh ? `target=+${targetEnhLevel}` : `target=${Math.round(targetProgress)}`,
        isEnh ? "" : `work=${workPower.toFixed(2)}${Math.abs(workPower - progressPerSuccess) > 1e-9 ? `->${progressPerSuccess}` : ""}`,
        `attempts=${attempts}`,
        `eta=${formatEtaText(expectedSecondsPerClear, Math.round(clearChance * 100))}`,
      ].filter(Boolean).join(" | "),
    };
  }

  function toPascalCase(text) {
    return String(text || "").split("_").filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join("");
  }

  function getLabyrinthRoomLoadoutSettingKey(room) {
    const raw = room?.roomType === LABYRINTH_SKILLING_ROOM_TYPE ? skillHridToSkillId(room.skillHrid)
      : room?.roomType === LABYRINTH_COMBAT_ROOM_TYPE ? String(room.monsterHrid || "").split("/").pop() || "" : "";
    const suffix = toPascalCase(raw);
    return suffix ? `labyrinthLoadout${suffix}` : "";
  }

  function getLoadoutById(dict, id) {
    const num = Number(id);
    if (!dict || !Number.isFinite(num)) return null;
    return dict[num] || dict[String(num)] || Object.values(dict).find((v) => Number(v?.id) === num) || null;
  }

  function getLabyrinthRoomLoadout(state, room) {
    const settingKey = getLabyrinthRoomLoadoutSettingKey(room);
    const loadoutId = Number(state?.characterSetting?.[settingKey] || 0);
    return { settingKey, loadoutId, loadout: getLoadoutById(state?.characterLoadoutDict, loadoutId) };
  }

  const isCombatLoadout = (l) => Boolean(l && l.actionTypeHrid === "/action_types/combat");

  function resolveCombatRoomLoadout(state, room) {
    const direct = getLabyrinthRoomLoadout(state, room);
    const selectedLoadoutId = Number(direct.loadoutId || 0);
    if (isCombatLoadout(direct.loadout) && selectedLoadoutId > 0) return { ...direct, source: "room", selectedLoadoutId };

    // Most used combat loadout on current labyrinth floor
    const counts = new Map();
    for (const row of Array.isArray(state?.characterLabyrinth?.roomData) ? state.characterLabyrinth.roomData : []) {
      for (const r of Array.isArray(row) ? row : []) {
        if (r?.roomType !== LABYRINTH_COMBAT_ROOM_TYPE) continue;
        const id = Number(state?.characterSetting?.[getLabyrinthRoomLoadoutSettingKey(r)] || 0);
        if (id > 0 && isCombatLoadout(getLoadoutById(state?.characterLoadoutDict, id))) counts.set(id, (counts.get(id) || 0) + 1);
      }
    }
    let bestId = 0, bestCount = 0;
    for (const [id, c] of counts) {
      if (c > bestCount || (c === bestCount && id < bestId)) {
        bestId = id;
        bestCount = c;
      }
    }
    if (bestId > 0) {
      const fb = getLoadoutById(state?.characterLoadoutDict, bestId);
      if (isCombatLoadout(fb)) return { ...direct, loadoutId: bestId, loadout: fb, source: "fallback-floor", selectedLoadoutId };
    }
    const anyCombat = Object.values(state?.characterLoadoutDict || {}).filter(isCombatLoadout).sort((a, b) => Number(a?.id || 0) - Number(b?.id || 0))[0];
    if (anyCombat) return { ...direct, loadoutId: Number(anyCombat.id || 0), loadout: anyCombat, source: "fallback-any", selectedLoadoutId };
    return { ...direct, loadout: null, source: "missing", selectedLoadoutId };
  }

  const getItemDetailByHrid = (state, init, hrid) => (hrid ? state?.itemDetailDict?.[hrid] || init?.itemDetailMap?.[hrid] || null : null);
  const getAbilityDetailByHrid = (state, init, hrid) => (hrid ? getContainerValue(state?.abilityDetailDict, hrid) || getContainerValue(init?.abilityDetailMap, hrid) || null : null);
  const getAbilityLevelFromState = (state, hrid) => (hrid ? positiveNumber(getContainerValue(state?.characterAbilityMap, hrid)?.level, 1) : 1);

  function buildHouseRoomLevelMap(state) {
    const res = {};
    for (const [hrid, room] of getContainerEntries(state?.characterHouseRoomDict)) if (hrid) res[hrid] = nonNegInt(room?.level);
    return res;
  }

  function buildAchievementCompletionMap(state) {
    const res = {};
    for (const [hrid, info] of getContainerEntries(state?.characterAchievementMap)) {
      if (hrid && (info === true || info?.isCompleted === true)) res[hrid] = true;
    }
    return res;
  }

  function shouldIncludeCombatEquipment(itemHrid, equipmentType) {
    const eq = String(equipmentType || "");
    return Boolean(eq) && SIMULATOR_SUPPORTED_EQUIPMENT_TYPES.has(eq) && !(String(itemHrid || "").split("/").pop() || "").includes("task_badge");
  }

  function buildCombatPlayerDtoForRoom(state, initClientData, room, maxEnhancementByItem) {
    const loadoutInfo = resolveCombatRoomLoadout(state, room);
    const loadout = loadoutInfo.loadout;
    if (!isCombatLoadout(loadout)) return { playerDto: null, loadoutInfo };
    const levels = getCombatSkillLevelsFromState(state);
    const intel = positiveNumber(levels.intelligence, 1);

    const equipment = {};
    for (const rawRef of Object.values(loadout.wearableMap || {})) {
      const entry = parseWearableReference(rawRef);
      if (!entry?.itemHrid) continue;
      const eqType = getItemDetailByHrid(state, initClientData, entry.itemHrid)?.equipmentDetail?.type;
      if (shouldIncludeCombatEquipment(entry.itemHrid, eqType)) {
        equipment[eqType] = { hrid: entry.itemHrid, enhancementLevel: nonNegInt(resolveWearableEnhancement(entry, loadout, maxEnhancementByItem), 0) };
      }
    }

    const reqList = Array.isArray(state?.abilitySlotsLevelRequirementList) ? state.abilitySlotsLevelRequirementList : [0, 1, 1, 20, 50, 90];
    const abMap = loadout.abilityMap || {};
    const lTrig = loadout.abilityCombatTriggersMap;
    const hasLTrig = lTrig instanceof Map ? lTrig.size > 0 : Boolean(lTrig && typeof lTrig === "object" && Object.keys(lTrig).length > 0);
    const abilities = [];
    for (let slot = 1; slot <= COMBAT_SLOT_COUNT; slot++) {
      const hrid = String(abMap[slot] || abMap[String(slot)] || "");
      if (!hrid || intel < nonNegInt(reqList[slot])) {
        abilities.push(null);
        continue;
      }
      let triggers;
      if (hasLTrig) {
        const hasKey = lTrig instanceof Map ? lTrig.has(hrid) : Object.hasOwn(lTrig, hrid);
        const val = hasKey ? getContainerValue(lTrig, hrid) : null;
        triggers = Array.isArray(val) ? normalizeTriggerList(val) : [];
      } else {
        const gVal = getContainerValue(state?.abilityCombatTriggersDict, hrid);
        triggers = Array.isArray(gVal) ? normalizeTriggerList(gVal) : normalizeTriggerList(getAbilityDetailByHrid(state, initClientData, hrid)?.defaultCombatTriggers);
      }
      abilities.push({ hrid, level: getAbilityLevelFromState(state, hrid), triggers });
    }

    const slottedTalismans = resolveLoadoutSlottedTalismans(loadout, state, initClientData, maxEnhancementByItem);

    return {
      playerDto: {
        hrid: "player1",
        staminaLevel: positiveNumber(levels.stamina, 1), intelligenceLevel: intel,
        attackLevel: positiveNumber(levels.attack, 1), meleeLevel: positiveNumber(levels.melee, 1),
        defenseLevel: positiveNumber(levels.defense, 1), rangedLevel: positiveNumber(levels.ranged, 1),
        magicLevel: positiveNumber(levels.magic, 1),
        equipment, food: [], drinks: [], abilities,
        slottedTalismans,
        houseRooms: buildHouseRoomLevelMap(state),
        achievements: buildAchievementCompletionMap(state),
        debuffOnLevelGap: 0,
      },
      loadoutInfo,
    };
  }

  function buildCombatZoneCandidatesByMonster(initClientData, monsterHrid) {
    const target = String(monsterHrid || "");
    const actionMap = initClientData?.actionDetailMap;
    if (!target || !actionMap) return [];
    const candidateMap = new Map();
    const collect = (actionHrid, detail, spawns, source, wave = 0) => {
      for (const sp of Array.isArray(spawns) ? spawns : []) {
        if (!sp || String(sp.combatMonsterHrid || "") !== target) continue;
        const tier = Math.max(0, Math.floor(finiteNumber(sp.difficultyTier)));
        const waveHint = Math.max(0, Math.floor(finiteNumber(wave)));
        const key = `${actionHrid}|${tier}`;
        const cur = candidateMap.get(key);
        if (!cur) {
          candidateMap.set(key, {
            actionHrid: String(actionHrid),
            difficultyTier: tier,
            source,
            sortIndex: finiteNumber(detail?.sortIndex, Number.MAX_SAFE_INTEGER),
            isDungeon: detail?.combatZoneInfo?.isDungeon === true,
            startWave: waveHint > 0 && source.startsWith("dungeon-") ? waveHint : 0,
          });
        } else if (waveHint > 0) {
          cur.startWave = cur.startWave > 0 ? Math.min(cur.startWave, waveHint) : waveHint;
        }
      }
    };
    for (const [hrid, detail] of getContainerEntries(actionMap)) {
      if (detail?.type !== "/action_types/combat" || !detail.combatZoneInfo) continue;
      const fi = detail.combatZoneInfo.fightInfo || {};
      collect(hrid, detail, fi.bossSpawns, "boss");
      collect(hrid, detail, fi.randomSpawnInfo?.spawns, "random");
      const di = detail.combatZoneInfo.dungeonInfo || {};
      for (const [w, list] of Object.entries(di.fixedSpawnsMap || {})) collect(hrid, detail, list, "dungeon-fixed", Number(w));
      for (const [w, info] of Object.entries(di.randomSpawnInfoMap || {})) collect(hrid, detail, info?.spawns, "dungeon-random", Number(w));
    }
    return Array.from(candidateMap.values()).sort((a, b) =>
      (a.isDungeon !== b.isDungeon ? (a.isDungeon ? -1 : 1) : 0) ||
      (a.sortIndex - b.sortIndex) ||
      (a.difficultyTier - b.difficultyTier) ||
      a.actionHrid.localeCompare(b.actionHrid)
    );
  }

  function buildSimulatorImportSetFromPlayerDto(state, playerDto, defaultZoneHrid, simulationTime = "24") {
    const emptyConsumables = () => Array.from({ length: 3 }, () => ({ itemHrid: "" }));
    const equipment = Object.entries(playerDto?.equipment || {})
      .filter(([type, e]) => e?.hrid && String(type).startsWith("/equipment_types/"))
      .map(([type, e]) => ({
        itemLocationHrid: String(type).replace("/equipment_types/", "/item_locations/"),
        itemHrid: String(e.hrid),
        enhancementLevel: Math.max(0, Math.floor(finiteNumber(e.enhancementLevel))),
      }))
      .sort((a, b) => a.itemLocationHrid.localeCompare(b.itemLocationHrid));
    const abilities = Array.from({ length: 5 }, (_, i) => {
      const ab = Array.isArray(playerDto?.abilities) ? playerDto.abilities[i] : null;
      return { abilityHrid: String(ab?.hrid || ab?.abilityHrid || ""), level: String(Math.max(1, Math.floor(finiteNumber(ab?.level, 1)))) };
    });
    const triggerMap = {};
    for (const entry of Array.isArray(playerDto?.abilities) ? playerDto.abilities : []) {
      const hrid = String(entry?.hrid || "");
      if (hrid.startsWith("/abilities/")) {
        triggerMap[hrid] = deepCloneJson(normalizeTriggerList(entry.triggers));
      }
    }
    return {
      player: {
        attackLevel: positiveNumber(playerDto?.attackLevel, 1),
        magicLevel: positiveNumber(playerDto?.magicLevel, 1),
        meleeLevel: positiveNumber(playerDto?.meleeLevel, 1),
        rangedLevel: positiveNumber(playerDto?.rangedLevel, 1),
        defenseLevel: positiveNumber(playerDto?.defenseLevel, 1),
        staminaLevel: positiveNumber(playerDto?.staminaLevel, 1),
        intelligenceLevel: positiveNumber(playerDto?.intelligenceLevel, 1),
        equipment,
      },
      food: { "/action_types/combat": emptyConsumables() },
      drinks: { "/action_types/combat": emptyConsumables() },
      abilities,
      triggerMap,
      zone: String(defaultZoneHrid || "/actions/combat/fly"),
      simulationTime: String(simulationTime || "24"),
      houseRooms: buildHouseRoomLevelMap(state),
      achievements: buildAchievementCompletionMap(state),
    };
  }

  function buildCombatRoomSimulatorBridgePayload(state, initClientData, room, maxEnhancementByItem) {
    if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) return null;
    const roomLevel = Math.max(1, Math.floor(positiveNumber(room.recommendedLevel, 1)));
    const zoneCandidates = buildCombatZoneCandidatesByMonster(initClientData, room.monsterHrid);
    const firstZone = zoneCandidates[0] || null;
    const suggestedZoneHrid = String(firstZone?.actionHrid || "/actions/combat/fly");
    const loadoutInfo = resolveCombatRoomLoadout(state, room);
    const crate = getCombatCrateBuffs(state, initClientData);
    const crateHrids = Array.isArray(crate?.combatCrateItemHrids) ? crate.combatCrateItemHrids : [];
    const playerData = buildCombatPlayerDtoForRoom(state, initClientData, room, maxEnhancementByItem);
    const levels = getCombatSkillLevelsFromState(state);
    const dto = playerData?.playerDto || {
      attackLevel: levels.attack, magicLevel: levels.magic, meleeLevel: levels.melee, rangedLevel: levels.ranged,
      defenseLevel: levels.defense, staminaLevel: levels.stamina, intelligenceLevel: levels.intelligence,
      equipment: {}, food: [], drinks: [], abilities: [],
    };
    return {
      source: "mwi-lab-clear-rate-overlay",
      version: 1,
      generatedAt: new Date().toISOString(),
      uiLanguage: getUiLanguage(),
      monsterHrid: String(room.monsterHrid),
      roomLevel,
      mazeDifficulty: roomLevel,
      suggestedZoneHrid,
      suggestedDifficultyTier: Math.max(0, Math.floor(finiteNumber(firstZone?.difficultyTier))),
      suggestedIsDungeon: firstZone?.isDungeon === true,
      suggestedStartWave: Math.max(0, Math.floor(finiteNumber(firstZone?.startWave))),
      zoneCandidates: zoneCandidates.slice(0, 32).map((c) => ({
        zoneHrid: String(c.actionHrid || ""),
        difficultyTier: Math.max(0, Math.floor(finiteNumber(c.difficultyTier))),
        isDungeon: c.isDungeon === true,
        startWave: Math.max(0, Math.floor(finiteNumber(c.startWave))),
      })),
      loadoutSource: String(loadoutInfo?.source || "unknown"),
      loadoutId: Number(loadoutInfo?.loadoutId || 0),
      selectedLoadoutId: Number(loadoutInfo?.selectedLoadoutId || loadoutInfo?.loadoutId || 0),
      teaCrateItemHrid: String(crate?.teaCrateItemHrid || ""),
      coffeeCrateItemHrid: String(crate?.coffeeCrateItemHrid || crateHrids.find((h) => String(h).includes("coffee_crate")) || ""),
      foodCrateItemHrid: String(crate?.foodCrateItemHrid || crateHrids.find((h) => String(h).includes("food_crate")) || ""),
      importSet: buildSimulatorImportSetFromPlayerDto(state, dto, suggestedZoneHrid, "24"),
      simulatorPersonalBuffItemHrids: [],
    };
  }

  function launchCombatSimulatorForRoom(state, initClientData, room) {
    if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) {
      window.alert(t("exportableCombatRoomNotFound"));
      return;
    }
    const payload = buildCombatRoomSimulatorBridgePayload(state, initClientData, room, buildMaxEnhancementByItem(state));
    if (!payload?.importSet) {
      window.alert(t("simulatorExportNoLoadout"));
      return;
    }
    window.open(buildSimulatorBridgeLaunchUrl(payload), "_blank", "noopener,noreferrer");
  }

  function openCombatRoomSimulatorFromCell(cell) {
    const state = getGameState();
    const initClientData = getInitClientData();
    if (!state || !initClientData) {
      window.alert(t("readGameDataFailed"));
      return;
    }
    const pt = parseRoomKey(getRoomKeyFromCell(cell));
    const room = pt ? state?.characterLabyrinth?.roomData?.[pt.y]?.[pt.x] || null : null;
    launchCombatSimulatorForRoom(state, initClientData, room);
  }

  function openCombatRoomSimulatorFromAutomationCell(cell) {
    const state = getGameState();
    const initClientData = getInitClientData();
    if (!state || !initClientData) {
      window.alert(t("readGameDataFailed"));
      return;
    }
    const key = String(cell?.getAttribute("data-mwi-auto-room-key") || "");
    const panel = getLabyrinthPanelInstance();
    const entry = key ? getAutomationRoomTypeEntryByKey(key, panel) : null;
    if (!entry?.isCombat || !entry.monsterHrid) {
      window.alert(t("exportableCombatRoomNotFound"));
      return;
    }
    const rec = getAutomationRecommendFromCell(cell);
    const est = getAutomationEstimateFromCell(cell);
    let roomLevel = rec?.status === "ready" && rec.isCombat ? Math.floor(finiteNumber(rec.roomLevel, NaN))
      : est?.status === "ready" && est.isCombat ? Math.floor(finiteNumber(est.roomLevel, NaN)) : NaN;
    if (!Number.isFinite(roomLevel)) {
      const overrides = buildAutomationSkipThresholdOverrideMap(getAutomationRoomTypeEntries(panel));
      const skip = resolveAutomationSkipThreshold(panel, entry.key, state, overrides);
      const eff = resolveAutomationEffectiveLevel(panel, entry, state, initClientData, { includePersonalBuffs: false });
      roomLevel = computeAutomationTargetRoomLevel(eff, skip);
    }
    if (!Number.isFinite(roomLevel) || roomLevel < 1) {
      window.alert(t("skippedCannotExport"));
      return;
    }
    launchCombatSimulatorForRoom(state, initClientData, createAutomationRoomFromEntry(entry, roomLevel));
  }

  function parseWearableReference(rawValue) {
    if (!rawValue) return null;
    const parts = String(rawValue).split("::");
    return parts.length >= 4 ? { itemHrid: parts[2] || "", enhancementLevel: finiteNumber(Number(parts[3]), 0) } : null;
  }

  function buildMaxEnhancementByItem(state) {
    const maxByItem = new Map();
    const map = state?.characterItemMap;
    const values = map instanceof Map ? map.values() : (map && typeof map === "object" ? Object.values(map) : []);
    for (const item of values) {
      if (!item?.itemHrid || !(Number(item.count) > 0)) continue;
      const enh = Math.max(0, finiteNumber(item.enhancementLevel));
      if (!(enh <= maxByItem.get(item.itemHrid))) maxByItem.set(item.itemHrid, enh);
    }
    return maxByItem;
  }

  function resolveWearableEnhancement(entry, loadout, maxEnhByItem) {
    if (!entry) return 0;
    if (entry.fromCurrentEquipment || loadout?.useExactEnhancement) return Math.max(0, finiteNumber(entry.enhancementLevel));
    const highest = maxEnhByItem.get(entry.itemHrid);
    return Number.isFinite(highest) ? Math.max(0, highest) : Math.max(0, finiteNumber(entry.enhancementLevel));
  }

  function getSkillingRoomLoadoutMetrics(state, initClientData, room, skillId, actionTypeHrid, maxEnhByItem, fallbackMetrics) {
    const loadoutInfo = getLabyrinthRoomLoadout(state, room);
    const loadout = loadoutInfo.loadout;
    if (!loadout) return { metrics: cloneSkillingMetrics(fallbackMetrics), loadoutInfo, mode: "current" };

    const reqTool = actionTypeHrid.startsWith("/action_types/") && !["combat", "special", "labyrinth"].includes(skillId)
      ? `/item_locations/${skillId}_tool` : "";
    const getCurTool = () => {
      const item = reqTool ? getContainerValue(state?.characterItemByLocationMap, reqTool) : null;
      if (!item?.itemHrid || (Number.isFinite(Number(item.count)) && Number(item.count) <= 0)) return null;
      return { itemHrid: String(item.itemHrid), enhancementLevel: Math.max(0, finiteNumber(item.enhancementLevel)), fromCurrentEquipment: true };
    };
    const totals = {};
    const addEntry = (entry) => {
      const eq = entry?.itemHrid ? getItemDetailByHrid(state, initClientData, entry.itemHrid)?.equipmentDetail : null;
      if (!eq || eq.type === "/equipment_types/talisman") return;
      const lv = nonNegInt(resolveWearableEnhancement(entry, loadout, maxEnhByItem), 0);
      const tbl = initClientData?.enhancementLevelTotalBonusMultiplierTable;
      const mult = tbl && Object.hasOwn(tbl, lv) && Number.isFinite(Number(tbl[lv])) ? Number(tbl[lv]) : lv;
      for (const [k, v] of Object.entries(eq.noncombatStats || {})) if (Number.isFinite(Number(v))) totals[k] = finiteNumber(totals[k]) + Number(v);
      for (const [k, v] of Object.entries(eq.noncombatEnhancementBonuses || {})) if (Number.isFinite(Number(v))) totals[k] = finiteNumber(totals[k]) + Number(v) * mult;
    };
    let sawTool = false;
    for (const [slotKey, rawRef] of Object.entries(loadout.wearableMap || {})) {
      if (!slotKey || (slotKey.endsWith("_tool") && slotKey !== reqTool)) continue;
      if (reqTool && slotKey === reqTool) sawTool = true;
      addEntry(parseWearableReference(rawRef) || (reqTool && slotKey === reqTool ? getCurTool() : null));
    }
    if (reqTool && !sawTool) addEntry(getCurTool());
    applyLoadoutTalismanBonuses(totals, loadout, state, initClientData, maxEnhByItem);

    const buffs = buildSkillingLoadoutBuffs(totals, skillId);

    return {
      metrics: getSkillingBuffMetrics(skillId, buffs),
      loadoutInfo,
      mode: loadout.actionTypeHrid === actionTypeHrid ? (loadout.useExactEnhancement ? "exact" : "highest") : "configured",
    };
  }

  function computeSkillingExperienceBonusForRoom(state, skillId, actionTypeHrid, sources, includePersonal, labExpBonus = 0, precomputedGlobal = null) {
    const globalNoPersonal = precomputedGlobal || getSkillingGlobalMetrics(state, skillId, actionTypeHrid, { includePersonalBuffs: false }).globalMetrics;
    let genericBonus = finiteNumber(labExpBonus);
    let skillingBonus = 0;
    let skillBonus = 0;
    const allSources = [globalNoPersonal, ...sources];
    if (includePersonal) {
      allSources.push(getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "personalActionTypeBuffsDict"));
    }
    for (const m of allSources) {
      genericBonus += finiteNumber(m?.genericExperienceBonus);
      skillingBonus += finiteNumber(m?.skillingExperienceBonus);
      skillBonus += finiteNumber(m?.skillExperienceBonus);
    }
    const multiplier = Math.max(0, 1 + genericBonus) * Math.max(0, 1 + skillingBonus) * Math.max(0, 1 + skillBonus);
    return { genericBonus, skillingBonus, skillBonus, multiplier, totalBonus: multiplier - 1 };
  }

  function getCombatSkillLevelsFromState(state) {
    const levels = {};
    const cd = !state?.characterSkillMap ? state?.combatUnit?.combatDetails : null;
    for (const key of COMBAT_SKILL_KEYS) {
      const base = positiveNumber(getSkillLevel(state?.characterSkillMap, `/skills/${key}`), 1);
      levels[key] = cd ? positiveNumber(cd[`${key}Level`], base) : base;
    }
    return levels;
  }

  const STYLE_STAT_KEY = {
    "/combat_styles/stab": "stab",
    "/combat_styles/slash": "slash",
    "/combat_styles/smash": "smash",
    "/combat_styles/ranged": "ranged",
    "/combat_styles/magic": "magic",
  };
  const RESISTANCE_KEYS = {
    "/damage_types/water": ["totalWaterResistance", "waterResistance"],
    "/damage_types/nature": ["totalNatureResistance", "natureResistance"],
    "/damage_types/fire": ["totalFireResistance", "fireResistance"],
    "/damage_types/physical": ["totalArmor", "armor"],
  };
  function getCombatStyleHrid(combatStats) {
    if (!combatStats) return "/combat_styles/smash";
    if (Array.isArray(combatStats.combatStyleHrids) && combatStats.combatStyleHrids.length > 0) {
      return combatStats.combatStyleHrids[0] || "/combat_styles/smash";
    }
    return combatStats.combatStyleHrid || "/combat_styles/smash";
  }

  function getDamageTypeHrid(combatStats) {
    return combatStats?.damageType || "/damage_types/physical";
  }

  function buildCombatCacheKey(initClientData, room, playerData, crate, labBuffs, trials, includePersonal) {
    const monHash = hashString(stableStringify(initClientData?.combatMonsterDetailMap?.[room.monsterHrid] || null));
    const playerHash = hashString(stableStringify(playerData.playerDto));
    const crateSig = String(crate.combatCrateSignature || crate.teaCrateItemHrid || "");
    const crateHash = hashString(stableStringify(crate.combatBuffs || []));
    const labHash = hashString(stableStringify(labBuffs));
    const roomLevel = positiveNumber(room.recommendedLevel, 1);
    return [
      COMBAT_MODEL_SIGNATURE,
      room.monsterHrid,
      roomLevel,
      trials,
      monHash,
      playerData.loadoutInfo.loadoutId,
      playerHash,
      crateSig,
      crateHash,
      labHash,
      includePersonal ? 1 : 0,
    ].join("|");
  }

  async function computeCombatRoomClearChance(state, initClientData, room, maxEnhancementByItem, progressTracker, combatTrials, _roomKey = "", options = {}) {
    if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) return null;
    const playerData = buildCombatPlayerDtoForRoom(state, initClientData, room, maxEnhancementByItem);
    if (!playerData.playerDto) return null;

    const roomLevel = positiveNumber(room.recommendedLevel, 1);
    const trials = normalizeCombatSimTrials(combatTrials);
    const crate = getCombatCrateBuffs(state, initClientData);
    const upgLevels = resolveLabyrinthUpgradeLevels(options);
    const labBuffs = buildLabyrinthCombatBuffs(upgLevels);
    const cacheKey = buildCombatCacheKey(initClientData, room, playerData, crate, labBuffs, trials, options?.includePersonalBuffs !== false);

    if (!options?.disableCache) {
      const cached = combatEstimateCache.get(cacheKey);
      if (cached) {
        if (progressTracker) progressTracker.add(trials);
        return cached;
      }
    }

    let wr;
    try {
      wr = await simulateCombatRoomWithWorker({
        playerDto: playerData.playerDto,
        playerPersonalBuffItemHrids: [],
        labyrinthCombatBuffs: labBuffs,
        monsterHrid: room.monsterHrid,
        mazeDifficulty: roomLevel,
        roomDurationSeconds: ROOM_DURATION_SECONDS,
        mazeCrateItemHrids: crate.combatCrateItemHrids.slice(),
        trials,
      }, progressTracker);
    } catch (error) {
      const fatal = error instanceof Error ? error : new Error(String(error));
      console.error("[Lab Clear Rate] full combat simulation failed:", fatal);
      resetCombatSimulatorWorker(fatal);
      combatWorkerScriptPromise = null;
      if (typeof window !== "undefined" && typeof window.alert === "function") {
        window.alert(t("combatFlowFailedFmt", { message: fatal.message || String(fatal) }));
      }
      throw fatal;
    }

    const executedTrials = nonNegInt(wr?.trials, trials);
    const successes = nonNegInt(wr?.successes);
    const totalSpentSeconds = Math.max(0, finiteNumber(wr?.totalSpentSeconds));
    const minSec = Math.max(0, finiteNumber(wr?.minElapsedSeconds));
    const maxSec = Math.max(minSec, finiteNumber(wr?.maxElapsedSeconds, minSec));
    const rawT = nonNegInt(wr?.failedByTimeout);
    const rawD = nonNegInt(wr?.failedByDeath);
    const dbg = wr?.firstRunDebug || null;
    const clearChance = executedTrials > 0 ? clamp01(successes / executedTrials) : 0;
    const expectedSecondsPerClear = successes > 0 ? totalSpentSeconds / successes : Infinity;
    const totalFailures = Math.max(0, executedTrials - successes);
    const failedByTimeout = rawT + rawD >= totalFailures ? rawT : rawT + (totalFailures - rawT - rawD);
    const failureReason = clearChance < 1 ? deriveCombatFailureReasonFromCounts(totalFailures, failedByTimeout, rawD) : "";
    const li = playerData.loadoutInfo;
    const crateSig = String(crate.combatCrateSignature || crate.teaCrateItemHrid || "");
    const upgTag = (key, tag) => {
      const lv = getLabyrinthUpgradeLevel(upgLevels, key);
      return lv > 0 ? `${tag}+${(lv * 1).toFixed(1)}%` : "";
    };

    const result = {
      clearChance,
      expectedSecondsPerClear,
      combatMeta: { failureReason },
      debug: [
        "combat-full",
        `monster=${room.monsterHrid.split("/").pop() || room.monsterHrid}`,
        `loadout=${li.loadout?.name || li.loadoutId || "current"}`,
        `source=${li.source || "room"}`,
        li.selectedLoadoutId && li.selectedLoadoutId !== li.loadoutId ? `selected=${li.selectedLoadoutId}` : "",
        `mode=${li.loadout?.useExactEnhancement ? "exact" : "highest"}`,
        `crate=${crateSig || "none"}`,
        upgTag("/labyrinth_upgrades/combat_damage", "labDmg"),
        upgTag("/labyrinth_upgrades/attack_speed", "labAtkSpd"),
        upgTag("/labyrinth_upgrades/cast_speed", "labCastSpd"),
        upgTag("/labyrinth_upgrades/critical_rate", "labCrit"),
        "",
        `roomLv=${roomLevel}`,
        `trials=${executedTrials}`,
        `wins=${successes}`,
        `t=${minSec.toFixed(2)}-${maxSec.toFixed(2)}s`,
        dbg && Number.isFinite(Number(dbg.encounters)) ? `enc=${nonNegInt(dbg.encounters)}` : "",
        dbg && Number.isFinite(Number(dbg.simulatedTime)) ? `simT=${(finiteNumber(dbg.simulatedTime) / COMBAT_ONE_SECOND_NS).toFixed(2)}s` : "",
        dbg?.deaths && typeof dbg.deaths === "object"
          ? `deaths=${Object.values(dbg.deaths).reduce((s, v) => s + nonNegInt(v), 0)}`
          : "",
        totalFailures > 0 ? `failT=${failedByTimeout}` : "",
        totalFailures > 0 ? `failD=${rawD}` : "",
        failureReason ? `why=${failureReason}` : "",
        `eta=${formatEtaText(expectedSecondsPerClear, Math.round(clearChance * 100))}`,
      ].join(" | "),
    };

    if (!options?.disableCache) {
      combatEstimateCache.set(cacheKey, result);
      if (combatEstimateCache.size > COMBAT_SIM_CACHE_LIMIT) {
        const oldestKey = combatEstimateCache.keys().next().value;
        if (oldestKey) combatEstimateCache.delete(oldestKey);
      }
    }
    return result;
  }

  const isCalculableRoom = (room) => room?.roomType === LABYRINTH_COMBAT_ROOM_TYPE || room?.roomType === LABYRINTH_SKILLING_ROOM_TYPE;

  function getProgressUnits(rooms, indexes, combatTrials) {
    const trials = normalizeCombatSimTrials(combatTrials);
    let total = 0;
    for (const idx of indexes) {
      const rt = rooms[idx]?.roomType;
      if (rt === LABYRINTH_COMBAT_ROOM_TYPE) total += trials;
      else if (rt === LABYRINTH_SKILLING_ROOM_TYPE) total += 1;
    }
    return total;
  }

  function getTargetRoomIndexes(flatRooms, colCount, roomKeys) {
    const total = Array.isArray(flatRooms) ? flatRooms.length : 0;
    if (!total) return [];
    if (!Array.isArray(roomKeys) || !roomKeys.length) return Array.from({ length: total }, (_, i) => i);
    const indexes = new Set();
    for (const key of roomKeys) {
      const pt = parseRoomKey(key);
      if (!pt || !(colCount > 0) || pt.x < 0 || pt.y < 0 || pt.x >= colCount) continue;
      const idx = pt.y * colCount + pt.x;
      if (idx >= 0 && idx < total && isCalculableRoom(flatRooms[idx])) indexes.add(idx);
    }
    return Array.from(indexes).sort((a, b) => a - b);
  }

  function refreshControlPanelPlacement() {
    getLabyrinthUpgradeLevels();
    const state = getGameState();
    refreshLiveActionRateDisplay(state);
    syncRoomLogSessionState(state);
    if (!state?.characterLabyrinth) {
      markLabyrinthTransition("");
      clearAutomationWideLayout();
      automationEstimateByRoomTypeKey.clear();
      automationEstimateSignatureByRoomTypeKey.clear();
      automationRecommendByRoomTypeKey.clear();
      automationRecommendSignatureByRoomTypeKey.clear();
      automationEstimateStatusText = t("pending");
      automationEstimateRunning = false;
      automationEstimateRunningMode = "";
      automationEstimateColumnEnabled = false;
      automationRecommendColumnEnabled = false;
      const autoTable = getAutomationEstimateTable();
      removeTableColumns(autoTable, AUTO_TABLE_CLASSES);
      if (!manualUpdateRunning) document.getElementById(CONTROL_ID)?.remove();
      return null;
    }

    refreshAutomationEstimatePanel(state);
    const flatRooms = (Array.isArray(state.characterLabyrinth.roomData) ? state.characterLabyrinth.roomData : []).flat();
    const autoVisible = Boolean(getAutomationEstimateTable());
    if (!flatRooms.length) {
      markLabyrinthTransition("", autoVisible);
      return null;
    }
    const sig = getLabyrinthDisplaySignature(state);
    if (sig && sig !== lastLabyrinthDisplaySignature) {
      markLabyrinthTransition(sig);
      setControlStatus({ running: false, ratio: 0, message: t("pending") });
    }
    syncCompletedRoomCleanup(state);
    for (const k of Array.from(activeEstimateRoomKeys.keys())) {
      if (!isCalculableRoom(getRoomAtKey(state, k))) clearSingleRoomDisplay(state, k);
    }
    const gridParent = findRoomGridParent(flatRooms.length);
    if (!gridParent) {
      if (!autoVisible) hidePreviewTooltip();
      return null;
    }
    const panel = ensureControlPanel(gridParent);
    scheduleAutoRecalcIfNeeded(state);
    return panel;
  }

  async function updateRoomBadges(options = {}) {
    ensureStyle();
    hidePreviewTooltip();

    const state = getGameState();
    const abort = (msgKey, transition = false) => {
      if (transition) markLabyrinthTransition("");
      setControlStatus({ running: false, ratio: 0, message: t(msgKey) });
      return false;
    };
    if (!Array.isArray(state?.characterLabyrinth?.roomData)) return abort("notInLabyrinth", true);
    const roomRows = state.characterLabyrinth.roomData;
    const flatRooms = roomRows.flat();
    const colCount = Array.isArray(roomRows[0]) ? roomRows[0].length : 0;
    if (!flatRooms.length) return abort("noLabyrinthData", true);

    const runSig = getLabyrinthDisplaySignature(state);
    lastLabyrinthDisplaySignature = runSig;
    const isStale = () => {
      const latest = getLabyrinthDisplaySignature(getGameState());
      return Boolean(runSig && latest && latest !== runSig);
    };
    const roomCells = findRoomGridCells(flatRooms.length);
    if (roomCells.length !== flatRooms.length) return abort("cellsNotFound");
    ensureControlPanel(roomCells[0]?.parentElement || null);

    const combatTrials = saveCombatSimTrialsSetting(getSelectedCombatSimTrials());
    const filterKeys = Array.isArray(options?.roomKeys) ? options.roomKeys : [];
    const hasFilter = filterKeys.length > 0;
    const targetIndexes = getTargetRoomIndexes(flatRooms, colCount, filterKeys);
    if (hasFilter && !targetIndexes.length) {
      setControlStatus({ running: false, ratio: 1, message: t("noNewTiles") });
      return true;
    }

    const tracker = createProgressTracker(getProgressUnits(flatRooms, targetIndexes, combatTrials));
    const initClientData = getInitClientData();
    const maxEnh = buildMaxEnhancementByItem(state);
    const upgLevels = getLabyrinthUpgradeLevels();
    const loanBuffs = options?.loanPersonalActionTypeBuffsDict && typeof options.loanPersonalActionTypeBuffsDict === "object"
      ? options.loanPersonalActionTypeBuffsDict : null;
    const selectedSeals = Array.isArray(options?.selectedSealItemHrids) ? options.selectedSealItemHrids : [];

    for (let pos = 0; pos < targetIndexes.length; pos++) {
      if (isStale()) {
        markLabyrinthTransition(getLabyrinthDisplaySignature(getGameState()));
        return abort("pending");
      }
      const idx = targetIndexes[pos];
      const room = flatRooms[idx];
      const cell = roomCells[idx];
      if (!cell) continue;
      const roomKey = colCount > 0 ? `${idx % colCount},${Math.floor(idx / colCount)}` : "";
      const progVars = hasFilter ? { current: pos + 1, total: targetIndexes.length } : { current: idx + 1, total: flatRooms.length };

      let result = null;
      if (room?.roomType === LABYRINTH_SKILLING_ROOM_TYPE) {
        result = computeRoomClearChance(state, initClientData, room, maxEnh, { loanPersonalActionTypeBuffsDict: loanBuffs, labyrinthUpgradeLevels: upgLevels });
        tracker.add(1, t("roomFmt", progVars));
      } else if (room?.roomType === LABYRINTH_COMBAT_ROOM_TYPE) {
        setControlStatus({ running: true, message: t("combatFmt", progVars) });
        result = await computeCombatRoomClearChance(state, initClientData, room, maxEnh, tracker, combatTrials, roomKey, {
          selectedSealItemHrids: selectedSeals, labyrinthUpgradeLevels: upgLevels,
        });
      }
      if (isStale()) {
        markLabyrinthTransition(getLabyrinthDisplaySignature(getGameState()));
        return abort("pending");
      }

      if (!result) {
        cell.querySelector(`.${BADGE_CLASS}`)?.remove();
        skillingPreviewByCell.delete(cell);
        combatPreviewByCell.delete(cell);
        if (isCalculableRoom(room)) { activeEstimateRoomKeys.delete(roomKey); }
        else {
          const rp = buildRewardOnlyPreview(state, room);
          if (rp) setCellSkillingPreview(cell, rp);
        }
      } else {
        upsertBadge(cell, result.clearChance, result.expectedSecondsPerClear, result.debug);
        if (isCalculableRoom(room) && roomKey) activeEstimateRoomKeys.add(roomKey);
        if (result.skillingPreview) setCellSkillingPreview(cell, result.skillingPreview); else skillingPreviewByCell.delete(cell);
        const cp = buildCombatPreview(state, room, initClientData, result);
        if (cp) setCellCombatPreview(cell, cp); else combatPreviewByCell.delete(cell);
      }
      if ((pos + 1) % 2 === 0) await nextFrame();
    }
    tracker.finish(t("calcDone"));
    return true;
  }

  async function runManualUpdate(options = {}) {
    if (manualUpdateRunning) return;
    if (autoRecalcTimerId) {
      window.clearTimeout(autoRecalcTimerId);
      autoRecalcTimerId = 0;
    }
    pendingAutoRecalcRoomKeys.clear();
    const trigger = String(options?.trigger || "manual");
    manualUpdateRunning = true;
    setControlStatus({ running: true, ratio: 0, message: trigger === "auto-new-tiles" ? t("autoNewTiles") : t("preparing") });
    const refreshBaseline = () => {
      const s = getGameState();
      if (!s?.characterLabyrinth) return;
      autoRecalcArmed = true;
      autoRecalcLabyrinthSignature = getLabyrinthDisplaySignature(s);
      lastCalculatedCalculableRoomEntries = new Set(getCalculableRoomEntries(s));
    };
    try {
      const ok = await updateRoomBadges(options);
      if (ok) {
        refreshBaseline();
        setControlStatus({ running: false, ratio: 1, message: t("calcDone") });
      }
    } catch (err) {
      console.error("[Lab Clear Rate] manual update failed:", err);
      if (trigger === "auto-new-tiles") refreshBaseline();
      setControlStatus({ running: false, message: t("calcFailed") });
    } finally {
      manualUpdateRunning = false;
    }
  }

  let started = false;
  return {
    start() {
      if (started) return;
      started = true;
      migrateStoredSimulatorBridgeUrl();
      initializeRoomLogState();
      ensureStyle();
      refreshControlPanelPlacement();
    },
    refresh() {
      if (!started) return;
      ensureStyle();
      refreshControlPanelPlacement();
    },
    onWsMessage(msg) {
      if (!started) return;
      handleLiveActionRateWsObject(msg);
    },
    isWorkerActive() {
      return Boolean(combatSimulatorWorker);
    },
    terminateWorker(reason = "Labyrinth idle timeout") {
      if (combatSimulatorWorker) resetCombatSimulatorWorker(new Error(reason));
    },
    dispose() {
      started = false;
      if (autoRecalcTimerId) {
        window.clearTimeout(autoRecalcTimerId);
        autoRecalcTimerId = 0;
      }
      if (roomLogResizeHandler) {
        window.removeEventListener("resize", roomLogResizeHandler);
        roomLogResizeHandler = null;
      }
      if (combatSimulatorWorker) resetCombatSimulatorWorker(new Error("Labyrinth module disposed"));
      clearAutomationWideLayout();
      cachedGamePageEl = null;
      cachedLabPanelEl = null;
      cachedAutoTableEl = null;
      cachedRoomGridParentEl = null;
      for (const id of [STYLE_ID, CONTROL_ID, AUTOMATION_ESTIMATE_CONTROL_ID, PREVIEW_TOOLTIP_ID, ROOM_LOG_FLOAT_ID, LIVE_ACTION_RATE_ID]) {
        document.getElementById(id)?.remove();
      }
      document.querySelectorAll([BADGE_CLASS, ...AUTO_TABLE_CLASSES].map((c) => `.${c}`).join(",")).forEach((n) => n.remove());
    },
  };
}
