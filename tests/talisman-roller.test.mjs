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

const roller = await importTsModule("src/features/combat/talisman-roller.ts");

function createMockDom() {
  const matchesSimple = (el, sel) => {
    if (!el || !sel) return false;
    let remaining = sel.trim();
    if (!remaining) return false;

    // Extract optional tag prefix (e.g. button[class*="Button_warning"])
    const tagMatch = remaining.match(/^([a-zA-Z][a-zA-Z0-9_-]*)/);
    if (tagMatch) {
      if ((el.tagName || "").toUpperCase() !== tagMatch[1].toUpperCase()) return false;
      remaining = remaining.slice(tagMatch[0].length);
    }

    while (remaining.length > 0) {
      if (remaining.startsWith("#")) {
        const m = remaining.match(/^#([a-zA-Z0-9_-]+)/);
        if (!m || el.id !== m[1]) return false;
        remaining = remaining.slice(m[0].length);
      } else if (remaining.startsWith(".")) {
        const m = remaining.match(/^\.([a-zA-Z0-9_-]+)/);
        if (!m || !(el.className || "").split(/\s+/).includes(m[1])) return false;
        remaining = remaining.slice(m[0].length);
      } else if (remaining.startsWith("[")) {
        const closeIdx = remaining.indexOf("]");
        if (closeIdx < 0) return false;
        const inner = remaining.slice(1, closeIdx).trim();
        remaining = remaining.slice(closeIdx + 1);
        const containsMatch = inner.match(/^([a-zA-Z0-9_-]+)\*="([^"]+)"$/);
        if (containsMatch) {
          const [, attr, val] = containsMatch;
          const actual = attr === "class" ? (el.className || "") : String(el.attributes[attr] ?? "");
          if (!actual.includes(val)) return false;
        } else {
          const eqMatch = inner.match(/^([a-zA-Z0-9_-]+)="([^"]*)"$/);
          if (eqMatch) {
            const [, attr, val] = eqMatch;
            if (String(el.attributes[attr] ?? "") !== val) return false;
          } else {
            if (!(inner in el.attributes)) return false;
          }
        }
      } else {
        return false;
      }
    }
    return true;
  };

  const matchesSelector = (el, selector) => {
    if (!el || !selector) return false;
    return selector
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .some((compound) => {
        const parts = compound.split(/\s+/).filter(Boolean);
        if (parts.length === 1) return matchesSimple(el, parts[0]);
        if (!matchesSimple(el, parts[parts.length - 1])) return false;
        let cur = el.parentElement;
        for (let i = parts.length - 2; i >= 0; i--) {
          while (cur && !matchesSimple(cur, parts[i])) {
            cur = cur.parentElement;
          }
          if (!cur) return false;
          cur = cur.parentElement;
        }
        return true;
      });
  };

  const listeners = new Map();
  const mockDoc = {
    body: null,
    documentElement: null,
    activeElement: null,
    createElement(tag) {
      return createEl(tag);
    },
    querySelectorAll(sel) {
      return mockDoc.body ? mockDoc.body.querySelectorAll(sel) : [];
    },
    querySelector(sel) {
      return mockDoc.body ? mockDoc.body.querySelector(sel) : null;
    },
    getElementById(id) {
      return mockDoc.body ? mockDoc.body.querySelector(`#${id}`) : null;
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev) {
      for (const fn of Array.from(listeners.get(ev.type) || [])) {
        fn(ev);
      }
    },
    listenerCount(type) {
      return listeners.get(type)?.size || 0;
    },
  };

  const createEl = (tag, className = "", id = "") => {
    const elListeners = new Map();
    const el = {
      tagName: tag.toUpperCase(),
      id,
      className,
      textContent: "",
      innerHTML: "",
      value: "",
      disabled: false,
      hidden: false,
      isContentEditable: false,
      style: {},
      dataset: {},
      attributes: {},
      parentElement: null,
      children: [],
      offsetParent: {},
      clickCount: 0,
      get firstChild() {
        return this.children[0] ?? null;
      },
      get firstElementChild() {
        return this.children[0] ?? null;
      },
      get isConnected() {
        let cur = this;
        while (cur) {
          if (cur === mockDoc.body) return true;
          cur = cur.parentElement;
        }
        return false;
      },
      setAttribute(k, v) {
        this.attributes[k] = String(v);
        if (k === "id") this.id = String(v);
        if (k === "class") this.className = String(v);
        if (k === "disabled") this.disabled = true;
      },
      getAttribute(k) {
        return k in this.attributes ? this.attributes[k] : null;
      },
      hasAttribute(k) {
        return k in this.attributes;
      },
      addEventListener(type, fn) {
        if (!elListeners.has(type)) elListeners.set(type, new Set());
        elListeners.get(type).add(fn);
      },
      removeEventListener(type, fn) {
        elListeners.get(type)?.delete(fn);
      },
      click() {
        this.clickCount += 1;
        const ev = { type: "click", target: this, preventDefault() {}, stopPropagation() {} };
        for (const fn of Array.from(elListeners.get("click") || [])) {
          fn(ev);
        }
      },
      appendChild(node) {
        if (node.parentElement) node.remove();
        node.parentElement = this;
        this.children.push(node);
        return node;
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

  mockDoc.body = createEl("body");
  mockDoc.documentElement = mockDoc.body;
  return { mockDoc, createEl };
}

function makeKeyEvent(opts) {
  let prevented = false;
  let stopped = false;
  return {
    type: "keydown",
    code: opts.code || "",
    key: opts.key || "",
    repeat: Boolean(opts.repeat),
    isComposing: Boolean(opts.isComposing),
    ctrlKey: Boolean(opts.ctrlKey),
    altKey: Boolean(opts.altKey),
    metaKey: Boolean(opts.metaKey),
    target: opts.target || null,
    preventDefault() {
      prevented = true;
    },
    stopPropagation() {
      stopped = true;
    },
    get defaultPrevented() {
      return prevented;
    },
    get propagationStopped() {
      return stopped;
    },
  };
}

describe("Talisman Roller (符石速刷助手)", () => {
  it("parses CN and EN modifier rows with [G1]..[G5] with or without spaces", () => {
    assert.deepEqual(roller.parseTalismanModifierRow("暴击率[G1]", "+0.6%"), {
      rawLabel: "暴击率[G1]",
      name: "暴击率",
      grade: 1,
      valueText: "+0.6%",
    });
    assert.deepEqual(roller.parseTalismanModifierRow("战斗稀有发现 [G3]", "+6%"), {
      rawLabel: "战斗稀有发现 [G3]",
      name: "战斗稀有发现",
      grade: 3,
      valueText: "+6%",
    });
    assert.deepEqual(roller.parseTalismanModifierRow("Critical Rate [G5]", "+2.5%"), {
      rawLabel: "Critical Rate [G5]",
      name: "Critical Rate",
      grade: 5,
      valueText: "+2.5%",
    });
    assert.deepEqual(roller.parseTalismanModifierRow("Attack Speed [ g4 ]", "+4%"), {
      rawLabel: "Attack Speed [ g4 ]",
      name: "Attack Speed",
      grade: 4,
      valueText: "+4%",
    });
    assert.equal(roller.parseTalismanModifierRow("No grade here"), null);
    assert.equal(roller.parseTalismanModifierRow(""), null);
  });

  it("evaluates wishlist rules for global minGrade, specific modifier rules, bilingual CN/EN aliases, and junk", () => {
    const cfg = roller.normalizeWishlistConfig({
      globalMinGrade: 4,
      rules: [
        { keyword: "战斗稀有发现", minGrade: 3 },
        { keyword: "暴击率", minGrade: 3 },
      ],
    });

    // Global minGrade match (any G4+)
    const g4Hit = roller.evaluateTalismanWishlist(
      [roller.parseTalismanModifierRow("护甲 [G4]", "+15")],
      cfg
    );
    assert.equal(g4Hit.matched, true);
    assert.equal(g4Hit.reasons[0].kind, "global");

    // Specific rule match (CN)
    const cnHit = roller.evaluateTalismanWishlist(
      [
        roller.parseTalismanModifierRow("护甲 [G1]", "+3"),
        roller.parseTalismanModifierRow("战斗稀有发现 [G3]", "+6%"),
      ],
      cfg
    );
    assert.equal(cnHit.matched, true);
    assert.equal(cnHit.reasons[0].kind, "rule");
    assert.equal(cnHit.reasons[0].rule.keyword, "战斗稀有发现");

    // Bilingual EN match against CN rule
    const enHit = roller.evaluateTalismanWishlist(
      [roller.parseTalismanModifierRow("Critical Rate [G3]", "+1.4%")],
      cfg
    );
    assert.equal(enHit.matched, true);
    assert.equal(enHit.reasons[0].kind, "rule");

    // Junk (below grade)
    const junk = roller.evaluateTalismanWishlist(
      [
        roller.parseTalismanModifierRow("暴击率[G2]", "+1.0%"),
        roller.parseTalismanModifierRow("护甲[G3]", "+8"),
      ],
      cfg
    );
    assert.equal(junk.matched, false);
    assert.equal(junk.reasons.length, 0);

    // Global minGrade Off (0)
    const noGlobal = roller.evaluateTalismanWishlist(
      [roller.parseTalismanModifierRow("护甲 [G5]", "+25")],
      { globalMinGrade: 0, rules: [{ keyword: "暴击率", minGrade: 3 }] }
    );
    assert.equal(noGlobal.matched, false);
  });

  it("caps wishlist persistence well below 2 KB and reads presets from clientData.talismanModifierDetailMap", () => {
    const hugeRules = Array.from({ length: 100 }, (_, i) => ({
      keyword: `Custom Modifier Name Very Long Entry ${i}`,
      minGrade: 3,
    }));
    const normalized = roller.normalizeWishlistConfig({ globalMinGrade: 99, rules: hugeRules });
    assert.equal(normalized.globalMinGrade, 5);
    assert.ok(normalized.rules.length <= roller.MAX_WISHLIST_RULES);
    assert.ok(JSON.stringify(normalized).length <= roller.MAX_WISHLIST_STORAGE_BYTES);

    const presets = roller.getWishlistPresetOptions(
      {
        talismanModifierDetailMap: {
          "/talisman_modifiers/critical_rate": { name: "Critical Rate" },
          "/talisman_modifiers/combat_rare_find": { name: "Combat Rare Find" },
        },
      },
      {
        isZh: () => true,
        getName: (hrid) => (hrid === "/talisman_modifiers/critical_rate" ? "暴击率" : ""),
      }
    );
    assert.equal(presets.length, 2);
    assert.equal(presets[0].keyword, "暴击率");
    assert.equal(presets[1].keyword, "Combat Rare Find");
  });

  it("enforces state machine, Space hard-brake on wishlist match, K to keep, Button_disabled guard, input guard, and <= 1 server click", async () => {
    const { mockDoc, createEl } = createMockDom();
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    globalThis.document = mockDoc;
    globalThis.window = mockDoc;

    const stored = new Map();
    let styleRemoved = false;
    let registeredCss = "";

    const mod = roller.createTalismanRollerModule();
    const dispose = mod.init({
      gameData: { getClientData: () => null },
      i18n: { t: (zh) => zh, isZh: () => true, getLang: () => "zh", getName: () => "" },
      storage: {
        get: (k, fb) => (stored.has(k) ? stored.get(k) : fb),
        set: (k, v) => stored.set(k, v),
        del: (k) => stored.delete(k),
      },
      addStyle: (_id, css) => {
        registeredCss = css;
        return () => {
          styleRemoved = true;
        };
      },
    });

    try {
      // Verify non-collapsing CSS
      assert.match(registeredCss, /\.mwi-lite-talisman-bar\s*\{[^}]*flex:\s*0\s+0\s+auto/);
      assert.match(registeredCss, /\.mwi-lite-talisman-banner\s*\{[^}]*flex:\s*0\s+0\s+auto/);

      // 1. Panel state: mount bar and test Space -> Open Craft Modal -> Confirm Craft ONCE (<= 1 server action)
      const panel = createEl("div", "TalismansPanel_talismansPanel__abc");
      const bagHeader = createEl("div", "TalismansPanel_bagHeader__def");
      const heading = createEl("div", "TalismansPanel_sectionHeading__ghi");
      heading.textContent = "符石（4/60）";
      const nativeOpenCraftBtn = createEl("button", "Button_button__111");
      nativeOpenCraftBtn.textContent = "制作";
      bagHeader.append(heading, nativeOpenCraftBtn);
      panel.appendChild(bagHeader);
      mockDoc.body.appendChild(panel);

      // When nativeOpenCraftBtn is clicked, simulate React mounting the Craft Modal
      let nativeConfirmBtn = null;
      nativeOpenCraftBtn.addEventListener("click", () => {
        const createModal = createEl("div", "TalismansPanel_createModal__m1");
        const footer = createEl("div", "TalismansPanel_createFooter__f1");
        nativeConfirmBtn = createEl("button", "Button_button__222 Button_success__333");
        footer.appendChild(nativeConfirmBtn);
        createModal.appendChild(footer);
        mockDoc.body.appendChild(createModal);
      });

      mod.onDom(mockDoc);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-talisman-bar").length, 1);
      assert.equal(mockDoc.querySelector(".mwi-lite-talisman-bar").getAttribute("data-mwi-lite"), "1");

      // Input focus guard: Space must NOT fire when an <input> is focused
      const textInput = createEl("input");
      mockDoc.activeElement = textInput;
      const ignoredEv = makeKeyEvent({ code: "Space", key: " ", target: textInput });
      mockDoc.dispatchEvent(ignoredEv);
      assert.equal(ignoredEv.defaultPrevented, false);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);
      mockDoc.activeElement = null;

      // Key repeat guard: holding Space must NOT fire
      const repeatEv = makeKeyEvent({ code: "Space", key: " ", repeat: true });
      mockDoc.dispatchEvent(repeatEv);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);

      // Modifier key guard: Ctrl+Space must NOT fire
      const ctrlEv = makeKeyEvent({ code: "Space", key: " ", ctrlKey: true });
      mockDoc.dispatchEvent(ctrlEv);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);

      // Real Space press on Panel -> opens Craft Modal (0 server) and confirms ONCE (1 server)
      const panelSpaceEv = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(panelSpaceEv);
      assert.equal(panelSpaceEv.defaultPrevented, true);
      assert.equal(nativeOpenCraftBtn.clickCount, 1);

      await new Promise((r) => setTimeout(r, 60));
      assert.ok(nativeConfirmBtn, "Craft modal should have mounted");
      assert.equal(nativeConfirmBtn.clickCount, 1, "Confirm Craft must be clicked exactly once");

      // Clean up createModal & wait for short action lock to expire
      mockDoc.querySelector('[class*="TalismansPanel_createModal"]')?.remove();
      await new Promise((r) => setTimeout(r, 320));

      // 2. Detail Modal — Wishlist MATCH (HARD BRAKE!)
      const matchModalWrap = createEl("div", "Modal_modalContainer__wrap");
      const matchCloseBtn = createEl("button", "Modal_closeButton__cls");
      const matchModal = createEl("div", "TalismanModal_talismanModal__det1");
      const matchRow = createEl("div", "TalismanModal_modifierRow__r1");
      const matchLabel = createEl("span", "TalismanModal_modifierLabel__l1");
      matchLabel.textContent = "战斗稀有发现 [G3]";
      const matchVal = createEl("span", "TalismanModal_value__v1");
      matchVal.textContent = "+6%";
      matchRow.append(matchLabel, matchVal);
      const matchDestroyBtn = createEl("button", "Button_button__w1 Button_warning__w2");
      matchModal.append(matchRow, matchDestroyBtn);
      matchModalWrap.append(matchCloseBtn, matchModal);
      mockDoc.body.appendChild(matchModalWrap);

      mod.onDom(mockDoc);
      const matchBanner = matchModal.querySelector(".mwi-lite-talisman-banner");
      assert.ok(matchBanner, "Expected banner in detail modal");
      assert.ok(matchBanner.className.includes("is-match"));

      // Pressing Space on Wishlist Match MUST be blocked from destroying!
      const blockedSpaceEv = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(blockedSpaceEv);
      assert.equal(blockedSpaceEv.defaultPrevented, true);
      assert.equal(matchDestroyBtn.clickCount, 0, "Space MUST NEVER destroy a wishlist match");

      // Pressing K on Wishlist Match closes the modal (0 server actions)
      const keepKeyEv = makeKeyEvent({ code: "KeyK", key: "k" });
      mockDoc.dispatchEvent(keepKeyEv);
      assert.equal(keepKeyEv.defaultPrevented, true);
      assert.equal(matchCloseBtn.clickCount, 1);
      assert.equal(matchDestroyBtn.clickCount, 0);

      matchModalWrap.remove();
      mod.onDom(mockDoc);

      // 3. Detail Modal — Junk with Button_disabled guard
      const disabledModal = createEl("div", "TalismanModal_talismanModal__det2");
      const junkRow1 = createEl("div", "TalismanModal_modifierRow__r2");
      const junkLbl1 = createEl("span", "TalismanModal_modifierLabel__l2");
      junkLbl1.textContent = "暴击率[G1]";
      junkRow1.appendChild(junkLbl1);
      const disabledDestroyBtn = createEl("button", "Button_button__d1 Button_warning__d2 Button_disabled__d3");
      disabledModal.append(junkRow1, disabledDestroyBtn);
      mockDoc.body.appendChild(disabledModal);

      mod.onDom(mockDoc);
      const disabledSpaceEv = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(disabledSpaceEv);
      assert.equal(disabledDestroyBtn.clickCount, 0, "Must never click Button_disabled destroy button");
      disabledModal.remove();
      mod.onDom(mockDoc);

      // 4. Detail Modal — Junk enabled -> Space clicks Destroy ONCE, second Space on same modal blocked
      const junkModal = createEl("div", "TalismanModal_talismanModal__det3");
      const junkRow2 = createEl("div", "TalismanModal_modifierRow__r3");
      const junkLbl2 = createEl("span", "TalismanModal_modifierLabel__l3");
      junkLbl2.textContent = "暴击率[G1]";
      junkRow2.appendChild(junkLbl2);
      const enabledDestroyBtn = createEl("button", "Button_button__e1 Button_warning__e2");
      junkModal.append(junkRow2, enabledDestroyBtn);
      mockDoc.body.appendChild(junkModal);

      mod.onDom(mockDoc);
      assert.ok(junkModal.querySelector(".mwi-lite-talisman-banner.is-junk"));

      const junkSpace1 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(junkSpace1);
      assert.equal(enabledDestroyBtn.clickCount, 1);

      // Second Space on same modal instance must NOT fire another Destroy
      await new Promise((r) => setTimeout(r, 380));
      const junkSpace2 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(junkSpace2);
      assert.equal(enabledDestroyBtn.clickCount, 1, "Same detail modal must only receive 1 destroy click");

      // 5. Dispose must cleanly remove styles, keydown listener, bars, and banners
      dispose();
      assert.equal(styleRemoved, true);
      assert.equal(mockDoc.listenerCount("keydown"), 0);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-talisman-bar").length, 0);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-talisman-banner").length, 0);
    } finally {
      dispose();
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
    }
  });

  it("blocks Space bleed-through when an unrelated game or Hugunn modal is open", () => {
    const { mockDoc, createEl } = createMockDom();
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    globalThis.document = mockDoc;
    globalThis.window = mockDoc;

    const mod = roller.createTalismanRollerModule();
    const dispose = mod.init({
      gameData: { getClientData: () => null },
      i18n: { t: (zh) => zh, isZh: () => true, getLang: () => "zh", getName: () => "" },
      storage: { get: (_k, fb) => fb, set: () => {}, del: () => {} },
      addStyle: () => () => {},
    });

    try {
      const panel = createEl("div", "TalismansPanel_talismansPanel__p1");
      const bagHeader = createEl("div", "TalismansPanel_bagHeader__h1");
      const nativeOpenCraftBtn = createEl("button", "Button_button__b1");
      bagHeader.appendChild(nativeOpenCraftBtn);
      panel.appendChild(bagHeader);
      mockDoc.body.appendChild(panel);
      mod.onDom(mockDoc);

      // Baseline: panel is active when no unrelated modal is open
      assert.equal(roller.resolveTalismanRollerState(mockDoc, roller.DEFAULT_WISHLIST_CONFIG).phase, "panel");

      // Case A: Hugunn Settings modal (.mwi-px-modal-bg.open)
      const hugunnSettings = createEl("div", "mwi-px-modal-bg open");
      mockDoc.body.appendChild(hugunnSettings);
      assert.equal(roller.resolveTalismanRollerState(mockDoc, roller.DEFAULT_WISHLIST_CONFIG).phase, "idle");
      const ev1 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(ev1);
      assert.equal(ev1.defaultPrevented, false);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);
      hugunnSettings.remove();

      // Case B: Unrelated MUI modal (.MuiModal-root)
      const muiModal = createEl("div", "MuiModal-root");
      mockDoc.body.appendChild(muiModal);
      assert.equal(roller.resolveTalismanRollerState(mockDoc, roller.DEFAULT_WISHLIST_CONFIG).phase, "idle");
      const ev2 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(ev2);
      assert.equal(ev2.defaultPrevented, false);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);
      muiModal.remove();

      // Case C: Unrelated game modal ([class*="Modal_modal"])
      const gameModal = createEl("div", "Modal_modal__xyz");
      mockDoc.body.appendChild(gameModal);
      assert.equal(roller.resolveTalismanRollerState(mockDoc, roller.DEFAULT_WISHLIST_CONFIG).phase, "idle");
      const ev3 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(ev3);
      assert.equal(ev3.defaultPrevented, false);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);
      gameModal.remove();

      // IME composing guard
      const imeEv = makeKeyEvent({ code: "Space", key: " ", isComposing: true });
      mockDoc.dispatchEvent(imeEv);
      assert.equal(imeEv.defaultPrevented, false);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);
    } finally {
      dispose();
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
    }
  });

  it("triggers fail-safe brake on partial modifier parse failure and prefers last visible close button", () => {
    const { mockDoc, createEl } = createMockDom();
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    globalThis.document = mockDoc;
    globalThis.window = mockDoc;

    const mod = roller.createTalismanRollerModule();
    const dispose = mod.init({
      gameData: { getClientData: () => null },
      i18n: { t: (zh) => zh, isZh: () => true, getLang: () => "zh", getName: () => "" },
      storage: { get: (_k, fb) => fb, set: () => {}, del: () => {} },
      addStyle: () => () => {},
    });

    try {
      // Stacked modals: background modal close button + foreground detail modal close button
      const bgCloseBtn = createEl("button", "Modal_closeButton__bg");
      mockDoc.body.appendChild(bgCloseBtn);

      const detailModal = createEl("div", "TalismanModal_talismanModal__partial");
      const row1 = createEl("div", "TalismanModal_modifierRow__r1");
      const lbl1 = createEl("span", "TalismanModal_modifierLabel__l1");
      lbl1.textContent = "护甲 [G1]";
      row1.appendChild(lbl1);

      const row2 = createEl("div", "TalismanModal_modifierRow__r2");
      const lbl2 = createEl("span", "TalismanModal_modifierLabel__l2");
      lbl2.textContent = "未知新词条格式无品阶";
      row2.appendChild(lbl2);

      const destroyBtn = createEl("button", "Button_button__w1 Button_warning__w2");
      detailModal.append(row1, row2, destroyBtn);
      mockDoc.body.appendChild(detailModal);

      const topCloseBtn = createEl("button", "Modal_closeButton__top");
      mockDoc.body.appendChild(topCloseBtn);

      const parsed = roller.parseDetailModalModifiersDetailed(detailModal);
      assert.equal(parsed.nonEmptyRowCount, 2);
      assert.equal(parsed.parsedCount, 1);
      assert.equal(parsed.hasUnparsedRows, true);

      const state = roller.resolveTalismanRollerState(mockDoc, roller.DEFAULT_WISHLIST_CONFIG);
      assert.equal(state.phase, "detail_unparsed");
      assert.equal(state.closeBtn, topCloseBtn, "Should prefer the last visible Modal_closeButton");

      mod.onDom(mockDoc);

      // Space MUST be hard-braked (consumed, NEVER destroys)
      const spaceEv = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(spaceEv);
      assert.equal(spaceEv.defaultPrevented, true);
      assert.equal(destroyBtn.clickCount, 0, "Space must NEVER destroy when any modifier row fails to parse");

      // K closes via the topmost close button
      const keepEv = makeKeyEvent({ code: "KeyK", key: "k" });
      mockDoc.dispatchEvent(keepEv);
      assert.equal(keepEv.defaultPrevented, true);
      assert.equal(topCloseBtn.clickCount, 1);
      assert.equal(bgCloseBtn.clickCount, 0);
    } finally {
      dispose();
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
    }
  });

  it("enforces per-modal double-craft guard in triggerConfirmCraft and cancels pending craft on triggerOpenTypePicker", async () => {
    const { mockDoc, createEl } = createMockDom();
    const prevDoc = globalThis.document;
    const prevWin = globalThis.window;
    globalThis.document = mockDoc;
    globalThis.window = mockDoc;

    const mod = roller.createTalismanRollerModule();
    const dispose = mod.init({
      gameData: { getClientData: () => null },
      i18n: { t: (zh) => zh, isZh: () => true, getLang: () => "zh", getName: () => "" },
      storage: { get: (_k, fb) => fb, set: () => {}, del: () => {} },
      addStyle: () => () => {},
    });

    try {
      const panel = createEl("div", "TalismansPanel_talismansPanel__p2");
      const bagHeader = createEl("div", "TalismansPanel_bagHeader__h2");
      const nativeOpenCraftBtn = createEl("button", "Button_button__o2");
      bagHeader.appendChild(nativeOpenCraftBtn);
      panel.appendChild(bagHeader);
      mockDoc.body.appendChild(panel);

      // Mount Craft Modal directly and test per-modal double-craft guard across >300ms RTT
      const createModal = createEl("div", "TalismansPanel_createModal__c1");
      const footer = createEl("div", "TalismansPanel_createFooter__f1");
      const confirmBtn = createEl("button", "Button_button__s1 Button_success__s2");
      footer.appendChild(confirmBtn);
      createModal.appendChild(footer);
      mockDoc.body.appendChild(createModal);
      mod.onDom(mockDoc);

      const ev1 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(ev1);
      assert.equal(confirmBtn.clickCount, 1);

      // Wait > 300ms (simulating high RTT where modal hasn't closed yet) and press Space again
      await new Promise((r) => setTimeout(r, 340));
      const ev2 = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(ev2);
      assert.equal(confirmBtn.clickCount, 1, "Same Craft Modal must never be double-crafted");

      // Remove modal and syncDom -> guard resets for next Craft Modal
      createModal.remove();
      mod.onDom(mockDoc);

      // Test triggerOpenTypePicker cancels pending craft from Space on panel
      let delayedConfirmBtn = null;
      nativeOpenCraftBtn.addEventListener("click", () => {
        if (nativeOpenCraftBtn.clickCount === 2) {
          // Second click came from Type Picker -> mount Craft Modal
          const m2 = createEl("div", "TalismansPanel_createModal__c2");
          const f2 = createEl("div", "TalismansPanel_createFooter__f2");
          delayedConfirmBtn = createEl("button", "Button_button__s3 Button_success__s4");
          f2.appendChild(delayedConfirmBtn);
          m2.appendChild(f2);
          mockDoc.body.appendChild(m2);
        }
      });

      // Press Space on panel -> schedules pollConfirm (20ms)
      const panelSpace = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(panelSpace);
      assert.equal(nativeOpenCraftBtn.clickCount, 1);

      // Immediately click "选类型" (Type Picker) button before pollConfirm fires
      const barButtons = mockDoc.querySelectorAll(".mwi-lite-talisman-bar button");
      const typeBtn = barButtons[1];
      assert.ok(typeBtn, "Expected Type Picker button in panel bar");
      typeBtn.click();
      assert.equal(nativeOpenCraftBtn.clickCount, 2);

      // Wait past pollConfirm interval -> pending craft must have been cancelled!
      await new Promise((r) => setTimeout(r, 60));
      assert.ok(delayedConfirmBtn, "Type picker should have opened Craft Modal");
      assert.equal(delayedConfirmBtn.clickCount, 0, "triggerOpenTypePicker must cancel pending auto-confirm craft");
    } finally {
      dispose();
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
    }
  });

  it("enforces UTF-8 byte cap (< 2 KB) for multi-byte CJK wishlist rules", () => {
    const cjkRules = Array.from({ length: 40 }, (_, i) => ({
      keyword: `超级无敌长中文词条名称测试规则编号${i}一二三四五六七八九十`,
      minGrade: 3,
    }));
    const normalized = roller.normalizeWishlistConfig({ globalMinGrade: 4, rules: cjkRules });
    const byteLen = roller.getUtf8ByteLength(JSON.stringify(normalized));
    assert.ok(byteLen <= roller.MAX_WISHLIST_STORAGE_BYTES, `Expected UTF-8 bytes (${byteLen}) <= ${roller.MAX_WISHLIST_STORAGE_BYTES}`);
    assert.ok(normalized.rules.length < cjkRules.length, "Expected CJK rules to be trimmed by UTF-8 byte cap");
  });
});

describe("Talisman Modifier i18n Coverage Audit & Locale-Aware Collation (v1.12.3)", () => {
  function setupMockGameEnv({ lang = "zh-CN", storeData = null, optionsResources = null } = {}) {
    const prevDoc = globalThis.document;
    const prevLs = globalThis.localStorage;
    const prevLoc = globalThis.location;

    const i18nObj = {
      language: lang,
      store: storeData ? { data: storeData } : undefined,
      options: optionsResources ? { resources: optionsResources } : undefined,
    };
    const coreNode = {
      language: lang,
      state: { initClientData: {} },
      props: { i18n: i18nObj },
    };
    const gamePageEl = {
      isConnected: true,
      __reactFiber$audit: { stateNode: coreNode, return: null },
    };

    globalThis.localStorage = { getItem: (k) => (k === "i18nextLng" ? lang : null) };
    globalThis.location = { hostname: "www.milkywayidle.com" };
    globalThis.document = {
      documentElement: { lang },
      querySelector: (sel) => (sel.includes("GamePage") ? gamePageEl : null),
    };

    return {
      i18nObj,
      coreNode,
      restore() {
        gamePageEl.isConnected = false;
        globalThis.document = prevDoc;
        globalThis.localStorage = prevLs;
        globalThis.location = prevLoc;
      },
    };
  }

  it("achieves 100% Chinese translation coverage with 0 leaked English strings across full MWI talismanModifierDetailMap", async () => {
    const env = setupMockGameEnv({ lang: "zh-CN" });
    try {
      const { i18n } = await importTsModule("src/core/i18n.ts");

      // Representative full talismanModifierDetailMap including all 19 screenshot items,
      // all skill x stat combinations, elemental/physical variants, and standalone modifiers.
      const talismanModifierDetailMap = {
        // 19 items directly observed in user screenshot
        "/talisman_modifiers/cooking_efficiency": { name: "Cooking Efficiency" },
        "/talisman_modifiers/cooking_experience": { name: "Cooking Experience" },
        "/talisman_modifiers/cooking_speed": { name: "Cooking Speed" },
        "/talisman_modifiers/crafting_efficiency": { name: "Crafting Efficiency" },
        "/talisman_modifiers/crafting_experience": { name: "Crafting Experience" },
        "/talisman_modifiers/crafting_speed": { name: "Crafting Speed" },
        "/talisman_modifiers/critical_damage": { name: "Critical Damage" },
        "/talisman_modifiers/critical_rate": { name: "Critical Rate" },
        "/talisman_modifiers/damage_taken": { name: "Damage Taken" },
        "/talisman_modifiers/defense_experience": { name: "Defense Experience" },
        "/talisman_modifiers/defensive_damage": { name: "Defensive Damage" },
        "/talisman_modifiers/echo": { name: "Echo" },
        "/talisman_modifiers/elemental_amplification": { name: "Elemental Amplification" },
        "/talisman_modifiers/elemental_penetration": { name: "Elemental Penetration" },
        "/talisman_modifiers/elemental_resistance": { name: "Elemental Resistance" },
        "/talisman_modifiers/enhancing_experience": { name: "Enhancing Experience" },
        "/talisman_modifiers/enhancing_speed": { name: "Enhancing Speed" },
        "/talisman_modifiers/epiphany": { name: "Epiphany" },
        "/talisman_modifiers/essence_find": { name: "Essence Find" },

        // Standalone combat & utility modifiers
        "/talisman_modifiers/rare_find": { name: "Rare Find" },
        "/talisman_modifiers/combat_rare_find": { name: "Combat Rare Find" },
        "/talisman_modifiers/attack_speed": { name: "Attack Speed" },
        "/talisman_modifiers/cast_speed": { name: "Cast Speed" },
        "/talisman_modifiers/life_steal": { name: "Life Steal" },
        "/talisman_modifiers/hp_regen": { name: "HP Regen" },
        "/talisman_modifiers/mp_regen": { name: "MP Regen" },
        "/talisman_modifiers/max_hp": { name: "Max HP" },
        "/talisman_modifiers/max_mp": { name: "Max MP" },
        "/talisman_modifiers/armor": { name: "Armor" },
        "/talisman_modifiers/evasion": { name: "Evasion" },
        "/talisman_modifiers/drink_concentration": { name: "Drink Concentration" },
        "/talisman_modifiers/task_speed": { name: "Task Speed" },
        "/talisman_modifiers/task_damage": { name: "Task Damage" },
        "/talisman_modifiers/wisdom": { name: "Wisdom" },
        "/talisman_modifiers/drop_quantity": { name: "Drop Quantity" },
        "/talisman_modifiers/combat_drop_quantity": { name: "Combat Drop Quantity" },
        "/talisman_modifiers/combat_drop_rate": { name: "Combat Drop Rate" },
        "/talisman_modifiers/enhancing_success": { name: "Enhancing Success" },
        "/talisman_modifiers/gourmet": { name: "Gourmet" },
        "/talisman_modifiers/artisan": { name: "Artisan" },
        "/talisman_modifiers/blessed": { name: "Blessed" },
        "/talisman_modifiers/processing": { name: "Processing" },
        "/talisman_modifiers/gathering_quantity": { name: "Gathering Quantity" },

        // Combat skill experience & style/elemental variants
        "/talisman_modifiers/stamina_experience": { name: "Stamina Experience" },
        "/talisman_modifiers/intelligence_experience": { name: "Intelligence Experience" },
        "/talisman_modifiers/attack_experience": { name: "Attack Experience" },
        "/talisman_modifiers/melee_experience": { name: "Melee Experience" },
        "/talisman_modifiers/ranged_experience": { name: "Ranged Experience" },
        "/talisman_modifiers/magic_experience": { name: "Magic Experience" },
        "/talisman_modifiers/physical_amplification": { name: "Physical Amplification" },
        "/talisman_modifiers/water_amplification": { name: "Water Amplification" },
        "/talisman_modifiers/nature_amplification": { name: "Nature Amplification" },
        "/talisman_modifiers/fire_amplification": { name: "Fire Amplification" },
        "/talisman_modifiers/physical_penetration": { name: "Physical Penetration" },
        "/talisman_modifiers/water_resistance": { name: "Water Resistance" },
        "/talisman_modifiers/nature_resistance": { name: "Nature Resistance" },
        "/talisman_modifiers/fire_resistance": { name: "Fire Resistance" },
      };

      // Add full Skill x Stat matrix for all non-combat/skilling/combat domains
      const skills = [
        "milking",
        "foraging",
        "woodcutting",
        "cheesesmithing",
        "crafting",
        "tailoring",
        "cooking",
        "brewing",
        "alchemy",
        "enhancing",
        "combat",
        "skilling",
      ];
      const stats = ["efficiency", "experience", "speed", "rare_find", "essence_find", "gathering_quantity", "level"];
      for (const sk of skills) {
        for (const st of stats) {
          const hrid = `/talisman_modifiers/${sk}_${st}`;
          if (!talismanModifierDetailMap[hrid]) {
            const title = `${sk}_${st}`
              .split("_")
              .map((w) => w[0].toUpperCase() + w.slice(1))
              .join(" ");
            talismanModifierDetailMap[hrid] = { name: title };
          }
        }
      }

      const presets = roller.getWishlistPresetOptions({ talismanModifierDetailMap }, i18n);
      assert.equal(presets.length, Object.keys(talismanModifierDetailMap).length);

      // Assert ZERO leaked English strings in Chinese mode
      const leakedEnglish = presets.filter((p) => /^[A-Za-z\s]+$/.test(p.label));
      assert.deepEqual(leakedEnglish, [], `Expected 0 leaked English strings, found: ${JSON.stringify(leakedEnglish)}`);

      // Spot-check key translations from the screenshot
      const byHrid = new Map(presets.map((p) => [p.hrid, p.label]));
      assert.equal(byHrid.get("/talisman_modifiers/cooking_efficiency"), "烹饪效率");
      assert.equal(byHrid.get("/talisman_modifiers/cooking_experience"), "烹饪经验");
      assert.equal(byHrid.get("/talisman_modifiers/cooking_speed"), "烹饪速度");
      assert.equal(byHrid.get("/talisman_modifiers/crafting_efficiency"), "制作效率");
      assert.equal(byHrid.get("/talisman_modifiers/critical_damage"), "暴击伤害");
      assert.equal(byHrid.get("/talisman_modifiers/critical_rate"), "暴击率");
      assert.equal(byHrid.get("/talisman_modifiers/damage_taken"), "受到伤害");
      assert.equal(byHrid.get("/talisman_modifiers/defense_experience"), "防御经验");
      assert.equal(byHrid.get("/talisman_modifiers/defensive_damage"), "防御伤害");
      assert.equal(byHrid.get("/talisman_modifiers/echo"), "回响");
      assert.equal(byHrid.get("/talisman_modifiers/enhancing_experience"), "强化经验");
      assert.equal(byHrid.get("/talisman_modifiers/enhancing_speed"), "强化速度");
      assert.equal(byHrid.get("/talisman_modifiers/epiphany"), "顿悟");
      assert.equal(byHrid.get("/talisman_modifiers/essence_find"), "精华发现");
      assert.equal(byHrid.get("/talisman_modifiers/combat_rare_find"), "战斗稀有发现");
      assert.equal(byHrid.get("/talisman_modifiers/elemental_amplification"), "元素增幅");
      assert.equal(byHrid.get("/talisman_modifiers/elemental_penetration"), "元素穿透");
      assert.equal(byHrid.get("/talisman_modifiers/elemental_resistance"), "元素抗性");
      assert.equal(byHrid.get("/talisman_modifiers/hp_regen"), "生命回复");
      assert.equal(byHrid.get("/talisman_modifiers/mp_regen"), "魔法回复");
      assert.equal(byHrid.get("/talisman_modifiers/max_hp"), "最大生命");
      assert.equal(byHrid.get("/talisman_modifiers/max_mp"), "最大魔法");
      assert.equal(byHrid.get("/talisman_modifiers/drink_concentration"), "饮品浓度");
      assert.equal(byHrid.get("/talisman_modifiers/water_amplification"), "水系增幅");
    } finally {
      env.restore();
    }
  });

  it("respects BCP 47 locale negotiation and host i18next namespace fallback precedence", async () => {
    const env = setupMockGameEnv({
      lang: "zh-Hans-CN",
      storeData: {
        "zh-Hans": {
          translation: {
            talismanModifierNames: {
              "/talisman_modifiers/echo": "宿主回响",
            },
            buffTypeNames: {
              "/buff_types/epiphany": "宿主顿悟",
              "/buff_types/efficiency": "宿主效率",
            },
            combatStatNames: {
              criticalRate: "宿主暴击率",
            },
            skillNames: {
              "/skills/cooking": "宿主烹饪",
            },
          },
        },
      },
      optionsResources: {
        zh: {
          translation: {
            noncombatStatNames: {
              drinkConcentration: "宿主饮品浓度",
            },
          },
        },
      },
    });
    try {
      const { i18n } = await importTsModule("src/core/i18n.ts");

      // 1. talismanModifierNames has highest precedence (via BCP 47 zh-Hans-CN -> zh-Hans)
      assert.equal(
        i18n.getTalismanModifierName("/talisman_modifiers/echo", {
          name: "Echo",
          buffTypeHrid: "/buff_types/epiphany",
        }),
        "宿主回响"
      );

      // 2. buffTypeNames takes precedence over static fallback
      assert.equal(
        i18n.getTalismanModifierName("/talisman_modifiers/epiphany", {
          name: "Epiphany",
          buffTypeHrid: "/buff_types/epiphany",
        }),
        "宿主顿悟"
      );

      // 3. combatStatNames / noncombatStatNames fallback (including options.resources under "zh")
      assert.equal(
        i18n.getTalismanModifierName("/talisman_modifiers/critical_rate", { name: "Critical Rate" }),
        "宿主暴击率"
      );
      assert.equal(
        i18n.getTalismanModifierName("/talisman_modifiers/drink_concentration", { name: "Drink Concentration" }),
        "宿主饮品浓度"
      );

      // 4. Composite interpolation uses host skillNames + host buffTypeNames and does NOT drop skill prefix
      //    when detail.buffTypeHrid is the generic suffix "/buff_types/efficiency"
      assert.equal(
        i18n.getTalismanModifierName("/talisman_modifiers/cooking_efficiency", {
          name: "Cooking Efficiency",
          actionTypeHrid: "/action_types/cooking",
          buffTypeHrid: "/buff_types/efficiency",
        }),
        "宿主烹饪宿主效率"
      );

      // 5. Static ZH fallback when host omits the namespace completely
      assert.equal(
        i18n.getTalismanModifierName("/talisman_modifiers/life_steal", { name: "Life Steal" }),
        "生命偷取"
      );
    } finally {
      env.restore();
    }
  });

  it("sorts getWishlistPresetOptions using locale-aware Intl.Collator (zh-CN and en)", async () => {
    const detailMap = {
      "/talisman_modifiers/elemental_resistance": { name: "Elemental Resistance" },
      "/talisman_modifiers/cooking_speed": { name: "Cooking Speed" },
      "/talisman_modifiers/critical_rate": { name: "Critical Rate" },
      "/talisman_modifiers/echo": { name: "Echo" },
      "/talisman_modifiers/epiphany": { name: "Epiphany" },
      "/talisman_modifiers/damage_taken": { name: "Damage Taken" },
    };

    const zhEnv = setupMockGameEnv({ lang: "zh-CN" });
    try {
      const { i18n } = await importTsModule("src/core/i18n.ts");
      const zhPresets = roller.getWishlistPresetOptions({ talismanModifierDetailMap: detailMap }, i18n);
      const zhLabels = zhPresets.map((p) => p.label);
      const expectedZh = [...zhLabels].sort(new Intl.Collator("zh-CN", { numeric: true, sensitivity: "base" }).compare);
      assert.deepEqual(zhLabels, expectedZh);
      // Verify Chinese labels are sorted by zh-CN collation (暴击率 before 顿悟 before 回响 before 烹饪速度 before 受到伤害 before 元素抗性)
      assert.deepEqual(zhLabels, ["暴击率", "顿悟", "回响", "烹饪速度", "受到伤害", "元素抗性"]);
    } finally {
      zhEnv.restore();
    }

    const enEnv = setupMockGameEnv({ lang: "en-US" });
    try {
      const { i18n } = await importTsModule("src/core/i18n.ts");
      const enPresets = roller.getWishlistPresetOptions({ talismanModifierDetailMap: detailMap }, i18n);
      const enLabels = enPresets.map((p) => p.label);
      const expectedEn = [...enLabels].sort(new Intl.Collator("en", { numeric: true, sensitivity: "base" }).compare);
      assert.deepEqual(enLabels, expectedEn);
      assert.deepEqual(enLabels, [
        "Cooking Speed",
        "Critical Rate",
        "Damage Taken",
        "Echo",
        "Elemental Resistance",
        "Epiphany",
      ]);
    } finally {
      enEnv.restore();
    }
  });

  it("matches rules bidirectionally across Chinese and English for both composite and standalone modifiers", () => {
    const enRuleCfg = roller.normalizeWishlistConfig({
      globalMinGrade: 0,
      rules: [
        { keyword: "Cooking Speed", minGrade: 3 },
        { keyword: "Epiphany", minGrade: 2 },
        { keyword: "Damage Taken", minGrade: 3 },
      ],
    });
    const zhRuleCfg = roller.normalizeWishlistConfig({
      globalMinGrade: 0,
      rules: [
        { keyword: "烹饪速度", minGrade: 3 },
        { keyword: "顿悟", minGrade: 2 },
        { keyword: "受到伤害", minGrade: 3 },
      ],
    });

    // English saved rule matches Chinese DOM label and English DOM label
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("烹饪速度 [G3]", "+4%")], enRuleCfg).matched,
      true
    );
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("Cooking Speed [G3]", "+4%")], enRuleCfg).matched,
      true
    );
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("顿悟 [G2]", "+1%")], enRuleCfg).matched,
      true
    );
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("受到伤害 [G3]", "-2%")], enRuleCfg).matched,
      true
    );

    // Chinese saved rule matches English DOM label and Chinese DOM label
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("Cooking Speed [G3]", "+4%")], zhRuleCfg).matched,
      true
    );
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("烹饪速度 [G3]", "+4%")], zhRuleCfg).matched,
      true
    );
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("Epiphany [G2]", "+1%")], zhRuleCfg).matched,
      true
    );
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("Damage Taken [G3]", "-2%")], zhRuleCfg).matched,
      true
    );
  });
});
