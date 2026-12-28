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
  it("targets live /MWICombatSimulatorTest/dist/ by default and preserves SIM_TEST_URL compatibility alias", () => {
    assert.equal(simExport.SIM_DIST_URL, "https://shykai.github.io/MWICombatSimulatorTest/dist/");
    assert.equal(simExport.SIM_TEST_URL, "https://shykai.github.io/MWICombatSimulatorTest/dist/");
    assert.equal(simExport.SIM_DIST_URL.includes("/Test/"), false);
  });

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
      location: { pathname: "/MWICombatSimulatorTest/dist/", search: "", hash: "#mwiHugunnImport=1" },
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
    assert.equal(replacedUrl, "/MWICombatSimulatorTest/dist/");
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

  it("is opt-in by default (defaultEnabled === false), mounts at most 1 bar on nested BattlePanel_ + LoadoutsPanel_, and cleans up immediately on dispose", () => {
    const mod = simExport.createCombatSimExportModule();
    assert.equal(mod.defaultEnabled, false);

    // Lightweight DOM tree helper supporting className, children, parentElement, closest, querySelector(All), insertBefore, remove
    const matchesSelector = (el, selector) => {
      if (!el || !selector) return false;
      const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
      return parts.some((sel) => {
        if (sel.startsWith("#")) return el.id === sel.slice(1);
        if (sel.startsWith(".")) return (el.className || "").split(/\s+/).includes(sel.slice(1));
        const attrContains = sel.match(/^\[class\*="([^"]+)"\]$/);
        if (attrContains) return (el.className || "").includes(attrContains[1]);
        return false;
      });
    };

    const createMockEl = (tag, className = "", id = "") => {
      const el = {
        tagName: tag.toUpperCase(),
        id,
        className,
        textContent: "",
        value: "",
        hidden: false,
        style: {},
        dataset: {},
        attributes: {},
        parentElement: null,
        children: [],
        get firstElementChild() {
          return this.children[0] ?? null;
        },
        get firstChild() {
          return this.children[0] ?? null;
        },
        get nextSibling() {
          if (!this.parentElement) return null;
          const idx = this.parentElement.children.indexOf(this);
          return idx >= 0 ? (this.parentElement.children[idx + 1] ?? null) : null;
        },
        get isConnected() {
          let cur = this;
          while (cur) {
            if (cur === mockDoc.body) return true;
            cur = cur.parentElement;
          }
          return false;
        },
        get offsetParent() {
          return this.isConnected && !this.hidden ? mockDoc.body : null;
        },
        setAttribute(k, v) {
          this.attributes[k] = v;
          if (k === "id") this.id = v;
        },
        addEventListener() {},
        appendChild(child) {
          if (child.parentElement) child.remove();
          child.parentElement = this;
          this.children.push(child);
          return child;
        },
        append(...nodes) {
          for (const n of nodes) {
            if (n && typeof n === "object") this.appendChild(n);
          }
        },
        insertBefore(node, ref) {
          if (node.parentElement) node.remove();
          node.parentElement = this;
          const idx = ref ? this.children.indexOf(ref) : -1;
          if (idx >= 0) this.children.splice(idx, 0, node);
          else this.children.push(node);
          return node;
        },
        remove() {
          if (!this.parentElement) return;
          const idx = this.parentElement.children.indexOf(this);
          if (idx >= 0) this.parentElement.children.splice(idx, 1);
          this.parentElement = null;
        },
        closest(sel) {
          let cur = this;
          while (cur) {
            if (matchesSelector(cur, sel)) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        querySelectorAll(sel) {
          const out = [];
          const visit = (node) => {
            for (const ch of node.children) {
              if (matchesSelector(ch, sel)) out.push(ch);
              visit(ch);
            }
          };
          visit(this);
          return out;
        },
        querySelector(sel) {
          return this.querySelectorAll(sel)[0] ?? null;
        },
      };
      return el;
    };

    const mockDoc = {
      body: null,
      createElement: (tag) => createMockEl(tag),
      querySelectorAll: (sel) => mockDoc.body.querySelectorAll(sel),
      querySelector: (sel) => mockDoc.body.querySelector(sel),
      getElementById: (id) => mockDoc.body.querySelector(`#${id}`),
    };
    mockDoc.body = createMockEl("body");

    // Simulate nested BattlePanel_ + LoadoutsPanel_ (exact scenario that caused duplicate top & bottom bars)
    const battlePanel = createMockEl("div", "BattlePanel_battlePanel__abc");
    const battleTabs = createMockEl("div", "TabsComponent_tabsContainer__top");
    const battleContent = createMockEl("div", "BattlePanel_playersArea__xyz");
    const loadoutsPanel = createMockEl("div", "LoadoutsPanel_loadoutsPanel__def");
    const loadoutsHeader = createMockEl("div", "LoadoutsPanel_header__ghi");
    loadoutsPanel.appendChild(loadoutsHeader);
    battleContent.appendChild(loadoutsPanel);
    battlePanel.appendChild(battleTabs);
    battlePanel.appendChild(battleContent);
    mockDoc.body.appendChild(battlePanel);

    const prevDoc = globalThis.document;
    globalThis.document = mockDoc;
    let styleRemoved = false;
    try {
      const dispose = mod.init({
        gameData: {
          getCharacterLoadouts: () => ({ "1": { id: "1", name: "枪", actionTypeHrid: "/action_types/combat" } }),
          getCharacterName: () => "adudu",
        },
        i18n: { t: (zh) => zh },
        storage: { set() {}, get: () => null, del() {} },
        addStyle: () => () => {
          styleRemoved = true;
        },
      });

      // Calling onDom repeatedly on nested BattlePanel_ + LoadoutsPanel_ must mount at most 1 bar
      mod.onDom(mockDoc);
      mod.onDom(mockDoc);
      mod.onDom(mockDoc);

      const bars = mockDoc.querySelectorAll(".mwi-lite-sim-export-bar");
      assert.equal(bars.length, 1);
      assert.equal(bars[0].parentElement, battlePanel);
      assert.equal(battlePanel.children[1], bars[0]); // directly after battleTabs at the top
      assert.equal(loadoutsPanel.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);

      // Toggling off (dispose) must immediately remove all bars and styles
      dispose();
      assert.equal(styleRemoved, true);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it("registers non-collapsing Flex/Grid CSS rules for .mwi-lite-sim-export-bar.compact and its child controls", () => {
    const mod = simExport.createCombatSimExportModule();
    let registeredCss = "";
    const dispose = mod.init({
      gameData: { getCharacterLoadouts: () => ({}), getCharacterName: () => "adudu" },
      i18n: { t: (zh) => zh },
      storage: { set() {}, get: () => null, del() {} },
      addStyle: (_id, css) => {
        registeredCss = css;
        return () => {};
      },
    });
    try {
      const compactRuleMatch = registeredCss.match(/\.mwi-lite-sim-export-bar\.compact\s*\{([^}]+)\}/);
      assert.ok(compactRuleMatch, "Expected .mwi-lite-sim-export-bar.compact CSS rule");
      const compactRule = compactRuleMatch[1];

      assert.match(compactRule, /display:\s*flex\b/);
      assert.match(compactRule, /flex-wrap:\s*wrap\b/);
      assert.match(compactRule, /flex:\s*0\s+0\s+auto\b/);
      assert.match(compactRule, /grid-column:\s*1\s*\/\s*-1\b/);
      assert.match(compactRule, /box-sizing:\s*border-box\b/);
      assert.match(compactRule, /height:\s*auto\b/);

      const minHeightMatch = compactRule.match(/min-height:\s*(\d+)px/);
      assert.ok(minHeightMatch, "Expected numeric min-height on .mwi-lite-sim-export-bar.compact");
      assert.ok(Number(minHeightMatch[1]) >= 24, `Expected min-height >= 24px, got ${minHeightMatch[1]}px`);

      const btnRuleMatch = registeredCss.match(/\.mwi-lite-sim-export-bar\.compact\s+\.mwi-px-btn\s*\{([^}]+)\}/);
      assert.ok(btnRuleMatch, "Expected .mwi-lite-sim-export-bar.compact .mwi-px-btn rule");
      assert.match(btnRuleMatch[1], /min-height:\s*22px\b/);
      assert.match(btnRuleMatch[1], /height:\s*auto\b/);
      assert.match(btnRuleMatch[1], /line-height:\s*1\.2\b/);
      assert.match(btnRuleMatch[1], /box-sizing:\s*border-box\b/);

      const selectRuleMatch = registeredCss.match(/\.mwi-lite-sim-export-bar\s+\.mwi-lite-sim-select\s*\{([^}]+)\}/);
      assert.ok(selectRuleMatch, "Expected .mwi-lite-sim-export-bar .mwi-lite-sim-select rule");
      assert.match(selectRuleMatch[1], /min-height:\s*22px\b/);
      assert.match(selectRuleMatch[1], /height:\s*auto\b/);
      assert.match(selectRuleMatch[1], /line-height:\s*1\.2\b/);
      assert.match(selectRuleMatch[1], /box-sizing:\s*border-box\b/);

      const slotRuleMatch = registeredCss.match(/\.mwi-lite-sim-export-slot\s*\{([^}]+)\}/);
      assert.ok(slotRuleMatch, "Expected .mwi-lite-sim-export-slot rule");
      assert.match(slotRuleMatch[1], /flex:\s*0\s+0\s+auto\b/);
      assert.match(slotRuleMatch[1], /grid-column:\s*1\s*\/\s*-1\b/);
    } finally {
      dispose();
    }
  });

  it("mounts safely in LoadoutsPanel_ (slot after newLoadout, avoids fixed-track CSS Grid, and cleans up across tab switches)", () => {
    const mod = simExport.createCombatSimExportModule();

    const matchesSelector = (el, selector) => {
      if (!el || !selector) return false;
      const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
      return parts.some((sel) => {
        if (sel.startsWith("#")) return el.id === sel.slice(1);
        if (sel.startsWith(".")) return (el.className || "").split(/\s+/).includes(sel.slice(1));
        const attrContains = sel.match(/^\[class\*="([^"]+)"\]$/);
        if (attrContains) return (el.className || "").includes(attrContains[1]);
        return false;
      });
    };

    const createMockEl = (tag, className = "", id = "") => {
      const el = {
        tagName: tag.toUpperCase(),
        id,
        className,
        textContent: "",
        value: "",
        hidden: false,
        style: {},
        dataset: {},
        attributes: {},
        parentElement: null,
        children: [],
        get firstElementChild() {
          return this.children[0] ?? null;
        },
        get firstChild() {
          return this.children[0] ?? null;
        },
        get nextSibling() {
          if (!this.parentElement) return null;
          const idx = this.parentElement.children.indexOf(this);
          return idx >= 0 ? (this.parentElement.children[idx + 1] ?? null) : null;
        },
        get isConnected() {
          let cur = this;
          while (cur) {
            if (cur === mockDoc.body) return true;
            cur = cur.parentElement;
          }
          return false;
        },
        get offsetParent() {
          let cur = this;
          while (cur) {
            if (cur.hidden) return null;
            if (cur === mockDoc.body) return mockDoc.body;
            cur = cur.parentElement;
          }
          return null;
        },
        setAttribute(k, v) {
          this.attributes[k] = v;
          if (k === "id") this.id = v;
        },
        addEventListener() {},
        appendChild(child) {
          if (child.parentElement) child.remove();
          child.parentElement = this;
          this.children.push(child);
          return child;
        },
        append(...nodes) {
          for (const n of nodes) {
            if (n && typeof n === "object") this.appendChild(n);
          }
        },
        insertBefore(node, ref) {
          if (node.parentElement) node.remove();
          node.parentElement = this;
          const idx = ref ? this.children.indexOf(ref) : -1;
          if (idx >= 0) this.children.splice(idx, 0, node);
          else this.children.push(node);
          return node;
        },
        remove() {
          if (!this.parentElement) return;
          const idx = this.parentElement.children.indexOf(this);
          if (idx >= 0) this.parentElement.children.splice(idx, 1);
          this.parentElement = null;
        },
        closest(sel) {
          let cur = this;
          while (cur) {
            if (matchesSelector(cur, sel)) return cur;
            cur = cur.parentElement;
          }
          return null;
        },
        querySelectorAll(sel) {
          const out = [];
          const visit = (node) => {
            for (const ch of node.children) {
              if (matchesSelector(ch, sel)) out.push(ch);
              visit(ch);
            }
          };
          visit(this);
          return out;
        },
        querySelector(sel) {
          return this.querySelectorAll(sel)[0] ?? null;
        },
      };
      return el;
    };

    const mockDoc = {
      body: null,
      documentElement: createMockEl("html"),
      createElement: (tag) => createMockEl(tag),
      querySelectorAll: (sel) => mockDoc.body.querySelectorAll(sel),
      querySelector: (sel) => mockDoc.body.querySelector(sel),
      getElementById: (id) => mockDoc.body.querySelector(`#${id}`),
    };
    mockDoc.body = createMockEl("body");

    const computedStyles = new Map();
    const prevDoc = globalThis.document;
    const prevGetCS = globalThis.getComputedStyle;
    globalThis.document = mockDoc;
    globalThis.getComputedStyle = (el) => computedStyles.get(el) || { display: "block", flexDirection: "column" };

    try {
      const dispose = mod.init({
        gameData: {
          getCharacterLoadouts: () => ({ "1": { id: "1", name: "枪", actionTypeHrid: "/action_types/combat" } }),
          getCharacterName: () => "adudu",
        },
        i18n: { t: (zh) => zh },
        storage: { set() {}, get: () => null, del() {} },
        addStyle: () => () => {},
      });

      // Scenario 1: Flex-column LoadoutsPanel_ with header + newLoadout + loadout list (with nested header)
      const tabPanel = createMockEl("div", "TabsComponent_tabPanel__abc");
      const loadoutsPanel = createMockEl("div", "LoadoutsPanel_loadoutsPanel__def");
      const headerRow = createMockEl("div", "LoadoutsPanel_header__h1");
      const newLoadoutRow = createMockEl("div", "LoadoutsPanel_newLoadout__n1");
      const loadoutsList = createMockEl("div", "LoadoutsPanel_loadouts__l1");
      const nestedRowHeader = createMockEl("div", "LoadoutsPanel_sectionHeader__nested");
      loadoutsList.appendChild(nestedRowHeader);
      loadoutsPanel.append(headerRow, newLoadoutRow, loadoutsList);
      tabPanel.appendChild(loadoutsPanel);
      mockDoc.body.appendChild(tabPanel);

      computedStyles.set(tabPanel, { display: "flex", flexDirection: "column" });
      computedStyles.set(loadoutsPanel, { display: "flex", flexDirection: "column" });
      computedStyles.set(newLoadoutRow, { display: "flex", flexDirection: "row" });

      mod.onDom(mockDoc);
      mod.onDom(mockDoc);

      const slots1 = mockDoc.querySelectorAll(".mwi-lite-sim-export-slot");
      const bars1 = mockDoc.querySelectorAll(".mwi-lite-sim-export-bar");
      assert.equal(slots1.length, 1);
      assert.equal(bars1.length, 1);
      assert.equal(slots1[0].parentElement, loadoutsPanel);
      // Positioned cleanly right after newLoadoutRow (index 2), before loadoutsList (index 3), never inside nestedRowHeader
      assert.equal(loadoutsPanel.children[2], slots1[0]);
      assert.equal(bars1[0].parentElement, slots1[0]);
      assert.equal(loadoutsList.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);

      // Scenario 2: Fixed-track CSS Grid LoadoutsPanel_ -> must mount in parent vertical container right before grid
      computedStyles.set(loadoutsPanel, { display: "grid", gridTemplateRows: "36px 1fr" });
      mod.onDom(mockDoc);
      mod.onDom(mockDoc);

      const slots2 = mockDoc.querySelectorAll(".mwi-lite-sim-export-slot");
      assert.equal(slots2.length, 1);
      assert.equal(slots2[0].parentElement, tabPanel);
      assert.equal(tabPanel.children[0], slots2[0]);
      assert.equal(tabPanel.children[1], loadoutsPanel);
      assert.equal(loadoutsPanel.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);

      // Scenario 3: Switching to Equipment / Labyrinth tab (no LoadoutsPanel_ / BattlePanel_ visible) cleans up slot & bar
      loadoutsPanel.hidden = true;
      mod.onDom(mockDoc);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-slot").length, 0);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);

      // Scenario 4: Switching to Combat tab (BattlePanel_) mounts cleanly at top of BattlePanel_
      const battlePanel = createMockEl("div", "BattlePanel_battlePanel__xyz");
      const battleTabs = createMockEl("div", "TabsComponent_tabsContainer__top");
      const battleBody = createMockEl("div", "BattlePanel_playersArea__body");
      battlePanel.append(battleTabs, battleBody);
      mockDoc.body.appendChild(battlePanel);
      computedStyles.set(battlePanel, { display: "flex", flexDirection: "column" });

      mod.onDom(mockDoc);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-slot").length, 0);
      const battleBars = mockDoc.querySelectorAll(".mwi-lite-sim-export-bar");
      assert.equal(battleBars.length, 1);
      assert.equal(battleBars[0].parentElement, battlePanel);
      assert.equal(battlePanel.children[1], battleBars[0]);

      // Scenario 5: Switching back to Loadouts tab repositions cleanly without duplicates
      battlePanel.hidden = true;
      loadoutsPanel.hidden = false;
      computedStyles.set(loadoutsPanel, { display: "flex", flexDirection: "column" });
      mod.onDom(mockDoc);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-slot").length, 1);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-bar").length, 1);
      assert.equal(battlePanel.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);

      dispose();
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-slot").length, 0);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);
    } finally {
      globalThis.document = prevDoc;
      globalThis.getComputedStyle = prevGetCS;
    }
  });
});
