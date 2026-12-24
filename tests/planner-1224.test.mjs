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
