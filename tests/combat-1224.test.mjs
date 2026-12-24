import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { build } from "esbuild";

import {
  BASE_SKILLING_SUCCESS_RATE,
  COMBAT_MODEL_SIGNATURE,
  COMBAT_SIM_CHUNK_CACHE_BUST,
  SIMULATOR_SUPPORTED_EQUIPMENT_TYPES,
  computeFloorExitRewards,
  computeSkillingSuccessChance,
  extractEquipmentChallengeSuccess,
  resolveCombatSimUrls,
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

describe("MWI 2026/12/24 Wave 3 — Combat Simulator Belt & Test/ Channel Routing", () => {
  it("includes /equipment_types/belt and bumped cache/model signatures", () => {
    assert.equal(SIMULATOR_SUPPORTED_EQUIPMENT_TYPES.has("/equipment_types/belt"), true);
    assert.notEqual(COMBAT_SIM_CHUNK_CACHE_BUST, "20260309-1.5.7");
    assert.notEqual(COMBAT_MODEL_SIGNATURE, "official-simulator-core-v2");
  });

  it("routes to Test/ chunks on test.milkywayidle.com or v1.20261223+ clientData", () => {
    const testHost = resolveCombatSimUrls({ itemDetailMap: {} }, "test.milkywayidle.com");
    assert.equal(testHost.channel, "Test");
    assert.ok(testHost.vendorUrl.includes("/Test/vendors-node_modules_heap-js_dist_heap-js_es5_js.bundle.js"));
    assert.ok(testHost.workerUrl.includes("/Test/src_worker_js.bundle.js"));

    const postUpdateLive = resolveCombatSimUrls({ talismanInfo: { enabled: true } }, "www.milkywayidle.com");
    assert.equal(postUpdateLive.channel, "Test");

    const beltClientData = resolveCombatSimUrls(
      { equipmentTypeDetailMap: { "/equipment_types/belt": { hrid: "/equipment_types/belt" } } },
      "www.milkywayidle.com"
    );
    assert.equal(beltClientData.channel, "Test");

    const preUpdateLive = resolveCombatSimUrls({ itemDetailMap: { "/items/coin": {} } }, "www.milkywayidle.com");
    assert.equal(preUpdateLive.channel, "dist");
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
