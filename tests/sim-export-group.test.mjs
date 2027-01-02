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

function makeSoloSet(attackLevel = 100, houseRooms = { "/house_rooms/library": 8, "/house_rooms/unknown_room": 4 }) {
  return {
    player: {
      attackLevel,
      magicLevel: 100,
      meleeLevel: 100,
      rangedLevel: 100,
      defenseLevel: 100,
      staminaLevel: 100,
      intelligenceLevel: 100,
      equipment: [],
    },
    food: { "/action_types/combat": [{ itemHrid: "" }, { itemHrid: "" }, { itemHrid: "" }] },
    drinks: { "/action_types/combat": [{ itemHrid: "" }, { itemHrid: "" }, { itemHrid: "" }] },
    abilities: [
      { abilityHrid: "", level: "1" },
      { abilityHrid: "", level: "1" },
      { abilityHrid: "", level: "1" },
      { abilityHrid: "", level: "1" },
      { abilityHrid: "", level: "1" },
    ],
    triggerMap: {},
    zone: "/actions/combat/infernal_abyss",
    simulationTime: "24",
    houseRooms,
    labyrinth: {},
    guildBuffs: {},
    achievements: {},
    slottedTalismans: [],
  };
}

function createInteractiveMockDom() {
  const matchesSelector = (el, selector) => {
    if (!el || !selector) return false;
    const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
    return parts.some((sel) => {
      if (sel.startsWith("#")) return el.id === sel.slice(1);
      if (sel.startsWith(".")) return (el.className || "").split(/\s+/).includes(sel.slice(1));
      const attrEq = sel.match(/^\[([a-z0-9_-]+)="([^"]+)"\]$/i);
      if (attrEq) return el.attributes[attrEq[1]] === attrEq[2];
      const attrContains = sel.match(/^\[class\*="([^"]+)"\]$/);
      if (attrContains) return (el.className || "").includes(attrContains[1]);
      return false;
    });
  };

  const docListeners = new Map();

  const createMockEl = (tag, className = "", id = "") => {
    const listeners = new Map();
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
        this.attributes[k] = String(v);
        if (k === "id") this.id = String(v);
        if (k === "value") this.value = String(v);
      },
      getAttribute(k) {
        return this.attributes[k] ?? null;
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        listeners.get(type)?.delete(fn);
      },
      dispatchEvent(ev) {
        const set = listeners.get(ev.type);
        if (set) {
          for (const fn of Array.from(set)) fn(ev);
        }
        return true;
      },
      click() {
        this.dispatchEvent({ type: "click", target: this });
      },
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
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      docListeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev) {
      const set = docListeners.get(ev.type);
      if (set) {
        for (const fn of Array.from(set)) fn(ev);
      }
      return true;
    },
    getListenerCount(type) {
      return docListeners.get(type)?.size ?? 0;
    },
  };
  mockDoc.body = createMockEl("body");
  return { mockDoc, createMockEl };
}

describe("Combat Simulator Solo + Group/Party (1–5 Players) Import/Export", () => {
  it("builds and parses shykai playerDataMap JSON ({ '1': soloJsonStr, ... }) for 1–5 players", () => {
    const p1 = JSON.stringify(makeSoloSet(120));
    const p2 = JSON.stringify(makeSoloSet(115));
    const p5 = JSON.stringify(makeSoloSet(130));

    const built = simExport.buildGroupAllJsonFromSlots({
      "1": p1,
      "2": p2,
      "3": "",
      "5": p5,
    });
    assert.equal(built.ok, true);
    assert.equal(built.value.count, 3);

    const parsedMap = JSON.parse(built.value.json);
    assert.deepEqual(Object.keys(parsedMap), ["1", "2", "5"]);
    // Critical shykai contract: each value in playerDataMap MUST be a JSON string of a solo set
    assert.equal(typeof parsedMap["1"], "string");
    assert.equal(typeof parsedMap["2"], "string");
    assert.equal(typeof parsedMap["5"], "string");
    assert.equal(JSON.parse(parsedMap["1"]).player.attackLevel, 120);
    assert.equal(JSON.parse(parsedMap["5"]).player.attackLevel, 130);

    const reparsed = simExport.parseGroupAllJson(built.value.json);
    assert.equal(reparsed.ok, true);
    assert.equal(reparsed.value.count, 3);
    assert.equal(JSON.parse(reparsed.value.map["2"]).player.attackLevel, 115);

    // Rejects invalid slot JSON
    const bad = simExport.buildGroupAllJsonFromSlots({ "1": p1, "2": "{bad json" });
    assert.equal(bad.ok, false);
    assert.equal(bad.error, "slot_2_invalid_json");
  });

  it("passively captures profile_shared, party_info, and new_battle with LRU cap of 12 and zero GM_setValue bloat", () => {
    const cache = new simExport.SimPartyCache(12);

    // Insert 15 teammate profiles -> LRU must cap strictly at 12 (evicting Tea1, Tea2, Tea3)
    for (let i = 1; i <= 15; i++) {
      const entry = cache.captureProfileShared(
        {
          type: "profile_shared",
          profile: {
            sharableCharacter: { name: `Tea${i}` },
            characterSkills: [{ skillHrid: "/skills/attack", level: 100 + i }],
            wearableItemMap: {
              "/item_locations/main_hand": { itemHrid: "/items/celestial_sword", enhancementLevel: i % 10 },
            },
            equippedAbilities: [{ abilityHrid: "/abilities/fireball", level: 50 + i }],
            characterHouseRoomMap: { "/house_rooms/library": { level: 7 } },
            characterAchievements: [{ achievementHrid: "/achievements/combat_1", isCompleted: true }],
          },
        },
        null,
        simExport.buildShykaiSimulatorImportJson,
        "/actions/combat/infernal_abyss",
        1000 + i
      );
      assert.ok(entry);
    }

    assert.equal(cache.size(), 12);
    assert.equal(cache.getProfile("Tea1"), null);
    assert.equal(cache.getProfile("Tea3"), null);
    const tea15 = cache.getProfile("Tea15");
    assert.ok(tea15);
    const parsedTea15 = JSON.parse(tea15.json);
    assert.equal(parsedTea15.player.attackLevel, 115);
    assert.equal(parsedTea15.player.equipment[0].itemLocationHrid, "/item_locations/main_hand");
    assert.equal(parsedTea15.abilities[0].abilityHrid, "/abilities/fireball");
    assert.equal(parsedTea15.abilities[0].level, "65");
    assert.deepEqual(parsedTea15.houseRooms, { "/house_rooms/library": 7 });
    assert.deepEqual(parsedTea15.achievements, { "/achievements/combat_1": true });

    // Capture party_info & new_battle (capped at 5 unique players)
    cache.capturePartyInfo({
      partyInfo: {
        partySlots: [
          { character: { name: "adudu" } },
          { character: { name: "Tea14" } },
          { character: { name: "Tea15" } },
        ],
      },
    });
    assert.deepEqual(cache.getPartyMembers(), ["adudu", "Tea14", "Tea15"]);

    cache.captureNewBattle({
      players: [
        { name: "adudu" },
        { name: "Tea12" },
        { name: "Tea13" },
        { name: "Tea14" },
        { name: "Tea15" },
        { name: "Overflow6" },
      ],
    });
    assert.deepEqual(cache.getPartyMembers(), ["adudu", "Tea12", "Tea13", "Tea14", "Tea15"]);
  });

  it("runShykaiSimulatorAutoImport supports Group All mode (#inputSetGroupCombatAll) and sanitizes houseRooms for every player", () => {
    const makeClassList = (initial = []) => {
      const set = new Set(initial);
      return {
        contains: (c) => set.has(c),
        add: (c) => set.add(c),
        remove: (c) => set.delete(c),
      };
    };

    const soloTab = { id: "solo-tab", classList: makeClassList(["nav-link", "active"]) };
    const groupTab = {
      id: "group-combat-tab",
      classList: makeClassList(["nav-link"]),
      click() {
        soloTab.classList.remove("active");
        groupTab.classList.add("active");
      },
    };
    const inputAll = { id: "inputSetGroupCombatAll", value: "", dispatchEvent() {} };
    const slotInputs = ["1", "2", "3", "4", "5"].map((k) => ({
      id: `inputSetGroupCombatplayer${k}`,
      value: "stale",
      dispatchEvent() {},
    }));
    let importedClicked = false;
    const buttonImportSet = {
      id: "buttonImportSet",
      click() {
        assert.equal(groupTab.classList.contains("active"), true);
        assert.equal(soloTab.classList.contains("active"), false);
        importedClicked = true;
      },
    };
    const weaponSelect = { id: "selectEquipment_weapon", options: [{ value: "" }, { value: "/items/celestial_sword" }] };

    const elements = new Map([
      ["solo-tab", soloTab],
      ["group-combat-tab", groupTab],
      ["inputSetGroupCombatAll", inputAll],
      ["buttonImportSet", buttonImportSet],
      ["selectEquipment_weapon", weaponSelect],
      ...slotInputs.map((el) => [el.id, el]),
    ]);

    const toasts = [];
    const mockDoc = {
      body: { appendChild: (el) => toasts.push(el) },
      getElementById: (id) => elements.get(id) ?? null,
      querySelector: (sel) => (sel === '[data-house-hrid="/house_rooms/library"]' ? {} : null),
      createElement: () => ({ id: "", textContent: "", style: { cssText: "", opacity: "1" }, remove() {} }),
    };

    const groupAllJson = JSON.stringify({
      "1": JSON.stringify(makeSoloSet(111)),
      "2": JSON.stringify(makeSoloSet(122)),
      "3": JSON.stringify(makeSoloSet(133)),
    });
    let deletedKey = null;
    let replacedUrl = null;

    const cancel = simExport.runShykaiSimulatorAutoImport({
      doc: mockDoc,
      win: {
        location: { pathname: "/MWICombatSimulatorTest/dist/", search: "", hash: "#mwiHugunnImport=1" },
        history: { replaceState: (_s, _t, u) => { replacedUrl = u; } },
      },
      storageApi: {
        get: () => ({ mode: "group", groupAllJson, playerCount: 3, summaryLabel: "3 人", ts: 2_000_000 }),
        del: (k) => { deletedKey = k; },
      },
      nowFn: () => 2_002_000,
    });
    cancel();

    assert.equal(importedClicked, true);
    assert.equal(deletedKey, simExport.SIM_IMPORT_STORAGE_KEY);
    assert.equal(replacedUrl, "/MWICombatSimulatorTest/dist/");
    // Per-slot inputs cleared when using groupAllJson
    for (const el of slotInputs) assert.equal(el.value, "");
    const appliedMap = JSON.parse(inputAll.value);
    assert.deepEqual(Object.keys(appliedMap), ["1", "2", "3"]);
    for (const k of ["1", "2", "3"]) {
      const p = JSON.parse(appliedMap[k]);
      assert.deepEqual(p.houseRooms, { "/house_rooms/library": 8 });
    }
    assert.equal(toasts.length, 1);
    assert.equal(toasts[0].textContent, "MWI · Hugunn: 已自动导入组队方案 (3 人)");
  });

  it("runShykaiSimulatorAutoImport supports Group Per-Slot mode (#inputSetGroupCombatplayer1..5) and sanitizes every slot", () => {
    const makeClassList = (initial = []) => {
      const set = new Set(initial);
      return {
        contains: (c) => set.has(c),
        add: (c) => set.add(c),
        remove: (c) => set.delete(c),
      };
    };

    const soloTab = { id: "solo-tab", classList: makeClassList(["nav-link", "active"]) };
    const groupTab = { id: "group-combat-tab", classList: makeClassList(["nav-link"]), click() {} };
    const inputAll = { id: "inputSetGroupCombatAll", value: "stale-all", dispatchEvent() {} };
    const slotInputs = new Map(
      ["1", "2", "3", "4", "5"].map((k) => [k, { id: `inputSetGroupCombatplayer${k}`, value: "stale", dispatchEvent() {} }])
    );
    let clicked = false;
    const buttonImportSet = {
      id: "buttonImportSet",
      click() {
        // Fallback class toggle when groupTab.click() didn't toggle .active
        assert.equal(groupTab.classList.contains("active"), true);
        assert.equal(soloTab.classList.contains("active"), false);
        clicked = true;
      },
    };
    const elements = new Map([
      ["solo-tab", soloTab],
      ["group-combat-tab", groupTab],
      ["inputSetGroupCombatAll", inputAll],
      ["buttonImportSet", buttonImportSet],
      ["selectEquipment_weapon", { id: "selectEquipment_weapon", options: [{ value: "" }, { value: "/items/sword" }] }],
      ...Array.from(slotInputs.values()).map((el) => [el.id, el]),
    ]);

    const toasts = [];
    const mockDoc = {
      body: { appendChild: (el) => toasts.push(el) },
      getElementById: (id) => elements.get(id) ?? null,
      querySelector: (sel) => (sel === '[data-house-hrid="/house_rooms/library"]' ? {} : null),
      createElement: () => ({ id: "", textContent: "", style: { cssText: "", opacity: "1" }, remove() {} }),
    };

    const cancel = simExport.runShykaiSimulatorAutoImport({
      doc: mockDoc,
      win: { location: { pathname: "/MWICombatSimulatorTest/dist/", search: "", hash: "#mwiHugunnImport=1" }, history: { replaceState() {} } },
      storageApi: {
        get: () => ({
          mode: "group",
          groupPlayers: {
            "1": JSON.stringify(makeSoloSet(120)),
            "4": JSON.stringify(makeSoloSet(140)),
          },
          playerCount: 2,
          ts: 3_000_000,
        }),
        del() {},
      },
      nowFn: () => 3_001_000,
    });
    cancel();

    assert.equal(clicked, true);
    assert.equal(inputAll.value, "");
    assert.equal(JSON.parse(slotInputs.get("1").value).player.attackLevel, 120);
    assert.deepEqual(JSON.parse(slotInputs.get("1").value).houseRooms, { "/house_rooms/library": 8 });
    assert.equal(slotInputs.get("2").value, "");
    assert.equal(slotInputs.get("3").value, "");
    assert.equal(JSON.parse(slotInputs.get("4").value).player.attackLevel, 140);
    assert.deepEqual(JSON.parse(slotInputs.get("4").value).houseRooms, { "/house_rooms/library": 8 });
    assert.equal(slotInputs.get("5").value, "");
    assert.equal(toasts[0].textContent, "MWI · Hugunn: 已自动导入组队方案 (2 人)");
  });

  it("runShykaiSimulatorAutoImport supports v2 Solo mode ({ mode: 'solo', soloJson, summaryLabel })", () => {
    const makeClassList = (initial = []) => {
      const set = new Set(initial);
      return { contains: (c) => set.has(c), add: (c) => set.add(c), remove: (c) => set.delete(c) };
    };
    const soloTab = { id: "solo-tab", classList: makeClassList(["nav-link", "active"]), click() {} };
    const inputSolo = { id: "inputSetSolo", value: "", dispatchEvent() {} };
    let clicked = false;
    const elements = new Map([
      ["solo-tab", soloTab],
      ["inputSetSolo", inputSolo],
      ["buttonImportSet", { id: "buttonImportSet", click() { clicked = true; } }],
      ["selectEquipment_weapon", { id: "selectEquipment_weapon", options: [{ value: "" }, { value: "/items/sword" }] }],
    ]);
    const toasts = [];
    const mockDoc = {
      body: { appendChild: (el) => toasts.push(el) },
      getElementById: (id) => elements.get(id) ?? null,
      querySelector: (sel) => (sel === '[data-house-hrid="/house_rooms/library"]' ? {} : null),
      createElement: () => ({ id: "", textContent: "", style: { cssText: "", opacity: "1" }, remove() {} }),
    };

    const cancel = simExport.runShykaiSimulatorAutoImport({
      doc: mockDoc,
      win: { location: { pathname: "/", search: "", hash: "#mwiHugunnImport=1" }, history: { replaceState() {} } },
      storageApi: {
        get: () => ({ mode: "solo", soloJson: JSON.stringify(makeSoloSet(125)), summaryLabel: "adudu", ts: 4_000_000 }),
        del() {},
      },
      nowFn: () => 4_001_000,
    });
    cancel();

    assert.equal(clicked, true);
    assert.equal(JSON.parse(inputSolo.value).player.attackLevel, 125);
    assert.deepEqual(JSON.parse(inputSolo.value).houseRooms, { "/house_rooms/library": 8 });
    assert.equal(toasts[0].textContent, "MWI · Hugunn: 已自动导入角色 adudu");
  });

  it("Dual-Tab Modal lazily mounts, auto-fills self + cached teammates, switches tabs, exports/imports, and cleans up with zero leaks", async () => {
    const { mockDoc, createMockEl } = createInteractiveMockDom();
    const battlePanel = createMockEl("div", "BattlePanel_battlePanel__abc");
    battlePanel.appendChild(createMockEl("div", "TabsComponent_tabsContainer__top"));
    mockDoc.body.appendChild(battlePanel);

    const wsHandlers = new Map();
    const wsUnsubCalls = [];
    const storageWrites = [];
    let copiedText = "";
    let openedUrl = "";

    const prevDoc = globalThis.document;
    const prevNav = globalThis.navigator;
    const prevWin = globalThis.window;
    globalThis.document = mockDoc;
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: {
        clipboard: {
          writeText: async (text) => {
            copiedText = text;
          },
        },
      },
    });
    globalThis.window = {
      open: (url) => {
        openedUrl = url;
      },
    };

    try {
      const mod = simExport.createCombatSimExportModule();
      const dispose = mod.init({
        wsBus: {
          on(type, fn) {
            if (!wsHandlers.has(type)) wsHandlers.set(type, new Set());
            wsHandlers.get(type).add(fn);
            return () => {
              wsHandlers.get(type)?.delete(fn);
              wsUnsubCalls.push(type);
            };
          },
        },
        gameData: {
          getCharacterData: () => ({}),
          getReactGameCore: () => null,
          getCharacterLoadouts: () => ({ "1": { id: "1", name: "魔杖", actionTypeHrid: "/action_types/combat" } }),
          getCharacterName: () => "adudu",
          getCharacterSkills: () => [{ skillHrid: "/skills/attack", level: 120 }],
          getCharacterItems: () => [],
          getCharacterAbilities: () => [],
          getAbilityCombatTriggers: () => ({}),
          getActionTypeDrinkSlots: () => new Map(),
          getHouseRooms: () => new Map(),
          getCharacterTalismans: () => [],
          getClientData: () => null,
          getCharacterActions: () => [],
          getBattleData: () => null,
        },
        i18n: { t: (zh) => zh },
        storage: {
          set: (k, v) => storageWrites.push({ k, v }),
          get: () => null,
          del() {},
        },
        addStyle: () => () => {},
      });

      // Passive WS events must NEVER write to GM storage
      for (const fn of wsHandlers.get("profile_shared") || []) {
        fn({
          type: "profile_shared",
          profile: {
            sharableCharacter: { name: "TeammateA" },
            characterSkills: [{ skillHrid: "/skills/magic", level: 135 }],
            wearableItemMap: {},
            equippedAbilities: [],
          },
        });
      }
      for (const fn of wsHandlers.get("party_updated") || []) {
        fn({
          partyInfo: {
            partySlots: [{ character: { name: "adudu" } }, { character: { name: "TeammateA" } }],
          },
        });
      }
      assert.equal(storageWrites.length, 0);

      // Mount compact bar -> modal must NOT exist yet (lazy mount)
      mod.onDom(mockDoc);
      assert.equal(mockDoc.getElementById("mwi-lite-sim-modal"), null);

      // Click "👥 组队/方案" button -> modal mounts in Group tab with P1=adudu & P2=TeammateA auto-filled
      const partyBtn = mockDoc.querySelector('[data-action="open-party-modal"]');
      assert.ok(partyBtn);
      partyBtn.click();

      const modal = mockDoc.getElementById("mwi-lite-sim-modal");
      assert.ok(modal);
      assert.equal(modal.attributes["data-mwi-lite"], "1");
      assert.equal(mockDoc.getListenerCount("keydown"), 1);

      const p1Input = modal.querySelector('[data-slot-input="1"]');
      const p2Input = modal.querySelector('[data-slot-input="2"]');
      const p3Input = modal.querySelector('[data-slot-input="3"]');
      assert.equal(JSON.parse(p1Input.value).player.attackLevel, 120);
      assert.equal(JSON.parse(p2Input.value).player.magicLevel, 135);
      assert.equal(p3Input.value, "");

      // Export / Copy in Group tab -> copies shykai playerDataMap JSON { "1": soloStr, "2": soloStr }
      const exportBtn = modal.querySelector('[data-action="export"]');
      exportBtn.click();
      await Promise.resolve();
      const copiedGroup = JSON.parse(copiedText);
      assert.deepEqual(Object.keys(copiedGroup), ["1", "2"]);
      assert.equal(typeof copiedGroup["1"], "string");
      assert.equal(JSON.parse(copiedGroup["2"]).player.magicLevel, 135);

      // Import to Sim in Group tab -> writes transient payload within MAX_SIM_IMPORT_BYTES and opens shykai URL
      const importBtn = modal.querySelector('[data-action="import"]');
      importBtn.click();
      assert.equal(storageWrites.length, 1);
      assert.equal(storageWrites[0].k, simExport.SIM_IMPORT_STORAGE_KEY);
      assert.equal(storageWrites[0].v.mode, "group");
      assert.equal(storageWrites[0].v.playerCount, 2);
      assert.ok(simExport.estimatePayloadBytes(storageWrites[0].v) <= simExport.MAX_SIM_IMPORT_BYTES);
      assert.equal(openedUrl, `${simExport.SIM_DIST_URL}${simExport.SIM_IMPORT_HASH}`);

      // Switch to Solo tab & copy
      const soloTabBtn = modal.querySelector('[data-tab="solo"]');
      soloTabBtn.click();
      const groupPane = modal.querySelector('[data-pane="group"]');
      const soloPane = modal.querySelector('[data-pane="solo"]');
      assert.equal(groupPane.style.display, "none");
      assert.equal(soloPane.style.display, "flex");

      exportBtn.click();
      await Promise.resolve();
      assert.equal(JSON.parse(copiedText).player.attackLevel, 120);

      // Esc key dismisses modal and removes keydown listener
      mockDoc.dispatchEvent({ type: "keydown", key: "Escape" });
      assert.equal(mockDoc.getElementById("mwi-lite-sim-modal"), null);
      assert.equal(mockDoc.getListenerCount("keydown"), 0);

      // Re-open modal and verify dispose() removes modal, bar, and all WS listeners cleanly
      partyBtn.click();
      assert.ok(mockDoc.getElementById("mwi-lite-sim-modal"));
      dispose();
      assert.equal(mockDoc.getElementById("mwi-lite-sim-modal"), null);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-sim-export-bar").length, 0);
      assert.equal(mockDoc.getListenerCount("keydown"), 0);
      assert.equal(wsUnsubCalls.length, 4);
    } finally {
      globalThis.document = prevDoc;
      Object.defineProperty(globalThis, "navigator", { configurable: true, value: prevNav });
      globalThis.window = prevWin;
    }
  });

  it("extractConsumablesFromBattlePlayer classifies drink vs food with itemDetailMap, itemDetailDict, and regex fallback, padded to 3 slots", () => {
    const clientDataMap = {
      itemDetailMap: {
        "/items/mystery_elixir": { categoryHrid: "/item_categories/drink" },
        "/items/tea_cake": { categoryHrid: "/item_categories/food" },
        "/items/apple_gummy": { categoryHrid: "/item_categories/food" },
        "/items/ultra_magic_coffee": { categoryHrid: "/item_categories/drink" },
      },
    };

    // With clientData.itemDetailMap: mystery_elixir -> drink, tea_cake -> food (overrides name regex)
    const withMap = simExport.extractConsumablesFromBattlePlayer(
      {
        combatConsumables: [
          {
            itemHrid: "/items/apple_gummy",
            triggers: [
              {
                dependencyHrid: "/combat_trigger_dependencies/self",
                conditionHrid: "/combat_trigger_conditions/current_hp",
                comparatorHrid: "/combat_trigger_comparators/less_than",
                value: 60,
              },
            ],
          },
          { itemHrid: "/items/tea_cake" },
          { itemHrid: "/items/mystery_elixir" },
          { itemHrid: "/items/ultra_magic_coffee" },
        ],
      },
      clientDataMap
    );

    assert.deepEqual(withMap.food, [
      { itemHrid: "/items/apple_gummy" },
      { itemHrid: "/items/tea_cake" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(withMap.drinks, [
      { itemHrid: "/items/mystery_elixir" },
      { itemHrid: "/items/ultra_magic_coffee" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(withMap.consumableTriggers, {
      "/items/apple_gummy": [
        {
          dependencyHrid: "/combat_trigger_dependencies/self",
          conditionHrid: "/combat_trigger_conditions/current_hp",
          comparatorHrid: "/combat_trigger_comparators/less_than",
          value: 60,
        },
      ],
    });

    // With clientData.itemDetailDict
    const withDict = simExport.extractConsumablesFromBattlePlayer(
      {
        combatConsumables: [
          { itemHrid: "/items/custom_potion" },
          { itemHrid: "/items/dragon_steak" },
        ],
      },
      {
        itemDetailDict: {
          "/items/custom_potion": { categoryHrid: "/item_categories/drink" },
          "/items/dragon_steak": { categoryHrid: "/item_categories/food" },
        },
      }
    );
    assert.deepEqual(withDict.food, [
      { itemHrid: "/items/dragon_steak" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(withDict.drinks, [
      { itemHrid: "/items/custom_potion" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);

    // Without clientData: fallback regex /(coffee|tea|drink)/i + cap at 3 slots each
    const withoutClientData = simExport.extractConsumablesFromBattlePlayer({
      combatConsumables: [
        { itemHrid: "/items/apple_gummy" },
        { itemHrid: "/items/yogurt" },
        { itemHrid: "/items/spaceberry_cake" },
        { itemHrid: "/items/extra_food_ignored" },
        { itemHrid: "/items/ultra_magic_coffee" },
        { itemHrid: "/items/wisdom_tea" },
        { itemHrid: "/items/energy_drink" },
        { itemHrid: "/items/extra_coffee_ignored" },
      ],
    });
    assert.deepEqual(withoutClientData.food, [
      { itemHrid: "/items/apple_gummy" },
      { itemHrid: "/items/yogurt" },
      { itemHrid: "/items/spaceberry_cake" },
    ]);
    assert.deepEqual(withoutClientData.drinks, [
      { itemHrid: "/items/ultra_magic_coffee" },
      { itemHrid: "/items/wisdom_tea" },
      { itemHrid: "/items/energy_drink" },
    ]);
  });

  it("merges teammate consumables bidirectionally when new_battle arrives BEFORE profile_shared", () => {
    const cache = new simExport.SimPartyCache(12);
    const clientData = {
      itemDetailMap: {
        "/items/apple_gummy": { categoryHrid: "/item_categories/food" },
        "/items/spaceberry_cake": { categoryHrid: "/item_categories/food" },
        "/items/ultra_magic_coffee": { categoryHrid: "/item_categories/drink" },
        "/items/channeling_coffee": { categoryHrid: "/item_categories/drink" },
      },
    };
    const trigger = {
      dependencyHrid: "/combat_trigger_dependencies/self",
      conditionHrid: "/combat_trigger_conditions/current_hp",
      comparatorHrid: "/combat_trigger_comparators/less_than",
      value: 70,
    };

    // 1. new_battle arrives first
    cache.capturePartyMessage(
      {
        type: "new_battle",
        players: [
          {
            name: "MageMate",
            combatConsumables: [
              { itemHrid: "/items/apple_gummy", triggers: [trigger] },
              { itemHrid: "/items/spaceberry_cake" },
              { itemHrid: "/items/ultra_magic_coffee" },
              { itemHrid: "/items/channeling_coffee" },
            ],
          },
        ],
      },
      clientData,
      1000
    );

    // 2. profile_shared arrives later (without actionTypeFoodSlotsMap / actionTypeDrinkSlotsMap)
    const entry = cache.captureProfileShared(
      {
        type: "profile_shared",
        profile: {
          sharableCharacter: { name: "MageMate" },
          characterSkills: [{ skillHrid: "/skills/magic", level: 140 }],
          wearableItemMap: {},
          equippedAbilities: [{ abilityHrid: "/abilities/fireball", level: 80 }],
        },
      },
      clientData,
      simExport.buildShykaiSimulatorImportJson,
      "/actions/combat/infernal_abyss",
      2000
    );

    assert.ok(entry);
    const parsed = JSON.parse(entry.json);
    assert.deepEqual(parsed.food["/action_types/combat"], [
      { itemHrid: "/items/apple_gummy" },
      { itemHrid: "/items/spaceberry_cake" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(parsed.drinks["/action_types/combat"], [
      { itemHrid: "/items/ultra_magic_coffee" },
      { itemHrid: "/items/channeling_coffee" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(parsed.triggerMap["/items/apple_gummy"], [trigger]);
  });

  it("retroactively hydrates cached teammate profile when profile_shared arrives BEFORE new_battle", () => {
    const cache = new simExport.SimPartyCache(12);
    const defaultDrinkTrigger = {
      dependencyHrid: "/combat_trigger_dependencies/self",
      conditionHrid: "/combat_trigger_conditions/current_mp",
      comparatorHrid: "/combat_trigger_comparators/less_than",
      value: 50,
    };
    const customFoodTrigger = {
      dependencyHrid: "/combat_trigger_dependencies/self",
      conditionHrid: "/combat_trigger_conditions/current_hp",
      comparatorHrid: "/combat_trigger_comparators/less_than",
      value: 65,
    };
    const clientData = {
      itemDetailMap: {
        "/items/apple_gummy": { categoryHrid: "/item_categories/food" },
        "/items/ultra_magic_coffee": {
          categoryHrid: "/item_categories/drink",
          consumableDetail: { defaultCombatTriggers: [defaultDrinkTrigger] },
        },
      },
    };

    // 1. profile_shared arrives first -> initially empty food/drinks
    const initial = cache.captureProfileShared(
      {
        type: "profile_shared",
        profile: {
          sharableCharacter: { name: "TankMate" },
          characterSkills: [{ skillHrid: "/skills/defense", level: 132 }],
          wearableItemMap: {},
          equippedAbilities: [],
        },
      },
      clientData,
      simExport.buildShykaiSimulatorImportJson,
      "/actions/combat/infernal_abyss",
      1000
    );
    assert.ok(initial);
    const beforeBattle = JSON.parse(initial.json);
    assert.deepEqual(beforeBattle.food["/action_types/combat"], [
      { itemHrid: "" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(beforeBattle.drinks["/action_types/combat"], [
      { itemHrid: "" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);

    // 2. new_battle arrives later -> retroactively patches cached JSON in place
    cache.capturePartyMessage(
      {
        type: "new_battle",
        players: [
          {
            name: "TankMate",
            combatConsumables: [
              { itemHrid: "/items/apple_gummy", triggers: [customFoodTrigger] },
              { itemHrid: "/items/ultra_magic_coffee" },
            ],
          },
        ],
      },
      clientData,
      2000
    );

    const hydrated = cache.getProfile("TankMate");
    assert.ok(hydrated);
    const afterBattle = JSON.parse(hydrated.json);
    assert.deepEqual(afterBattle.food["/action_types/combat"], [
      { itemHrid: "/items/apple_gummy" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(afterBattle.drinks["/action_types/combat"], [
      { itemHrid: "/items/ultra_magic_coffee" },
      { itemHrid: "" },
      { itemHrid: "" },
    ]);
    assert.deepEqual(afterBattle.triggerMap["/items/apple_gummy"], [customFoodTrigger]);
    assert.deepEqual(afterBattle.triggerMap["/items/ultra_magic_coffee"], [defaultDrinkTrigger]);
  });

  it("bounds consumablesByName strictly to maxEntries with LRU eviction", () => {
    const cache = new simExport.SimPartyCache(4);

    for (let i = 1; i <= 6; i++) {
      cache.capturePartyMessage({
        type: "new_battle",
        players: [
          {
            name: `Runner${i}`,
            combatConsumables: [
              { itemHrid: `/items/food_${i}` },
              { itemHrid: `/items/coffee_${i}` },
            ],
          },
        ],
      });
    }

    assert.equal(cache.consumablesSize(), 4);
    assert.equal(cache.getConsumables("Runner1"), null);
    assert.equal(cache.getConsumables("Runner2"), null);
    assert.ok(cache.getConsumables("Runner3"));
    assert.ok(cache.getConsumables("Runner6"));

    // Refreshing Runner3 moves it to MRU so Runner4 becomes oldest and is evicted next
    cache.capturePartyMessage({
      type: "new_battle",
      players: [
        {
          name: "Runner3",
          combatConsumables: [{ itemHrid: "/items/apple_gummy" }],
        },
        {
          name: "Runner7",
          combatConsumables: [{ itemHrid: "/items/ultra_magic_coffee" }],
        },
      ],
    });

    assert.equal(cache.consumablesSize(), 4);
    assert.equal(cache.getConsumables("Runner4"), null);
    assert.ok(cache.getConsumables("Runner3"));
    assert.ok(cache.getConsumables("Runner7"));

    cache.clear();
    assert.equal(cache.consumablesSize(), 0);
  });

  it("wsBus new_battle listener passes clientData and populates teammate food/drinks in Group modal with zero GM writes", () => {
    const { mockDoc, createMockEl } = createInteractiveMockDom();
    const battlePanel = createMockEl("div", "BattlePanel_battlePanel__abc");
    battlePanel.appendChild(createMockEl("div", "TabsComponent_tabsContainer__top"));
    mockDoc.body.appendChild(battlePanel);

    const wsHandlers = new Map();
    const storageWrites = [];
    const clientData = {
      itemDetailMap: {
        "/items/apple_gummy": { categoryHrid: "/item_categories/food" },
        "/items/mystery_brew": { categoryHrid: "/item_categories/drink" },
      },
    };

    const prevDoc = globalThis.document;
    globalThis.document = mockDoc;
    try {
      const mod = simExport.createCombatSimExportModule();
      const dispose = mod.init({
        wsBus: {
          on(type, fn) {
            if (!wsHandlers.has(type)) wsHandlers.set(type, new Set());
            wsHandlers.get(type).add(fn);
            return () => wsHandlers.get(type)?.delete(fn);
          },
        },
        gameData: {
          getCharacterData: () => ({}),
          getReactGameCore: () => null,
          getCharacterLoadouts: () => ({}),
          getCharacterName: () => "adudu",
          getCharacterSkills: () => [{ skillHrid: "/skills/attack", level: 120 }],
          getCharacterItems: () => [],
          getCharacterAbilities: () => [],
          getAbilityCombatTriggers: () => ({}),
          getActionTypeDrinkSlots: () => new Map(),
          getHouseRooms: () => new Map(),
          getCharacterTalismans: () => [],
          getClientData: () => clientData,
          getCharacterActions: () => [],
          getBattleData: () => null,
        },
        i18n: { t: (zh) => zh },
        storage: {
          set: (k, v) => storageWrites.push({ k, v }),
          get: () => null,
          del() {},
        },
        addStyle: () => () => {},
      });

      // profile_shared arrives before new_battle
      for (const fn of wsHandlers.get("profile_shared") || []) {
        fn({
          type: "profile_shared",
          profile: {
            sharableCharacter: { name: "TeammateB" },
            characterSkills: [{ skillHrid: "/skills/ranged", level: 130 }],
            wearableItemMap: {},
            equippedAbilities: [],
          },
        });
      }
      for (const fn of wsHandlers.get("new_battle") || []) {
        fn({
          type: "new_battle",
          players: [
            { name: "adudu", combatConsumables: [] },
            {
              name: "TeammateB",
              combatConsumables: [
                { itemHrid: "/items/apple_gummy" },
                { itemHrid: "/items/mystery_brew" },
              ],
            },
          ],
        });
      }
      assert.equal(storageWrites.length, 0);

      mod.onDom(mockDoc);
      const partyBtn = mockDoc.querySelector('[data-action="open-party-modal"]');
      assert.ok(partyBtn);
      partyBtn.click();

      const modal = mockDoc.getElementById("mwi-lite-sim-modal");
      assert.ok(modal);
      const p2Input = modal.querySelector('[data-slot-input="2"]');
      const p2 = JSON.parse(p2Input.value);
      assert.equal(p2.player.rangedLevel, 130);
      assert.deepEqual(p2.food["/action_types/combat"], [
        { itemHrid: "/items/apple_gummy" },
        { itemHrid: "" },
        { itemHrid: "" },
      ]);
      assert.deepEqual(p2.drinks["/action_types/combat"], [
        { itemHrid: "/items/mystery_brew" },
        { itemHrid: "" },
        { itemHrid: "" },
      ]);

      dispose();
    } finally {
      globalThis.document = prevDoc;
    }
  });

  it("enforces MAX_SIM_IMPORT_BYTES = 128 KB: accepts ~40 KB 5-player group payload and cleanly rejects > 128 KB payloads with 128 KB message", () => {
    assert.equal(simExport.MAX_SIM_IMPORT_BYTES, 128 * 1024);

    const { mockDoc, createMockEl } = createInteractiveMockDom();
    const battlePanel = createMockEl("div", "BattlePanel_battlePanel__limit");
    battlePanel.appendChild(createMockEl("div", "TabsComponent_tabsContainer__top"));
    mockDoc.body.appendChild(battlePanel);

    const storageWrites = [];
    const openedUrls = [];
    const prevDoc = globalThis.document;
    const prevNav = globalThis.navigator;
    const prevWin = globalThis.window;

    globalThis.document = mockDoc;
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: {
        clipboard: {
          async writeText() {},
        },
      },
    });
    globalThis.window = {
      open(url) {
        openedUrls.push(url);
        return {};
      },
    };

    const makeRealisticSoloJson = (idx, achievementCount) => {
      const achievements = {};
      for (let i = 0; i < achievementCount; i++) {
        achievements[`/achievements/combat_milestone_${idx}_${String(i).padStart(3, "0")}`] = true;
      }
      const houseRooms = {};
      for (let i = 0; i < 16; i++) {
        houseRooms[`/house_rooms/room_${i}`] = 8;
      }
      return JSON.stringify({
        player: {
          attackLevel: 120 + idx,
          magicLevel: 120 + idx,
          meleeLevel: 120 + idx,
          rangedLevel: 120 + idx,
          defenseLevel: 120 + idx,
          staminaLevel: 120 + idx,
          intelligenceLevel: 120 + idx,
          equipment: [
            { itemLocationHrid: "/item_locations/head", itemHrid: "/items/celestial_hood", enhancementLevel: 12 },
            { itemLocationHrid: "/item_locations/body", itemHrid: "/items/celestial_robe_top", enhancementLevel: 12 },
            { itemLocationHrid: "/item_locations/legs", itemHrid: "/items/celestial_robe_bottoms", enhancementLevel: 12 },
            { itemLocationHrid: "/item_locations/main_hand", itemHrid: "/items/celestial_staff", enhancementLevel: 14 },
            { itemLocationHrid: "/item_locations/belt", itemHrid: "/items/astral_belt", enhancementLevel: 10 },
          ],
        },
        food: {
          "/action_types/combat": [
            { itemHrid: "/items/apple_gummy" },
            { itemHrid: "/items/spaceberry_cake" },
            { itemHrid: "/items/dragon_fruit_yogurt" },
          ],
        },
        drinks: {
          "/action_types/combat": [
            { itemHrid: "/items/ultra_magic_coffee" },
            { itemHrid: "/items/channeling_coffee" },
            { itemHrid: "/items/critical_coffee" },
          ],
        },
        abilities: [
          { abilityHrid: "/abilities/firestorm", level: "90" },
          { abilityHrid: "/abilities/heal", level: "85" },
          { abilityHrid: "/abilities/ice_spear", level: "80" },
          { abilityHrid: "/abilities/flame_blast", level: "80" },
          { abilityHrid: "/abilities/mana_spring", level: "75" },
        ],
        triggerMap: {
          "/items/apple_gummy": [
            {
              dependencyHrid: "/combat_trigger_dependencies/self",
              conditionHrid: "/combat_trigger_conditions/current_hp",
              comparatorHrid: "/combat_trigger_comparators/less_than",
              value: 60,
            },
          ],
          "/abilities/firestorm": [
            {
              dependencyHrid: "/combat_trigger_dependencies/all_enemies",
              conditionHrid: "/combat_trigger_conditions/number_of_active_units",
              comparatorHrid: "/combat_trigger_comparators/greater_than_or_equal",
              value: 1,
            },
          ],
        },
        zone: "/actions/combat/infernal_abyss",
        simulationTime: "24",
        houseRooms,
        labyrinth: { labyrinthCombatDamageLevel: 20, labyrinthCriticalRateLevel: 20 },
        guildBuffs: { "/guild_buffs/combat_damage": 10 },
        achievements,
        slottedTalismans: [
          {
            talismanTypeHrid: "/talisman_types/combat",
            modifiers: [
              { hrid: "/talisman_modifiers/magic_damage", grade: 5 },
              { hrid: "/talisman_modifiers/cast_speed", grade: 5 },
            ],
            slotIndex: 1,
          },
        ],
      });
    };

    try {
      const mod = simExport.createCombatSimExportModule();
      const dispose = mod.init({
        wsBus: { on: () => () => {} },
        gameData: {
          getCharacterData: () => ({}),
          getReactGameCore: () => null,
          getCharacterLoadouts: () => ({}),
          getCharacterName: () => "adudu",
          getCharacterSkills: () => [{ skillHrid: "/skills/magic", level: 125 }],
          getCharacterItems: () => [],
          getCharacterAbilities: () => [],
          getAbilityCombatTriggers: () => ({}),
          getActionTypeDrinkSlots: () => new Map(),
          getHouseRooms: () => new Map(),
          getCharacterTalismans: () => [],
          getClientData: () => null,
          getCharacterActions: () => [],
          getBattleData: () => null,
        },
        i18n: { t: (zh) => zh },
        storage: {
          set: (k, v) => storageWrites.push({ k, v }),
          get: () => null,
          del() {},
        },
        addStyle: () => () => {},
      });

      mod.onDom(mockDoc);
      const partyBtn = mockDoc.querySelector('[data-action="open-party-modal"]');
      assert.ok(partyBtn);
      partyBtn.click();

      const modal = mockDoc.getElementById("mwi-lite-sim-modal");
      assert.ok(modal);
      const importBtn = modal.querySelector('[data-action="import"]');
      const statusEl = modal.querySelector('[data-field="status"]');

      // 1. Realistic ~40 KB 5-player party payload (well above old 29 KB limit, well below 128 KB)
      for (let slot = 1; slot <= 5; slot++) {
        const input = modal.querySelector(`[data-slot-input="${slot}"]`);
        input.value = makeRealisticSoloJson(slot, 120);
      }
      importBtn.click();
      assert.equal(storageWrites.length, 1);
      const acceptedBytes = simExport.estimatePayloadBytes(storageWrites[0].v);
      assert.ok(
        acceptedBytes >= 35 * 1024 && acceptedBytes <= 55 * 1024,
        `Expected realistic 5-player payload ~40 KB (35-55 KB), got ${(acceptedBytes / 1024).toFixed(1)} KB`
      );
      assert.equal(storageWrites[0].v.mode, "group");
      assert.equal(storageWrites[0].v.playerCount, 5);
      assert.equal(openedUrls.length, 1);
      assert.equal(statusEl.className, "mwi-lite-sim-status ok");

      // 2. Oversized (> 128 KB) group payload is cleanly rejected with dynamic "128 KB" message
      for (let slot = 1; slot <= 5; slot++) {
        const input = modal.querySelector(`[data-slot-input="${slot}"]`);
        input.value = makeRealisticSoloJson(slot, 600);
      }
      importBtn.click();
      assert.equal(storageWrites.length, 1, "Oversized group payload must not be written to storage");
      assert.equal(openedUrls.length, 1, "Oversized group payload must not open simulator");
      assert.equal(statusEl.className, "mwi-lite-sim-status error");
      assert.match(statusEl.textContent, /> 128 KB\)/);

      // 3. Oversized (> 128 KB) solo payload is cleanly rejected with dynamic "128 KB" message
      const soloTabBtn = modal.querySelector('[data-tab="solo"]');
      soloTabBtn.click();
      const soloTextarea = modal.querySelector('[data-field="solo-json"]');
      soloTextarea.value = makeRealisticSoloJson(1, 2800);
      importBtn.click();
      assert.equal(storageWrites.length, 1, "Oversized solo payload must not be written to storage");
      assert.equal(openedUrls.length, 1, "Oversized solo payload must not open simulator");
      assert.equal(statusEl.className, "mwi-lite-sim-status error");
      assert.match(statusEl.textContent, /128 KB/);

      dispose();
    } finally {
      globalThis.document = prevDoc;
      Object.defineProperty(globalThis, "navigator", { configurable: true, value: prevNav });
      globalThis.window = prevWin;
    }
  });
});
