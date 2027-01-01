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

const combatLightMod = await importTsModule("src/features/combat/combat-light.ts");

function createFakeDom() {
  const byId = new Map();
  const docListeners = new Map();

  class FakeElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this._id = "";
      this.className = "";
      this.dataset = {};
      this.attributes = new Map();
      this.style = { display: "" };
      this.children = [];
      this.parentElement = null;
      this.listeners = new Map();
      this._innerHTML = "";
      this._textContent = "";
      this.innerHtmlWrites = 0;
      this.textWrites = 0;
      this.isConnected = true;
      this._classes = new Set();
      this.classList = {
        add: (c) => this._classes.add(c),
        remove: (c) => this._classes.delete(c),
        contains: (c) => this._classes.has(c),
        toggle: (c, force) => {
          if (force === undefined) {
            if (this._classes.has(c)) this._classes.delete(c);
            else this._classes.add(c);
          } else if (force) this._classes.add(c);
          else this._classes.delete(c);
        },
      };
    }

    get id() {
      return this._id;
    }
    set id(val) {
      if (this._id && byId.get(this._id) === this) byId.delete(this._id);
      this._id = String(val || "");
      if (this._id) byId.set(this._id, this);
    }

    get firstChild() {
      return this.children[0] || null;
    }

    get innerHTML() {
      return this._innerHTML;
    }
    set innerHTML(val) {
      this._innerHTML = String(val ?? "");
      this.innerHtmlWrites += 1;
      // Populate child nodes for the loot bar skeleton so querySelector works cleanly
      if (this._innerHTML.includes("mwi-combat-bar-metrics")) {
        this.children = [];
        const metrics = new FakeElement("span");
        metrics.className = "mwi-combat-bar-metrics";
        const actions = new FakeElement("span");
        actions.className = "mwi-combat-bar-actions";
        const priceBtn = new FakeElement("button");
        priceBtn.className = "mwi-px-btn mwi-combat-bar-btn";
        priceBtn.dataset.barAction = "price";
        priceBtn.setAttribute("data-bar-action", "price");
        const detailsBtn = new FakeElement("button");
        detailsBtn.className = "mwi-px-btn mwi-combat-bar-btn";
        detailsBtn.dataset.barAction = "details";
        detailsBtn.setAttribute("data-bar-action", "details");
        actions.appendChild(priceBtn);
        actions.appendChild(detailsBtn);
        this.appendChild(metrics);
        this.appendChild(actions);
      }
    }

    get textContent() {
      return this._textContent;
    }
    set textContent(val) {
      this._textContent = String(val ?? "");
      this.textWrites += 1;
    }

    setAttribute(name, value) {
      this.attributes.set(name, String(value));
      if (name === "id") this.id = value;
      if (name === "class") this.className = String(value);
      if (name.startsWith("data-")) {
        const key = name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[key] = String(value);
      }
    }

    getAttribute(name) {
      return this.attributes.get(name) ?? null;
    }

    appendChild(child) {
      child.parentElement = this;
      this.children.push(child);
      if (child.id) byId.set(child.id, child);
      return child;
    }

    insertBefore(child, ref) {
      child.parentElement = this;
      const idx = ref ? this.children.indexOf(ref) : -1;
      if (idx >= 0) this.children.splice(idx, 0, child);
      else this.children.push(child);
      if (child.id) byId.set(child.id, child);
      return child;
    }

    insertAdjacentElement(position, child) {
      if (position === "afterend" && this.parentElement) {
        child.parentElement = this.parentElement;
        const idx = this.parentElement.children.indexOf(this);
        this.parentElement.children.splice(idx + 1, 0, child);
        if (child.id) byId.set(child.id, child);
      }
      return child;
    }

    remove() {
      if (this.parentElement) {
        const idx = this.parentElement.children.indexOf(this);
        if (idx >= 0) this.parentElement.children.splice(idx, 1);
        this.parentElement = null;
      }
      if (this._id && byId.get(this._id) === this) byId.delete(this._id);
    }

    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }

    removeEventListener(type, fn) {
      this.listeners.get(type)?.delete(fn);
    }

    dispatchClick(target = this) {
      for (const fn of this.listeners.get("click") || []) {
        fn({ target });
      }
    }

    matches(selector) {
      if (selector.startsWith(".")) {
        return this.className.split(/\s+/).includes(selector.slice(1));
      }
      const attrEq = selector.match(/^\[([a-z0-9-]+)="([^"]+)"\]$/i);
      if (attrEq) return this.getAttribute(attrEq[1]) === attrEq[2];
      const attrHas = selector.match(/^\[([a-z0-9-]+)\]$/i);
      if (attrHas) return this.attributes.has(attrHas[1]);
      const classContains = selector.match(/^\[class\*="([^"]+)"\]$/);
      if (classContains) return this.className.includes(classContains[1]);
      return false;
    }

    closest(selector) {
      let cur = this;
      while (cur) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }

    querySelector(selector) {
      for (const child of this.children) {
        if (child.matches(selector)) return child;
        const nested = child.querySelector(selector);
        if (nested) return nested;
      }
      return null;
    }
  }

  const body = new FakeElement("body");
  const headerActionName = new FakeElement("div");
  headerActionName.className = "Header_actionName__abc";
  body.appendChild(headerActionName);

  const battlePanel = new FakeElement("div");
  battlePanel.className = "BattlePanel_battlePanel__xyz";
  const gainedExp = new FakeElement("div");
  gainedExp.className = "BattlePanel_gainedExp__xyz";
  battlePanel.appendChild(gainedExp);
  body.appendChild(battlePanel);

  const doc = {
    body,
    createElement: (tag) => new FakeElement(tag),
    getElementById: (id) => byId.get(id) ?? null,
    querySelector: (selector) => body.querySelector(selector),
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    },
    removeEventListener: (type, fn) => {
      docListeners.get(type)?.delete(fn);
    },
  };

  return { doc, battlePanel, headerActionName };
}

function createHarness() {
  const { doc, battlePanel } = createFakeDom();
  const wsHandlers = new Map();
  const store = new Map();
  const combatAction = { actionHrid: "/actions/combat/dragon_lair", isDone: false, difficultyTier: 0 };

  const emitWs = (type, payload) => {
    for (const fn of wsHandlers.get(type) || []) fn(payload);
  };

  const ctx = {
    addStyle: () => () => {},
    storage: {
      get: (k, def) => (store.has(k) ? store.get(k) : def),
      set: (k, v) => store.set(k, v),
    },
    marketStore: {
      getPrice: (hrid) => {
        if (hrid === "/items/dragon_hide") return { ask: 100_000, bid: 80_000 };
        return null;
      },
      isPricesLoaded: () => true,
      ensurePricesLoaded: async () => {},
      onPriceUpdate: () => () => {},
    },
    wsBus: {
      on: (type, fn) => {
        if (!wsHandlers.has(type)) wsHandlers.set(type, new Set());
        wsHandlers.get(type).add(fn);
        return () => wsHandlers.get(type)?.delete(fn);
      },
    },
    gameData: {
      getCharacterActions: () => [combatAction],
      getCharacterData: () => ({ partyInfo: null }),
      getClientData: () => ({ actionDetailMap: {} }),
      getCharacterId: () => 1001,
      getCharacterName: () => "Hero",
      getBattleData: () => null,
    },
    i18n: {
      isZh: () => false,
      t: (_zh, en) => en,
      getItemName: (hrid) => hrid.replace("/items/", ""),
      getSkillName: (hrid) => (hrid === "/skills/melee" ? "Melee" : hrid),
      getActionName: () => "Dragon Lair",
      getMonsterName: (hrid) => hrid,
      getName: (hrid) => hrid,
    },
    domScheduler: {
      getActiveRoute: () => "combat",
      getActiveRouteElement: () => battlePanel,
      scheduleRun: () => {},
    },
  };

  return { doc, ctx, emitWs };
}

describe("Combat Light Tracker — Wave-Anchored Refresh", () => {
  it("does not re-render loot bar mid-wave on repeated onDom()/action_completed, updates once on next new_battle, and updates immediately on Ask/Bid Net toggle", () => {
    const origDocument = globalThis.document;
    const origDateNow = Date.now;
    const { doc, ctx, emitWs } = createHarness();

    let fakeNow = 1_700_000_100_000;
    const combatStartIso = new Date(fakeNow - 100_000).toISOString(); // 100s = 1m 40s

    globalThis.document = doc;
    Date.now = () => fakeNow;

    const mod = combatLightMod.createCombatLightTrackerModule();
    const dispose = mod.init(ctx);

    try {
      // Wave 10 arrives at +100s
      emitWs("new_battle", {
        battleId: 10,
        wave: 1,
        combatStartTime: combatStartIso,
        players: [
          {
            character: { id: 1001, name: "Hero" },
            totalLootMap: {
              a: { itemHrid: "/items/dragon_hide", count: 10, enhancementLevel: 0 },
            },
            totalSkillExperienceMap: { "/skills/melee": 10_000 },
            combatConsumables: [],
            combatAbilities: [],
            combatDetails: { combatStats: {} },
            deathCount: 0,
          },
        ],
      });

      const barEl = doc.getElementById("mwi-lite-combat-loot-bar");
      assert.ok(barEl, "loot bar should be mounted after new_battle");
      const metricsEl = barEl.querySelector(".mwi-combat-bar-metrics");
      const priceBtnEl = barEl.querySelector('[data-bar-action="price"]');
      const counterEl = doc.getElementById("mwi-lite-combat-counter");

      assert.equal(metricsEl.innerHtmlWrites, 1);
      assert.equal(priceBtnEl.textWrites, 1);
      assert.equal(priceBtnEl.textContent, "Bid Net");
      assert.equal(counterEl.textContent, " · #10");
      assert.ok(metricsEl.innerHTML.includes("(1m 40s)"), `expected 1m 40s in ${metricsEl.innerHTML}`);
      const wave10Html = metricsEl.innerHTML;

      // Advance wall-clock time within the SAME wave and fire onDom() + action_completed repeatedly
      for (const deltaMs of [1_000, 2_000, 5_000, 12_000, 29_000]) {
        fakeNow = 1_700_000_100_000 + deltaMs;
        mod.onDom();
        emitWs("action_completed", {
          endCharacterAction: { actionHrid: "/actions/combat/dragon_lair", isDone: false, difficultyTier: 0 },
        });
      }

      assert.equal(metricsEl.innerHtmlWrites, 1, "mid-wave onDom()/action_completed must perform 0 DOM writes");
      assert.equal(priceBtnEl.textWrites, 1, "mid-wave price button must perform 0 DOM writes");
      assert.equal(metricsEl.innerHTML, wave10Html, "mid-wave loot bar content and durationSec must stay frozen");

      // Next battle wave (battleId: 11) arrives at +130s (2m 10s)
      fakeNow = 1_700_000_130_000;
      emitWs("new_battle", {
        battleId: 11,
        wave: 2,
        combatStartTime: combatStartIso,
        players: [
          {
            character: { id: 1001, name: "Hero" },
            totalLootMap: {
              a: { itemHrid: "/items/dragon_hide", count: 12, enhancementLevel: 0 },
            },
            totalSkillExperienceMap: { "/skills/melee": 12_000 },
            combatConsumables: [],
            combatAbilities: [],
            combatDetails: { combatStats: {} },
            deathCount: 0,
          },
        ],
      });

      assert.equal(metricsEl.innerHtmlWrites, 2, "next new_battle wave should update loot bar exactly once");
      assert.equal(counterEl.textContent, " · #11", "runCount counter should update to #11");
      assert.ok(metricsEl.innerHTML.includes("(2m 10s)"), `expected 2m 10s in ${metricsEl.innerHTML}`);
      assert.notEqual(metricsEl.innerHTML, wave10Html);
      const wave11BidHtml = metricsEl.innerHTML;

      // More mid-wave time advances + onDom() calls still perform 0 DOM writes
      fakeNow += 15_000;
      mod.onDom();
      mod.onDom();
      assert.equal(metricsEl.innerHtmlWrites, 2);
      assert.equal(metricsEl.innerHTML, wave11BidHtml);

      // Explicit user toggle: Bid Net -> Ask updates immediately
      barEl.dispatchClick(priceBtnEl);
      assert.equal(metricsEl.innerHtmlWrites, 3, "toggling price mode must update loot bar immediately");
      assert.equal(priceBtnEl.textContent, "Ask");
      assert.notEqual(metricsEl.innerHTML, wave11BidHtml, "Ask valuation should differ from Bid Net");
      // Duration remains anchored to the wave snapshot (2m 10s), not live clock (+15s)
      assert.ok(metricsEl.innerHTML.includes("(2m 10s)"));

      // Toggle back: Ask -> Bid Net updates immediately
      barEl.dispatchClick(priceBtnEl);
      assert.equal(metricsEl.innerHtmlWrites, 4);
      assert.equal(priceBtnEl.textContent, "Bid Net");
      assert.equal(metricsEl.innerHTML, wave11BidHtml);
    } finally {
      dispose();
      Date.now = origDateNow;
      globalThis.document = origDocument;
    }
  });
});
