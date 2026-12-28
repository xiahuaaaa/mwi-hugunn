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
});
