import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { build } from "esbuild";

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

const simExport = await importTsModule("src/features/combat/sim-export.ts");

const SAMPLE_CLIENT_DATA = {
  enhancementLevelTotalBonusMultiplierTable: [0, 1, 2.1, 3.3, 4.6, 6, 7.5, 9.1, 10.8, 12.6, 14.5],
  itemDetailMap: {
    "/items/celestial_sword": { equipmentDetail: { type: "/equipment_types/main_hand" } },
    "/items/celestial_shield": { equipmentDetail: { type: "/equipment_types/off_hand" } },
    "/items/dragon_belt": {
      equipmentDetail: {
        type: "/equipment_types/belt",
        combatStats: { talismanSlots: 2, talismanPower: 0.15 },
        combatEnhancementBonuses: { talismanPower: 0.003 },
      },
    },
    "/items/orions_belt": {
      equipmentDetail: {
        type: "/equipment_types/belt",
        combatStats: { talismanSlots: 3, talismanPower: 0.2 },
        combatEnhancementBonuses: { talismanPower: 0.004 },
      },
    },
    "/items/apple_gummy": {
      consumableDetail: {
        defaultCombatTriggers: [
          {
            dependencyHrid: "/combat_trigger_dependencies/self",
            conditionHrid: "/combat_trigger_conditions/current_hp",
            comparatorHrid: "/combat_trigger_comparators/less_than_percent",
            value: 50,
          },
        ],
      },
    },
  },
  abilityDetailMap: {
    "/abilities/fireball": {
      defaultCombatTriggers: [
        {
          dependencyHrid: "/combat_trigger_dependencies/targeted_enemy",
          conditionHrid: "/combat_trigger_conditions/number_of_active_units",
          comparatorHrid: "/combat_trigger_comparators/greater_than_equal",
          value: 1,
        },
      ],
    },
  },
};

describe("shykai Combat Simulator 1-Click Export & Auto-Import", () => {
  it("builds valid shykai Solo Import JSON with /item_locations/belt, slottedTalismans, abilities/triggers, food/drinks, houseRooms, labyrinth, guildBuffs, and achievements", () => {
    const out = simExport.buildShykaiSimulatorImportJson({
      clientData: SAMPLE_CLIENT_DATA,
      characterSkills: [
        { skillHrid: "/skills/stamina", level: 112 },
        { skillHrid: "/skills/intelligence", level: 115 },
        { skillHrid: "/skills/attack", level: 120 },
        { skillHrid: "/skills/melee", level: 118 },
        { skillHrid: "/skills/defense", level: 110 },
        { skillHrid: "/skills/ranged", level: 105 },
        { skillHrid: "/skills/magic", level: 125 },
      ],
      characterItems: [
        { itemHrid: "/items/celestial_sword", itemLocationHrid: "/item_locations/main_hand", enhancementLevel: 12, count: 1 },
        { itemHrid: "/items/celestial_shield", itemLocationHrid: "/item_locations/off_hand", enhancementLevel: 10, count: 1 },
        { itemHrid: "/items/dragon_belt", itemLocationHrid: "/item_locations/belt", enhancementLevel: 10, count: 1 },
        { itemHrid: "/items/task_badge_gold", itemLocationHrid: "/item_locations/charm", enhancementLevel: 5, count: 1 },
        { itemHrid: "/items/orions_belt", itemLocationHrid: "/item_locations/inventory", enhancementLevel: 12, count: 1 },
      ],
      characterTalismans: [
        {
          id: 1,
          talismanTypeHrid: "/talisman_types/combat",
          slotIndex: 0, // inventory -> must be excluded
          modifiers: [{ hrid: "/talisman_modifiers/melee_accuracy", grade: 6 }],
        },
        {
          id: 2,
          talismanTypeHrid: "/talisman_types/combat",
          slotIndex: 2,
          modifiers: [{ hrid: "/talisman_modifiers/magic_damage", grade: 5 }],
        },
        {
          id: 3,
          talismanTypeHrid: "/talisman_types/combat",
          slotIndex: 1,
          modifiers: [{ hrid: "/talisman_modifiers/critical_rate", grade: 6 }],
        },
        {
          id: 4,
          talismanTypeHrid: "/talisman_types/combat",
          slotIndex: 3, // exceeds dragon_belt 2 slots -> must be capped out
          modifiers: [{ hrid: "/talisman_modifiers/armor", grade: 4 }],
        },
      ],
      characterAbilities: [
        { abilityHrid: "/abilities/mystic_aura", level: 45, slotNumber: 1 },
        { abilityHrid: "/abilities/fireball", level: 60, slotNumber: 2 },
        { abilityHrid: "/abilities/ice_spear", level: 55, slotNumber: 4 },
      ],
      abilityCombatTriggers: {
        "/abilities/mystic_aura": [],
        "/abilities/ice_spear": [
          {
            dependencyHrid: "/combat_trigger_dependencies/self",
            conditionHrid: "/combat_trigger_conditions/current_mp",
            comparatorHrid: "/combat_trigger_comparators/greater_than_percent",
            value: 30,
          },
        ],
      },
      foodSlots: [{ itemHrid: "/items/apple_gummy" }, null],
      drinkSlots: [{ itemHrid: "/items/super_magic_coffee" }],
      consumableCombatTriggers: {},
      houseRooms: new Map([
        ["/house_rooms/archery_range", { level: 8 }],
        ["/house_rooms/library", { level: 7 }],
      ]),
      labyrinthInfo: {
        labyrinthAttackSpeedLevel: 5,
        labyrinthCastSpeedLevel: 6,
        labyrinthCombatDamageLevel: 4,
        labyrinthCriticalRateLevel: 3,
        labyrinthExperienceLevel: 2,
      },
      guildBuffs: {
        "/guild_buffs/force_combat": { level: 5 },
        "/guild_buffs/tempo_combat": 4,
      },
      achievements: [
        { achievementHrid: "/achievements/combat_1", isCompleted: true },
        { achievementHrid: "/achievements/combat_2", isCompleted: false },
      ],
      zone: "/actions/combat/infernal_abyss",
    });

    // Levels
    assert.equal(out.player.staminaLevel, 112);
    assert.equal(out.player.intelligenceLevel, 115);
    assert.equal(out.player.attackLevel, 120);
    assert.equal(out.player.meleeLevel, 118);
    assert.equal(out.player.defenseLevel, 110);
    assert.equal(out.player.rangedLevel, 105);
    assert.equal(out.player.magicLevel, 125);

    // Equipment: belt included, inventory & task badge excluded
    const belt = out.player.equipment.find((e) => e.itemLocationHrid === "/item_locations/belt");
    assert.deepEqual(belt, {
      itemLocationHrid: "/item_locations/belt",
      itemHrid: "/items/dragon_belt",
      enhancementLevel: 10,
    });
    assert.equal(out.player.equipment.some((e) => e.itemHrid.includes("task_badge")), false);
    assert.equal(out.player.equipment.some((e) => e.itemHrid === "/items/orions_belt"), false);

    // slottedTalismans: sorted 1-based, slotIndex 0 & slot 3 excluded
    assert.deepEqual(out.slottedTalismans, [
      {
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [{ hrid: "/talisman_modifiers/critical_rate", grade: 6 }],
        slotIndex: 1,
      },
      {
        talismanTypeHrid: "/talisman_types/combat",
        modifiers: [{ hrid: "/talisman_modifiers/magic_damage", grade: 5 }],
        slotIndex: 2,
      },
    ]);

    // 5 abilities, never null, string levels
    assert.equal(out.abilities.length, 5);
    assert.deepEqual(out.abilities[0], { abilityHrid: "/abilities/mystic_aura", level: "45" });
    assert.deepEqual(out.abilities[1], { abilityHrid: "/abilities/fireball", level: "60" });
    assert.deepEqual(out.abilities[2], { abilityHrid: "", level: "1" });
    assert.deepEqual(out.abilities[3], { abilityHrid: "/abilities/ice_spear", level: "55" });
    assert.deepEqual(out.abilities[4], { abilityHrid: "", level: "1" });

    // Food & drinks (3 slots each)
    assert.deepEqual(out.food["/action_types/combat"], [
      { itemHrid: "/items/apple_gummy" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(out.drinks["/action_types/combat"], [
      { itemHrid: "/items/super_magic_coffee" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);

    // Trigger map includes explicit triggers & defaultCombatTriggers fallback
    assert.equal(out.triggerMap["/abilities/fireball"].length, 1);
    assert.equal(out.triggerMap["/abilities/ice_spear"][0].value, 30);
    assert.equal(out.triggerMap["/items/apple_gummy"][0].value, 50);

    // House, labyrinth, guild buffs, achievements
    assert.deepEqual(out.houseRooms, { "/house_rooms/archery_range": 8, "/house_rooms/library": 7 });
    assert.deepEqual(out.labyrinth, {
      labyrinthAttackSpeedLevel: 5,
      labyrinthCastSpeedLevel: 6,
      labyrinthCombatDamageLevel: 4,
      labyrinthCriticalRateLevel: 3,
      labyrinthExperienceLevel: 2,
    });
    assert.deepEqual(out.guildBuffs, { "/guild_buffs/force_combat": 5, "/guild_buffs/tempo_combat": 4 });
    assert.deepEqual(out.achievements, { "/achievements/combat_1": true });
    assert.equal(out.zone, "/actions/combat/infernal_abyss");
    assert.equal(out.simulationTime, "24");
  });

  it("supports optional combat loadout override (wearableMap, talismanIdMap, abilities, food/drinks)", () => {
    const out = simExport.buildShykaiSimulatorImportJson({
      clientData: SAMPLE_CLIENT_DATA,
      characterItems: [
        { itemHrid: "/items/orions_belt", itemLocationHrid: "/item_locations/inventory", enhancementLevel: 12, count: 1 },
      ],
      characterTalismans: [
        { id: 101, talismanTypeHrid: "/talisman_types/combat", slotIndex: 0, modifiers: [{ hrid: "/talisman_modifiers/attack_speed", grade: 6 }] },
        { id: 102, talismanTypeHrid: "/talisman_types/combat", slotIndex: 0, modifiers: [{ hrid: "/talisman_modifiers/damage", grade: 5 }] },
      ],
      characterAbilities: [{ abilityHrid: "/abilities/fireball", level: 70, slotNumber: 0 }],
      loadout: {
        useExactEnhancement: false,
        wearableMap: {
          "/item_locations/belt": "1::/item_locations/belt::/items/orions_belt::0",
        },
        talismanIdMap: { "1": 101, "2": 0, "3": 102 },
        abilityMap: { "2": "/abilities/fireball" },
        foodItemHrids: ["/items/apple_gummy"],
        drinkItemHrids: ["/items/super_attack_coffee"],
      },
    });

    assert.deepEqual(out.player.equipment, [
      { itemLocationHrid: "/item_locations/belt", itemHrid: "/items/orions_belt", enhancementLevel: 12 },
    ]);
    assert.deepEqual(out.slottedTalismans, [
      { talismanTypeHrid: "/talisman_types/combat", modifiers: [{ hrid: "/talisman_modifiers/attack_speed", grade: 6 }], slotIndex: 1 },
      { talismanTypeHrid: "/talisman_types/combat", modifiers: [{ hrid: "/talisman_modifiers/damage", grade: 5 }], slotIndex: 3 },
    ]);
    assert.deepEqual(out.abilities[1], { abilityHrid: "/abilities/fireball", level: "70" });
    assert.equal(out.food["/action_types/combat"][0].itemHrid, "/items/apple_gummy");
    assert.equal(out.drinks["/action_types/combat"][0].itemHrid, "/items/super_attack_coffee");
  });

  it("auto-import bridge activates #solo-tab, fills #inputSetSolo, clicks #buttonImportSet, clears storage, and shows toast", () => {
    let stored = {
      json: JSON.stringify({
        player: { staminaLevel: 100, equipment: [] },
        houseRooms: { "/house_rooms/library": 8, "/house_rooms/unknown_room": 3 },
      }),
      characterName: "adudu",
      ts: 1_000_000,
    };
    let deletedKey = null;
    let importedClicked = false;
    let replacedUrl = null;
    const appendedToasts = [];

    const makeClassList = (initial = []) => {
      const set = new Set(initial);
      return {
        contains: (c) => set.has(c),
        add: (c) => set.add(c),
        remove: (c) => set.delete(c),
      };
    };

    const groupTab = { id: "group-combat-tab", classList: makeClassList(["nav-link", "active"]) };
    const soloTab = {
      id: "solo-tab",
      classList: makeClassList(["nav-link"]),
      click() {
        groupTab.classList.remove("active");
        soloTab.classList.add("active");
      },
    };
    const inputSetSolo = {
      id: "inputSetSolo",
      value: "",
      dispatchEvent() {},
    };
    const buttonImportSet = {
      id: "buttonImportSet",
      click() {
        assert.equal(soloTab.classList.contains("active"), true);
        importedClicked = true;
      },
    };
    const weaponSelect = { id: "selectEquipment_weapon", options: [{ value: "" }, { value: "/items/celestial_sword" }] };

    const elements = new Map([
      ["group-combat-tab", groupTab],
      ["solo-tab", soloTab],
      ["inputSetSolo", inputSetSolo],
      ["buttonImportSet", buttonImportSet],
      ["selectEquipment_weapon", weaponSelect],
    ]);

    const mockDoc = {
      body: {
        appendChild(el) {
          appendedToasts.push(el);
        },
      },
      getElementById: (id) => elements.get(id) ?? null,
      querySelector: (sel) => (sel === '[data-house-hrid="/house_rooms/library"]' ? {} : null),
      createElement: () => ({ id: "", textContent: "", style: { cssText: "", opacity: "1" }, remove() {} }),
    };

    const mockWin = {
      location: { pathname: "/MWICombatSimulatorTest/Test/", search: "", hash: "#mwiHugunnImport=1" },
      history: {
        replaceState(_s, _t, url) {
          replacedUrl = url;
        },
      },
    };

    const mockStorage = {
      get: () => stored,
      del: (k) => {
        deletedKey = k;
        stored = null;
      },
    };

    const cancel = simExport.runShykaiSimulatorAutoImport({
      doc: mockDoc,
      win: mockWin,
      storageApi: mockStorage,
      nowFn: () => 1_005_000,
    });
    cancel();

    assert.equal(importedClicked, true);
    assert.equal(deletedKey, simExport.SIM_IMPORT_STORAGE_KEY);
    assert.equal(replacedUrl, "/MWICombatSimulatorTest/Test/");
    const importedObj = JSON.parse(inputSetSolo.value);
    assert.deepEqual(importedObj.houseRooms, { "/house_rooms/library": 8 });
    assert.equal(appendedToasts.length, 1);
    assert.equal(appendedToasts[0].textContent, "MWI · Hugunn: 已自动导入角色 adudu");
  });

  it("skips stale payloads (>60s) when URL hash is absent", () => {
    let clicked = false;
    const mockDoc = {
      body: { appendChild() {} },
      getElementById: () => ({ click() { clicked = true; }, classList: { contains: () => true } }),
      querySelector: () => null,
      createElement: () => ({ style: {}, remove() {} }),
    };
    const cancel = simExport.runShykaiSimulatorAutoImport({
      doc: mockDoc,
      win: { location: { hash: "" } },
      storageApi: {
        get: () => ({ json: "{}", characterName: "adudu", ts: 1_000_000 }),
        del() {},
      },
      nowFn: () => 1_090_000, // 90s old > 60s
    });
    cancel();
    assert.equal(clicked, false);
  });
});
