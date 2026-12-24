import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, it } from "node:test";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";

const ENH_MULT_TABLE = [
  0, 1, 2.1, 3.3, 4.6, 6, 7.5, 9.1, 10.8, 12.6, 14.5, 16.7, 19.2, 22, 25.1, 28.5, 32.2, 36.2, 40.5, 45.1, 50,
];

function createMockMarketStore(priceTable) {
  return {
    init() {},
    async ensurePricesLoaded() {
      return true;
    },
    isPricesLoaded() {
      return true;
    },
    getPrice(itemHrid, enhancementLevel = 0) {
      const key = `${itemHrid}:${enhancementLevel}`;
      if (key in priceTable) return priceTable[key];
      if (enhancementLevel === 0 && itemHrid in priceTable) return priceTable[itemHrid];
      return null;
    },
    getOrderBook() {
      return null;
    },
    async getVolumeStats() {
      return null;
    },
    stepLegalPrice(p) {
      return p;
    },
    roundLegalPrice(p) {
      return p;
    },
    onPriceUpdate() {
      return () => {};
    },
  };
}

function createV1224ClientData() {
  return {
    enhancementLevelTotalBonusMultiplierTable: ENH_MULT_TABLE,
    talismanInfo: { maxSlots: 3 },
    talismanTypeDetailMap: {
      "/talisman_types/combat": { hrid: "/talisman_types/combat", name: "Combat" },
      "/talisman_types/skilling": { hrid: "/talisman_types/skilling", name: "Skilling" },
    },
    talismanModifierDetailMap: {
      "/talisman_modifiers/skilling_speed": {
        hrid: "/talisman_modifiers/skilling_speed",
        groupHrid: "/talisman_modifier_groups/skilling",
        keys: ["SkillingSpeed"],
        gradeValues: [0.05, 0.1, 0.15],
        baseValue: 0.1,
      },
      "/talisman_modifiers/alchemy_speed": {
        hrid: "/talisman_modifiers/alchemy_speed",
        groupHrid: "/talisman_modifier_groups/skilling",
        keys: ["AlchemySpeed"],
        gradeValues: [0.02, 0.04, 0.06],
      },
      "/talisman_modifiers/ranged_evasion": {
        hrid: "/talisman_modifiers/ranged_evasion",
        groupHrid: "/talisman_modifier_groups/combat",
        keys: ["RangedEvasion"],
        gradeValues: [0.01, 0.02, 0.03],
      },
      "/talisman_modifiers/tenacity": {
        hrid: "/talisman_modifiers/tenacity",
        groupHrid: "/talisman_modifier_groups/special",
        keys: ["Tenacity"],
        gradeValues: [0.05, 0.1, 0.15],
      },
      "/talisman_modifiers/combat_damage": {
        hrid: "/talisman_modifiers/combat_damage",
        groupHrid: "/talisman_modifier_groups/combat",
        keys: ["CombatDamage"],
        gradeValues: [0.1, 0.2, 0.3],
        baseValue: 0.2,
      },
    },
    talismanIconDetailMap: {},
    actionDetailMap: {
      "/actions/combat/chimerical_den": {
        hrid: "/actions/combat/chimerical_den",
        combatZoneInfo: { isDungeon: true, dungeonInfo: { keyItemHrid: "/items/chimerical_entry_key" } },
      },
      "/actions/combat/sinister_circus": {
        hrid: "/actions/combat/sinister_circus",
        combatZoneInfo: { isDungeon: true, dungeonInfo: { keyItemHrid: "/items/sinister_entry_key" } },
      },
      "/actions/combat/enchanted_fortress": {
        hrid: "/actions/combat/enchanted_fortress",
        combatZoneInfo: { isDungeon: true, dungeonInfo: { keyItemHrid: "/items/enchanted_entry_key" } },
      },
      "/actions/combat/pirate_cove": {
        hrid: "/actions/combat/pirate_cove",
        combatZoneInfo: { isDungeon: true, dungeonInfo: { keyItemHrid: "/items/pirate_entry_key" } },
      },
      "/actions/combat/constellation_temple": {
        hrid: "/actions/combat/constellation_temple",
        combatZoneInfo: {
          isDungeon: true,
          dungeonInfo: {
            keyItemHrid: "/items/constellation_entry_key",
            rewardDropTable: [{ itemHrid: "/items/constellation_token", dropRate: 1, minCount: 1, maxCount: 1 }],
          },
        },
      },
    },
    itemDetailMap: {
      "/items/coin": { name: "Coin", isTradable: false },
      "/items/talisman_belt": {
        name: "Talisman Belt",
        isTradable: true,
        itemLevel: 60,
        equipmentDetail: {
          type: "/equipment_types/belt",
          noncombatStats: { talismanSlots: 1, talismanPower: 0.1 },
          noncombatEnhancementBonuses: { talismanPower: 0.002 },
        },
        enhancementCosts: [{ itemHrid: "/items/coin", count: 1000 }],
      },
      "/items/dragon_belt": {
        name: "Dragon Belt",
        isTradable: true,
        itemLevel: 85,
        equipmentDetail: {
          type: "/equipment_types/belt",
          noncombatStats: { talismanSlots: 2, talismanPower: 0.15 },
          noncombatEnhancementBonuses: { talismanPower: 0.003 },
        },
        enhancementCosts: [{ itemHrid: "/items/coin", count: 5000 }],
      },
      "/items/orions_belt": {
        name: "Orion's Belt",
        isTradable: true,
        itemLevel: 100,
        equipmentDetail: {
          type: "/equipment_types/belt",
          noncombatStats: { talismanSlots: 3, talismanPower: 0.2 },
          noncombatEnhancementBonuses: { talismanPower: 0.004 },
        },
        enhancementCosts: [{ itemHrid: "/items/coin", count: 10000 }],
      },
      "/items/orions_belt_refined": {
        name: "Orion's Belt (R)",
        isTradable: true,
        itemLevel: 100,
        equipmentDetail: {
          type: "/equipment_types/belt",
          noncombatStats: { talismanSlots: 3, talismanPower: 0.216 },
          noncombatEnhancementBonuses: { talismanPower: 0.00432 },
        },
        enhancementCosts: [{ itemHrid: "/items/coin", count: 15000 }],
      },
      "/items/skilling_talisman": {
        name: "Skilling Talisman",
        isTradable: false,
        categoryHrid: "/item_categories/talisman",
        talismanDetail: { talismanTypeHrid: "/talisman_types/skilling" },
      },
      "/items/constellation_chest": { name: "Constellation Chest", isTradable: false, isOpenable: true },
      "/items/constellation_refinement_chest": { name: "Constellation Refinement Chest", isTradable: false, isOpenable: true },
      "/items/constellation_chest_key": { name: "Constellation Chest Key", isTradable: true },
      "/items/constellation_token": { name: "Constellation Token", isTradable: false },
      "/items/constellation_refinement_shard": { name: "Constellation Refinement Shard", isTradable: true },
      "/items/chimerical_chest": { name: "Chimerical Chest", isTradable: false, isOpenable: true },
      "/items/chimerical_chest_key": { name: "Chimerical Chest Key", isTradable: true },
      "/items/purdoras_box_skilling": { name: "Purdora's Box (Skilling)", isTradable: false, isOpenable: true },
      "/items/explorers_compass": { name: "Explorer's Compass", isTradable: true },
      "/items/eternal_milk": { name: "Eternal Milk", isTradable: true },
      "/items/ancient_log": { name: "Ancient Log", isTradable: true },
      "/items/dragon_scale": { name: "Dragon Scale", isTradable: true },
      "/items/dragonscale_coffee": { name: "Dragonscale Coffee", isTradable: true },
      "/items/talisman_core": { name: "Talisman Core", isTradable: true },
      "/items/spirit_orb": { name: "Spirit Orb", isTradable: true },
      "/items/astral_rune": { name: "Astral Rune", isTradable: true },
      "/items/panda_essence": { name: "Panda Essence", isTradable: true },
      "/items/red_panda_fluff": {
        name: "Red Panda Fluff",
        isTradable: false,
        alchemyDetail: {
          decomposeItems: [{ itemHrid: "/items/panda_essence", count: 4000 }],
        },
      },
      "/items/philosophers_mirror": { name: "Philosopher's Mirror", isTradable: true },
      "/items/mirror_of_protection": { name: "Mirror of Protection", isTradable: true },
    },
    openableLootDropMap: {
      "/items/constellation_chest": [
        { itemHrid: "/items/coin", dropRate: 1, minCount: 100_000, maxCount: 100_000 },
        { itemHrid: "/items/constellation_refinement_shard", dropRate: 0.5, minCount: 1, maxCount: 3 },
      ],
      "/items/constellation_refinement_chest": [
        { itemHrid: "/items/constellation_refinement_shard", dropRate: 1, minCount: 4, maxCount: 4 },
      ],
      "/items/chimerical_chest": [
        { itemHrid: "/items/coin", dropRate: 1, minCount: 50_000, maxCount: 50_000 },
      ],
      "/items/purdoras_box_skilling": [
        { itemHrid: "/items/explorers_compass", dropRate: 0.1, minCount: 1, maxCount: 1 },
        { itemHrid: "/items/red_panda_fluff", dropRate: 0.25, minCount: 1, maxCount: 1 },
      ],
    },
    shopItemDetailMap: {
      "/shop_items/constellation_shard_trade": {
        itemHrid: "/items/constellation_refinement_shard",
        costs: [{ itemHrid: "/items/constellation_token", count: 50 }],
      },
      "/shop_items/orions_belt_trade": {
        itemHrid: "/items/orions_belt",
        costs: [{ itemHrid: "/items/constellation_token", count: 200 }],
      },
    },
  };
}

let tmpDir;
let gameDataMod;
let networthMod;

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mwi-hugunn-test-"));
  const gdOut = path.join(tmpDir, "game-data.mjs");
  const nwOut = path.join(tmpDir, "networth.mjs");
  await Promise.all([
    build({
      entryPoints: [path.resolve("src/core/game-data.ts")],
      outfile: gdOut,
      bundle: true,
      format: "esm",
      platform: "node",
      target: "es2022",
    }),
    build({
      entryPoints: [path.resolve("src/features/market/networth-valuation.ts")],
      outfile: nwOut,
      bundle: true,
      format: "esm",
      platform: "node",
      target: "es2022",
    }),
  ]);
  gameDataMod = await import(pathToFileURL(gdOut).href);
  networthMod = await import(pathToFileURL(nwOut).href);
});

after(() => {
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("Wave 1 — Core Anti-Corruption Layer (Belts, Talismans, Labyrinth)", () => {
  it("computes talismanSlots and talismanPower accurately for all 4 belts using enhancementLevelTotalBonusMultiplierTable", () => {
    const cd = createV1224ClientData();
    const cases = [
      { hrid: "/items/talisman_belt", enh: 0, slots: 1, power: 0.1 },
      { hrid: "/items/talisman_belt", enh: 10, slots: 1, power: 0.1 + 0.002 * 14.5 },
      { hrid: "/items/dragon_belt", enh: 5, slots: 2, power: 0.15 + 0.003 * 6 },
      { hrid: "/items/orions_belt", enh: 12, slots: 3, power: 0.2 + 0.004 * 19.2 },
      { hrid: "/items/orions_belt_refined", enh: 20, slots: 3, power: 0.216 + 0.00432 * 50 },
    ];
    for (const c of cases) {
      const info = gameDataMod.computeActiveBeltInfo(
        [{ itemHrid: c.hrid, itemLocationHrid: "/item_locations/belt", enhancementLevel: c.enh, count: 1 }],
        cd
      );
      assert.equal(info.itemHrid, c.hrid);
      assert.equal(info.talismanSlots, c.slots);
      assert.ok(Math.abs(info.talismanPower - c.power) < 1e-9, `Expected ${c.power}, got ${info.talismanPower}`);
    }
  });

  it("handles missing belt and partial clientData gracefully without NaN", () => {
    const none = gameDataMod.computeActiveBeltInfo([], null);
    assert.deepEqual(none, { itemHrid: null, enhancementLevel: 0, talismanSlots: 0, talismanPower: 0 });

    const fallbackBelt = gameDataMod.computeActiveBeltInfo(
      [{ itemHrid: "/items/orions_belt_refined", itemLocationHrid: "/item_locations/belt", enhancementLevel: 10, count: 1 }],
      {}
    );
    assert.equal(fallbackBelt.talismanSlots, 3);
    assert.ok(Math.abs(fallbackBelt.talismanPower - (0.216 + 0.00432 * 14.5)) < 1e-9);
  });

  it("resolves live characterTalismanMap with 1-based slotIndex (0=inventory), gradeValues, .keys, dedup, special max-grade, and (1 + talismanPower)", () => {
    const cd = createV1224ClientData();
    // Dragon Belt +0 => talismanSlots: 2, talismanPower: 0.15 => scale = 1.15
    const belt = gameDataMod.computeActiveBeltInfo(
      [{ itemHrid: "/items/dragon_belt", itemLocationHrid: "/item_locations/belt", enhancementLevel: 0, count: 1 }],
      cd
    );
    const characterTalismanMap = {
      // slotIndex: 0 => UNEQUIPPED in inventory, MUST be ignored
      7807: {
        id: 7807,
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [
          { hrid: "/talisman_modifiers/ranged_evasion", grade: 3 },
          { hrid: "/talisman_modifiers/tenacity", grade: 3 },
        ],
        slotIndex: 0,
      },
      // slotIndex: 1 => EQUIPPED slot 1 (duplicate alchemy_speed hrid on same talisman deduplicates to highest grade 3 => 0.06)
      7808: {
        id: 7808,
        talismanTypeHrid: "/talisman_types/skilling",
        modifiers: [
          { hrid: "/talisman_modifiers/alchemy_speed", grade: 1 },
          { hrid: "/talisman_modifiers/alchemy_speed", grade: 3 },
          { hrid: "/talisman_modifiers/tenacity", grade: 1 },
        ],
        slotIndex: 1,
      },
      // slotIndex: 2 => EQUIPPED slot 2 (alchemy_speed grade 2 => 0.04; special tenacity grade 2 => 0.10 overrides grade 1, NOT summed)
      7809: {
        id: 7809,
        talismanTypeHrid: "/talisman_types/skilling",
        modifiers: [
          { hrid: "/talisman_modifiers/alchemy_speed", grade: 2 },
          { hrid: "/talisman_modifiers/tenacity", grade: 2 },
          { hrid: "/talisman_modifiers/ranged_evasion", grade: 2 },
        ],
        slotIndex: 2,
      },
      // slotIndex: 3 => exceeds Dragon Belt's 2 slots and MUST be excluded
      7810: {
        id: 7810,
        talismanTypeHrid: "/talisman_types/skilling",
        modifiers: [{ hrid: "/talisman_modifiers/alchemy_speed", grade: 3 }],
        slotIndex: 3,
      },
    };

    assert.equal(gameDataMod.isTalismanEquipped(characterTalismanMap[7807]), false);
    assert.equal(gameDataMod.isTalismanEquipped(characterTalismanMap[7808]), true);

    // Works with both plain object characterTalismanMap and Map
    for (const input of [characterTalismanMap, new Map(Object.entries(characterTalismanMap))]) {
      const summary = gameDataMod.computeTalismanModifiers(input, belt, cd);
      assert.equal(summary.equippedCount, 3);
      assert.equal(summary.activeCount, 2);
      // alchemy_speed: (0.06 + 0.04) * (1 + 0.15) = 0.115
      assert.ok(Math.abs(summary.modifiers["/talisman_modifiers/alchemy_speed"] - 0.1 * 1.15) < 1e-12);
      assert.ok(Math.abs(summary.stats.alchemySpeed - 0.1 * 1.15) < 1e-12);
      // ranged_evasion: 0.02 * 1.15 = 0.023 (slotIndex 0 excluded)
      assert.ok(Math.abs(summary.modifiers["/talisman_modifiers/ranged_evasion"] - 0.02 * 1.15) < 1e-12);
      assert.ok(Math.abs(summary.stats.rangedEvasion - 0.02 * 1.15) < 1e-12);
      // special tenacity: max(grade 1 = 0.05, grade 2 = 0.10) = 0.10 * 1.15 = 0.115 (NOT 0.15 * 1.15)
      assert.ok(Math.abs(summary.modifiers["/talisman_modifiers/tenacity"] - 0.1 * 1.15) < 1e-12);
      assert.ok(Math.abs(summary.stats.tenacity - 0.1 * 1.15) < 1e-12);
    }
  });

  it("prioritizes characterSetting.labyrinthAutoStartNextRun with fallback to labyrinthAutoRestart", () => {
    assert.equal(gameDataMod.readLabyrinthAutoRestart({ labyrinthAutoStartNextRun: true }), true);
    assert.equal(gameDataMod.readLabyrinthAutoRestart({ labyrinthAutoStartNextRun: false, labyrinthAutoRestart: true }), false);
    assert.equal(gameDataMod.readLabyrinthAutoRestart({ labyrinthAutoRestart: true }), true);
    assert.equal(gameDataMod.readLabyrinthAutoRestart({ isLabyrinthAutoRestart: true }), true);
    assert.equal(gameDataMod.readLabyrinthAutoRestart({}), false);
    assert.equal(gameDataMod.readLabyrinthAutoRestart(null), false);
  });
});

describe("Wave 1 — Data-Driven Dungeons, Constellation Temple, Openables & Alchemy", () => {
  it("derives all 5 dungeons plus any future dungeon from clientData with safe fallback", () => {
    const cd = createV1224ClientData();
    cd.actionDetailMap["/actions/combat/nebula_citadel"] = {
      hrid: "/actions/combat/nebula_citadel",
      combatZoneInfo: { isDungeon: true, dungeonInfo: { keyItemHrid: "/items/nebula_entry_key" } },
    };
    const prefixes = networthMod.getDungeonPrefixes(cd);
    for (const p of ["chimerical", "sinister", "enchanted", "pirate", "constellation", "nebula"]) {
      assert.ok(prefixes.has(p), `Missing dungeon prefix: ${p}`);
      assert.equal(networthMod.getDungeonKeyHrid(`/items/${p}_chest`, cd), `/items/${p}_chest_key`);
      assert.equal(networthMod.getDungeonKeyHrid(`/items/${p}_refinement_chest`, cd), `/items/${p}_chest_key`);
      assert.ok(networthMod.getDungeonTokenHrids(cd).has(`/items/${p}_token`));
    }
    assert.equal(networthMod.getDungeonKeyHrid("/items/purdoras_box_skilling", cd), null);

    // Partial/null clientData falls back to all 5 known dungeons including constellation
    for (const p of ["chimerical", "sinister", "enchanted", "pirate", "constellation"]) {
      assert.equal(networthMod.getDungeonKeyHrid(`/items/${p}_chest`, null), `/items/${p}_chest_key`);
      assert.ok(networthMod.getDungeonTokenHrids(null).has(`/items/${p}_token`));
    }
  });

  it("computes accurate EV, net profit after key cost, and token exchange value for Constellation Temple & Purdora's Box", () => {
    const cd = createV1224ClientData();
    const market = createMockMarketStore({
      "/items/constellation_refinement_shard": { ask: 500_000, bid: 450_000 },
      "/items/constellation_chest_key": { ask: 300_000, bid: 280_000 },
      "/items/chimerical_chest_key": { ask: 80_000, bid: 75_000 },
      "/items/orions_belt": { ask: 2_500_000, bid: 2_200_000 },
      "/items/explorers_compass": { ask: 10_000_000, bid: 9_000_000 },
      "/items/panda_essence": { ask: 1_000, bid: 900 },
    });

    const evAsk = networthMod.computeOpenableEvMap(cd, market, "ask");
    // Constellation chest: 100k coin + 0.5 * 2 * (500k * 0.98) = 590k
    assert.ok(Math.abs(evAsk.get("/items/constellation_chest") - 590_000) < 1e-6);
    // Refinement chest: 1 * 4 * (500k * 0.98) = 1,960,000
    assert.ok(Math.abs(evAsk.get("/items/constellation_refinement_chest") - 1_960_000) < 1e-6);
    // Purdora's box skilling: 0.1 * (10M * 0.98) + 0.25 * (4000 * 1000 * 0.98) = 980k + 980k = 1,960,000
    assert.ok(Math.abs(evAsk.get("/items/purdoras_box_skilling") - 1_960_000) < 1e-6);

    const chestNet = networthMod.computeOpenableNetEv("/items/constellation_chest", cd, market, evAsk, "ask");
    assert.equal(chestNet.keyHrid, "/items/constellation_chest_key");
    assert.equal(chestNet.keyCost, 300_000);
    assert.ok(Math.abs(chestNet.netEv - 290_000) < 1e-6);

    // Existing dungeon chest with key > EV yields negative netEv in tooltip helper, 0 in net worth
    const chimNet = networthMod.computeOpenableNetEv("/items/chimerical_chest", cd, market, evAsk, "ask");
    assert.equal(chimNet.netEv, -30_000);

    const evaluator = new networthMod.ToolashaNetworthEvaluator();
    assert.ok(Math.abs(evaluator.getUnitValue("/items/constellation_chest", 0, cd, market, "ask") - 290_000) < 1e-6);
    assert.ok(Math.abs(evaluator.getUnitValue("/items/constellation_refinement_chest", 0, cd, market, "ask") - 1_660_000) < 1e-6);
    assert.equal(evaluator.getUnitValue("/items/chimerical_chest", 0, cd, market, "ask"), 0);
    assert.ok(Math.abs(evaluator.getUnitValue("/items/purdoras_box_skilling", 0, cd, market, "ask") - 1_960_000) < 1e-6);

    // Constellation token best shop exchange:
    // orions_belt: (2.5M * 0.98) / 200 = 12,250 vs shard: (500k * 0.98) / 50 = 9,800 -> 12,250
    assert.ok(Math.abs(evaluator.getUnitValue("/items/constellation_token", 0, cd, market, "ask") - 12_250) < 1e-6);
  });

  it("values equipped belts (market & Markov enhancement), Level 100 resources, red_panda_fluff decompose, and safely zeroes untradable talismans", () => {
    const cd = createV1224ClientData();
    const market = createMockMarketStore({
      "/items/orions_belt": { ask: 2_000_000, bid: 1_800_000 },
      "/items/orions_belt:10": { ask: 18_000_000, bid: 16_000_000 },
      "/items/mirror_of_protection": { ask: 1_500_000, bid: 1_400_000 },
      "/items/philosophers_mirror": { ask: 5_000_000, bid: 4_800_000 },
      // Corrupt/fake market entry for untradable talisman MUST be ignored
      "/items/skilling_talisman": { ask: 999_999_999, bid: 888_888_888 },
      "/items/eternal_milk": { ask: 5_000, bid: 4_800 },
      "/items/dragon_scale": { ask: 120_000, bid: 110_000 },
      "/items/talisman_core": { ask: 350_000, bid: 320_000 },
      "/items/spirit_orb": { ask: 80_000, bid: 75_000 },
      "/items/astral_rune": { ask: 15_000, bid: 14_000 },
      "/items/panda_essence": { ask: 1_000, bid: 950 },
    });

    const evaluator = new networthMod.ToolashaNetworthEvaluator();

    // Untradable talisman must value to 0 (no fake price, no NaN)
    assert.equal(evaluator.getUnitValue("/items/skilling_talisman", 0, cd, market, "ask"), 0);

    // Red panda fluff decomposes into 4,000 panda essence (after 2% tax)
    const fluffVal = evaluator.getUnitValue("/items/red_panda_fluff", 0, cd, market, "ask");
    assert.ok(Math.abs(fluffVal - 4_000 * 1_000 * 0.98) < 1e-6);

    // High-enhancement belt (+15 >= HIGH_ENH_MIN_LEVEL) uses Markov enhancement cost > base price
    const beltPlus15 = evaluator.getUnitValue("/items/orions_belt", 15, cd, market, "ask");
    assert.ok(Number.isFinite(beltPlus15) && beltPlus15 > 2_000_000, `Expected Markov valuation > 2M, got ${beltPlus15}`);

    // Full net worth breakdown with equipped belt + untradable talisman + Level 100 resources + red_panda_fluff
    const mockGameData = {
      getClientData: () => cd,
      getCharacterItems: () => [
        { itemHrid: "/items/coin", itemLocationHrid: "/item_locations/inventory", count: 500_000 },
        { itemHrid: "/items/orions_belt", itemLocationHrid: "/item_locations/belt", enhancementLevel: 10, count: 1 },
        { itemHrid: "/items/skilling_talisman", itemLocationHrid: "/item_locations/inventory", count: 3 },
        { itemHrid: "/items/eternal_milk", itemLocationHrid: "/item_locations/inventory", count: 10 },
        { itemHrid: "/items/dragon_scale", itemLocationHrid: "/item_locations/inventory", count: 2 },
        { itemHrid: "/items/talisman_core", itemLocationHrid: "/item_locations/inventory", count: 1 },
        { itemHrid: "/items/spirit_orb", itemLocationHrid: "/item_locations/inventory", count: 4 },
        { itemHrid: "/items/astral_rune", itemLocationHrid: "/item_locations/inventory", count: 10 },
        { itemHrid: "/items/red_panda_fluff", itemLocationHrid: "/item_locations/inventory", count: 1 },
      ],
      getMarketListings: () => [],
      getHouseRooms: () => new Map(),
      getCharacterAbilities: () => [],
    };

    const nw = evaluator.compute(mockGameData, market, "ask");
    assert.equal(nw.coins, 500_000);
    assert.equal(nw.equipped, 18_000_000);
    const expectedInv = 10 * 5_000 + 2 * 120_000 + 350_000 + 4 * 80_000 + 10 * 15_000 + 4_000 * 1_000 * 0.98;
    assert.ok(Math.abs(nw.inventory - expectedInv) < 1e-6);
    assert.ok(Number.isFinite(nw.total) && nw.total === nw.coins + nw.equipped + nw.inventory);
  });
});
