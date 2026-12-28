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
            if (!(attr in el.attributes) || String(el.attributes[attr]) !== val) return false;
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
      focusCount: 0,
      blurCount: 0,
      get classList() {
        const self = this;
        return {
          add(...classes) {
            const parts = (self.className || "").split(/\s+/).filter(Boolean);
            for (const c of classes) {
              if (c && !parts.includes(c)) parts.push(c);
            }
            self.className = parts.join(" ");
          },
          remove(...classes) {
            const parts = (self.className || "").split(/\s+/).filter((p) => p && !classes.includes(p));
            self.className = parts.join(" ");
          },
          contains(c) {
            return (self.className || "").split(/\s+/).includes(c);
          },
        };
      },
      focus() {
        this.focusCount += 1;
        mockDoc.activeElement = this;
      },
      blur() {
        this.blurCount += 1;
        if (mockDoc.activeElement === this) {
          mockDoc.activeElement = mockDoc.body;
        }
      },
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
    assert.equal(normalized.globalMinGrade, 6);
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

  it("enforces native auto-focus routing, Space/Enter passthrough, hard-brake on match/unparsed/loading, K to keep, Button_disabled/input/repeat guards, and banner clearance", async () => {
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
      // Verify non-collapsing CSS and safe right clearance from Modal_closeButton (×)
      assert.match(registeredCss, /\.mwi-lite-talisman-bar\s*\{[^}]*flex:\s*0\s+0\s+auto/);
      assert.match(registeredCss, /\.mwi-lite-talisman-banner\s*\{[^}]*flex:\s*0\s+0\s+auto/);
      assert.match(registeredCss, /\.mwi-lite-talisman-banner\s*\{[^}]*margin-right:\s*30px/);
      assert.match(registeredCss, /\.mwi-lite-talisman-banner\s*\{[^}]*width:\s*calc\(100%\s*-\s*30px\)/);
      assert.match(registeredCss, /\.mwi-lite-tr-focus-target/);

      // 1. Panel state: auto-focuses openCraftBtn and passes Space/Enter through natively
      const panel = createEl("div", "TalismansPanel_talismansPanel__abc");
      const bagHeader = createEl("div", "TalismansPanel_bagHeader__def");
      const heading = createEl("div", "TalismansPanel_sectionHeading__ghi");
      heading.textContent = "符石（4/60）";
      const nativeOpenCraftBtn = createEl("button", "Button_button__111");
      nativeOpenCraftBtn.textContent = "制作";
      bagHeader.append(heading, nativeOpenCraftBtn);
      panel.appendChild(bagHeader);
      mockDoc.body.appendChild(panel);

      mod.onDom(mockDoc);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-talisman-bar").length, 1);
      assert.equal(mockDoc.querySelector(".mwi-lite-talisman-bar").getAttribute("data-mwi-lite"), "1");
      assert.equal(mockDoc.activeElement, nativeOpenCraftBtn, "Panel phase must auto-focus native openCraftBtn");
      assert.equal(nativeOpenCraftBtn.classList.contains("mwi-lite-tr-focus-target"), true);

      // Input focus guard: Space must NOT fire when an <input> is focused
      const textInput = createEl("input");
      mockDoc.activeElement = textInput;
      const ignoredEv = makeKeyEvent({ code: "Space", key: " ", target: textInput });
      mockDoc.dispatchEvent(ignoredEv);
      assert.equal(ignoredEv.defaultPrevented, false);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);

      // Key repeat guard: holding Space must be blocked so it never auto-loops
      mockDoc.activeElement = nativeOpenCraftBtn;
      const repeatEv = makeKeyEvent({ code: "Space", key: " ", repeat: true, target: nativeOpenCraftBtn });
      mockDoc.dispatchEvent(repeatEv);
      assert.equal(repeatEv.defaultPrevented, true, "Key repeat must be blocked to prevent auto-looping");
      assert.equal(nativeOpenCraftBtn.clickCount, 0);

      // Modifier key guard: Ctrl+Space must NOT fire
      const ctrlEv = makeKeyEvent({ code: "Space", key: " ", ctrlKey: true, target: nativeOpenCraftBtn });
      mockDoc.dispatchEvent(ctrlEv);
      assert.equal(nativeOpenCraftBtn.clickCount, 0);

      // Native passthrough on Panel when openCraftBtn is focused: defaultPrevented === false!
      const panelSpaceEv = makeKeyEvent({ code: "Space", key: " ", target: nativeOpenCraftBtn });
      mockDoc.dispatchEvent(panelSpaceEv);
      assert.equal(panelSpaceEv.defaultPrevented, false, "Space on focused openCraftBtn must pass through natively");
      const panelEnterEv = makeKeyEvent({ code: "Enter", key: "Enter", target: nativeOpenCraftBtn });
      mockDoc.dispatchEvent(panelEnterEv);
      assert.equal(panelEnterEv.defaultPrevented, false, "Enter on focused openCraftBtn must pass through natively");

      // When focus drifted to body on Panel, Space focuses & opens Craft Modal (pure client UI)
      mockDoc.activeElement = mockDoc.body;
      const panelDriftEv = makeKeyEvent({ code: "Space", key: " ", target: mockDoc.body });
      mockDoc.dispatchEvent(panelDriftEv);
      assert.equal(panelDriftEv.defaultPrevented, true);
      assert.equal(mockDoc.activeElement, nativeOpenCraftBtn);
      assert.equal(nativeOpenCraftBtn.clickCount, 1);

      // 2. Create Modal: auto-focuses confirmCraftBtn, skips when type dropdown has focus, native Space/Enter passthrough
      const createModal = createEl("div", "TalismansPanel_createModal__m1");
      const createType = createEl("div", "TalismansPanel_createType__t1");
      const typeCombobox = createEl("div", "Dropdown_dropdown__d1");
      typeCombobox.setAttribute("role", "combobox");
      createType.appendChild(typeCombobox);
      const footer = createEl("div", "TalismansPanel_createFooter__f1");
      const nativeConfirmBtn = createEl("button", "Button_button__222 Button_success__333");
      footer.appendChild(nativeConfirmBtn);
      createModal.append(createType, footer);
      mockDoc.body.appendChild(createModal);

      mod.onDom(mockDoc);
      assert.equal(mockDoc.activeElement, nativeConfirmBtn, "create_modal must auto-focus confirmCraftBtn");
      assert.equal(nativeConfirmBtn.classList.contains("mwi-lite-tr-focus-target"), true);
      assert.equal(nativeOpenCraftBtn.classList.contains("mwi-lite-tr-focus-target"), false);

      // If user focuses the type combobox, syncDom must NOT steal focus away from it
      typeCombobox.focus();
      mod.onDom(mockDoc);
      assert.equal(mockDoc.activeElement, typeCombobox, "Must NOT steal focus from type selector combobox");
      const typeSpaceEv = makeKeyEvent({ code: "Space", key: " ", target: typeCombobox });
      mockDoc.dispatchEvent(typeSpaceEv);
      assert.equal(typeSpaceEv.defaultPrevented, false, "Space in type combobox must pass through to dropdown");

      // Return focus to confirmCraftBtn -> Space passes through natively (defaultPrevented === false, 0 synthetic clicks)
      nativeConfirmBtn.focus();
      const craftSpaceEv = makeKeyEvent({ code: "Space", key: " ", target: nativeConfirmBtn });
      mockDoc.dispatchEvent(craftSpaceEv);
      assert.equal(craftSpaceEv.defaultPrevented, false, "First Space on focused confirmCraftBtn must pass through natively");
      assert.equal(nativeConfirmBtn.clickCount, 0, "Must NEVER call synthetic confirmCraftBtn.click()");

      // Second rapid Space / Enter on same Craft Modal MUST be blocked (per-modal double-craft guard)
      const craftDoubleSpace = makeKeyEvent({ code: "Space", key: " ", target: nativeConfirmBtn });
      mockDoc.dispatchEvent(craftDoubleSpace);
      assert.equal(craftDoubleSpace.defaultPrevented, true, "Second Space on same Craft Modal must be blocked");
      const craftDoubleEnter = makeKeyEvent({ code: "Enter", key: "Enter", target: nativeConfirmBtn });
      mockDoc.dispatchEvent(craftDoubleEnter);
      assert.equal(craftDoubleEnter.defaultPrevented, true, "Second Enter on same Craft Modal must be blocked");

      // Clean up createModal & wait for short action lock to expire
      createModal.remove();
      mod.onDom(mockDoc);
      await new Promise((r) => setTimeout(r, 320));

      // 3. Detail Modal — Wishlist MATCH (HARD BRAKE!)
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

      // Simulate focus accidentally landing on destroyBtn before onDom runs
      matchDestroyBtn.focus();
      mod.onDom(mockDoc);
      const matchBanner = matchModal.querySelector(".mwi-lite-talisman-banner");
      assert.ok(matchBanner, "Expected banner in detail modal");
      assert.ok(matchBanner.className.includes("is-match"));
      assert.ok(matchDestroyBtn.blurCount >= 1, "detail_match must immediately blur destroyBtn");
      assert.notEqual(mockDoc.activeElement, matchDestroyBtn, "detail_match must move focus away from destroyBtn");
      const matchKeepBtn = matchModal.querySelector(".mwi-lite-tr-keep-btn");
      assert.equal(mockDoc.activeElement, matchKeepBtn, "detail_match should focus green Keep button");
      assert.equal(matchDestroyBtn.classList.contains("mwi-lite-tr-focus-target"), false);

      // Pressing BOTH Space and Enter on Wishlist Match MUST be strictly blocked!
      const blockedSpaceEv = makeKeyEvent({ code: "Space", key: " ", target: matchKeepBtn });
      mockDoc.dispatchEvent(blockedSpaceEv);
      assert.equal(blockedSpaceEv.defaultPrevented, true, "Space MUST be blocked on wishlist match");
      assert.equal(blockedSpaceEv.propagationStopped, true);

      const blockedEnterEv = makeKeyEvent({ code: "Enter", key: "Enter", target: matchKeepBtn });
      mockDoc.dispatchEvent(blockedEnterEv);
      assert.equal(blockedEnterEv.defaultPrevented, true, "Enter MUST be blocked on wishlist match");
      assert.equal(blockedEnterEv.propagationStopped, true);
      assert.equal(matchDestroyBtn.clickCount, 0, "Space/Enter MUST NEVER destroy a wishlist match");

      // Even if destroyBtn somehow got focused again right before Enter, onKeyDown blurs it and blocks Enter!
      matchDestroyBtn.focus();
      const emergencyEnter = makeKeyEvent({ code: "Enter", key: "Enter", target: matchDestroyBtn });
      mockDoc.dispatchEvent(emergencyEnter);
      assert.equal(emergencyEnter.defaultPrevented, true);
      assert.notEqual(mockDoc.activeElement, matchDestroyBtn);

      // Pressing K on Wishlist Match closes the modal (0 server actions)
      const keepKeyEv = makeKeyEvent({ code: "KeyK", key: "k" });
      mockDoc.dispatchEvent(keepKeyEv);
      assert.equal(keepKeyEv.defaultPrevented, true);
      assert.equal(matchCloseBtn.clickCount, 1);
      assert.equal(matchDestroyBtn.clickCount, 0);

      matchModalWrap.remove();
      mod.onDom(mockDoc);

      // 4. Detail Modal — Loading (HARD BRAKE!)
      const loadingModal = createEl("div", "TalismanModal_talismanModal__loading");
      const loadingDestroyBtn = createEl("button", "Button_button__ld1 Button_warning__ld2");
      const loadingCloseBtn = createEl("button", "Modal_closeButton__ldc");
      loadingModal.append(loadingDestroyBtn, loadingCloseBtn);
      mockDoc.body.appendChild(loadingModal);

      loadingDestroyBtn.focus();
      mod.onDom(mockDoc);
      assert.notEqual(mockDoc.activeElement, loadingDestroyBtn, "detail_loading must blur destroyBtn");
      assert.equal(mockDoc.activeElement, loadingCloseBtn, "detail_loading should focus closeBtn");
      const loadingSpace = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(loadingSpace);
      assert.equal(loadingSpace.defaultPrevented, true);
      const loadingEnter = makeKeyEvent({ code: "Enter", key: "Enter" });
      mockDoc.dispatchEvent(loadingEnter);
      assert.equal(loadingEnter.defaultPrevented, true);
      loadingModal.remove();
      mod.onDom(mockDoc);

      // 5. Detail Modal — Junk with Button_disabled guard
      const disabledModal = createEl("div", "TalismanModal_talismanModal__det2");
      const junkRow1 = createEl("div", "TalismanModal_modifierRow__r2");
      const junkLbl1 = createEl("span", "TalismanModal_modifierLabel__l2");
      junkLbl1.textContent = "暴击率[G1]";
      junkRow1.appendChild(junkLbl1);
      const disabledDestroyBtn = createEl("button", "Button_button__d1 Button_warning__d2 Button_disabled__d3");
      disabledModal.append(junkRow1, disabledDestroyBtn);
      mockDoc.body.appendChild(disabledModal);

      mockDoc.activeElement = mockDoc.body;
      mod.onDom(mockDoc);
      assert.notEqual(mockDoc.activeElement, disabledDestroyBtn, "Must not focus Button_disabled destroy button");
      const disabledSpaceEv = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(disabledSpaceEv);
      assert.equal(disabledSpaceEv.defaultPrevented, true);
      assert.equal(disabledDestroyBtn.clickCount, 0);
      disabledModal.remove();
      mod.onDom(mockDoc);

      // 6. Detail Modal — Junk enabled -> auto-focuses destroyBtn, native Space/Enter passthrough ONCE, 2nd blocked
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
      assert.equal(mockDoc.activeElement, enabledDestroyBtn, "detail_junk must auto-focus destroyBtn");
      assert.equal(enabledDestroyBtn.classList.contains("mwi-lite-tr-focus-target"), true);

      // First Space passes through natively (defaultPrevented === false, 0 synthetic clicks)
      const junkSpace1 = makeKeyEvent({ code: "Space", key: " ", target: enabledDestroyBtn });
      mockDoc.dispatchEvent(junkSpace1);
      assert.equal(junkSpace1.defaultPrevented, false, "First Space on focused destroyBtn must pass through natively");
      assert.equal(enabledDestroyBtn.clickCount, 0, "Must NEVER call synthetic destroyBtn.click()");

      // Second Space/Enter on same modal instance must be blocked!
      await new Promise((r) => setTimeout(r, 380));
      const junkSpace2 = makeKeyEvent({ code: "Space", key: " ", target: enabledDestroyBtn });
      mockDoc.dispatchEvent(junkSpace2);
      assert.equal(junkSpace2.defaultPrevented, true, "Second Space on same junk modal must be blocked");
      const junkEnter2 = makeKeyEvent({ code: "Enter", key: "Enter", target: enabledDestroyBtn });
      mockDoc.dispatchEvent(junkEnter2);
      assert.equal(junkEnter2.defaultPrevented, true, "Second Enter on same junk modal must be blocked");

      // 7. Dispose must cleanly remove styles, keydown listener, focus highlight, bars, and banners
      dispose();
      assert.equal(styleRemoved, true);
      assert.equal(mockDoc.listenerCount("keydown"), 0);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-talisman-bar").length, 0);
      assert.equal(mockDoc.querySelectorAll(".mwi-lite-talisman-banner").length, 0);
      assert.equal(enabledDestroyBtn.classList.contains("mwi-lite-tr-focus-target"), false);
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

      destroyBtn.focus();
      mod.onDom(mockDoc);
      assert.ok(destroyBtn.blurCount >= 1, "detail_unparsed must blur destroyBtn");
      assert.notEqual(mockDoc.activeElement, destroyBtn);

      // BOTH Space and Enter MUST be hard-braked (consumed, NEVER destroys)
      const spaceEv = makeKeyEvent({ code: "Space", key: " " });
      mockDoc.dispatchEvent(spaceEv);
      assert.equal(spaceEv.defaultPrevented, true);
      assert.equal(destroyBtn.clickCount, 0, "Space must NEVER destroy when any modifier row fails to parse");

      const enterEv = makeKeyEvent({ code: "Enter", key: "Enter" });
      mockDoc.dispatchEvent(enterEv);
      assert.equal(enterEv.defaultPrevented, true);
      assert.equal(destroyBtn.clickCount, 0, "Enter must NEVER destroy when any modifier row fails to parse");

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

  it("supports Enter native passthrough on confirmCraftBtn/destroyBtn and recovers focus when drifted", async () => {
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
      // 1. Create Modal: Enter passes through natively when confirmCraftBtn is focused, and 2nd Enter is blocked
      const createModal = createEl("div", "TalismansPanel_createModal__c1");
      const footer = createEl("div", "TalismansPanel_createFooter__f1");
      const confirmBtn = createEl("button", "Button_button__s1 Button_success__s2");
      footer.appendChild(confirmBtn);
      createModal.appendChild(footer);
      mockDoc.body.appendChild(createModal);
      mod.onDom(mockDoc);
      assert.equal(mockDoc.activeElement, confirmBtn);

      // If focus drifted to body, Space focuses confirmBtn and prevents scroll
      mockDoc.activeElement = mockDoc.body;
      const driftSpace = makeKeyEvent({ code: "Space", key: " ", target: mockDoc.body });
      mockDoc.dispatchEvent(driftSpace);
      assert.equal(driftSpace.defaultPrevented, true);
      assert.equal(mockDoc.activeElement, confirmBtn);

      // Now Enter passes through natively (defaultPrevented === false)
      const enterEv1 = makeKeyEvent({ code: "Enter", key: "Enter", target: confirmBtn });
      mockDoc.dispatchEvent(enterEv1);
      assert.equal(enterEv1.defaultPrevented, false);

      // Wait > 300ms (simulating high RTT where modal hasn't closed yet) and press Enter again -> blocked
      await new Promise((r) => setTimeout(r, 340));
      const enterEv2 = makeKeyEvent({ code: "Enter", key: "Enter", target: confirmBtn });
      mockDoc.dispatchEvent(enterEv2);
      assert.equal(enterEv2.defaultPrevented, true, "Same Craft Modal must never allow a second Enter craft");

      createModal.remove();
      mod.onDom(mockDoc);

      // 2. Detail Junk: Enter passes through natively when destroyBtn is focused
      const junkModal = createEl("div", "TalismanModal_talismanModal__j1");
      const row = createEl("div", "TalismanModal_modifierRow__r1");
      const lbl = createEl("span", "TalismanModal_modifierLabel__l1");
      lbl.textContent = "护甲 [G1]";
      row.appendChild(lbl);
      const destroyBtn = createEl("button", "Button_button__w1 Button_warning__w2");
      junkModal.append(row, destroyBtn);
      mockDoc.body.appendChild(junkModal);
      mod.onDom(mockDoc);
      assert.equal(mockDoc.activeElement, destroyBtn);

      const destroyEnter1 = makeKeyEvent({ code: "Enter", key: "Enter", target: destroyBtn });
      mockDoc.dispatchEvent(destroyEnter1);
      assert.equal(destroyEnter1.defaultPrevented, false, "First Enter on focused destroyBtn must pass through natively");

      const destroyEnter2 = makeKeyEvent({ code: "Enter", key: "Enter", target: destroyBtn });
      mockDoc.dispatchEvent(destroyEnter2);
      assert.equal(destroyEnter2.defaultPrevented, true, "Second Enter on same junk modal must be blocked");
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
      assert.equal(byHrid.get("/talisman_modifiers/damage_taken"), "承受伤害");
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
      assert.equal(byHrid.get("/talisman_modifiers/hp_regen"), "生命恢复");
      assert.equal(byHrid.get("/talisman_modifiers/mp_regen"), "法力恢复");
      assert.equal(byHrid.get("/talisman_modifiers/max_hp"), "最大HP");
      assert.equal(byHrid.get("/talisman_modifiers/max_mp"), "最大MP");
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
      // Verify Chinese labels are sorted by zh-CN collation (暴击率 before 承受伤害 before 顿悟 before 回响 before 烹饪速度 before 元素抗性)
      assert.deepEqual(zhLabels, ["暴击率", "承受伤害", "顿悟", "回响", "烹饪速度", "元素抗性"]);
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

  it("resolves all 88 official MWI Game Guide talisman modifiers verbatim (ZH/EN) with 0 leaks and bidirectional matching (v1.12.4)", async () => {
    const OFFICIAL_88_MODIFIERS = [
      // Combat Modifiers (48)
      ["Auto Attack Damage", "自动攻击伤害"],
      ["Ability Damage", "技能伤害"],
      ["Attack Speed", "攻击速度"],
      ["Cast Speed", "施法速度"],
      ["Ability Haste", "技能急速"],
      ["Critical Rate", "暴击率"],
      ["Critical Damage", "暴击伤害"],
      ["Melee Accuracy", "近战精准度"],
      ["Ranged Accuracy", "远程精准度"],
      ["Magic Accuracy", "魔法精准度"],
      ["Melee Damage", "近战伤害"],
      ["Ranged Damage", "远程伤害"],
      ["Magic Damage", "魔法伤害"],
      ["Defensive Damage", "防御伤害"],
      ["Physical Amplify", "物理增幅"],
      ["Elemental Amplify", "元素增幅"],
      ["Healing Amplify", "治疗增幅"],
      ["Armor Penetration", "护甲穿透"],
      ["Elemental Penetration", "元素穿透"],
      ["Thorns", "荆棘"],
      ["Max Hitpoints", "最大HP"],
      ["Max Manapoints", "最大MP"],
      ["Melee Evasion", "近战闪避"],
      ["Ranged Evasion", "远程闪避"],
      ["Magic Evasion", "魔法闪避"],
      ["Armor", "护甲"],
      ["Elemental Resistance", "元素抗性"],
      ["Damage Taken", "承受伤害"],
      ["Tenacity", "韧性"],
      ["Threat", "威胁"],
      ["HP Regen", "生命恢复"],
      ["MP Regen", "法力恢复"],
      ["Combat Drop Rate", "战斗掉落率"],
      ["Combat Rare Find", "战斗稀有发现"],
      ["Combat Experience", "战斗经验"],
      ["Stamina Experience", "耐力经验"],
      ["Intelligence Experience", "智力经验"],
      ["Attack Experience", "攻击经验"],
      ["Defense Experience", "防御经验"],
      ["Melee Experience", "近战经验"],
      ["Ranged Experience", "远程经验"],
      ["Magic Experience", "魔法经验"],
      ["Smite", "制裁"],
      ["Overkill", "过量伤害"],
      ["Echo", "回响"],
      ["Shatter", "破甲"],
      ["Fortify", "坚守"],
      ["Consistency", "稳定"],

      // Skilling Modifiers (40)
      ["Skilling Speed", "专业速度"],
      ["Milking Speed", "挤奶速度"],
      ["Foraging Speed", "采摘速度"],
      ["Woodcutting Speed", "伐木速度"],
      ["Cheesesmithing Speed", "奶酪锻造速度"],
      ["Crafting Speed", "制作速度"],
      ["Tailoring Speed", "缝纫速度"],
      ["Cooking Speed", "烹饪速度"],
      ["Brewing Speed", "冲泡速度"],
      ["Alchemy Speed", "炼金速度"],
      ["Enhancing Speed", "强化速度"],
      ["Skilling Efficiency", "专业效率"],
      ["Milking Efficiency", "挤奶效率"],
      ["Foraging Efficiency", "采摘效率"],
      ["Woodcutting Efficiency", "伐木效率"],
      ["Cheesesmithing Efficiency", "奶酪锻造效率"],
      ["Crafting Efficiency", "制作效率"],
      ["Tailoring Efficiency", "缝纫效率"],
      ["Cooking Efficiency", "烹饪效率"],
      ["Brewing Efficiency", "冲泡效率"],
      ["Alchemy Efficiency", "炼金效率"],
      ["Skilling Experience", "专业经验"],
      ["Milking Experience", "挤奶经验"],
      ["Foraging Experience", "采摘经验"],
      ["Woodcutting Experience", "伐木经验"],
      ["Cheesesmithing Experience", "奶酪锻造经验"],
      ["Crafting Experience", "制作经验"],
      ["Tailoring Experience", "缝纫经验"],
      ["Cooking Experience", "烹饪经验"],
      ["Brewing Experience", "冲泡经验"],
      ["Alchemy Experience", "炼金经验"],
      ["Enhancing Experience", "强化经验"],
      ["Skilling Rare Find", "专业稀有发现"],
      ["Skilling Essence Find", "专业精华发现"],
      ["Skilling Challenge Success", "专业挑战成功率"],
      ["Abundance", "丰饶"],
      ["Prosperity", "招财"],
      ["Invigoration", "振奋"],
      ["Conservation", "节用"],
      ["Epiphany", "顿悟"],
    ];

    assert.equal(OFFICIAL_88_MODIFIERS.length, 88, "Official table must have exactly 88 modifiers");

    const env = setupMockGameEnv({ lang: "zh-CN" });
    try {
      const { i18n } = await importTsModule("src/core/i18n.ts");

      for (const [enName, expectedZh] of OFFICIAL_88_MODIFIERS) {
        const slug = enName.toLowerCase().replace(/\s+/g, "_");
        const hrid = `/talisman_modifiers/${slug}`;

        // 1. Resolve via HRID slug (even without detail.name)
        const bySlug = i18n.getTalismanModifierName(hrid, {});
        assert.equal(bySlug, expectedZh, `Slug lookup mismatch for ${hrid}`);
        assert.equal(/^[A-Za-z\s]+$/.test(bySlug), false, `English leak for ${hrid}: ${bySlug}`);

        // 2. Resolve via detail.name lookup (even with opaque/non-standard HRID)
        const byDetailName = i18n.getTalismanModifierName("/talisman_modifiers/custom_opaque_id", { name: enName });
        assert.equal(byDetailName, expectedZh, `detail.name lookup mismatch for "${enName}"`);

        // 3. Bidirectional EN -> ZH and ZH -> EN wishlist matching
        const enRule = roller.normalizeWishlistConfig({
          globalMinGrade: 0,
          rules: [{ keyword: enName, minGrade: 3 }],
        });
        const zhRule = roller.normalizeWishlistConfig({
          globalMinGrade: 0,
          rules: [{ keyword: expectedZh, minGrade: 3 }],
        });
        assert.equal(
          roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow(`${expectedZh} [G3]`, "+5%")], enRule).matched,
          true,
          `EN rule "${enName}" must match ZH label "${expectedZh} [G3]"`
        );
        assert.equal(
          roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow(`${enName} [G3]`, "+5%")], zhRule).matched,
          true,
          `ZH rule "${expectedZh}" must match EN label "${enName} [G3]"`
        );
      }

      // 4. Variant HRID slugs (e.g. life_regen vs hp_regen, max_hp vs max_hitpoints)
      assert.equal(i18n.getTalismanModifierName("/talisman_modifiers/life_regen", { name: "HP Regen" }), "生命恢复");
      assert.equal(i18n.getTalismanModifierName("/talisman_modifiers/max_hp", { name: "Max Hitpoints" }), "最大HP");
      assert.equal(i18n.getTalismanModifierName("/talisman_modifiers/max_mp", { name: "Max Manapoints" }), "最大MP");
      assert.equal(i18n.getTalismanModifierName("/talisman_modifiers/physical_amplification", {}), "物理增幅");

      // 5. Legacy saved ZH user rules still match official ZH & EN labels
      const legacyPairs = [
        ["受到伤害", "承受伤害", "Damage Taken"],
        ["HP恢复", "生命恢复", "HP Regen"],
        ["生命回复", "生命恢复", "HP Regen"],
        ["MP恢复", "法力恢复", "MP Regen"],
        ["魔法回复", "法力恢复", "MP Regen"],
        ["最大生命", "最大HP", "Max Hitpoints"],
        ["最大魔法", "最大MP", "Max Manapoints"],
        ["普攻伤害", "自动攻击伤害", "Auto Attack Damage"],
        ["战斗掉率", "战斗掉落率", "Combat Drop Rate"],
        ["生活速度", "专业速度", "Skilling Speed"],
        ["近战命中", "近战精准度", "Melee Accuracy"],
      ];
      for (const [legacyZh, officialZh, officialEn] of legacyPairs) {
        const legacyCfg = roller.normalizeWishlistConfig({
          globalMinGrade: 0,
          rules: [{ keyword: legacyZh, minGrade: 3 }],
        });
        assert.equal(
          roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow(`${officialZh} [G3]`, "+1%")], legacyCfg).matched,
          true,
          `Legacy rule "${legacyZh}" must match official ZH "${officialZh}"`
        );
        assert.equal(
          roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow(`${officialEn} [G3]`, "+1%")], legacyCfg).matched,
          true,
          `Legacy rule "${legacyZh}" must match official EN "${officialEn}"`
        );
      }
    } finally {
      env.restore();
    }
  });

  it("supports G1-G6 grade clamping, UI selectors, and strips leading ✦ prefix for special modifiers (v1.12.4)", () => {
    // 1. Parse G6 & special leading ✦ prefix
    const parsedZh = roller.parseTalismanModifierRow("✦ 制裁 [G6]", "+12%");
    assert.deepEqual(parsedZh, {
      rawLabel: "✦ 制裁 [G6]",
      name: "制裁",
      grade: 6,
      valueText: "+12%",
    });
    const parsedEn = roller.parseTalismanModifierRow("✦ Smite [G3]", "+6%");
    assert.deepEqual(parsedEn, {
      rawLabel: "✦ Smite [G3]",
      name: "Smite",
      grade: 3,
      valueText: "+6%",
    });

    // 2. Clamp grade allows G1..G6 (and 0 for globalMinGrade Off)
    const cfgG6 = roller.normalizeWishlistConfig({
      globalMinGrade: 6,
      rules: [
        { keyword: "制裁", minGrade: 6 },
        { keyword: "过量伤害", minGrade: 99 },
      ],
    });
    assert.equal(cfgG6.globalMinGrade, 6);
    assert.equal(cfgG6.rules[0].minGrade, 6);
    assert.equal(cfgG6.rules[1].minGrade, 6);

    // 3. Matching ✦ 制裁 [G6] against rule 制裁 >= G6 and ✦ 制裁 [G3] against rule 制裁 >= G3
    const smiteG6Cfg = roller.normalizeWishlistConfig({
      globalMinGrade: 0,
      rules: [{ keyword: "制裁", minGrade: 6 }],
    });
    assert.equal(roller.evaluateTalismanWishlist([parsedZh], smiteG6Cfg).matched, true);
    assert.equal(
      roller.evaluateTalismanWishlist([roller.parseTalismanModifierRow("✦ 制裁 [G5]", "+10%")], smiteG6Cfg).matched,
      false
    );
    const smiteG3Cfg = roller.normalizeWishlistConfig({
      globalMinGrade: 0,
      rules: [{ keyword: "制裁", minGrade: 3 }],
    });
    assert.equal(roller.evaluateTalismanWishlist([parsedEn], smiteG3Cfg).matched, true);

    // 4. Verify Wishlist modal dropdowns expose G6 in both Global Min Grade and rule minGrade selects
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
      const panel = createEl("div", "TalismansPanel_talismansPanel__g6");
      const bagHeader = createEl("div", "TalismansPanel_bagHeader__g6");
      const nativeOpenCraftBtn = createEl("button", "Button_button__g6");
      bagHeader.appendChild(nativeOpenCraftBtn);
      panel.appendChild(bagHeader);
      mockDoc.body.appendChild(panel);
      mod.onDom(mockDoc);

      const wlBtn = mockDoc.querySelector(".mwi-lite-talisman-bar .mwi-px-btn-gold");
      assert.ok(wlBtn, "Expected wishlist button in panel bar");
      wlBtn.click();

      const selects = mockDoc.querySelectorAll("#mwi-lite-talisman-wishlist-modal select");
      assert.equal(selects.length, 2, "Expected Global Min Grade select and rule grade select");
      const globalOptionVals = selects[0].children.map((o) => o.getAttribute("value") ?? o.value);
      const globalOptionLabels = selects[0].children.map((o) => o.textContent);
      const ruleOptionVals = selects[1].children.map((o) => o.getAttribute("value") ?? o.value);
      const ruleOptionLabels = selects[1].children.map((o) => o.textContent);
      assert.deepEqual(globalOptionVals, ["0", "1", "2", "3", "4", "5", "6"]);
      assert.deepEqual(globalOptionLabels, ["关闭", "G1+", "G2+", "G3+", "G4+", "G5+", "G6"]);
      assert.deepEqual(ruleOptionVals, ["1", "2", "3", "4", "5", "6"]);
      assert.deepEqual(ruleOptionLabels, [">= G1", ">= G2", ">= G3", ">= G4", ">= G5", ">= G6"]);
    } finally {
      dispose();
      globalThis.document = prevDoc;
      globalThis.window = prevWin;
    }
  });
});
