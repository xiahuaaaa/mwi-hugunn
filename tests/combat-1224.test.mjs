import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { build } from "esbuild";

import {
  BASE_SKILLING_SUCCESS_RATE,
  COMBAT_MODEL_SIGNATURE,
  COMBAT_SIM_CHUNK_CACHE_BUST,
  SIMULATOR_SUPPORTED_EQUIPMENT_TYPES,
  applyLoadoutTalismanBonuses,
  buildSkillingLoadoutBuffs,
  computeFloorExitRewards,
  computeSkillingSuccessChance,
  evaluateSkillingBuffMetrics,
  extractEquipmentChallengeSuccess,
  extractEquipmentDoubleProgress,
  normalizeSimulatorBridgeBaseUrl,
  resolveCombatSimUrls,
  resolveLoadoutSlottedTalismans,
} from "../src/features/combat/labyrinth-engine.js";

async function importTsModule(relPath) {
  const result = await build({
    entryPoints: [path.resolve(process.cwd(), relPath)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    target: "es2022",
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code, "utf8").toString("base64")}`);
}

const combatLuckMod = await importTsModule("src/features/combat/combat-luck-engine.ts");
const chestLuckMod = await importTsModule("src/features/combat/chest-luck-engine.ts");

function createMockMarketStore(priceMap) {
  return {
    getPrice(hrid, enh = 0) {
      return priceMap[`${hrid}:${enh}`] ?? priceMap[hrid] ?? null;
    },
    isPricesLoaded: () => true,
    ensurePricesLoaded: async () => {},
    onPriceUpdate: () => () => {},
  };
}

describe("MWI 2026/12/24 Wave 3 — Labyrinth Skilling Success Rate", () => {
  it("uses 70% base skilling room success rate", () => {
    assert.equal(BASE_SKILLING_SUCCESS_RATE, 0.7);
    assert.ok(Math.abs(computeSkillingSuccessChance(100, 100, 0) - 0.7) < 1e-9);
    // +10 effective levels -> +5% relative -> 0.70 * 1.05 = 0.735
    assert.ok(Math.abs(computeSkillingSuccessChance(110, 100, 0) - 0.735) < 1e-9);
    // -10 effective levels -> -10% relative -> 0.70 * 0.90 = 0.63
    assert.ok(Math.abs(computeSkillingSuccessChance(90, 100, 0) - 0.63) < 1e-9);
  });

  it("extracts ${skillPart}ChallengeSuccess and scales with noncombatEnhancementBonuses * enhMult", () => {
    // Cheese milking brush: milkingChallengeSuccess = 0.02
    assert.ok(Math.abs(extractEquipmentChallengeSuccess({ milkingChallengeSuccess: 0.02 }, "milking") - 0.02) < 1e-9);

    // Celestial milking brush: base 0.14 + enhancement bonus 0.005 * enhMult (e.g. +10 => mult 16.5 => 0.0825)
    const celestialTotal = 0.14 + 0.005 * 16.5;
    const bonus = extractEquipmentChallengeSuccess(
      { milkingChallengeSuccess: celestialTotal, skillingChallengeSuccess: 0.04 },
      "milking"
    );
    assert.ok(Math.abs(bonus - (celestialTotal + 0.04)) < 1e-9);

    // Final success chance with Celestial + Explorer gear at equal level
    const chance = computeSkillingSuccessChance(100, 100, bonus);
    assert.ok(Math.abs(chance - 0.7 * (1 + bonus)) < 1e-9);

    // Does not leak unrelated skill challenge success
    assert.equal(extractEquipmentChallengeSuccess({ foragingChallengeSuccess: 0.14 }, "milking"), 0);
  });

  it("extracts Explorer gear skillingChallengeDoubleProgress (+0 and +10) into crateDoubleProgressBonus", () => {
    const enhMult10 = 16.5;
    // 4-piece Explorer's gear at +0: 4 * 0.02 = 0.08
    const baseTotals = { skillingChallengeDoubleProgress: 4 * 0.02 };
    assert.ok(Math.abs(extractEquipmentDoubleProgress(baseTotals, "alchemy") - 0.08) < 1e-9);
    const baseMetrics = evaluateSkillingBuffMetrics("alchemy", buildSkillingLoadoutBuffs(baseTotals, "alchemy"));
    assert.ok(Math.abs(baseMetrics.crateDoubleProgressBonus - 0.08) < 1e-9);

    // 4-piece Explorer's gear at +10: 4 * (0.02 + 0.0004 * 16.5) = 4 * 0.0266 = 0.1064
    const enhTotals = {
      skillingChallengeDoubleProgress: 4 * (0.02 + 0.0004 * enhMult10),
      alchemyChallengeDoubleProgress: 0.015,
    };
    const expectedDouble = 4 * (0.02 + 0.0004 * enhMult10) + 0.015;
    assert.ok(Math.abs(extractEquipmentDoubleProgress(enhTotals, "alchemy") - expectedDouble) < 1e-9);
    const enhMetrics = evaluateSkillingBuffMetrics("alchemy", buildSkillingLoadoutBuffs(enhTotals, "alchemy"));
    assert.ok(Math.abs(enhMetrics.crateDoubleProgressBonus - expectedDouble) < 1e-9);

    // Does not leak unrelated skill double progress
    assert.equal(extractEquipmentDoubleProgress({ foragingChallengeDoubleProgress: 0.05 }, "alchemy"), 0);
  });

  it("applies Belt talismanPower x skilling talisman modifiers capped at talismanSlots with safe fallback", () => {
    const initClientData = {
      enhancementLevelTotalBonusMultiplierTable: [0, 1, 2, 3, 4, 5, 6.5, 8, 10, 12, 16.5],
      itemDetailMap: {
        "/items/dragon_belt": {
          hrid: "/items/dragon_belt",
          equipmentDetail: {
            type: "/equipment_types/belt",
            combatStats: { talismanSlots: 2, talismanPower: 0.2 },
            combatEnhancementBonuses: { talismanPower: 0.01 },
          },
        },
      },
      talismanModifierDetailMap: {
        AlchemySpeed: { baseValue: 0.03 },
        SkillingEfficiency: { baseValue: 0.04 },
        SkillingChallengeSuccess: { baseValue: 0.02 },
        SkillingChallengeDoubleProgress: { baseValue: 0.015 },
        AlchemyExperience: { baseValue: 0.05 },
      },
    };

    // Dragon Belt +10 => talismanPower = 0.2 + 0.01 * 16.5 = 0.365 => scale = 1.365, slots = 2
    // 3 talismans provided, third must be capped out by talismanSlots = 2
    const loadout = {
      useExactEnhancement: true,
      wearableMap: {
        "/item_locations/belt": "123::/item_locations/belt::/items/dragon_belt::10",
      },
      talismanMap: {
        "0": {
          slotIndex: 0,
          modifiers: [
            { talismanModifierHrid: "AlchemySpeed", value: 0.03 },
            { talismanModifierHrid: "SkillingChallengeSuccess", value: 0.02 },
          ],
        },
        "1": {
          slotIndex: 1,
          modifiers: [
            { talismanModifierHrid: "SkillingEfficiency", value: 0.04 },
            { talismanModifierHrid: "SkillingChallengeDoubleProgress", value: 0.015 },
            { talismanModifierHrid: "AlchemyExperience", value: 0.05 },
          ],
        },
        "2": {
          slotIndex: 2,
          modifiers: [
            { talismanModifierHrid: "AlchemySpeed", value: 0.99 },
          ],
        },
      },
    };

    const totals = {};
    const info = applyLoadoutTalismanBonuses(totals, loadout, {}, initClientData, new Map());
    const scale = 1 + (0.2 + 0.01 * 16.5);
    assert.equal(info.talismanSlots, 2);
    assert.equal(info.activeCount, 2);
    assert.ok(Math.abs(info.talismanPower - 0.365) < 1e-9);
    assert.ok(Math.abs(totals.alchemySpeed - 0.03 * scale) < 1e-9);
    assert.ok(Math.abs(totals.skillingEfficiency - 0.04 * scale) < 1e-9);
    assert.ok(Math.abs(totals.skillingChallengeSuccess - 0.02 * scale) < 1e-9);
    assert.ok(Math.abs(totals.skillingChallengeDoubleProgress - 0.015 * scale) < 1e-9);
    assert.ok(Math.abs(totals.alchemyExperience - 0.05 * scale) < 1e-9);

    const metrics = evaluateSkillingBuffMetrics("alchemy", buildSkillingLoadoutBuffs(totals, "alchemy"));
    assert.ok(Math.abs(metrics.actionSpeedBonus - 0.03 * scale) < 1e-9);
    assert.ok(Math.abs(metrics.efficiencyBonus - 0.04 * scale) < 1e-9);
    assert.ok(Math.abs(metrics.successBonus - 0.02 * scale) < 1e-9);
    assert.ok(Math.abs(metrics.crateDoubleProgressBonus - 0.015 * scale) < 1e-9);
    assert.ok(Math.abs(metrics.skillExperienceBonus - 0.05 * scale) < 1e-9);
    assert.equal(metrics.genericExperienceBonus, 0);

    // Safe no-op when belt or talismans are absent (older saves/servers)
    const emptyTotals = {};
    const noBelt = applyLoadoutTalismanBonuses(emptyTotals, { wearableMap: {} }, {}, initClientData, new Map());
    assert.equal(noBelt.talismanSlots, 0);
    assert.equal(noBelt.activeCount, 0);
    assert.deepEqual(emptyTotals, {});

    // Fallback to state.characterTalismanMap when loadout omits talismanMap
    const fallbackTotals = {};
    const fallbackState = {
      characterTalismanMap: {
        t1: { id: "t1", isEquipped: true, slotIndex: 0, modifiers: [{ talismanModifierHrid: "SkillingSpeed", value: 0.02 }] },
        t2: { id: "t2", isEquipped: false, modifiers: [{ talismanModifierHrid: "SkillingSpeed", value: 0.5 }] },
      },
    };
    const fallbackInfo = applyLoadoutTalismanBonuses(
      fallbackTotals,
      { useExactEnhancement: true, wearableMap: { "/item_locations/belt": "123::/item_locations/belt::/items/dragon_belt::0" } },
      fallbackState,
      initClientData,
      new Map()
    );
    assert.equal(fallbackInfo.activeCount, 1);
    assert.ok(Math.abs(fallbackTotals.skillingSpeed - 0.02 * 1.2) < 1e-9);
  });

  it("routes equipment ${skillId}Experience to multiplicative action_experience rather than additive wisdom", () => {
    const totals = {
      wisdom: 0.5,
      alchemyExperience: 0.3,
    };
    const buffs = buildSkillingLoadoutBuffs(totals, "alchemy");
    const wisdomBuff = buffs.find((b) => b.typeHrid === "/buff_types/wisdom");
    const actionExpBuff = buffs.find((b) => b.typeHrid === "/buff_types/action_experience");
    assert.ok(wisdomBuff && Math.abs(wisdomBuff.ratioBoost - 0.5) < 1e-9);
    assert.ok(actionExpBuff && Math.abs(actionExpBuff.ratioBoost - 0.3) < 1e-9);

    const metrics = evaluateSkillingBuffMetrics("alchemy", [
      ...buffs,
      { typeHrid: "/buff_types/skilling_experience", flatBoost: 0, ratioBoost: 0.2 },
    ]);
    assert.ok(Math.abs(metrics.genericExperienceBonus - 0.5) < 1e-9);
    assert.ok(Math.abs(metrics.skillingExperienceBonus - 0.2) < 1e-9);
    assert.ok(Math.abs(metrics.skillExperienceBonus - 0.3) < 1e-9);

    // Independent multiplicative product: (1 + 0.5) * (1 + 0.2) * (1 + 0.3) = 2.34 (NOT (1 + 0.8) * 1.2 = 2.16)
    const mult =
      (1 + metrics.genericExperienceBonus) *
      (1 + metrics.skillingExperienceBonus) *
      (1 + metrics.skillExperienceBonus);
    assert.ok(Math.abs(mult - 2.34) < 1e-9);
  });

  it("supports live test-server talismanIdMap, { hrid, grade } + gradeValues/.keys, special dedupe, slotIndex > 0, and dto.slottedTalismans", () => {
    const initClientData = {
      enhancementLevelTotalBonusMultiplierTable: [0, 1, 2, 3, 4, 5, 6.5, 8, 10, 12, 16.5],
      itemDetailMap: {
        "/items/celestial_belt": {
          hrid: "/items/celestial_belt",
          equipmentDetail: {
            type: "/equipment_types/belt",
            combatStats: { talismanSlots: 2, talismanPower: 0.25 },
            combatEnhancementBonuses: { talismanPower: 0.01 },
          },
        },
        "/items/cosmic_belt": {
          hrid: "/items/cosmic_belt",
          equipmentDetail: {
            type: "/equipment_types/belt",
            combatStats: { talismanSlots: 3, talismanPower: 0.3 },
            combatEnhancementBonuses: { talismanPower: 0.01 },
          },
        },
      },
      talismanModifierDetailMap: {
        "/talisman_modifiers/alchemy_speed": {
          hrid: "/talisman_modifiers/alchemy_speed",
          groupHrid: "/talisman_modifier_groups/skilling",
          keys: ["AlchemySpeed"],
          gradeValues: [0.01, 0.02, 0.03, 0.04, 0.05, 0.06],
        },
        "/talisman_modifiers/skilling_efficiency": {
          hrid: "/talisman_modifiers/skilling_efficiency",
          groupHrid: "/talisman_modifier_groups/skilling",
          keys: ["SkillingEfficiency"],
          gradeValues: [0.01, 0.015, 0.02, 0.025, 0.03, 0.04],
        },
        "/talisman_modifiers/special_double_progress": {
          hrid: "/talisman_modifiers/special_double_progress",
          groupHrid: "/talisman_modifier_groups/special",
          keys: ["SkillingChallengeDoubleProgress"],
          gradeValues: [0.01, 0.02, 0.03, 0.04, 0.05, 0.06],
        },
        "/talisman_modifiers/melee_accuracy": {
          hrid: "/talisman_modifiers/melee_accuracy",
          groupHrid: "/talisman_modifier_groups/combat",
          keys: ["MeleeAccuracy"],
          gradeValues: [0.02, 0.04, 0.06, 0.08, 0.1, 0.12],
        },
      },
    };

    // State with Map-backed characterTalismanMap (includes slotIndex: 0 inventory talisman)
    const state = {
      characterTalismanMap: new Map([
        [
          101,
          {
            id: 101,
            talismanTypeHrid: "/talisman_types/skilling",
            slotIndex: 0, // Currently unequipped in inventory, but slotted by loadout.talismanIdMap
            modifiers: [
              { hrid: "/talisman_modifiers/alchemy_speed", grade: 4 }, // 0.04
              { hrid: "/talisman_modifiers/alchemy_speed", grade: 4 }, // Duplicate hrid on same talisman -> deduplicated
              { hrid: "/talisman_modifiers/special_double_progress", grade: 3 }, // Special grade 3 (0.03)
            ],
          },
        ],
        [
          102,
          {
            id: 102,
            talismanTypeHrid: "/talisman_types/skilling",
            slotIndex: 1,
            modifiers: [
              { hrid: "/talisman_modifiers/skilling_efficiency", grade: 5 }, // 0.03
              { hrid: "/talisman_modifiers/special_double_progress", grade: 5 }, // Special grade 5 (0.05) overrides grade 3
            ],
          },
        ],
        [
          103,
          {
            id: 103,
            talismanTypeHrid: "/talisman_types/skilling",
            slotIndex: 2,
            modifiers: [
              { hrid: "/talisman_modifiers/alchemy_speed", grade: 6 }, // 0.06 (only active on 3-slot belt)
            ],
          },
        ],
        [
          201,
          {
            id: 201,
            talismanTypeHrid: "/talisman_types/combat",
            slotIndex: 0, // Unequipped in inventory
            modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 6 }],
          },
        ],
        [
          202,
          {
            id: 202,
            talismanTypeHrid: "/talisman_types/combat",
            slotIndex: 1,
            modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 4 }],
          },
        ],
        [
          203,
          {
            id: 203,
            talismanTypeHrid: "/talisman_types/combat",
            slotIndex: 3,
            modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 5 }],
          },
        ],
      ]),
    };

    // 1. Skilling loadout with talismanIdMap on 2-slot belt (+10 => talismanPower = 0.25 + 0.01 * 16.5 = 0.415, scale = 1.415)
    // Slot 3 must be ignored because celestial_belt only has 2 slots.
    const skillingLoadout2 = {
      useExactEnhancement: true,
      wearableMap: {
        "/item_locations/belt": "1::/item_locations/belt::/items/celestial_belt::10",
      },
      talismanIdMap: { "1": 101, "2": 102, "3": 103 },
    };
    const totals2 = {};
    const info2 = applyLoadoutTalismanBonuses(totals2, skillingLoadout2, state, initClientData, new Map());
    const scale2 = 1 + (0.25 + 0.01 * 16.5);
    assert.equal(info2.talismanSlots, 2);
    assert.equal(info2.activeCount, 2);
    // alchemySpeed: 0.04 (deduplicated) * scale2; slot 3 (0.06) excluded
    assert.ok(Math.abs(totals2.alchemySpeed - 0.04 * scale2) < 1e-9);
    // skillingEfficiency: 0.03 * scale2
    assert.ok(Math.abs(totals2.skillingEfficiency - 0.03 * scale2) < 1e-9);
    // special_double_progress: highest grade across slotted talismans is grade 5 (0.05), NOT 0.03 + 0.05
    assert.ok(Math.abs(totals2.skillingChallengeDoubleProgress - 0.05 * scale2) < 1e-9);

    // 2. Empty slot (0) in talismanIdMap on 3-slot belt (+0 => scale = 1.3)
    const skillingLoadout3 = {
      useExactEnhancement: true,
      wearableMap: {
        "/item_locations/belt": "1::/item_locations/belt::/items/cosmic_belt::0",
      },
      talismanIdMap: { "1": 101, "2": 0, "3": 103 },
    };
    const totals3 = {};
    const info3 = applyLoadoutTalismanBonuses(totals3, skillingLoadout3, state, initClientData, new Map());
    assert.equal(info3.talismanSlots, 3);
    assert.equal(info3.activeCount, 2);
    assert.ok(Math.abs(totals3.alchemySpeed - (0.04 + 0.06) * 1.3) < 1e-9);
    assert.ok(Math.abs(totals3.skillingChallengeDoubleProgress - 0.03 * 1.3) < 1e-9);

    // 3. Combat dto.slottedTalismans resolved from loadout.talismanIdMap + capped at belt talismanSlots
    const combatLoadout = {
      useExactEnhancement: true,
      wearableMap: {
        "/item_locations/belt": "1::/item_locations/belt::/items/celestial_belt::0", // 2 slots
      },
      talismanIdMap: { "1": 201, "2": 0, "3": 203 },
    };
    const slotted2 = resolveLoadoutSlottedTalismans(combatLoadout, state, initClientData, new Map());
    assert.deepEqual(slotted2, [
      {
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 6 }],
        slotIndex: 1,
      },
    ]);

    // On 3-slot belt, slot 3 (id 203) is also included and slot 2 (0) is skipped
    const combatLoadout3 = {
      useExactEnhancement: true,
      wearableMap: {
        "/item_locations/belt": "1::/item_locations/belt::/items/cosmic_belt::0", // 3 slots
      },
      talismanIdMap: { "1": 201, "2": 0, "3": 203 },
    };
    const slotted3 = resolveLoadoutSlottedTalismans(combatLoadout3, state, initClientData, new Map());
    assert.deepEqual(slotted3, [
      {
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 6 }],
        slotIndex: 1,
      },
      {
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 5 }],
        slotIndex: 3,
      },
    ]);

    // 4. Fallback to currently equipped talismans (slotIndex > 0; slotIndex === 0 is unequipped in inventory!)
    const equippedFallbackState = {
      characterTalismanMap: {
        201: { id: 201, talismanTypeHrid: "/talisman_types/combat", slotIndex: 0, modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 6 }] },
        202: { id: 202, talismanTypeHrid: "/talisman_types/combat", slotIndex: 1, modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 4 }] },
        203: { id: 203, talismanTypeHrid: "/talisman_types/combat", slotIndex: 3, modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 5 }] },
      },
    };
    const fallbackSlotted = resolveLoadoutSlottedTalismans(
      { useExactEnhancement: true, wearableMap: { "/item_locations/belt": "1::/item_locations/belt::/items/celestial_belt::0" } },
      equippedFallbackState,
      initClientData,
      new Map()
    );
    // id 201 (slotIndex 0 = inventory) excluded, id 203 (slotIndex 3 > 2 slots) excluded, only id 202 (slotIndex 1) included
    assert.deepEqual(fallbackSlotted, [
      {
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 4 }],
        slotIndex: 1,
      },
    ]);
  });
});

describe("MWI 2026/12/24 Wave 3 — Labyrinth Floor Exit Rewards (Floor 6+)", () => {
  it("computes rebalanced floor exit tokens and 1 + (floor - 6) / 5 refinement chests", () => {
    const f5 = computeFloorExitRewards(5);
    assert.equal(f5.tokens, 25);
    assert.equal(f5.refiningChests, 0);
    assert.equal(f5.skillingBoxes, 1);

    const f6 = computeFloorExitRewards(6);
    assert.equal(f6.tokens, 35);
    assert.equal(f6.refiningChests, 1);

    const f10 = computeFloorExitRewards(10);
    assert.equal(f10.tokens, 125);
    assert.ok(Math.abs(f10.refiningChests - 1.8) < 1e-9);

    const f11 = computeFloorExitRewards(11);
    assert.equal(f11.tokens, 160);
    assert.equal(f11.refiningChests, 2);

    const f15 = computeFloorExitRewards(15);
    assert.equal(f15.tokens, 350);
    assert.ok(Math.abs(f15.refiningChests - 2.8) < 1e-9);
  });
});

describe("MWI 2026/12/24 Wave 3 — Combat Simulator Belt & dist/ Channel Routing", () => {
  it("includes /equipment_types/belt and bumped cache/model signatures", () => {
    assert.equal(SIMULATOR_SUPPORTED_EQUIPMENT_TYPES.has("/equipment_types/belt"), true);
    assert.notEqual(COMBAT_SIM_CHUNK_CACHE_BUST, "20260309-1.5.7");
    assert.notEqual(COMBAT_MODEL_SIGNATURE, "official-simulator-core-v2");
  });

  it("routes to live dist/ chunks by default across test and live hosts (no retired /Test/ 404)", () => {
    const expectedBase = "https://shykai.github.io/MWICombatSimulatorTest/dist/";
    const cases = [
      resolveCombatSimUrls({ itemDetailMap: {} }, "test.milkywayidle.com"),
      resolveCombatSimUrls({ talismanInfo: { enabled: true } }, "www.milkywayidle.com"),
      resolveCombatSimUrls(
        { equipmentTypeDetailMap: { "/equipment_types/belt": { hrid: "/equipment_types/belt" } } },
        "www.milkywayidle.com"
      ),
      resolveCombatSimUrls({ itemDetailMap: { "/items/coin": {} } }, "www.milkywayidle.com"),
      resolveCombatSimUrls(null, "www.milkywayidle.com"),
    ];

    for (const res of cases) {
      assert.equal(res.channel, "dist");
      assert.equal(res.baseUrl, expectedBase);
      assert.ok(res.vendorUrl.startsWith(`${expectedBase}vendors-node_modules_heap-js_dist_heap-js_es5_js.bundle.js`));
      assert.ok(res.workerUrl.startsWith(`${expectedBase}src_worker_js.bundle.js`));
      assert.equal(res.baseUrl.includes("/Test/"), false);
    }
  });

  it("auto-migrates retired shykai /Test/ and bare /MWICombatSimulatorTest/ bridge URLs to /dist/ while preserving valid & custom URLs", () => {
    const expectedDist = "https://shykai.github.io/MWICombatSimulatorTest/dist/";
    const retiredUrls = [
      "https://shykai.github.io/MWICombatSimulatorTest/Test/",
      "https://shykai.github.io/MWICombatSimulatorTest/Test",
      "https://shykai.github.io/MWICombatSimulatorTest/test/index.html",
      "https://shykai.github.io/MWICombatSimulatorTest/Test/index.html",
      "http://shykai.github.io/MWICombatSimulatorTest/Test/",
      "https://shykai.github.io/MWICombatSimulatorTest/",
      "https://shykai.github.io/MWICombatSimulatorTest",
      "https://shykai.github.io/MWICombatSimulatorTest/index.html",
      "  https://SHYKAI.GITHUB.IO/MWICombatSimulatorTest/Test/  ",
    ];
    for (const url of retiredUrls) {
      assert.equal(normalizeSimulatorBridgeBaseUrl(url), expectedDist, `expected migration for ${url}`);
    }

    // Empty / invalid / non-http(s) inputs fall back to dist/
    assert.equal(normalizeSimulatorBridgeBaseUrl(""), expectedDist);
    assert.equal(normalizeSimulatorBridgeBaseUrl("   "), expectedDist);
    assert.equal(normalizeSimulatorBridgeBaseUrl(null), expectedDist);
    assert.equal(normalizeSimulatorBridgeBaseUrl(undefined), expectedDist);
    assert.equal(normalizeSimulatorBridgeBaseUrl("not a valid url"), expectedDist);
    assert.equal(normalizeSimulatorBridgeBaseUrl("javascript:alert(1)"), expectedDist);
    assert.equal(normalizeSimulatorBridgeBaseUrl("ftp://shykai.github.io/MWICombatSimulatorTest/dist/"), expectedDist);

    // Valid /dist/ and custom third-party URLs are preserved intact
    assert.equal(normalizeSimulatorBridgeBaseUrl(expectedDist), expectedDist);
    assert.equal(
      normalizeSimulatorBridgeBaseUrl("https://shykai.github.io/MWICombatSimulatorTest/dist/index.html"),
      "https://shykai.github.io/MWICombatSimulatorTest/dist/index.html"
    );
    assert.equal(
      normalizeSimulatorBridgeBaseUrl("https://example.com/sim/"),
      "https://example.com/sim/"
    );
    assert.equal(
      normalizeSimulatorBridgeBaseUrl("https://example.com/MWICombatSimulatorTest/Test/"),
      "https://example.com/MWICombatSimulatorTest/Test/"
    );
  });
});

describe("MWI 2026/12/24 Wave 3 — Constellation Temple, Purdora's Box & T1-T5 Drop Scaling", () => {
  const clientData = {
    itemDetailMap: {
      "/items/constellation_chest": { hrid: "/items/constellation_chest" },
      "/items/constellation_refinement_chest": { hrid: "/items/constellation_refinement_chest" },
      "/items/constellation_chest_key": { hrid: "/items/constellation_chest_key" },
      "/items/constellation_entry_key": { hrid: "/items/constellation_entry_key" },
      "/items/astral_chest": { hrid: "/items/astral_chest" },
      "/items/astral_chest_key": { hrid: "/items/astral_chest_key" },
      "/items/astral_entry_key": { hrid: "/items/astral_entry_key" },
      "/items/purdoras_box_skilling": { hrid: "/items/purdoras_box_skilling" },
      "/items/star_fragment": { hrid: "/items/star_fragment", sellPrice: 100000 },
      "/items/star_relic": { hrid: "/items/star_relic", sellPrice: 20000000 },
      "/items/explorer_cloth": { hrid: "/items/explorer_cloth", sellPrice: 500000 },
      "/items/dragon_scale": { hrid: "/items/dragon_scale", sellPrice: 100000 },
    },
    openableLootDropMap: {
      "/items/constellation_chest": [
        { itemHrid: "/items/star_fragment", dropRate: 1, minCount: 10, maxCount: 20 },
        { itemHrid: "/items/star_relic", dropRate: 0.2, minCount: 1, maxCount: 1 },
      ],
      "/items/constellation_refinement_chest": [
        { itemHrid: "/items/star_fragment", dropRate: 1, minCount: 20, maxCount: 40 },
        { itemHrid: "/items/star_relic", dropRate: 0.4, minCount: 1, maxCount: 1 },
      ],
      "/items/purdoras_box_skilling": [
        { itemHrid: "/items/explorer_cloth", dropRate: 0.5, minCount: 1, maxCount: 3 },
      ],
    },
    combatMonsterDetailMap: {
      "/monsters/ice_dragon": {
        dropTable: [{ itemHrid: "/items/dragon_scale", dropRate: 0.2, dropRatePerDifficultyTier: 0, minCount: 1, maxCount: 1, minDifficultyTier: 0 }],
        rareDropTable: [],
      },
    },
    actionDetailMap: {
      "/actions/combat/dragon_planet": {
        name: "Dragon Planet",
        sortIndex: 100,
        combatZoneInfo: {
          isDungeon: false,
          fightInfo: {
            battlesPerBoss: 0,
            randomSpawnInfo: {
              maxSpawnCount: 1,
              maxTotalStrength: 1,
              spawns: [{ combatMonsterHrid: "/monsters/ice_dragon", strength: 1, rate: 1, difficultyTier: 0 }],
            },
          },
        },
      },
    },
  };

  const marketStore = createMockMarketStore({
    "/items/constellation_chest_key": { ask: 10_000_000, bid: 9_500_000 },
    "/items/constellation_entry_key": { ask: 500_000, bid: 450_000 },
    "/items/star_fragment": { ask: 120_000, bid: 100_000 },
    "/items/star_relic": { ask: 25_000_000, bid: 20_000_000 },
    "/items/explorer_cloth": { ask: 600_000, bid: 500_000 },
    "/items/dragon_scale": { ask: 100_000, bid: 100_000 },
  });

  it("resolves Constellation Temple & data-driven future dungeon keys", () => {
    const cChest = combatLuckMod.resolveDungeonKeyHrids("/items/constellation_chest", clientData);
    assert.deepEqual(cChest, {
      chestKeyHrid: "/items/constellation_chest_key",
      entryKeyHrid: "/items/constellation_entry_key",
    });

    const cRef = combatLuckMod.resolveDungeonKeyHrids("/items/constellation_refinement_chest", clientData);
    assert.deepEqual(cRef, {
      chestKeyHrid: "/items/constellation_chest_key",
      entryKeyHrid: undefined,
    });

    const futureDungeon = combatLuckMod.resolveDungeonKeyHrids("/items/astral_chest", clientData);
    assert.deepEqual(futureDungeon, {
      chestKeyHrid: "/items/astral_chest_key",
      entryKeyHrid: "/items/astral_entry_key",
    });

    const purdora = combatLuckMod.resolveDungeonKeyHrids("/items/purdoras_box_skilling", clientData);
    assert.deepEqual(purdora, { chestKeyHrid: undefined, entryKeyHrid: undefined });
  });

  it("computes accurate Constellation chest EV, key cost, net profit, and luck percentile", () => {
    const resolver = new combatLuckMod.CombatPriceResolver(marketStore);
    const analysis = chestLuckMod.analyzeChestOpen(
      {
        id: 1,
        openedItemHrid: "/items/constellation_chest",
        openedCount: 1,
        gainedItems: [
          { itemHrid: "/items/star_fragment", count: 15, enhancementLevel: 0 },
          { itemHrid: "/items/star_relic", count: 1, enhancementLevel: 0 },
        ],
        timestamp: Date.now(),
      },
      clientData,
      resolver,
      "bid_net",
      "epoch1"
    );

    assert.equal(analysis.hasDropModel, true);
    // Cost in bid_net mode uses ask price for chest key (10M) + entry key (0.5M) = 10.5M
    assert.equal(analysis.cost, 10_500_000);
    assert.equal(analysis.profit, analysis.income - 10_500_000);
    assert.ok(analysis.luck !== null && analysis.luck > 0.5 && analysis.luck <= 1);

    // Refinement chest only charges chest key (10M), not entry key
    const refCost = chestLuckMod.computeChestCost(
      "/items/constellation_refinement_chest",
      2,
      "bid_net",
      resolver,
      clientData,
      "epoch1"
    );
    assert.equal(refCost, 20_000_000);
  });

  it("computes Purdora's Box (Skilling) luck & EV with zero key cost", () => {
    const resolver = new combatLuckMod.CombatPriceResolver(marketStore);
    const analysis = chestLuckMod.analyzeChestOpen(
      {
        id: 2,
        openedItemHrid: "/items/purdoras_box_skilling",
        openedCount: 2,
        gainedItems: [{ itemHrid: "/items/explorer_cloth", count: 4, enhancementLevel: 0 }],
        timestamp: Date.now(),
      },
      clientData,
      resolver,
      "bid_net",
      "epoch1"
    );

    assert.equal(analysis.hasDropModel, true);
    assert.equal(analysis.cost, 0);
    assert.equal(analysis.profit, analysis.income);
    assert.ok(analysis.expectation > 0);
    assert.ok(analysis.luck !== null && analysis.luck >= 0 && analysis.luck <= 1);
  });

  it("applies T1-T5 +20%/tier drop rate scaling on Dragon Planet", () => {
    const resolver = new combatLuckMod.CombatPriceResolver(marketStore);
    const registry = new combatLuckMod.CombatMapRegistry();
    const player = {
      characterId: 1,
      name: "Tester",
      loot: [],
      skillExp: {},
      consumables: [],
      combatDropQuantity: 0,
      combatDropRate: 0,
      combatRareFind: 0,
      drinkConcentration: 0,
      deathCount: 0,
      aura: null,
    };

    const t0 = registry.buildDropData(clientData, "/actions/combat/dragon_planet", 0, 10, 1, player, resolver, "ask", "e1");
    const t5 = registry.buildDropData(clientData, "/actions/combat/dragon_planet", 5, 10, 1, player, resolver, "ask", "e1");

    // Base drop rate 0.2 -> at T5 (+100% = 2.0x) => 0.4
    assert.ok(Math.abs(t0.monsterDrops["/monsters/ice_dragon"][0].dropRate - 0.2) < 1e-9);
    assert.ok(Math.abs(t5.monsterDrops["/monsters/ice_dragon"][0].dropRate - 0.4) < 1e-9);
  });
});
