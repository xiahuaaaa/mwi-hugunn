import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildSync } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");

function loadTsModule(relPath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mwi-planner-test-"));
  const outFile = path.join(tmpDir, "bundle.mjs");
  buildSync({
    entryPoints: [path.join(repoRoot, relPath)],
    bundle: true,
    format: "esm",
    platform: "node",
    outfile: outFile,
  });
  return import(pathToFileURL(outFile).href).finally(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
}

const emptyBuffSources = () => ({
  mooPass: {},
  community: {},
  house: {},
  guild: {},
  achievement: {},
  consumable: {},
  equipment: {},
  personal: {},
  equipmentTaskActionBuffs: [],
});

const multTable = [0, 1, 2, 3, 4, 5, 6.5, 8, 10, 12, 14.5];

function makeClientData(overrides = {}) {
  return {
    enhancementLevelTotalBonusMultiplierTable: multTable,
    talismanModifierDetailMap: {
      "/talisman_modifiers/milking_speed": {
        hrid: "/talisman_modifiers/milking_speed",
        groupHrid: "/talisman_modifier_groups/skilling",
        keys: ["MilkingSpeed"],
        gradeValues: [0.03, 0.06, 0.09],
      },
      "/talisman_modifiers/skilling_efficiency": {
        hrid: "/talisman_modifiers/skilling_efficiency",
        groupHrid: "/talisman_modifier_groups/skilling",
        keys: ["SkillingEfficiency"],
        gradeValues: [0.02, 0.04, 0.06],
      },
      "/talisman_modifiers/drink_concentration": {
        hrid: "/talisman_modifiers/drink_concentration",
        groupHrid: "/talisman_modifier_groups/special",
        keys: ["DrinkConcentration"],
        gradeValues: [0.04, 0.08, 0.12],
      },
      "/talisman_modifiers/milking_level": {
        hrid: "/talisman_modifiers/milking_level",
        groupHrid: "/talisman_modifier_groups/skilling",
        keys: ["MilkingLevel"],
        gradeValues: [1, 2, 3],
      },
    },
    actionDetailMap: {
      "/actions/milking/eternal_holy_cow": {
        hrid: "/actions/milking/eternal_holy_cow",
        name: "Eternal Holy Cow",
        type: "/action_types/milking",
        function: "/action_functions/gathering",
        baseTimeCost: 10e9,
        levelRequirement: { skillHrid: "/skills/milking", level: 100 },
        experienceGain: { skillHrid: "/skills/milking", value: 200 },
        dropTable: [
          { itemHrid: "/items/holy_milk", dropRate: 1, minCount: 1, maxCount: 3 },
          { itemHrid: "/items/eternal_milk", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/cheesesmithing/eternal_cheese": {
        hrid: "/actions/cheesesmithing/eternal_cheese",
        name: "Eternal Cheese",
        type: "/action_types/cheesesmithing",
        function: "/action_functions/production",
        baseTimeCost: 6e9,
        levelRequirement: { skillHrid: "/skills/cheesesmithing", level: 100 },
        experienceGain: { skillHrid: "/skills/cheesesmithing", value: 150 },
        inputItems: [{ itemHrid: "/items/eternal_milk", count: 2 }],
        outputItems: [{ itemHrid: "/items/eternal_cheese", count: 1 }],
      },
      "/actions/crafting/explorers_watch": {
        hrid: "/actions/crafting/explorers_watch",
        name: "Explorer's Watch",
        type: "/action_types/crafting",
        function: "/action_functions/production",
        baseTimeCost: 12e9,
        levelRequirement: { skillHrid: "/skills/crafting", level: 100 },
        upgradeItemHrid: "/items/eye_watch",
        inputItems: [
          { itemHrid: "/items/explorers_compass", count: 1 },
          { itemHrid: "/items/ancient_lumber", count: 20 },
        ],
        outputItems: [{ itemHrid: "/items/explorers_watch", count: 1 }],
      },
    },
    itemDetailMap: {
      "/items/holy_milk": { hrid: "/items/holy_milk", name: "Holy Milk" },
      "/items/eternal_milk": { hrid: "/items/eternal_milk", name: "Eternal Milk" },
      "/items/eternal_cheese": { hrid: "/items/eternal_cheese", name: "Eternal Cheese" },
      "/items/ancient_lumber": { hrid: "/items/ancient_lumber", name: "Ancient Lumber" },
      "/items/eye_watch": { hrid: "/items/eye_watch", name: "Eye Watch" },
      "/items/explorers_compass": { hrid: "/items/explorers_compass", name: "Explorer's Compass" },
      "/items/explorers_watch": {
        hrid: "/items/explorers_watch",
        name: "Explorer's Watch",
        equipmentDetail: {
          type: "/equipment_types/trinket",
          noncombatStats: { skillingSpeed: 0.05, actionExperience: 0.08 },
          noncombatEnhancementBonuses: { skillingSpeed: 0.005, actionExperience: 0.005 },
        },
      },
      "/items/processing_tea": {
        hrid: "/items/processing_tea",
        consumableDetail: {
          buffs: [{ typeHrid: "/buff_types/processing", flatBoost: 0.12, ratioBoost: 0 }],
        },
      },
      "/items/seal_of_processing": {
        hrid: "/items/seal_of_processing",
        consumableDetail: {
          buffs: [{ typeHrid: "/buff_types/processing", flatBoost: 0.16, ratioBoost: 0 }],
        },
      },
      "/items/artisan_tea": {
        hrid: "/items/artisan_tea",
        consumableDetail: {
          buffs: [{ typeHrid: "/buff_types/artisan", flatBoost: 0.1, ratioBoost: 0 }],
        },
      },
      "/items/dragon_belt": {
        hrid: "/items/dragon_belt",
        equipmentDetail: {
          type: "/equipment_types/belt",
          noncombatStats: { talismanSlots: 2, talismanPower: 0.15 },
          noncombatEnhancementBonuses: { talismanPower: 0.005 },
        },
      },
      "/items/celestial_belt": {
        hrid: "/items/celestial_belt",
        equipmentDetail: {
          type: "/equipment_types/belt",
          combatStats: { talismanPower: 0.25 },
          combatEnhancementBonuses: { talismanPower: 0.025 },
        },
      },
      "/items/milking_talisman": {
        hrid: "/items/milking_talisman",
        equipmentDetail: {
          type: "/equipment_types/talisman",
          noncombatStats: {
            milkingSpeed: 0.1,
            skillingEfficiency: 0.05,
            milkingLevel: 4,
            drinkConcentration: 0.1,
            actionExperience: 0.06,
          },
          noncombatEnhancementBonuses: {},
        },
      },
    },
    ...overrides,
  };
}

test("/buff_types/action_experience is multiplicative with regular experience buffs", async () => {
  const math = await loadTsModule("src/features/planner/action-time-math.ts");

  // (1 + 0.50) * (1 + 0.20) = 1.80, NOT 1 + 0.50 + 0.20 = 1.70
  assert.ok(Math.abs(math.computeExperienceMultiplier(0.5, 0.2) - 1.8) < 1e-12);
  assert.equal(math.computeExperienceMultiplier(0, 0), 1);
  assert.equal(math.computeExperienceMultiplier(-0.1, 0.25), 1.25);

  const clientData = makeClientData();
  const buffSources = emptyBuffSources();
  buffSources.community["/action_types/milking"] = [
    { typeHrid: "/buff_types/wisdom", flatBoost: 0.3, ratioBoost: 0 },
  ];
  buffSources.house["/action_types/milking"] = [
    { typeHrid: "/buff_types/skilling_experience", flatBoost: 0.2, ratioBoost: 0 },
  ];
  buffSources.equipment["/action_types/milking"] = [
    { typeHrid: "/buff_types/action_experience", flatBoost: 0.25, ratioBoost: 0 },
  ];

  const est = math.estimateActionTiming({
    action: { actionHrid: "/actions/milking/eternal_holy_cow", hasMaxCount: true, maxCount: 100, currentCount: 0 },
    actionIndex: 0,
    clientData,
    buffSources,
    characterSkills: [{ skillHrid: "/skills/milking", level: 100 }],
    characterItems: [],
    characterQuests: [],
    characterLoadouts: {},
    drinkSlotsMap: new Map(),
  });

  // baseExp = 0.50, actionExp = 0.25 => mult = 1.5 * 1.25 = 1.875 (additive would be 1.75)
  assert.ok(Math.abs(est.baseExperience - 0.5) < 1e-12);
  assert.ok(Math.abs(est.actionExperience - 0.25) < 1e-12);
  assert.ok(Math.abs(est.experienceMultiplier - 1.875) < 1e-12);
  assert.ok(Math.abs(est.xpPerAction - 200 * 1.875) < 1e-9);
  assert.ok(Math.abs(est.xpPerHour - (200 * 1.875 * 3600) / 10) < 1e-6);
});

test("odd-drop processing expectation applies 2:1 with 50% odd remainder smoothly", async () => {
  const math = await loadTsModule("src/features/planner/action-time-math.ts");

  // With p = 1.0:
  // n = 1 -> 0.5 processed, 0 raw (NOT floor(1/2) = 0)
  // n = 2 -> 1.0 processed, 0 raw
  // n = 3 -> 1.5 processed, 0 raw (NOT floor(3/2) = 1)
  // n = 5 -> 2.5 processed, 0 raw
  for (const n of [0, 1, 2, 3, 4, 5, 7]) {
    const res = math.computeExpectedProcessingOutput(n, 1);
    assert.ok(Math.abs(res.processed - n / 2) < 1e-12, `n=${n} processed`);
    assert.ok(Math.abs(res.raw - 0) < 1e-12, `n=${n} raw`);
  }

  // With Processing Tea (12%) + Seal of Processing (16%) = 28% on odd drop n = 3:
  const res = math.computeExpectedProcessingOutput(3, 0.28);
  assert.ok(Math.abs(res.processed - 1.5 * 0.28) < 1e-12);
  assert.ok(Math.abs(res.raw - 3 * 0.72) < 1e-12);

  // Clamping edge cases
  assert.deepEqual(math.computeExpectedProcessingOutput(3, 0), { raw: 3, processed: 0 });
  assert.deepEqual(math.computeExpectedProcessingOutput(3, 1.5), { raw: 0, processed: 1.5 });
});

test("dynamically reads Processing Tea (12%) and Seal of Processing (16%) from clientData", async () => {
  const math = await loadTsModule("src/features/planner/action-time-math.ts");
  const clientData = makeClientData();

  assert.ok(Math.abs(math.readProcessingRate(clientData, "/items/processing_tea") - 0.12) < 1e-12);
  assert.ok(Math.abs(math.readProcessingRate(clientData, "/items/seal_of_processing") - 0.16) < 1e-12);
  assert.equal(math.readProcessingRate(clientData, "/items/nonexistent"), 0);

  // Verify it truly reads dynamically rather than hardcoding 0.12 / 0.16
  clientData.itemDetailMap["/items/processing_tea"].consumableDetail.buffs[0].flatBoost = 0.14;
  assert.ok(Math.abs(math.readProcessingRate(clientData, "/items/processing_tea") - 0.14) < 1e-12);
});

test("collectLoadoutBonuses scales skilling Talismans by (1 + beltTalismanPower) and handles older loadouts safely", async () => {
  const math = await loadTsModule("src/features/planner/action-time-math.ts");
  const clientData = makeClientData();

  // Celestial Belt +4 => multTable[4] = 4 => talismanPower = 0.25 + 0.025 * 4 = 0.35 => talismanScale = 1.35
  // Explorer's Watch +2 => multTable[2] = 2 => skillingSpeed = 0.05 + 0.01 = 0.06, actionExperience = 0.08 + 0.01 = 0.09
  // Milking Talisman => scaled by 1.35:
  //   milkingSpeed = 0.10 * 1.35 = 0.135
  //   skillingEfficiency = 0.05 * 1.35 = 0.0675
  //   milkingLevel = 4 * 1.35 = 5.4
  //   drinkConcentration = 0.10 * 1.35 = 0.135 -> teaScale = 1.135
  //   actionExperience = 0.06 * 1.35 = 0.081
  // Processing Tea (0.12) * teaScale (1.135) = 0.1362
  const loadoutWithBeltAndTalisman = {
    id: 42,
    actionTypeHrid: "/action_types/milking",
    wearableMap: {
      "/item_locations/belt": "::/item_locations/belt::/items/celestial_belt::4",
      "/item_locations/trinket": "::/item_locations/trinket::/items/explorers_watch::2",
    },
    talismanMap: {
      "/item_locations/talisman_1": "::/item_locations/talisman_1::/items/milking_talisman::0",
    },
    drinkItemHrids: ["/items/processing_tea"],
  };

  const acc = {
    actionSpeed: 0, efficiency: 0, actionLevelFlat: 0, skillLevelFlat: 0, skillLevelRatio: 0,
    baseExperience: 0, actionExperience: 0, processing: 0,
  };
  math.collectLoadoutBonuses(
    loadoutWithBeltAndTalisman,
    "/action_types/milking",
    "milking",
    "/buff_types/milking_level",
    clientData,
    new Map(),
    acc
  );

  assert.ok(Math.abs(acc.actionSpeed - (0.06 + 0.135)) < 1e-12);
  assert.ok(Math.abs(acc.efficiency - 0.0675) < 1e-12);
  assert.ok(Math.abs(acc.skillLevelFlat - 5.4) < 1e-12);
  assert.ok(Math.abs(acc.actionExperience - (0.09 + 0.081)) < 1e-12);
  assert.ok(Math.abs(acc.processing - 0.12 * 1.135) < 1e-12);

  // Older loadout lacking talisman fields must work cleanly without throwing
  const legacyLoadout = {
    id: 7,
    actionTypeHrid: "/action_types/milking",
    wearableMap: {
      "/item_locations/trinket": "::/item_locations/trinket::/items/explorers_watch::0",
    },
    drinkItemHrids: ["/items/processing_tea"],
  };
  const accLegacy = {
    actionSpeed: 0, efficiency: 0, actionLevelFlat: 0, skillLevelFlat: 0, skillLevelRatio: 0,
    baseExperience: 0, actionExperience: 0, processing: 0,
  };
  math.collectLoadoutBonuses(
    legacyLoadout,
    "/action_types/milking",
    "milking",
    "/buff_types/milking_level",
    clientData,
    new Map(),
    accLegacy
  );
  assert.ok(Math.abs(accLegacy.actionSpeed - 0.05) < 1e-12);
  assert.ok(Math.abs(accLegacy.actionExperience - 0.08) < 1e-12);
  assert.ok(Math.abs(accLegacy.processing - 0.12) < 1e-12);
});

test("Lv100 dual-output gathering, Explorer upgrade material requirements, and belt+talisman drink concentration", async () => {
  const mat = await loadTsModule("src/features/planner/material-limit.ts");
  const utils = await loadTsModule("src/features/planner/planner-utils.ts");
  const clientData = makeClientData();

  // Dual 80+100 outputs for Eternal Holy Cow
  const outs = utils.resolveActionOutputHrids("/actions/milking/eternal_holy_cow", clientData);
  assert.deepEqual(outs, ["/items/holy_milk", "/items/eternal_milk"]);

  // Belt + Talisman drink concentration scale affects Artisan Tea in Explorer's Watch craft
  const loadout = {
    actionTypeHrid: "/action_types/crafting",
    wearableMap: { "/item_locations/belt": "::/item_locations/belt::/items/celestial_belt::4" },
    talismanMap: { "/item_locations/talisman_1": "::/item_locations/talisman_1::/items/milking_talisman::0" },
    drinkItemHrids: ["/items/artisan_tea"],
  };
  const scale = mat.computeDrinkConcentrationScale(clientData, [], loadout);
  // Belt +4 => talismanScale = 1.35; Talisman drinkConcentration = 0.10 => 1 + 0.135 = 1.135
  assert.ok(Math.abs(scale - 1.135) < 1e-12);

  const req = mat.computeProductionMaterialRequirements(
    {
      actionDetail: clientData.actionDetailMap["/actions/crafting/explorers_watch"],
      clientData,
      characterItems: [
        { itemHrid: "/items/eye_watch", enhancementLevel: 0, count: 1, itemLocationHrid: "/item_locations/inventory" },
        { itemHrid: "/items/explorers_compass", enhancementLevel: 0, count: 1, itemLocationHrid: "/item_locations/inventory" },
        { itemHrid: "/items/ancient_lumber", enhancementLevel: 0, count: 10, itemLocationHrid: "/item_locations/inventory" },
      ],
      drinkSlotsMap: new Map(),
      loadout,
    },
    1
  );
  assert.ok(Math.abs(req.artisanSaving - 0.1 * 1.135) < 1e-12);
  const upgradeItem = req.items.find((i) => i.isUpgradeItem);
  assert.equal(upgradeItem?.itemHrid, "/items/eye_watch");
  assert.equal(upgradeItem?.missing, 0);
  const lumber = req.items.find((i) => i.itemHrid === "/items/ancient_lumber");
  // 20 * (1 - 0.1135) = 17.73 -> ceil = 18 required, 10 available => 8 missing
  assert.equal(lumber?.required, 18);
  assert.equal(lumber?.missing, 8);
});

test("live loadout.talismanIdMap + characterTalismanMap resolves slotted skilling talismans in collectLoadoutBonuses and computeDrinkConcentrationScale", async () => {
  const math = await loadTsModule("src/features/planner/action-time-math.ts");
  const mat = await loadTsModule("src/features/planner/material-limit.ts");
  const clientData = makeClientData();

  // Live characterTalismanMap keyed by numeric id
  const characterTalismanMap = {
    7801: {
      id: 7801,
      talismanTypeHrid: "/talisman_types/skilling",
      modifiers: [
        { hrid: "/talisman_modifiers/milking_speed", grade: 3 }, // 0.09
        { hrid: "/talisman_modifiers/milking_speed", grade: 1 }, // duplicate hrid on same talisman -> deduped to grade 3
        { hrid: "/talisman_modifiers/drink_concentration", grade: 2 }, // special: 0.08
      ],
      slotIndex: 0, // unequipped right now, but slotted in switched loadout!
    },
    7802: {
      id: 7802,
      talismanTypeHrid: "/talisman_types/skilling",
      modifiers: [
        { hrid: "/talisman_modifiers/milking_speed", grade: 2 }, // 0.06
        { hrid: "/talisman_modifiers/skilling_efficiency", grade: 2 }, // 0.04
        { hrid: "/talisman_modifiers/drink_concentration", grade: 3 }, // special: 0.12 (keeps max grade 3, not 0.08 + 0.12)
      ],
      slotIndex: 1,
    },
    7803: {
      id: 7803,
      talismanTypeHrid: "/talisman_types/skilling",
      modifiers: [
        { hrid: "/talisman_modifiers/milking_speed", grade: 3 }, // would exceed Dragon Belt 2-slot cap
      ],
      slotIndex: 2,
    },
  };

  // Dragon Belt +10 => multTable[10] = 14.5 => talismanPower = 0.15 + 0.005 * 14.5 = 0.2225 => scale = 1.2225
  const beltScale = 1 + (0.15 + 0.005 * 14.5);
  const switchedLoadout = {
    id: 99,
    actionTypeHrid: "/action_types/milking",
    wearableMap: {
      "/item_locations/belt": "::/item_locations/belt::/items/dragon_belt::10",
    },
    talismanIdMap: {
      "1": 7801,
      "2": 7802,
      "3": 7803, // Dragon Belt has 2 slots -> slot 3 excluded
    },
    drinkItemHrids: ["/items/processing_tea"],
  };

  const acc = {
    actionSpeed: 0, efficiency: 0, actionLevelFlat: 0, skillLevelFlat: 0, skillLevelRatio: 0,
    baseExperience: 0, actionExperience: 0, processing: 0,
  };
  math.collectLoadoutBonuses(
    switchedLoadout,
    "/action_types/milking",
    "milking",
    "/buff_types/milking_level",
    clientData,
    new Map(),
    acc,
    characterTalismanMap
  );

  // milkingSpeed: (0.09 + 0.06) * 1.2225 = 0.183375
  assert.ok(Math.abs(acc.actionSpeed - 0.15 * beltScale) < 1e-12);
  // skillingEfficiency: 0.04 * 1.2225 = 0.0489
  assert.ok(Math.abs(acc.efficiency - 0.04 * beltScale) < 1e-12);
  // special drinkConcentration: max(0.08, 0.12) * 1.2225 = 0.1467 -> teaScale = 1.1467
  const expectedTeaScale = 1 + 0.12 * beltScale;
  assert.ok(Math.abs(acc.processing - 0.12 * expectedTeaScale) < 1e-12);

  // Empty slot ("2": 0) is ignored cleanly
  const oneSlotLoadout = {
    id: 100,
    actionTypeHrid: "/action_types/milking",
    wearableMap: {
      "/item_locations/belt": "::/item_locations/belt::/items/dragon_belt::10",
    },
    talismanIdMap: { "1": 7801, "2": 0, "3": 0 },
    drinkItemHrids: ["/items/artisan_tea"],
  };
  const concOne = mat.computeDrinkConcentrationScale(clientData, [], oneSlotLoadout, characterTalismanMap);
  assert.ok(Math.abs(concOne - (1 + 0.08 * beltScale)) < 1e-12);

  // Equipped state (loadout = null) uses slotIndex > 0 from characterTalismanMap (7801 with slotIndex 0 is excluded; 7802 with slotIndex 1 is active)
  const equippedConc = mat.computeDrinkConcentrationScale(
    clientData,
    [{ itemHrid: "/items/dragon_belt", itemLocationHrid: "/item_locations/belt", enhancementLevel: 10, count: 1 }],
    null,
    characterTalismanMap
  );
  assert.ok(Math.abs(equippedConc - (1 + 0.12 * beltScale)) < 1e-12);

  // Full estimateActionTiming with switched loadout + characterTalismanMap (as Map)
  const est = math.estimateActionTiming({
    action: { actionHrid: "/actions/milking/eternal_holy_cow", characterLoadoutID: 99, hasMaxCount: true, maxCount: 10, currentCount: 0 },
    actionIndex: 1,
    currentActionLoadoutId: 1,
    clientData,
    buffSources: emptyBuffSources(),
    characterSkills: [{ skillHrid: "/skills/milking", level: 100 }],
    characterItems: [],
    characterQuests: [],
    characterLoadouts: { 99: switchedLoadout },
    drinkSlotsMap: new Map(),
    characterTalismans: new Map(Object.entries(characterTalismanMap)),
  });
  assert.ok(Math.abs(est.actionSpeed - 0.15 * beltScale) < 1e-12);
  assert.ok(Math.abs(est.efficiency - 0.04 * beltScale) < 1e-12);
  assert.ok(Math.abs(est.processingChance - 0.12 * expectedTeaScale) < 1e-12);
});

test("resolveActionIconSprite resolves Lv100 gathering dropTable icons, production outputs, and existing gathering actions cleanly", async () => {
  const board = await loadTsModule("src/features/planner/task-board.ts");
  const clientData = makeClientData({
    actionDetailMap: {
      ...makeClientData().actionDetailMap,
      "/actions/woodcutting/ancient_arcane_tree": {
        hrid: "/actions/woodcutting/ancient_arcane_tree",
        name: "Ancient Arcane Tree",
        type: "/action_types/woodcutting",
        outputItems: null,
        dropTable: [
          { itemHrid: "/items/arcane_log", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/ancient_log", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/foraging/ethereal_radiant_fiber": {
        hrid: "/actions/foraging/ethereal_radiant_fiber",
        name: "Ethereal Radiant Fiber",
        type: "/action_types/foraging",
        outputItems: null,
        dropTable: [
          { itemHrid: "/items/radiant_fiber", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/ethereal_fiber", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/milking/holy_cow": {
        hrid: "/actions/milking/holy_cow",
        name: "Holy Cow",
        type: "/action_types/milking",
        outputItems: null,
        dropTable: [{ itemHrid: "/items/holy_milk", dropRate: 1, minCount: 1, maxCount: 2 }],
      },
      "/actions/milking/cow": {
        hrid: "/actions/milking/cow",
        name: "Cow",
        type: "/action_types/milking",
        outputItems: null,
        dropTable: [{ itemHrid: "/items/milk", dropRate: 1, minCount: 1, maxCount: 2 }],
      },
      "/actions/foraging/radiant_fiber": {
        hrid: "/actions/foraging/radiant_fiber",
        name: "Radiant Fiber",
        type: "/action_types/foraging",
        outputItems: null,
        dropTable: [{ itemHrid: "/items/radiant_fiber", dropRate: 1, minCount: 1, maxCount: 2 }],
      },
      "/actions/enhancing/enhance": {
        hrid: "/actions/enhancing/enhance",
        name: "Enhance",
        type: "/action_types/enhancing",
        outputItems: null,
        dropTable: null,
      },
    },
    itemDetailMap: {
      ...makeClientData().itemDetailMap,
      "/items/milk": { hrid: "/items/milk", name: "Milk" },
      "/items/arcane_log": { hrid: "/items/arcane_log", name: "Arcane Log" },
      "/items/ancient_log": { hrid: "/items/ancient_log", name: "Ancient Log" },
      "/items/radiant_fiber": { hrid: "/items/radiant_fiber", name: "Radiant Fiber" },
      "/items/ethereal_fiber": { hrid: "/items/ethereal_fiber", name: "Ethereal Fiber" },
    },
  });

  // Lv100 dual-drop gathering actions -> iconic Lv100 item from items_sprite.svg
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/milking/eternal_holy_cow", clientData),
    { spriteType: "items", symbolId: "eternal_milk" }
  );
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/woodcutting/ancient_arcane_tree", clientData),
    { spriteType: "items", symbolId: "ancient_log" }
  );
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/foraging/ethereal_radiant_fiber", clientData),
    { spriteType: "items", symbolId: "ethereal_fiber" }
  );

  // Production action with outputItems
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/cheesesmithing/eternal_cheese", clientData),
    { spriteType: "items", symbolId: "eternal_cheese" }
  );

  // Existing gathering actions (prefix match, exact item slug match, and first-drop fallback)
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/milking/holy_cow", clientData),
    { spriteType: "items", symbolId: "holy_milk" }
  );
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/foraging/radiant_fiber", clientData),
    { spriteType: "items", symbolId: "radiant_fiber" }
  );
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/milking/cow", clientData),
    { spriteType: "items", symbolId: "milk" }
  );

  // Non-item / non-drop action falls back cleanly to actions_sprite
  assert.deepEqual(
    board.resolveActionIconSprite("/actions/enhancing/enhance", clientData),
    { spriteType: "actions", symbolId: "enhance" }
  );
});

test("combat task helpers handle Dragon Planet and Constellation Temple monsters via combatMonsterDetailMap", async () => {
  const board = await loadTsModule("src/features/planner/task-board.ts");
  const combatClientData = {
    actionDetailMap: {
      "/actions/combat/dragon_planet": {
        hrid: "/actions/combat/dragon_planet",
        type: "/action_types/combat",
        combatZoneInfo: {
          isDungeon: false,
          fightInfo: {
            randomSpawnInfo: { spawns: [{ combatMonsterHrid: "/monsters/dragon_whelp" }] },
            bossSpawns: [{ combatMonsterHrid: "/monsters/elder_dragon" }],
          },
        },
      },
      "/actions/combat/constellation_temple": {
        hrid: "/actions/combat/constellation_temple",
        type: "/action_types/combat",
        combatZoneInfo: {
          isDungeon: true,
          dungeonInfo: {
            fixedSpawnsMap: { 10: [{ combatMonsterHrid: "/monsters/celestial_overlord" }] },
          },
        },
      },
    },
    combatMonsterDetailMap: {
      "/monsters/dragon_whelp": { hrid: "/monsters/dragon_whelp", name: "Dragon Whelp" },
      "/monsters/elder_dragon": { hrid: "/monsters/elder_dragon", name: "Elder Dragon" },
      "/monsters/celestial_overlord": { hrid: "/monsters/celestial_overlord", name: "Celestial Overlord" },
    },
  };

  const bosses = board.collectBossMonsterHrids(combatClientData);
  assert.equal(bosses.has("/monsters/elder_dragon"), true);
  assert.equal(bosses.has("/monsters/dragon_whelp"), false);
  // Dungeon bosses are intentionally excluded from open-zone bossSpawns (10x step rule)
  assert.equal(bosses.has("/monsters/celestial_overlord"), false);
});

test("resolveSkillStockOutputHrids shows only Lv100 primary resource on Lv100 gathering tiles while preserving multi-drop foraging zones", async () => {
  const stock = await loadTsModule("src/features/planner/skill-stock.ts");
  const clientData = makeClientData({
    actionDetailMap: {
      ...makeClientData().actionDetailMap,
      "/actions/woodcutting/ancient_arcane_tree": {
        hrid: "/actions/woodcutting/ancient_arcane_tree",
        name: "Ancient Arcane Tree",
        type: "/action_types/woodcutting",
        outputItems: null,
        dropTable: [
          { itemHrid: "/items/arcane_log", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/ancient_log", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/foraging/ethereal_radiant_fiber": {
        hrid: "/actions/foraging/ethereal_radiant_fiber",
        name: "Ethereal Radiant Fiber",
        type: "/action_types/foraging",
        outputItems: null,
        dropTable: [
          { itemHrid: "/items/radiant_fiber", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/ethereal_fiber", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/foraging/asteroid_belt": {
        hrid: "/actions/foraging/asteroid_belt",
        name: "Asteroid Belt",
        type: "/action_types/foraging",
        outputItems: null,
        dropTable: [
          { itemHrid: "/items/star_fragment", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/spaceberry", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/mooberry", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/foraging/misty_forest": {
        hrid: "/actions/foraging/misty_forest",
        name: "Misty Forest",
        type: "/action_types/foraging",
        outputItems: null,
        dropTable: [
          { itemHrid: "/items/arabica_coffee_bean", dropRate: 1, minCount: 1, maxCount: 2 },
          { itemHrid: "/items/peach", dropRate: 1, minCount: 1, maxCount: 2 },
        ],
      },
      "/actions/milking/holy_cow": {
        hrid: "/actions/milking/holy_cow",
        name: "Holy Cow",
        type: "/action_types/milking",
        outputItems: null,
        dropTable: [{ itemHrid: "/items/holy_milk", dropRate: 1, minCount: 1, maxCount: 2 }],
      },
    },
    itemDetailMap: {
      ...makeClientData().itemDetailMap,
      "/items/arcane_log": { hrid: "/items/arcane_log", name: "Arcane Log" },
      "/items/ancient_log": { hrid: "/items/ancient_log", name: "Ancient Log" },
      "/items/radiant_fiber": { hrid: "/items/radiant_fiber", name: "Radiant Fiber" },
      "/items/ethereal_fiber": { hrid: "/items/ethereal_fiber", name: "Ethereal Fiber" },
      "/items/star_fragment": { hrid: "/items/star_fragment", name: "Star Fragment" },
      "/items/spaceberry": { hrid: "/items/spaceberry", name: "Spaceberry" },
      "/items/mooberry": { hrid: "/items/mooberry", name: "Mooberry" },
      "/items/arabica_coffee_bean": { hrid: "/items/arabica_coffee_bean", name: "Arabica Coffee Bean" },
      "/items/peach": { hrid: "/items/peach", name: "Peach" },
    },
  });

  // Lv100 dual-drop gathering tiles -> only Lv100 primary resource (excludes Lv80 base resource)
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/milking/eternal_holy_cow", clientData),
    ["/items/eternal_milk"]
  );
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/woodcutting/ancient_arcane_tree", clientData),
    ["/items/ancient_log"]
  );
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/foraging/ethereal_radiant_fiber", clientData),
    ["/items/ethereal_fiber"]
  );

  // Traditional multi-drop foraging zones -> preserve all outputs (Σ sum + tooltip)
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/foraging/asteroid_belt", clientData),
    ["/items/star_fragment", "/items/spaceberry", "/items/mooberry"]
  );
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/foraging/misty_forest", clientData),
    ["/items/arabica_coffee_bean", "/items/peach"]
  );

  // Single-drop gathering and production actions remain unchanged
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/milking/holy_cow", clientData),
    ["/items/holy_milk"]
  );
  assert.deepEqual(
    stock.resolveSkillStockOutputHrids("/actions/cheesesmithing/eternal_cheese", clientData),
    ["/items/eternal_cheese"]
  );
});

test("resolveTaskCardIcon resolves combat monster icons Fiber-first even with Chinese text and missing i18n", async () => {
  const board = await loadTsModule("src/features/planner/task-board.ts");
  const zoneOrder = new Map([
    ["/monsters/sky_dragon", 1200010],
    ["/monsters/elder_dragon", 1200500],
    ["/monsters/orion", 1300500],
  ]);

  // Fiber quest provides monsterHrid directly; i18n & clientData lack Chinese translation
  assert.deepEqual(
    board.resolveTaskCardIcon({
      isCombat: true,
      taskTarget: "天空龙",
      quest: { id: 101, monsterHrid: "/monsters/sky_dragon" },
      clientData: null,
      monsterZoneOrder: zoneOrder,
      resolveMonsterHrid: () => null,
    }),
    { spriteType: "monsters", symbolId: "sky_dragon", monsterSortIndex: 1200010 }
  );

  assert.deepEqual(
    board.resolveTaskCardIcon({
      isCombat: true,
      taskTarget: "远古巨龙",
      quest: { id: 102, monsterHrid: "/monsters/elder_dragon" },
      clientData: { combatMonsterDetailMap: {} },
      monsterZoneOrder: zoneOrder,
      resolveMonsterHrid: () => null,
    }),
    { spriteType: "monsters", symbolId: "elder_dragon", monsterSortIndex: 1200500 }
  );

  // Even when a brand-new monster is unknown to any static dictionary, Fiber monsterHrid still resolves
  assert.deepEqual(
    board.resolveTaskCardIcon({
      isCombat: true,
      taskTarget: "未知新星神",
      quest: { id: 103, monsterHrid: "/monsters/future_cosmic_boss" },
      clientData: null,
      monsterZoneOrder: zoneOrder,
      resolveMonsterHrid: () => null,
    }),
    { spriteType: "monsters", symbolId: "future_cosmic_boss", monsterSortIndex: 999_999_999 }
  );
});

test("resolveTaskCardIcon & resolveMonsterHridFromText support English and Chinese fallback for 12/24 monsters", async () => {
  const board = await loadTsModule("src/features/planner/task-board.ts");
  const dragonClientData = {
    combatMonsterDetailMap: {
      "/monsters/frostfire_dragon": { hrid: "/monsters/frostfire_dragon", name: "Frostfire Dragon" },
      "/monsters/evergreen_dragon": { hrid: "/monsters/evergreen_dragon", name: "Evergreen Dragon" },
      "/monsters/sky_dragon": { hrid: "/monsters/sky_dragon", name: "Sky Dragon" },
      "/monsters/elder_dragon": { hrid: "/monsters/elder_dragon", name: "Elder Dragon" },
      "/monsters/pegasus": { hrid: "/monsters/pegasus", name: "Pegasus" },
      "/monsters/gemini": { hrid: "/monsters/gemini", name: "Gemini" },
      "/monsters/leo": { hrid: "/monsters/leo", name: "Leo" },
      "/monsters/taurus": { hrid: "/monsters/taurus", name: "Taurus" },
      "/monsters/draco": { hrid: "/monsters/draco", name: "Draco" },
      "/monsters/orion": { hrid: "/monsters/orion", name: "Orion" },
    },
  };

  // English fallback matching (no Fiber quest)
  assert.deepEqual(
    board.resolveTaskCardIcon({ isCombat: true, taskTarget: "Sky Dragon", clientData: dragonClientData }),
    { spriteType: "monsters", symbolId: "sky_dragon", monsterSortIndex: 999_999_999 }
  );
  assert.deepEqual(
    board.resolveTaskCardIcon({ isCombat: true, taskTarget: "Orion", clientData: dragonClientData }),
    { spriteType: "monsters", symbolId: "orion", monsterSortIndex: 999_999_999 }
  );

  // Chinese fallback matching for all 12/24 Dragon Planet & Constellation Temple monsters
  const zhCases = [
    ["冰火龙", "frostfire_dragon"],
    ["常青龙", "evergreen_dragon"],
    ["天空龙Z1", "sky_dragon"],
    ["远古巨龙", "elder_dragon"],
    ["飞马座", "pegasus"],
    ["双子座", "gemini"],
    ["狮子座", "leo"],
    ["金牛座", "taurus"],
    ["天龙座", "draco"],
    ["猎户座", "orion"],
  ];
  for (const [label, expectedSymbol] of zhCases) {
    assert.deepEqual(
      board.resolveTaskCardIcon({ isCombat: true, taskTarget: label, clientData: dragonClientData }),
      { spriteType: "monsters", symbolId: expectedSymbol, monsterSortIndex: 999_999_999 },
      `Chinese fallback failed for ${label}`
    );
  }
});

test("resolveTaskCardIcon resolves non-combat Lv100 gathering tasks via Fiber actionHrid and text fallback", async () => {
  const board = await loadTsModule("src/features/planner/task-board.ts");
  const clientData = makeClientData();

  // Fiber actionHrid resolves Lv100 gathering icon directly without text lookup
  assert.deepEqual(
    board.resolveTaskCardIcon({
      isCombat: false,
      taskTarget: "永恒圣牛",
      quest: { id: 201, actionHrid: "/actions/milking/eternal_holy_cow" },
      clientData,
      resolveActionHrid: () => null,
    }),
    { spriteType: "items", symbolId: "eternal_milk", monsterSortIndex: 0 }
  );

  // Text fallback still works when Fiber is unavailable
  assert.deepEqual(
    board.resolveTaskCardIcon({
      isCombat: false,
      taskTarget: "Eternal Holy Cow",
      quest: null,
      clientData,
      resolveActionHrid: () => "/actions/milking/eternal_holy_cow",
    }),
    { spriteType: "items", symbolId: "eternal_milk", monsterSortIndex: 0 }
  );
});

test("i18n.getMonsterName falls back to Chinese names for 12/24 Dragon Planet & Constellation Temple monsters", async () => {
  const prevStorage = globalThis.localStorage;
  const prevDoc = globalThis.document;
  const prevLoc = globalThis.location;
  globalThis.localStorage = { getItem: () => "zh-CN" };
  globalThis.document = { documentElement: { lang: "zh" }, querySelector: () => null };
  globalThis.location = { hostname: "www.milkywayidle.com" };

  try {
    const { i18n, FALLBACK_MONSTER_NAMES_ZH } = await loadTsModule("src/core/i18n.ts");
    assert.equal(FALLBACK_MONSTER_NAMES_ZH["/monsters/ancient_dragon"], undefined);
    assert.equal(FALLBACK_MONSTER_NAMES_ZH["/monsters/ice_fire_dragon"], undefined);
    assert.equal(i18n.getMonsterName("/monsters/frostfire_dragon"), "冰火龙");
    assert.equal(i18n.getMonsterName("/monsters/evergreen_dragon"), "常青龙");
    assert.equal(i18n.getMonsterName("/monsters/sky_dragon"), "天空龙");
    assert.equal(i18n.getMonsterName("/monsters/elder_dragon"), "远古巨龙");
    assert.equal(i18n.getMonsterName("/monsters/pegasus"), "飞马座");
    assert.equal(i18n.getMonsterName("/monsters/gemini"), "双子座");
    assert.equal(i18n.getMonsterName("/monsters/leo"), "狮子座");
    assert.equal(i18n.getMonsterName("/monsters/taurus"), "金牛座");
    assert.equal(i18n.getMonsterName("/monsters/draco"), "天龙座");
    assert.equal(i18n.getMonsterName("/monsters/orion"), "猎户座");
  } finally {
    globalThis.localStorage = prevStorage;
    globalThis.document = prevDoc;
    globalThis.location = prevLoc;
  }
});

test("namespaceMonsterSpriteSvg prefixes nested <use>, clip-path, and gradient IDs without collisions", async () => {
  const board = await loadTsModule("src/features/planner/task-board.ts");
  const rawSprite = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="bja"><rect width="40" height="40"/></clipPath>
    <path id="bjb" d="M4 20 L20 4 L36 20 Z"/>
    <linearGradient id="bjc"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#f97316"/></linearGradient>
  </defs>
  <symbol id="granite_golem" viewBox="0 0 40 40">
    <path d="M5 5 H35 V35 H5 Z" fill="#94a3b8"/>
  </symbol>
  <symbol id="frostfire_dragon" viewBox="0 0 40 40">
    <g clip-path="url(#bja)">
      <use xlink:href="#bjb" fill="url(#bjc)"/>
    </g>
  </symbol>
</svg>`;

  const parsed = board.namespaceMonsterSpriteSvg(rawSprite);
  assert.ok(parsed);
  assert.equal(parsed.symbolIds.has("frostfire_dragon"), true);
  assert.equal(parsed.symbolIds.has("granite_golem"), true);
  assert.equal(parsed.symbolIds.has("bjb"), false);

  // All internal IDs and references are namespaced
  assert.ok(parsed.svgMarkup.includes('id="mwi-lite-ms-frostfire_dragon"'));
  assert.ok(parsed.svgMarkup.includes('id="mwi-lite-ms-bja"'));
  assert.ok(parsed.svgMarkup.includes('id="mwi-lite-ms-bjb"'));
  assert.ok(parsed.svgMarkup.includes('id="mwi-lite-ms-bjc"'));
  assert.ok(parsed.svgMarkup.includes('clip-path="url(#mwi-lite-ms-bja)"'));
  assert.ok(parsed.svgMarkup.includes('xlink:href="#mwi-lite-ms-bjb"'));
  assert.ok(parsed.svgMarkup.includes('fill="url(#mwi-lite-ms-bjc)"'));
  // Auto-adds xmlns:xlink when xlink:href is used without namespace declaration
  assert.ok(parsed.svgMarkup.includes('xmlns:xlink="http://www.w3.org/1999/xlink"'));
  // No raw unprefixed IDs remain
  assert.equal(parsed.svgMarkup.includes('id="bjb"'), false);
  assert.equal(parsed.svgMarkup.includes('href="#bjb"'), false);
  assert.equal(parsed.svgMarkup.includes("url(#bja)"), false);

  // Invalid inputs return null cleanly
  assert.equal(board.namespaceMonsterSpriteSvg("<div>not svg</div>"), null);

  // resolveTaskIconUseHref waits until inline monster sprite is ready, then uses local #mwi-lite-ms- ref
  const spriteUrl = "/static/media/combat_monsters_sprite.cf594018.svg";
  assert.equal(
    board.resolveTaskIconUseHref({ spriteType: "monsters", symbolId: "frostfire_dragon" }, spriteUrl, null),
    null
  );
  assert.equal(
    board.resolveTaskIconUseHref({ spriteType: "monsters", symbolId: "frostfire_dragon" }, spriteUrl, parsed.symbolIds),
    "#mwi-lite-ms-frostfire_dragon"
  );
  // Unknown monster symbol falls back to external sprite URL once sprite is loaded
  assert.equal(
    board.resolveTaskIconUseHref({ spriteType: "monsters", symbolId: "future_boss" }, spriteUrl, parsed.symbolIds),
    `${spriteUrl}#future_boss`
  );
  // Items and actions continue using external sprite URLs directly
  assert.equal(
    board.resolveTaskIconUseHref({ spriteType: "items", symbolId: "eternal_milk" }, "/static/media/items_sprite.svg", null),
    "/static/media/items_sprite.svg#eternal_milk"
  );
});


