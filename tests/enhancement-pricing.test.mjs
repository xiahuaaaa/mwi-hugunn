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

let tmpDir;
let marketStoreMod;
let enhMathMod;

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mwi-enh-pricing-test-"));
  const msOut = path.join(tmpDir, "market-store.mjs");
  const emOut = path.join(tmpDir, "enhancement-math.mjs");
  await Promise.all([
    build({
      entryPoints: [path.resolve("src/core/market-store.ts")],
      outfile: msOut,
      bundle: true,
      format: "esm",
      platform: "node",
      target: "es2022",
    }),
    build({
      entryPoints: [path.resolve("src/features/market/enhancement-math.ts")],
      outfile: emOut,
      bundle: true,
      format: "esm",
      platform: "node",
      target: "es2022",
    }),
  ]);
  marketStoreMod = await import(pathToFileURL(msOut).href);
  enhMathMod = await import(pathToFileURL(emOut).href);
});

after(() => {
  if (tmpDir) fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("Live WS Market Price Sync (LiteMarketStore)", () => {
  it("immediately overrides stale marketplace.json prices and survives late snapshot arrival", () => {
    const store = new marketStoreMod.LiteMarketStore();
    let notifications = 0;
    store.onPriceUpdate(() => {
      notifications++;
    });

    const t0 = 1_760_000_000_000;
    // Stale snapshot generated 10 minutes before live WS update
    store.applyMarketSnapshot(
      {
        "/items/lumberjacks_top": {
          "0": { a: 265_000_000, b: 210_000_000 },
          "7": { a: 295_000_000, b: 250_000_000 },
        },
      },
      Math.floor((t0 - 600_000) / 1000),
      t0 - 10_000
    );
    assert.deepEqual(store.getPrice("/items/lumberjacks_top", 0), { ask: 265_000_000, bid: 210_000_000 });
    assert.equal(notifications, 1);

    // Live WS orderbook arrives at t0
    store.applyOrderBookUpdate(
      {
        marketItemOrderBooks: {
          itemHrid: "/items/lumberjacks_top",
          orderBooks: {
            "0": { asks: [{ price: 240_000_000, quantity: 1 }], bids: [{ price: 225_000_000, quantity: 2 }] },
            "7": { asks: [{ price: 280_000_000, quantity: 1 }], bids: [] },
          },
        },
      },
      t0
    );
    assert.equal(notifications, 2);
    assert.deepEqual(store.getPrice("/items/lumberjacks_top", 0), { ask: 240_000_000, bid: 225_000_000 });
    assert.deepEqual(store.getPrice("/items/lumberjacks_top", 7), { ask: 280_000_000, bid: null });

    // A stale marketplace.json finishes downloading AFTER the WS update (fetchedAt > t0, but apiTimestamp < t0)
    store.applyMarketSnapshot(
      {
        "/items/lumberjacks_top": {
          "0": { a: 265_000_000, b: 210_000_000 },
          "7": { a: 295_000_000, b: 250_000_000 },
        },
      },
      Math.floor((t0 - 300_000) / 1000),
      t0 + 5_000
    );
    // Live WS patch MUST NOT be clobbered by older marketplace.json snapshot
    assert.deepEqual(store.getPrice("/items/lumberjacks_top", 0), { ask: 240_000_000, bid: 225_000_000 });
    assert.deepEqual(store.getPrice("/items/lumberjacks_top", 7), { ask: 280_000_000, bid: null });

    // A genuinely newer marketplace.json (apiTimestamp > t0) supersedes the older WS patch
    store.applyMarketSnapshot(
      {
        "/items/lumberjacks_top": {
          "0": { a: 235_000_000, b: 220_000_000 },
        },
      },
      Math.floor((t0 + 120_000) / 1000),
      t0 + 125_000
    );
    assert.deepEqual(store.getPrice("/items/lumberjacks_top", 0), { ask: 235_000_000, bid: 220_000_000 });
  });

  it("reports isPricesLoaded() true once live WS orderbook prices arrive even before snapshot", () => {
    const store = new marketStoreMod.LiteMarketStore();
    assert.equal(store.isPricesLoaded(), false);
    store.applyOrderBookUpdate({
      marketItemOrderBooks: {
        itemHrid: "/items/enhancing_essence",
        orderBooks: [{ asks: [{ price: 1200, quantity: 500 }], bids: [{ price: 1150, quantity: 500 }] }],
      },
    });
    assert.equal(store.isPricesLoaded(), true);
    assert.deepEqual(store.getPrice("/items/enhancing_essence", 0), { ask: 1200, bid: 1150 });
  });
});

describe("Base Item (+0) Left-Price (Ask) & Single-Step Artisan Craft Cost", () => {
  function createMockStore(prices) {
    return {
      init() {},
      async ensurePricesLoaded() { return true; },
      isPricesLoaded() { return true; },
      getPrice(hrid, enh = 0) {
        return prices[`${hrid}:${enh}`] ?? (enh === 0 ? prices[hrid] : null) ?? null;
      },
      getOrderBook() { return null; },
      async getVolumeStats() { return null; },
      stepLegalPrice: (p) => p,
      roundLegalPrice: (p) => p,
      onPriceUpdate: () => () => {},
    };
  }

  it("picks single-step Artisan left-price craft cost when market +0 ask is inflated (Lumberjack's Top case)", () => {
    const clientData = {
      actionDetailMap: {
        "/actions/tailoring/lumberjacks_top": {
          function: "/action_functions/production",
          upgradeItemHrid: "/items/lumberjack_base_cloth",
          inputItems: [
            { itemHrid: "/items/crimson_fabric", count: 100 },
            { itemHrid: "/items/coin", count: 1_000_000 },
          ],
          outputItems: [{ itemHrid: "/items/lumberjacks_top", count: 1 }],
        },
      },
      itemDetailMap: {
        "/items/lumberjacks_top": { name: "Lumberjack's Top", itemLevel: 90 },
      },
    };
    // Craft cost = (100 * 1_616_441.633... + 1_000_000) * 0.9 + 90_000_000 = 236,379,747
    const store = createMockStore({
      "/items/lumberjacks_top": { ask: 260_000_000, bid: 210_000_000 },
      "/items/lumberjack_base_cloth": { ask: 90_000_000, bid: 80_000_000 },
      "/items/crimson_fabric": { ask: 1_616_441.6333333333, bid: 1_500_000 },
    });

    const api = enhMathMod.createRealisticPriceResolvers(clientData, store, true, "enhance");
    const resolved = api.resolveBasePrice("/items/lumberjacks_top");
    assert.equal(resolved.source, "craft");
    assert.ok(Math.abs(resolved.price - 236_379_747) < 1, `Expected ~236,379,747, got ${resolved.price}`);
    assert.equal(api.getBasePrice("/items/lumberjacks_top"), resolved.price);
  });

  it("picks direct market ask when cheaper than single-step craft and keeps left-price ask for materials", () => {
    const clientData = {
      actionDetailMap: {
        "/actions/tailoring/lumberjacks_top": {
          function: "/action_functions/production",
          inputItems: [{ itemHrid: "/items/crimson_fabric", count: 100 }],
          outputItems: [{ itemHrid: "/items/lumberjacks_top", count: 1 }],
        },
      },
      itemDetailMap: {},
    };
    const store = createMockStore({
      "/items/lumberjacks_top": { ask: 180_000_000, bid: 170_000_000 },
      "/items/crimson_fabric": { ask: 2_500_000, bid: 1_500_000 }, // ask/bid > 1.3
    });

    const api = enhMathMod.createRealisticPriceResolvers(clientData, store, true, "enhance");
    const resolved = api.resolveBasePrice("/items/lumberjacks_top");
    assert.equal(resolved.source, "market");
    assert.equal(resolved.price, 180_000_000);
    // Enhance mode material pricing uses ask (left price) rather than falling back to bid on wide spread
    assert.equal(api.getMaterialAsk("/items/crimson_fabric"), 2_500_000);
  });
});

describe("Equipment Enhancement Bonus Scaling (+0..+20) & Expected Time / Profit", () => {
  it("scales noncombatStats + noncombatEnhancementBonuses * multTable[enhLv] accurately across +0..+20", () => {
    const cd = { enhancementLevelTotalBonusMultiplierTable: ENH_MULT_TABLE };
    const gloves = {
      equipmentDetail: {
        type: "/equipment_types/hands",
        noncombatStats: { enhancingSpeed: 0.15 },
        noncombatEnhancementBonuses: { enhancingSpeed: 0.003, enhancingSuccess: 0.001 },
      },
    };
    for (let lvl = 0; lvl <= 20; lvl++) {
      const mult = ENH_MULT_TABLE[lvl];
      const expectedSpeed = 0.15 + 0.003 * mult;
      const expectedSucc = 0 + 0.001 * mult;
      assert.ok(
        Math.abs(enhMathMod.getEquipmentNoncombatStat(gloves, lvl, "enhancingSpeed", cd) - expectedSpeed) < 1e-12,
        `Speed mismatch at +${lvl}`
      );
      assert.ok(
        Math.abs(enhMathMod.getEquipmentNoncombatStat(gloves, lvl, "enhancingSuccess", cd) - expectedSucc) < 1e-12,
        `Success mismatch at +${lvl}`
      );
    }
  });

  it("aggregates all equipped slots, talismans, Observatory, teas, community/guild buffs, and computes exact hours & profit", () => {
    const clientData = {
      enhancementLevelTotalBonusMultiplierTable: ENH_MULT_TABLE,
      itemDetailMap: {
        "/items/celestial_enhancer": {
          name: "Celestial Enhancer",
          equipmentDetail: {
            type: "/equipment_types/enhancing_tool",
            noncombatStats: { enhancingSuccess: 0.1, enhancingSpeed: 0.2 },
            noncombatEnhancementBonuses: { enhancingSuccess: 0.002, enhancingSpeed: 0.004 },
          },
        },
        "/items/enchanted_gloves": {
          name: "Enchanted Gloves",
          equipmentDetail: {
            type: "/equipment_types/hands",
            noncombatStats: { enhancingSpeed: 0.15 },
            noncombatEnhancementBonuses: { enhancingSpeed: 0.003 },
          },
        },
        "/items/necklace_of_speed": {
          name: "Necklace of Speed",
          equipmentDetail: {
            type: "/equipment_types/neck",
            noncombatStats: { skillingSpeed: 0.02 },
            noncombatEnhancementBonuses: { skillingSpeed: 0.002 },
          },
        },
        "/items/philosophers_earrings": {
          name: "Philosopher's Earrings",
          equipmentDetail: {
            type: "/equipment_types/earring",
            noncombatStats: { enhancingLevel: 2 },
            noncombatEnhancementBonuses: { enhancingLevel: 0.2 },
          },
        },
        "/items/guzzling_pouch": {
          name: "Guzzling Pouch",
          equipmentDetail: {
            type: "/equipment_types/pouch",
            noncombatStats: { drinkConcentration: 0.1 },
            noncombatEnhancementBonuses: { drinkConcentration: 0.002 },
          },
        },
        "/items/ultra_enhancing_tea": {
          name: "Ultra Enhancing Tea",
          consumableDetail: {
            buffs: [
              { typeHrid: "/buff_types/enhancing_level", flatBoost: 8, ratioBoost: 0 },
              { typeHrid: "/buff_types/action_speed", flatBoost: 0, ratioBoost: 0.06 },
            ],
          },
        },
        "/items/blessed_tea": {
          name: "Blessed Tea",
          consumableDetail: {
            buffs: [{ typeHrid: "/buff_types/enhancing_blessed", flatBoost: 0.01, ratioBoost: 0 }],
          },
        },
        "/items/lumberjacks_top": {
          name: "Lumberjack's Top",
          itemLevel: 90,
          enhancementCosts: [{ itemHrid: "/items/coin", count: 50_000 }],
        },
      },
    };

    const mockGameData = {
      getClientData: () => clientData,
      getCharacterData: () => ({}),
      getCharacterSkills: () => [{ skillHrid: "/skills/enhancing", level: 120 }],
      getHouseRooms: () => new Map([["/house_rooms/observatory", { level: 8 }]]),
      getCharacterItems: () => [
        { itemHrid: "/items/celestial_enhancer", itemLocationHrid: "/item_locations/enhancing_tool", enhancementLevel: 10, count: 1 },
        { itemHrid: "/items/enchanted_gloves", itemLocationHrid: "/item_locations/hands", enhancementLevel: 10, count: 1 },
        { itemHrid: "/items/necklace_of_speed", itemLocationHrid: "/item_locations/neck", enhancementLevel: 10, count: 1 },
        { itemHrid: "/items/philosophers_earrings", itemLocationHrid: "/item_locations/earring", enhancementLevel: 5, count: 1 },
        { itemHrid: "/items/guzzling_pouch", itemLocationHrid: "/item_locations/pouch", enhancementLevel: 10, count: 1 },
        // Inventory item MUST be ignored
        { itemHrid: "/items/enchanted_gloves", itemLocationHrid: "/item_locations/inventory", enhancementLevel: 20, count: 1 },
      ],
      getTalismanModifiers: () => ({
        stats: {
          enhancingSpeed: 0.05,
          drinkConcentration: 0.05,
        },
      }),
      getActionTypeBuffSources: () => ({
        community: {
          "/action_types/enhancing": [{ typeHrid: "/buff_types/action_speed", flatBoost: 0, ratioBoost: 0.295 }],
        },
        guild: {
          "/action_types/enhancing": [{ typeHrid: "/buff_types/action_speed", flatBoost: 0, ratioBoost: 0.05 }],
        },
        mooPass: {},
        house: {
          // Present alongside houseLevel=8 -> MUST NOT double-count Observatory
          "/action_types/enhancing": [{ typeHrid: "/buff_types/action_speed", flatBoost: 0, ratioBoost: 0.08 }],
        },
        achievement: {},
        personal: {
          "/action_types/enhancing": [{ typeHrid: "/buff_types/enhancing_success", flatBoost: 0, ratioBoost: 0.01 }],
        },
        consumable: {},
        equipment: {},
        talisman: {},
        equipmentTaskActionBuffs: [],
      }),
      getActionTypeDrinkSlots: () =>
        new Map([
          [
            "/action_types/enhancing",
            [{ itemHrid: "/items/ultra_enhancing_tea" }, { itemHrid: "/items/blessed_tea" }],
          ],
        ]),
    };

    const setup = enhMathMod.detectCharacterEnhancingSetup(mockGameData);

    // Drink concentration: Guzzling Pouch +10 (0.10 + 0.002 * 14.5 = 12.9%) + Talisman (5%) = 17.9%
    const expectedConc = (0.1 + 0.002 * 14.5 + 0.05) * 100;
    const expectedGuzzling = 1 + expectedConc / 100;
    assert.ok(Math.abs(setup.drinkConcentration - expectedConc) < 1e-9, `Conc: ${setup.drinkConcentration} vs ${expectedConc}`);
    assert.ok(Math.abs(setup.guzzlingBonus - expectedGuzzling) < 1e-9);
    assert.equal(setup.blessedTea, true);

    // Enhancing level: 120 base + Earrings +5 (2 + 0.2 * 6 = 3.2) + Ultra Tea (8 * guzzlingBonus)
    const expectedEffLv = 120 + (2 + 0.2 * 6) + 8 * expectedGuzzling;
    assert.ok(Math.abs(setup.effectiveEnhancingLevel - expectedEffLv) < 1e-9, `EffLv: ${setup.effectiveEnhancingLevel} vs ${expectedEffLv}`);

    // Success bonus: Enhancer +10 (0.10 + 0.002 * 14.5 = 12.9%) + Observatory (8 * 0.05 = 0.4%) + Personal (1%) = 14.3%
    const expectedToolBonus = (0.1 + 0.002 * 14.5) * 100 + 8 * 0.05 + 1;
    assert.ok(Math.abs(setup.toolBonus - expectedToolBonus) < 1e-9, `ToolBonus: ${setup.toolBonus} vs ${expectedToolBonus}`);

    // Speed bonus:
    //   Enhancer +10: (0.20 + 0.004 * 14.5) * 100 = 25.8%
    //   Gloves +10: (0.15 + 0.003 * 14.5) * 100 = 19.35%
    //   Necklace +10: (0.02 + 0.002 * 14.5) * 100 = 4.9%
    //   Talisman: 5%
    //   Observatory Lv 8: 8% (not double-counted)
    //   Community: 29.5%, Guild: 5%
    //   Ultra Tea: 6% * guzzlingBonus
    const expectedSpeed = 25.8 + 19.35 + 4.9 + 5 + 8 + 29.5 + 5 + 6 * expectedGuzzling;
    assert.ok(Math.abs(setup.speedBonus - expectedSpeed) < 1e-9, `Speed: ${setup.speedBonus} vs ${expectedSpeed}`);

    // Action time: 12 / (1 + (effLv - 90 + speedBonus) / 100)
    const expectedSec = Math.max(3, 12 / (1 + (expectedEffLv - 90 + expectedSpeed) / 100));
    const actualSec = enhMathMod.calculateEnhancingActionTime(setup.effectiveEnhancingLevel, 90, setup.speedBonus);
    assert.ok(Math.abs(actualSec - expectedSec) < 1e-12);

    // Full +7 plan sanity check
    const mockStore = {
      init() {},
      async ensurePricesLoaded() { return true; },
      isPricesLoaded() { return true; },
      getPrice(hrid) {
        if (hrid === "/items/lumberjacks_top") return { ask: 236_379_747, bid: 220_000_000 };
        if (hrid === "/items/ultra_enhancing_tea") return { ask: 100_000, bid: 95_000 };
        if (hrid === "/items/blessed_tea") return { ask: 200_000, bid: 190_000 };
        if (hrid === "/items/mirror_of_protection") return { ask: 30_000_000, bid: 28_000_000 };
        return null;
      },
      getOrderBook() { return null; },
      async getVolumeStats() { return null; },
      stepLegalPrice: (p) => p,
      roundLegalPrice: (p) => p,
      onPriceUpdate: () => () => {},
    };
    const api = enhMathMod.createRealisticPriceResolvers(clientData, mockStore, true, "enhance");
    const plan = enhMathMod.computeEnhancementPlan(
      "/items/lumberjacks_top",
      7,
      setup,
      clientData,
      mockStore,
      api.getBasePrice,
      api.getMaterialAsk,
      "craft"
    );
    assert.ok(plan);
    assert.equal(plan.basePriceSource, "craft");
    assert.ok(Math.abs(plan.perActionTimeSec - expectedSec) < 1e-12);
    assert.ok(Math.abs(plan.totalTimeHours - (plan.attempts * expectedSec) / 3600) < 1e-12);
    assert.ok(plan.totalCost > plan.basePrice && plan.totalCost < 275_000_000, `Unexpected +7 totalCost: ${plan.totalCost}`);
  });
});
