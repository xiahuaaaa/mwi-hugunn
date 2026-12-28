// ==UserScript==
// @name         MWI · Hugunn
// @name:zh-CN   MWI · Hugunn
// @namespace    https://milkywayidle.com/mwi-hugunn
// @version      1.11.2
// @description  Tired of reinstalling a pile of laggy, mismatched scripts on every device? Fast! Lightweight! One script is all you need—come fight me if it's not! 15-in-1 MWI suite, zero deps & 100% read-only.
// @description:zh-CN 受够了换设备就重装一堆卡顿又杂乱的脚本？快速！轻量！一个就够！不好用你来打我！15合1 MWI 聚合插件（市场/规划/迷宫/战斗），零依赖纯只读。
// @author       adudu
// @copyright    Credits & Upstream Authors: dakonglong (@dakonlong3, Labyrinth Clear Rate Calculator #566829); Celasha & Toolasha contributors (bot7420, shykai, DrDucky, Frotty, Truth_Light, AlphB, qu, sentientmilk); Foreversunny (Sunny's MWI 增强 #577171); adudu; baozhi & perfectpure (交易量显示 #570243) & Q7 market API; Weierstras ([银河奶牛]康康运气 #536205); zqzhang1996 (MWI_Toolkit).
// @license      CC-BY-NC-SA-4.0
// @homepageURL  https://github.com/xiahuaaaa/mwi-hugunn
// @downloadURL  https://raw.githubusercontent.com/xiahuaaaa/mwi-hugunn/main/dist/mwi-hugunn.user.js
// @updateURL    https://raw.githubusercontent.com/xiahuaaaa/mwi-hugunn/main/dist/mwi-hugunn.user.js
// @match        https://www.milkywayidle.com/*
// @match        https://test.milkywayidle.com/*
// @match        https://www.milkywayidlecn.com/*
// @match        https://test.milkywayidlecn.com/*
// @match        https://shykai.github.io/MWICombatSimulatorTest/*
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxNiAxNiIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBzaGFwZS1yZW5kZXJpbmc9ImNyaXNwRWRnZXMiPjxwYXRoIGZpbGw9IiMwNzBiMTYiIGQ9Ik02IDFoNXYxSDZ6TTUgMmgxdjFINXpNMTEgMmgxdjFIMTF6TTQgM2gxdjFINHpNMTIgM2gxdjFIMTJ6TTQgNGgxdjFINHpNMTIgNGgzdjFIMTJ6TTMgNWgxdjFIM3pNMTAgNWgxdjFIMTB6TTE1IDVoMXYxSDE1ek0zIDZoMXYxSDN6TTEwIDZoMXYxSDEwek0xNSA2aDF2MUgxNXpNMiA3aDF2MUgyek0xMCA3aDV2MUgxMHpNMiA4aDF2MUgyek0xMCA4aDF2MUgxMHpNMSA5aDF2MUgxek05IDloMXYxSDl6TTEgMTBoMXYxSDF6TTQgMTBoMnYxSDR6TTggMTBoMXYxSDh6TTIgMTFoMnYxSDJ6TTYgMTFoM3YxSDZ6Ii8+PHBhdGggZmlsbD0iIzEyMWMzYiIgZD0iTTkgNWgxdjFIOXpNMyA3aDF2MUgzek0zIDhoMnYxSDN6TTkgOGgxdjFIOXpNMiA5aDN2MUgyek04IDloMXYxSDh6TTIgMTBoMnYxSDJ6TTYgMTBoMnYxSDZ6Ii8+PHBhdGggZmlsbD0iIzI1NDE4YyIgZD0iTTggM2gxdjFIOHpNNyA0aDJ2MUg3ek0xMCA0aDF2MUgxMHpNNyA1aDJ2MUg3ek01IDZoMnYxSDV6TTkgNmgxdjFIOXpNNSA3aDN2MUg1ek05IDdoMXYxSDl6TTYgOGgzdjFINnpNNiA5aDJ2MUg2eiIvPjxwYXRoIGZpbGw9IiM0ZjdjZTgiIGQ9Ik02IDJoNHYxSDZ6TTUgM2gxdjFINXpNNSA0aDF2MUg1ek00IDVoMnYxSDR6TTQgNmgxdjFINHpNNyA2aDJ2MUg3ek00IDdoMXYxSDR6TTggN2gxdjFIOHpNNSA4aDF2MUg1ek01IDloMXYxSDV6Ii8+PHBhdGggZmlsbD0iIzlkYmJmZiIgZD0iTTEwIDJoMXYxSDEwek02IDNoMnYxSDZ6TTYgNGgxdjFINnpNNiA1aDF2MUg2eiIvPjxwYXRoIGZpbGw9IiMzOGJkZjgiIGQ9Ik0xMSAzaDF2MUgxMXpNOSA0aDF2MUg5ek0xMSA0aDF2MUgxMXoiLz48cGF0aCBmaWxsPSIjZmZmZmZmIiBkPSJNOSAzaDJ2MUg5eiIvPjxwYXRoIGZpbGw9IiNmZGUwNDciIGQ9Ik0yIDBoMXYxSDJ6TTExIDVoNHYxSDExek0xNCAxMWgxdjFIMTR6Ii8+PHBhdGggZmlsbD0iI2Y1OWUwYiIgZD0iTTExIDZoMnYxSDExek01IDEyaDF2MUg1ek04IDEyaDF2MUg4ek00IDEzaDJ2MUg0ek04IDEzaDJ2MUg4eiIvPjxwYXRoIGZpbGw9IiNiNDUzMDkiIGQ9Ik0xMyA2aDJ2MUgxM3oiLz48L3N2Zz4=
// @run-at       document-start
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @grant        GM_registerMenuCommand
// @grant        unsafeWindow
// @connect      q7.nainai.eu.org
// @connect      milkywayidle.com
// @connect      www.milkywayidle.com
// @connect      test.milkywayidle.com
// @connect      milkywayidlecn.com
// @connect      www.milkywayidlecn.com
// @connect      test.milkywayidlecn.com
// @connect      raw.githubusercontent.com
// @connect      shykai.github.io
// ==/UserScript==

"use strict";
(() => {
  // src/core/types.ts
  var DOM_SCOPE = {
    ROUTE: 1,
    HEADER: 2,
    MODAL: 4,
    TOOLTIP: 8,
    ALL: 15
  };

  // src/core/dom-utils.ts
  var HTML_ESC = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  var HIDDEN_ANCESTOR_SEL = '[class*="TabPanel_hidden"], [class*="MarketplacePanel_hide"], .hidden-route';
  var spriteBaseCache = /* @__PURE__ */ new Map();
  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (ch) => HTML_ESC[ch]);
  }
  function isFastVisible(el) {
    if (!el || !el.isConnected) return false;
    const h = el;
    if (h.hidden || h.style.display === "none") return false;
    if (h.closest(HIDDEN_ANCESTOR_SEL)) return false;
    return h.offsetParent !== null;
  }
  var cachedFiberKey = null;
  function isCurrentFiberRoot(fiber) {
    let node = fiber;
    for (let steps = 0; node && steps < 256; steps++) {
      if (!node.return) return node.stateNode?.current === node;
      node = node.return;
    }
    return false;
  }
  function resolveCurrentFiber(fiber) {
    if (!fiber || !fiber.alternate) return fiber;
    if (isCurrentFiberRoot(fiber)) return fiber;
    if (isCurrentFiberRoot(fiber.alternate)) return fiber.alternate;
    return fiber;
  }
  function findReactFiber(el) {
    if (!el) return null;
    if (cachedFiberKey) {
      const hit = el[cachedFiberKey];
      if (hit) return resolveCurrentFiber(hit);
    }
    for (const k of Reflect.ownKeys(el)) {
      if (typeof k === "string" && (k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$") || k.startsWith("__reactContainer$"))) {
        cachedFiberKey = k;
        return resolveCurrentFiber(el[k]);
      }
    }
    return null;
  }
  function walkReactFiber(el, match, maxDepth = 32) {
    let fiber = findReactFiber(el);
    for (let d = 0; fiber && d < maxDepth; d++, fiber = fiber.return) {
      const hit = match(fiber);
      if (hit !== null && hit !== void 0) return hit;
    }
    return null;
  }
  function formatCompactCoins(val, fallback = "0") {
    if (val === null || val === void 0 || !Number.isFinite(val)) return fallback;
    const sign = val < 0 ? "-" : "";
    const abs = Math.abs(val);
    if (abs >= 1e12) return `${sign}${(abs / 1e12).toFixed(2)}T`;
    if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B`;
    if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K`;
    return `${sign}${Math.round(abs).toLocaleString()}`;
  }
  function parseCompactNumber(raw) {
    if (!raw) return 0;
    const s = String(raw).replace(/[\s,]/g, "").trim().toUpperCase();
    const m = s.match(/^([+-]?\d+(?:\.\d+)?)([KMBT]?)$/);
    if (!m) {
      const cleaned = s.replace(/[^\d.KMBT-]/g, "");
      const num = parseFloat(cleaned.replace(/[KMBT]/g, ""));
      if (!Number.isFinite(num)) return 0;
      if (cleaned.includes("T")) return num * 1e12;
      if (cleaned.includes("B")) return num * 1e9;
      if (cleaned.includes("M")) return num * 1e6;
      if (cleaned.includes("K")) return num * 1e3;
      return num;
    }
    const n = Number(m[1]);
    if (!Number.isFinite(n)) return 0;
    const mult = m[2] === "T" ? 1e12 : m[2] === "B" ? 1e9 : m[2] === "M" ? 1e6 : m[2] === "K" ? 1e3 : 1;
    return n * mult;
  }
  function resolveSpriteBase(token = "items_sprite", fallback = "/static/media/items_sprite.9c39e2ec.svg") {
    const cached = spriteBaseCache.get(token);
    if (cached) return cached;
    const useEl = document.querySelector(`use[href*="${token}"]`);
    const href = useEl?.getAttribute("href") || useEl?.href?.baseVal || "";
    const idx = href.indexOf("#");
    if (idx > 0) {
      const base = href.slice(0, idx);
      spriteBaseCache.set(token, base);
      return base;
    }
    return fallback;
  }
  function extractItemHridFromUse(root) {
    const first = root.querySelector('use[href*="items_sprite"]');
    if (first && !first.closest("[data-mwi-lite]")) {
      const href = first.getAttribute("href") || "";
      const hashIdx = href.indexOf("#");
      if (hashIdx >= 0) {
        const slug = href.slice(hashIdx + 1).trim();
        if (slug) return `/items/${slug}`;
      }
    }
    const uses = root.querySelectorAll("use");
    let fallback = null;
    for (let i = 0; i < uses.length; i++) {
      const u = uses[i];
      if (u.closest("[data-mwi-lite]")) continue;
      const href = u.getAttribute("href") || u.getAttribute("xlink:href") || u.href?.baseVal || "";
      const hashIdx = href.indexOf("#");
      if (hashIdx < 0) continue;
      const slug = href.slice(hashIdx + 1).trim();
      if (!slug) continue;
      const hrid = `/items/${slug}`;
      if (href.includes("items_sprite")) return hrid;
      if (fallback === null) fallback = hrid;
    }
    return fallback;
  }
  function createEl(tag, props, ...children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v === null || v === void 0 || v === false) continue;
        if (k === "className") node.className = String(v);
        else if (k === "textContent") node.textContent = String(v);
        else if (k === "innerHTML") node.innerHTML = String(v);
        else if (k === "style" && typeof v === "string") node.setAttribute("style", v);
        else if (k === "dataset" && typeof v === "object") Object.assign(node.dataset, v);
        else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true) node.setAttribute(k, "");
        else node.setAttribute(k, String(v));
      }
    }
    for (const ch of children) {
      if (ch === null || ch === void 0 || ch === false) continue;
      node.append(typeof ch === "number" ? String(ch) : ch);
    }
    return node;
  }
  function buildInventoryMap(items) {
    const map = /* @__PURE__ */ new Map();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it?.itemHrid || (it.count || 0) <= 0) continue;
      if (it.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") continue;
      if ((it.enhancementLevel || 0) > 0) continue;
      map.set(it.itemHrid, (map.get(it.itemHrid) || 0) + it.count);
    }
    return map;
  }

  // src/core/lz-utf16.ts
  function decompressFromUTF16(input) {
    if (input == null) return "";
    if (input === "") return null;
    return _decompress(input.length, 16384, (index) => input.charCodeAt(index) - 32);
  }
  function _decompress(length, resetValue, getNextValue) {
    const dictionary = [0, 1, 2];
    const result = [];
    let enlargeIn = 4;
    let dictSize = 4;
    let numBits = 3;
    let entry = "";
    let c;
    let bits = 0;
    let maxpower = 4;
    let power = 1;
    const data = {
      val: getNextValue(0),
      position: resetValue,
      index: 1
    };
    while (power !== maxpower) {
      const resb = data.val & data.position;
      data.position >>= 1;
      if (data.position === 0) {
        data.position = resetValue;
        data.val = getNextValue(data.index++);
      }
      bits |= (resb > 0 ? 1 : 0) * power;
      power <<= 1;
    }
    const next = bits;
    switch (next) {
      case 0:
        bits = 0;
        maxpower = 256;
        power = 1;
        while (power !== maxpower) {
          const resb = data.val & data.position;
          data.position >>= 1;
          if (data.position === 0) {
            data.position = resetValue;
            data.val = getNextValue(data.index++);
          }
          bits |= (resb > 0 ? 1 : 0) * power;
          power <<= 1;
        }
        c = String.fromCharCode(bits);
        break;
      case 1:
        bits = 0;
        maxpower = 65536;
        power = 1;
        while (power !== maxpower) {
          const resb = data.val & data.position;
          data.position >>= 1;
          if (data.position === 0) {
            data.position = resetValue;
            data.val = getNextValue(data.index++);
          }
          bits |= (resb > 0 ? 1 : 0) * power;
          power <<= 1;
        }
        c = String.fromCharCode(bits);
        break;
      case 2:
        return "";
      default:
        return null;
    }
    dictionary[3] = c;
    let w = c;
    result.push(c);
    while (true) {
      if (data.index > length) return "";
      bits = 0;
      maxpower = Math.pow(2, numBits);
      power = 1;
      while (power !== maxpower) {
        const resb = data.val & data.position;
        data.position >>= 1;
        if (data.position === 0) {
          data.position = resetValue;
          data.val = getNextValue(data.index++);
        }
        bits |= (resb > 0 ? 1 : 0) * power;
        power <<= 1;
      }
      let cc = bits;
      switch (cc) {
        case 0:
          bits = 0;
          maxpower = 256;
          power = 1;
          while (power !== maxpower) {
            const resb = data.val & data.position;
            data.position >>= 1;
            if (data.position === 0) {
              data.position = resetValue;
              data.val = getNextValue(data.index++);
            }
            bits |= (resb > 0 ? 1 : 0) * power;
            power <<= 1;
          }
          dictionary[dictSize++] = String.fromCharCode(bits);
          cc = dictSize - 1;
          enlargeIn--;
          break;
        case 1:
          bits = 0;
          maxpower = 65536;
          power = 1;
          while (power !== maxpower) {
            const resb = data.val & data.position;
            data.position >>= 1;
            if (data.position === 0) {
              data.position = resetValue;
              data.val = getNextValue(data.index++);
            }
            bits |= (resb > 0 ? 1 : 0) * power;
            power <<= 1;
          }
          dictionary[dictSize++] = String.fromCharCode(bits);
          cc = dictSize - 1;
          enlargeIn--;
          break;
        case 2:
          return result.join("");
      }
      if (enlargeIn === 0) {
        enlargeIn = Math.pow(2, numBits);
        numBits++;
      }
      if (dictionary[cc] !== void 0) {
        entry = String(dictionary[cc]);
      } else if (cc === dictSize) {
        entry = w + w.charAt(0);
      } else {
        return null;
      }
      result.push(entry);
      dictionary[dictSize++] = w + entry.charAt(0);
      enlargeIn--;
      w = entry;
      if (enlargeIn === 0) {
        enlargeIn = Math.pow(2, numBits);
        numBits++;
      }
    }
  }

  // src/core/storage.ts
  var LS_PREFIX = "mwiLite_";
  var storage = {
    get(key, fallback) {
      try {
        if (typeof GM_getValue === "function") {
          const raw = GM_getValue(key, void 0);
          if (raw !== void 0 && raw !== null) {
            if (typeof raw === "string" && (typeof fallback !== "string" || raw.startsWith("{") || raw.startsWith("["))) {
              try {
                return JSON.parse(raw);
              } catch {
                return raw;
              }
            }
            return raw;
          }
        }
      } catch {
      }
      try {
        const ls = localStorage.getItem(LS_PREFIX + key);
        if (ls !== null) return JSON.parse(ls);
      } catch {
      }
      return fallback;
    },
    set(key, value) {
      const serialized = typeof value === "string" ? value : JSON.stringify(value);
      if (serialized && serialized.length > 65536) {
        console.warn(`[MWI Lite] Refusing to persist oversized GM value (${key}: ${serialized.length} chars)`);
        return;
      }
      try {
        if (typeof GM_setValue === "function") {
          GM_setValue(key, serialized);
          return;
        }
      } catch {
      }
      try {
        localStorage.setItem(LS_PREFIX + key, JSON.stringify(value));
      } catch {
      }
    },
    del(key) {
      try {
        if (typeof GM_deleteValue === "function") GM_deleteValue(key);
      } catch {
      }
      try {
        localStorage.removeItem(LS_PREFIX + key);
      } catch {
      }
    }
  };
  function addStyle(id, css) {
    const attr = "data-mwi-lite-style";
    let styleEl = document.querySelector(`style[${attr}="${id}"]`);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.setAttribute(attr, id);
      styleEl.setAttribute("data-mwi-lite", "1");
      const host = document.head || document.documentElement;
      if (host) {
        host.appendChild(styleEl);
      } else {
        const targetEl = styleEl;
        document.addEventListener(
          "DOMContentLoaded",
          () => {
            (document.head || document.documentElement)?.appendChild(targetEl);
          },
          { once: true }
        );
      }
    }
    styleEl.textContent = css;
    return () => {
      styleEl?.remove();
    };
  }

  // src/core/ws-bus.ts
  function getPageWindow() {
    try {
      if (typeof unsafeWindow !== "undefined" && unsafeWindow) return unsafeWindow;
    } catch {
    }
    return window;
  }
  var SKIP_DEDUP_TYPES = /* @__PURE__ */ new Set([
    "action_completed",
    "items_updated",
    "market_item_order_books_updated",
    "market_listings_updated",
    "actions_updated",
    "quests_updated",
    "skills_updated",
    "house_rooms_updated",
    "action_type_consumable_slots_updated",
    "consumable_buffs_updated",
    "personal_buffs_updated",
    "character_info_updated",
    "setting_updated",
    "labyrinth_updated",
    "labyrinth_room_progress",
    "new_battle",
    "battle_updated",
    "battle_unit_fetched",
    "loot_opened"
  ]);
  var GAME_WS_RE = /(?:api(?:-test)?\.milkywayidle|milkywayidlecn)\.com\/ws/;
  var FAST_TYPE_RE = /^\{\s*"type"\s*:\s*"([^"]+)"/;
  var PassiveWsBus = class {
    installed = false;
    listeners = /* @__PURE__ */ new Map();
    anyListeners = /* @__PURE__ */ new Set();
    seenEvents = /* @__PURE__ */ new WeakSet();
    recentHashes = /* @__PURE__ */ new Map();
    messageCount = 0;
    install() {
      if (this.installed) return;
      this.installed = true;
      const pageWin = getPageWindow();
      const bus = this;
      try {
        const wrapCtor = (OrigWS) => {
          if (!OrigWS || OrigWS.__mwiLiteWrapped) return OrigWS;
          if (!/\[native code\]/.test(Function.prototype.toString.call(OrigWS))) return OrigWS;
          class LiteWrappedWebSocket extends OrigWS {
            constructor(url, protocols) {
              super(url, protocols);
              bus.attachSocket(this);
            }
          }
          LiteWrappedWebSocket.__mwiLiteWrapped = true;
          return LiteWrappedWebSocket;
        };
        let currentWS = wrapCtor(pageWin.WebSocket);
        const desc = Object.getOwnPropertyDescriptor(pageWin, "WebSocket");
        if (!desc || desc.configurable) {
          Object.defineProperty(pageWin, "WebSocket", {
            configurable: true,
            enumerable: true,
            get: () => currentWS,
            set: (nextWs) => {
              currentWS = wrapCtor(nextWs);
            }
          });
        }
      } catch {
      }
      try {
        const proto = (pageWin.MessageEvent || MessageEvent).prototype;
        const dataDesc = Object.getOwnPropertyDescriptor(proto, "data");
        if (dataDesc && typeof dataDesc.get === "function") {
          const originalGet = dataDesc.get;
          Object.defineProperty(proto, "data", {
            configurable: true,
            enumerable: dataDesc.enumerable ?? true,
            get() {
              const msg = originalGet.call(this);
              const target = this.currentTarget;
              if (target && bus.isGameSocket(target) && !bus.seenEvents.has(this)) {
                bus.seenEvents.add(this);
                bus.handleRawMessage(msg);
              }
              return msg;
            }
          });
        }
      } catch {
      }
    }
    attachSocket(socket) {
      if (socket.__mwiLiteAttached) return;
      socket.__mwiLiteAttached = true;
      socket.addEventListener("message", (ev) => {
        if (!this.isGameSocket(socket) || this.seenEvents.has(ev)) return;
        this.seenEvents.add(ev);
        this.handleRawMessage(ev.data);
      });
    }
    isGameSocket(socket) {
      const url = socket?.url;
      return typeof url === "string" && GAME_WS_RE.test(url);
    }
    handleRawMessage(raw) {
      if (typeof raw !== "string" || raw.length < 2 || raw[0] !== "{") return;
      this.messageCount++;
      if (this.anyListeners.size === 0) {
        const m = FAST_TYPE_RE.exec(raw.slice(0, 96));
        if (m) {
          const fastSet = this.listeners.get(m[1]);
          if (!fastSet || fastSet.size === 0) return;
        }
      }
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return;
      }
      const msgType = parsed?.type;
      if (typeof msgType !== "string" || !msgType) return;
      const set = this.listeners.get(msgType);
      if (!set?.size && this.anyListeners.size === 0) return;
      if (!SKIP_DEDUP_TYPES.has(msgType)) {
        const hash = `${raw.slice(0, 110)}:${raw.length}`;
        const now = Date.now();
        const prev = this.recentHashes.get(hash);
        if (prev && now - prev < 500) return;
        this.recentHashes.set(hash, now);
        if (this.recentHashes.size > 120) {
          for (const [k, ts] of this.recentHashes) {
            if (now - ts > 4e3) this.recentHashes.delete(k);
          }
        }
      }
      if (set) {
        for (const fn of set) {
          try {
            fn(parsed, msgType);
          } catch (err) {
            console.error(`[MWI Lite wsBus] handler error (${msgType}):`, err);
          }
        }
      }
      for (const fn of this.anyListeners) {
        try {
          fn(parsed, msgType);
        } catch (err) {
          console.error("[MWI Lite wsBus] any-handler error:", err);
        }
      }
    }
    on(messageType, handler) {
      let set = this.listeners.get(messageType);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        this.listeners.set(messageType, set);
      }
      set.add(handler);
      return () => {
        set.delete(handler);
        if (set.size === 0) this.listeners.delete(messageType);
      };
    }
    onAny(handler) {
      this.anyListeners.add(handler);
      return () => this.anyListeners.delete(handler);
    }
    isInstalled() {
      return this.installed;
    }
    getMessageCount() {
      return this.messageCount;
    }
  };
  var wsBus = new PassiveWsBus();

  // src/core/game-data.ts
  var FALLBACK_ENHANCEMENT_MULT_TABLE = [
    0,
    1,
    2.1,
    3.3,
    4.6,
    6,
    7.5,
    9.1,
    10.8,
    12.6,
    14.5,
    16.7,
    19.2,
    22,
    25.1,
    28.5,
    32.2,
    36.2,
    40.5,
    45.1,
    50
  ];
  var FALLBACK_BELT_SPECS = {
    "/items/talisman_belt": { slots: 1, basePower: 0.1, enhPower: 2e-3 },
    "/items/dragon_belt": { slots: 2, basePower: 0.15, enhPower: 3e-3 },
    "/items/orions_belt": { slots: 3, basePower: 0.2, enhPower: 4e-3 },
    "/items/orions_belt_refined": { slots: 3, basePower: 0.216, enhPower: 432e-5 }
  };
  var EMPTY_BELT = {
    itemHrid: null,
    enhancementLevel: 0,
    talismanSlots: 0,
    talismanPower: 0
  };
  function readFiniteNumber(val) {
    return typeof val === "number" && Number.isFinite(val) ? val : null;
  }
  function normalizeTalismanCollection(raw) {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw.filter((t) => Boolean(t && typeof t === "object"));
    if (raw instanceof Map) {
      return Array.from(raw.values()).filter((t) => Boolean(t && typeof t === "object"));
    }
    if (typeof raw === "object") {
      return Object.values(raw).filter((t) => Boolean(t && typeof t === "object"));
    }
    return [];
  }
  function isTalismanEquipped(t) {
    if (!t || typeof t !== "object") return false;
    if (typeof t.slotIndex === "number" && Number.isFinite(t.slotIndex)) return t.slotIndex > 0;
    if (typeof t.talismanSlotIndex === "number" && Number.isFinite(t.talismanSlotIndex)) return t.talismanSlotIndex > 0;
    if (typeof t.isEquipped === "boolean") return t.isEquipped;
    if (typeof t.itemLocationHrid === "string" && t.itemLocationHrid && t.itemLocationHrid !== "/item_locations/inventory") return true;
    return false;
  }
  function toCamelStatKey(rawKey) {
    return rawKey ? rawKey[0].toLowerCase() + rawKey.slice(1) : "";
  }
  function resolveLoadoutTalismansById(loadout, characterTalismans, maxSlots) {
    const idMap = loadout?.talismanIdMap;
    if (!idMap || typeof idMap !== "object") return [];
    const byId = /* @__PURE__ */ new Map();
    if (characterTalismans instanceof Map) {
      for (const [k, v] of characterTalismans.entries()) {
        if (!v || typeof v !== "object") continue;
        if (v.id != null) byId.set(String(v.id), v);
        byId.set(String(k), v);
      }
    } else if (Array.isArray(characterTalismans)) {
      for (const t of characterTalismans) {
        if (t && typeof t === "object" && t.id != null) byId.set(String(t.id), t);
      }
    } else if (characterTalismans && typeof characterTalismans === "object") {
      for (const [k, v] of Object.entries(characterTalismans)) {
        if (!v || typeof v !== "object") continue;
        if (v.id != null) byId.set(String(v.id), v);
        byId.set(String(k), v);
      }
    }
    if (!byId.size) return [];
    const entries = idMap instanceof Map ? Array.from(idMap.entries()).map(([k, v]) => [String(k), v]) : Object.entries(idMap);
    const slotCap = typeof maxSlots === "number" && Number.isFinite(maxSlots) && maxSlots > 0 ? Math.trunc(maxSlots) : null;
    const out = [];
    const seenSlots = /* @__PURE__ */ new Set();
    for (const [slotKey, rawId] of entries) {
      const slotNum = Number(slotKey);
      if (Number.isFinite(slotNum)) {
        if (slotNum <= 0) continue;
        if (slotCap !== null && slotNum > slotCap) continue;
        if (seenSlots.has(slotNum)) continue;
        seenSlots.add(slotNum);
      }
      const idNum = Number(rawId);
      if (!Number.isFinite(idNum) || idNum <= 0) continue;
      const found = byId.get(String(Math.trunc(idNum))) ?? byId.get(String(rawId));
      if (found) out.push(found);
    }
    return out;
  }
  function resolveTalismanModifierStats(activeTalismans, beltTalismanPower, clientData) {
    const modifiers = {};
    const stats = {};
    if (!Array.isArray(activeTalismans) || !activeTalismans.length) return { modifiers, stats };
    const power = Number.isFinite(beltTalismanPower) && beltTalismanPower > 0 ? beltTalismanPower : 0;
    const scale = 1 + power;
    const modifierDetailMap = clientData?.talismanModifierDetailMap || {};
    const nonSpecialTotals = {};
    const specialBest = {};
    for (const t of activeTalismans) {
      if (!t || typeof t !== "object") continue;
      const rawMods = Array.isArray(t.modifiers) ? t.modifiers : Array.isArray(t.talismanModifiers) ? t.talismanModifiers : [];
      const perTalisman = /* @__PURE__ */ new Map();
      for (const mod of rawMods) {
        if (!mod || typeof mod !== "object") continue;
        const hrid = typeof mod.hrid === "string" && mod.hrid || typeof mod.talismanModifierHrid === "string" && mod.talismanModifierHrid || typeof mod.modifierHrid === "string" && mod.modifierHrid || typeof mod.typeHrid === "string" && mod.typeHrid || typeof mod.statHrid === "string" && mod.statHrid || "";
        if (!hrid) continue;
        const detail = modifierDetailMap[hrid];
        const rawGrade = readFiniteNumber(mod.grade);
        const grade = rawGrade !== null && rawGrade >= 1 ? Math.trunc(rawGrade) : 0;
        const gradeVal = grade >= 1 && Array.isArray(detail?.gradeValues) ? readFiniteNumber(detail.gradeValues[grade - 1]) : null;
        const baseVal = gradeVal ?? readFiniteNumber(mod.value) ?? readFiniteNumber(mod.ratioBoost) ?? readFiniteNumber(mod.flatBoost) ?? readFiniteNumber(mod.amount) ?? readFiniteNumber(detail?.baseValue) ?? 0;
        const prev = perTalisman.get(hrid);
        if (!prev || grade > prev.grade || grade === prev.grade && baseVal > prev.value) {
          perTalisman.set(hrid, { grade, value: baseVal });
        }
      }
      for (const [hrid, entry] of perTalisman.entries()) {
        const detail = modifierDetailMap[hrid];
        if (detail?.groupHrid === "/talisman_modifier_groups/special") {
          const prev = specialBest[hrid];
          if (!prev || entry.grade > prev.grade || entry.grade === prev.grade && entry.value > prev.value) {
            specialBest[hrid] = entry;
          }
        } else {
          nonSpecialTotals[hrid] = (nonSpecialTotals[hrid] || 0) + entry.value;
        }
      }
    }
    const applyScaled = (hrid, baseVal) => {
      const scaled = baseVal * scale;
      if (!Number.isFinite(scaled) || scaled === 0) return;
      modifiers[hrid] = (modifiers[hrid] || 0) + scaled;
      const keys = modifierDetailMap[hrid]?.keys;
      if (Array.isArray(keys)) {
        for (const rawKey of keys) {
          if (typeof rawKey !== "string" || !rawKey) continue;
          const statKey = toCamelStatKey(rawKey);
          if (statKey) stats[statKey] = (stats[statKey] || 0) + scaled;
        }
      }
    };
    for (const [hrid, baseVal] of Object.entries(nonSpecialTotals)) applyScaled(hrid, baseVal);
    for (const [hrid, entry] of Object.entries(specialBest)) applyScaled(hrid, entry.value);
    return { modifiers, stats };
  }
  function patchTalismans(target, delta) {
    for (const t of delta) {
      if (!t || typeof t !== "object") continue;
      const key = t.id ?? t.talismanHrid ?? t.itemHrid;
      const idx = key != null ? target.findIndex((cur) => (cur.id ?? cur.talismanHrid ?? cur.itemHrid) === key) : -1;
      const removed = t.count === 0 || t.isDeleted === true || t.deleted === true;
      if (idx !== -1) {
        if (removed) target.splice(idx, 1);
        else target[idx] = { ...target[idx], ...t };
      } else if (!removed) {
        target.push(t);
      }
    }
  }
  function computeActiveBeltInfo(characterItems, clientData) {
    if (!Array.isArray(characterItems) || !characterItems.length) return EMPTY_BELT;
    const itemDetailMap = clientData?.itemDetailMap || {};
    let beltItem = null;
    for (const item of characterItems) {
      if (!item || item.count !== void 0 && item.count <= 0) continue;
      if (item.itemLocationHrid === "/item_locations/inventory") continue;
      const eqType = itemDetailMap[item.itemHrid]?.equipmentDetail?.type;
      if (item.itemLocationHrid === "/item_locations/belt" || eqType === "/equipment_types/belt") {
        beltItem = item;
        break;
      }
    }
    if (!beltItem?.itemHrid) return EMPTY_BELT;
    const itemHrid = beltItem.itemHrid;
    const enhLevel = Math.max(0, Math.trunc(Number(beltItem.enhancementLevel) || 0));
    const eq = itemDetailMap[itemHrid]?.equipmentDetail;
    const fallback = FALLBACK_BELT_SPECS[itemHrid];
    const slots = readFiniteNumber(eq?.talismanSlots) ?? readFiniteNumber(eq?.noncombatStats?.talismanSlots) ?? readFiniteNumber(eq?.combatStats?.talismanSlots) ?? fallback?.slots ?? 0;
    const basePower = readFiniteNumber(eq?.talismanPower) ?? readFiniteNumber(eq?.noncombatStats?.talismanPower) ?? readFiniteNumber(eq?.combatStats?.talismanPower) ?? fallback?.basePower ?? 0;
    const enhPowerBonus = readFiniteNumber(eq?.noncombatEnhancementBonuses?.talismanPower) ?? readFiniteNumber(eq?.combatEnhancementBonuses?.talismanPower) ?? readFiniteNumber(eq?.enhancementBonuses?.talismanPower) ?? fallback?.enhPower ?? 0;
    const multTable = clientData?.enhancementLevelTotalBonusMultiplierTable;
    const mult = Array.isArray(multTable) && typeof multTable[enhLevel] === "number" && Number.isFinite(multTable[enhLevel]) ? multTable[enhLevel] : FALLBACK_ENHANCEMENT_MULT_TABLE[enhLevel] ?? 0;
    const talismanPower = Math.max(0, basePower + enhPowerBonus * mult);
    return {
      itemHrid,
      enhancementLevel: enhLevel,
      talismanSlots: Math.max(0, Math.trunc(slots)),
      talismanPower: Number.isFinite(talismanPower) ? talismanPower : 0
    };
  }
  function computeTalismanModifiers(talismans, belt, clientData) {
    const all = normalizeTalismanCollection(talismans);
    const equipped = all.filter(isTalismanEquipped);
    if (!equipped.length || belt.talismanSlots <= 0) {
      return { belt, equippedCount: equipped.length, activeCount: 0, modifiers: {}, stats: {} };
    }
    const active = [];
    for (const t of equipped) {
      const slotIdx = readFiniteNumber(t.slotIndex) ?? readFiniteNumber(t.talismanSlotIndex);
      if (slotIdx !== null && (slotIdx <= 0 || slotIdx > belt.talismanSlots)) continue;
      if (active.length >= belt.talismanSlots) break;
      active.push(t);
    }
    const { modifiers, stats } = resolveTalismanModifierStats(active, belt.talismanPower, clientData);
    return {
      belt,
      equippedCount: equipped.length,
      activeCount: active.length,
      modifiers,
      stats
    };
  }
  function mergeMarketListings(cur = [], upd = []) {
    if (!upd.length) return [...cur];
    const map = /* @__PURE__ */ new Map();
    for (const l of cur) if (l?.id != null) map.set(l.id, l);
    for (const l of upd) if (l?.id != null) map.set(l.id, l);
    const merged = [];
    for (const l of map.values()) {
      if (!l || l.status === "/market_listing_status/cancelled" || l.status === "/market_listing_status/expired") continue;
      if (l.status === "/market_listing_status/filled" && (l.unclaimedCoinCount || 0) <= 0 && (l.unclaimedItemCount || 0) <= 0) {
        continue;
      }
      merged.push(l);
    }
    return merged;
  }
  function patchItems(target, delta) {
    for (const item of delta) {
      const idx = target.findIndex((i) => i.id === item.id);
      if (idx !== -1) {
        if (item.count === 0) target.splice(idx, 1);
        else target[idx] = { ...target[idx], ...item };
      } else if (item.count > 0) {
        target.push(item);
      }
    }
  }
  function readCoreArray(st, mapKey, arrKey) {
    if (st?.[mapKey] instanceof Map) return Array.from(st[mapKey].values());
    return arrKey && Array.isArray(st?.[arrKey]) ? st[arrKey] : [];
  }
  function readLabyrinthAutoRestart(setting) {
    if (!setting || typeof setting !== "object") return false;
    return Boolean(
      setting.labyrinthAutoStartNextRun ?? setting.labyrinthAutoRestart ?? setting.isLabyrinthAutoRestart ?? setting.labyrinthAutoRestartEnabled ?? false
    );
  }
  function extractSkipThresholds(setting) {
    const out = {};
    if (!setting || typeof setting !== "object") return out;
    for (const [k, v] of Object.entries(setting)) {
      if (!k.startsWith("labyrinthSkip") || typeof v !== "number" || !Number.isFinite(v)) continue;
      const snake = k.slice("labyrinthSkip".length).replace(/([A-Z])/g, "_$1").replace(/^_/, "").toLowerCase();
      if (snake) out[snake] = v;
    }
    return out;
  }
  var BUFF_EVENTS = [
    ["personal_buffs_updated", "personalActionTypeBuffsMap", "personalBuffs", true],
    ["moo_pass_buffs_updated", "mooPassActionTypeBuffsMap", "mooPassBuffs"],
    ["community_buffs_updated", "communityActionTypeBuffsMap", "communityBuffs"],
    ["guild_buffs_updated", "guildActionTypeBuffsMap", "guildActionBuffs"],
    ["achievement_buffs_updated", "achievementActionTypeBuffsMap", "achievementBuffs"],
    ["consumable_buffs_updated", "consumableActionTypeBuffsMap", "consumableBuffs"],
    ["talisman_buffs_updated", "talismanActionTypeBuffsMap", "talismanBuffs"]
  ];
  var InMemoryGameData = class {
    initialized = false;
    clientData = null;
    lastInitClientRaw = null;
    characterData = null;
    characterItems = [];
    characterActions = [];
    characterSkills = [];
    characterQuests = [];
    houseRooms = /* @__PURE__ */ new Map();
    characterAbilities = [];
    abilityCombatTriggersMap = {};
    drinkSlotsMap = /* @__PURE__ */ new Map();
    personalBuffs = {};
    guildActionBuffs = {};
    mooPassBuffs = {};
    communityBuffs = {};
    houseBuffs = {};
    achievementBuffs = {};
    consumableBuffs = {};
    equipmentBuffs = {};
    talismanBuffs = {};
    equipmentTaskActionBuffs = [];
    characterLoadouts = {};
    characterTalismans = [];
    hasInitCharTalismans = false;
    hasInitCharBuffs = false;
    labyrinthData = null;
    labyrinthPathCap = 0;
    labyrinthMaxAttempts = 0;
    labyrinthFullAutoFloor = 0;
    labyrinthAutoRestart = false;
    labyrinthSkipThresholds = {};
    hasLabyrinthSetting = false;
    labyrinthRev = 0;
    battleData = null;
    listeners = /* @__PURE__ */ new Map();
    cachedCore = null;
    cachedCoreEl = null;
    lastCoreMissTs = 0;
    init() {
      if (this.initialized) return;
      this.initialized = true;
      this.tryDecodeLocalInitClientData();
      wsBus.on("init_client_data", (data) => {
        if (data?.itemDetailMap) {
          this.clientData = data;
          this.emit("client_data_ready", data);
        }
      });
      wsBus.on("init_character_data", (data) => {
        if (!data?.character?.id) return;
        this.characterData = data;
        this.characterItems = Array.isArray(data.characterItems) ? [...data.characterItems] : [];
        this.characterActions = Array.isArray(data.characterActions) ? [...data.characterActions] : [];
        this.characterSkills = Array.isArray(data.characterSkills) ? [...data.characterSkills] : [];
        this.characterQuests = Array.isArray(data.characterQuests) ? [...data.characterQuests] : [];
        this.characterAbilities = Array.isArray(data.characterAbilities) ? [...data.characterAbilities] : [];
        this.abilityCombatTriggersMap = data.abilityCombatTriggersMap ? { ...data.abilityCombatTriggersMap } : {};
        this.houseRooms.clear();
        if (data.characterHouseRoomMap) {
          for (const [k, v] of Object.entries(data.characterHouseRoomMap)) this.houseRooms.set(k, v);
        }
        this.drinkSlotsMap.clear();
        if (data.actionTypeDrinkSlotsMap) {
          for (const [k, v] of Object.entries(data.actionTypeDrinkSlotsMap)) {
            this.drinkSlotsMap.set(k, Array.isArray(v) ? v : []);
          }
        }
        this.personalBuffs = data.personalActionTypeBuffsMap || {};
        this.guildActionBuffs = data.guildActionTypeBuffsMap || {};
        this.mooPassBuffs = data.mooPassActionTypeBuffsMap || {};
        this.communityBuffs = data.communityActionTypeBuffsMap || {};
        this.houseBuffs = data.houseActionTypeBuffsMap || {};
        this.achievementBuffs = data.achievementActionTypeBuffsMap || {};
        this.consumableBuffs = data.consumableActionTypeBuffsMap || {};
        this.equipmentBuffs = data.equipmentActionTypeBuffsMap || {};
        this.talismanBuffs = data.talismanActionTypeBuffsMap || {};
        this.equipmentTaskActionBuffs = Array.isArray(data.equipmentTaskActionBuffs) ? data.equipmentTaskActionBuffs : [];
        this.characterLoadouts = data.characterLoadoutMap || {};
        this.characterTalismans = this.extractTalismansFromPayload(data);
        this.hasInitCharTalismans = "characterTalismans" in data || "characterTalismanMap" in data || "equippedTalismans" in data || "equippedTalismanMap" in data;
        this.hasInitCharBuffs = true;
        this.labyrinthData = data.labyrinth ?? null;
        this.labyrinthPathCap = Number(data.characterInfo?.labyrinthPathCap) || 0;
        this.labyrinthMaxAttempts = 0;
        this.labyrinthFullAutoFloor = 0;
        this.labyrinthAutoRestart = false;
        this.labyrinthSkipThresholds = {};
        this.hasLabyrinthSetting = false;
        this.labyrinthRev++;
        if (data.characterSetting) this.applyLabyrinthSetting(data.characterSetting);
        this.tryDecodeLocalInitClientData();
        this.emit("character_initialized", data);
      });
      wsBus.on("actions_updated", (data) => {
        if (this.characterData && Array.isArray(data?.endCharacterActions)) {
          for (const act of data.endCharacterActions) {
            this.characterActions = this.characterActions.filter((a) => a.id !== act.id);
            if (act.isDone === false) this.characterActions.push(act);
          }
        }
        this.emit("actions_updated", data);
      });
      wsBus.on("action_completed", (data) => {
        if (this.characterData) {
          const act = data?.endCharacterAction;
          if (act && act.isDone === false) {
            const idx = this.characterActions.findIndex((a) => a.id === act.id);
            if (idx !== -1) this.characterActions[idx] = act;
          }
          if (Array.isArray(data?.endCharacterItems)) patchItems(this.characterItems, data.endCharacterItems);
          if (Array.isArray(data?.endCharacterSkills)) this.patchSkills(data.endCharacterSkills);
        }
        if (Array.isArray(data?.endCharacterItems)) this.emit("items_updated", data);
        if (Array.isArray(data?.endCharacterSkills)) this.emit("skills_updated", data);
        this.emit("action_completed", data);
      });
      wsBus.on("items_updated", (data) => {
        if (Array.isArray(data?.endCharacterItems)) {
          if (this.characterData) patchItems(this.characterItems, data.endCharacterItems);
          this.emit("items_updated", data);
        }
      });
      wsBus.on("market_listings_updated", (data) => {
        if (!this.characterData || !Array.isArray(data?.endMarketListings)) return;
        const prev = Array.isArray(this.characterData.myMarketListings) ? this.characterData.myMarketListings : [];
        this.characterData.myMarketListings = mergeMarketListings(prev, data.endMarketListings);
        this.emit("market_listings_updated", this.characterData.myMarketListings);
      });
      wsBus.on("action_type_consumable_slots_updated", (data) => {
        if (!data?.actionTypeDrinkSlotsMap) return;
        for (const [k, v] of Object.entries(data.actionTypeDrinkSlotsMap)) {
          this.drinkSlotsMap.set(k, Array.isArray(v) ? v : []);
        }
        this.emit("consumables_updated", data);
      });
      for (const [ev, key, field, emitOwn] of BUFF_EVENTS) {
        wsBus.on(ev, (data) => {
          if (!data?.[key]) return;
          this[field] = data[key];
          this.hasInitCharBuffs = true;
          if (emitOwn) this.emit(ev, data);
          this.emit("buffs_updated", data);
        });
      }
      wsBus.on("equipment_buffs_updated", (data) => {
        if (data?.equipmentActionTypeBuffsMap) {
          this.equipmentBuffs = data.equipmentActionTypeBuffsMap;
          this.hasInitCharBuffs = true;
        }
        if (Array.isArray(data?.equipmentTaskActionBuffs)) this.equipmentTaskActionBuffs = data.equipmentTaskActionBuffs;
        this.emit("buffs_updated", data);
      });
      wsBus.on("loadouts_updated", (data) => {
        if (data?.characterLoadoutMap) {
          this.characterLoadouts = data.characterLoadoutMap;
          this.emit("buffs_updated", data);
        }
      });
      wsBus.on("house_rooms_updated", (data) => {
        if (this.characterData && data?.characterHouseRoomMap) {
          for (const [k, v] of Object.entries(data.characterHouseRoomMap)) this.houseRooms.set(k, v);
        }
        if (data?.houseActionTypeBuffsMap) {
          this.houseBuffs = data.houseActionTypeBuffsMap;
          this.hasInitCharBuffs = true;
        }
        this.emit("house_rooms_updated", data);
        this.emit("buffs_updated", data);
      });
      wsBus.on("abilities_updated", (data) => {
        if (this.characterData) {
          if (Array.isArray(data?.characterAbilities)) this.characterAbilities = [...data.characterAbilities];
          if (data?.abilityCombatTriggersMap) this.abilityCombatTriggersMap = { ...data.abilityCombatTriggersMap };
        }
        this.emit("abilities_updated", data);
      });
      wsBus.on("skills_updated", (data) => {
        if (this.characterData) {
          const delta = Array.isArray(data?.endCharacterSkills) ? data.endCharacterSkills : Array.isArray(data?.characterSkills) ? data.characterSkills : null;
          if (delta?.length) this.patchSkills(delta);
        }
        this.emit("skills_updated", data);
      });
      wsBus.on("quests_updated", (data) => {
        if (this.characterData && Array.isArray(data?.endCharacterQuests)) {
          const map = /* @__PURE__ */ new Map();
          for (const q of this.characterQuests) if (q?.id != null) map.set(q.id, q);
          for (const q of data.endCharacterQuests) if (q?.id != null) map.set(q.id, q);
          this.characterQuests = Array.from(map.values());
        }
        this.emit("quests_updated", data);
      });
      wsBus.on("character_info_updated", (data) => {
        const cap = data?.characterInfo?.labyrinthPathCap;
        if (typeof cap === "number" && cap > 0 && cap !== this.labyrinthPathCap) {
          this.labyrinthPathCap = cap;
          this.labyrinthRev++;
          this.emit("labyrinth_updated", data);
        }
      });
      wsBus.on("setting_updated", (data) => {
        if (data?.characterSetting) {
          this.applyLabyrinthSetting(data.characterSetting);
          this.labyrinthRev++;
          this.emit("labyrinth_updated", data);
        }
      });
      wsBus.on("labyrinth_updated", (data) => {
        this.labyrinthData = data && typeof data === "object" && "labyrinth" in data ? data.labyrinth ?? null : data ?? null;
        this.labyrinthRev++;
        this.emit("labyrinth_updated", data);
      });
      for (const ev of [
        "talismans_updated",
        "talisman_updated",
        "character_talismans_updated",
        "equipped_talismans_updated",
        "talisman_slots_updated"
      ]) {
        wsBus.on(ev, (data) => {
          if (!data || typeof data !== "object") return;
          const delta = normalizeTalismanCollection(data.endCharacterTalismans ?? data.endCharacterTalismanMap);
          if (delta.length) {
            patchTalismans(this.characterTalismans, delta);
            this.hasInitCharTalismans = true;
          } else {
            const full = this.extractTalismansFromPayload(data);
            if (full.length || "characterTalismans" in data || "characterTalismanMap" in data || "equippedTalismans" in data || "equippedTalismanMap" in data) {
              this.characterTalismans = full;
              this.hasInitCharTalismans = true;
            }
          }
          if (data.talismanActionTypeBuffsMap) {
            this.talismanBuffs = data.talismanActionTypeBuffsMap;
            this.hasInitCharBuffs = true;
            this.emit("buffs_updated", data);
          }
          this.emit("talismans_updated", data);
        });
      }
      wsBus.on("new_battle", (data) => {
        this.battleData = data;
        this.emit("new_battle", data);
      });
      wsBus.on("battle_updated", (data) => this.emit("battle_updated", data));
    }
    patchSkills(delta) {
      for (const sk of delta) {
        if (!sk?.skillHrid) continue;
        const idx = this.characterSkills.findIndex((s) => s.skillHrid === sk.skillHrid);
        if (idx !== -1) this.characterSkills[idx] = { ...this.characterSkills[idx], ...sk };
        else this.characterSkills.push(sk);
      }
    }
    tryDecodeLocalInitClientData() {
      try {
        const raw = localStorage.getItem("initClientData");
        if (!raw) return null;
        if (this.clientData && this.lastInitClientRaw === raw) return this.clientData;
        const jsonStr = decompressFromUTF16(raw);
        const parsed = jsonStr ? JSON.parse(jsonStr) : null;
        if (parsed?.itemDetailMap) {
          this.lastInitClientRaw = raw;
          this.clientData = parsed;
          this.emit("client_data_ready", parsed);
          return parsed;
        }
      } catch {
      }
      return null;
    }
    applyLabyrinthSetting(setting) {
      this.labyrinthMaxAttempts = setting.labyrinthMaxAttemptsPerRoom ?? 1;
      this.labyrinthFullAutoFloor = setting.labyrinthFullAutoFloor || 0;
      this.labyrinthAutoRestart = readLabyrinthAutoRestart(setting);
      this.labyrinthSkipThresholds = extractSkipThresholds(setting);
      this.hasLabyrinthSetting = true;
    }
    extractTalismansFromPayload(data) {
      if (!data || typeof data !== "object") return [];
      const primary = normalizeTalismanCollection(data.characterTalismanMap ?? data.characterTalismans ?? data.characterTalismanDict);
      if (primary.length) return primary;
      const equipped = normalizeTalismanCollection(data.equippedTalismans ?? data.equippedTalismanMap ?? data.talismanSlots);
      return equipped.map((t, idx) => t.isEquipped !== void 0 || t.slotIndex !== void 0 ? t : { ...t, isEquipped: true, slotIndex: idx + 1 });
    }
    getClientData() {
      return this.clientData || this.tryDecodeLocalInitClientData();
    }
    getCharacterData() {
      if (this.characterData) return this.characterData;
      const st = this.getReactGameCore()?.state;
      return st?.character ? st : null;
    }
    getCharacterId() {
      return this.getCharacterData()?.character?.id ?? null;
    }
    getCharacterName() {
      return this.getCharacterData()?.character?.name ?? null;
    }
    getCharacterItems() {
      return this.characterItems.length ? this.characterItems : readCoreArray(this.getReactGameCore()?.state, "characterItemMap");
    }
    getCharacterActions() {
      const coreActs = this.getReactGameCore()?.state?.characterActions;
      return Array.isArray(coreActs) && coreActs.length ? coreActs : this.characterActions;
    }
    getCharacterSkills() {
      return this.characterSkills.length ? this.characterSkills : readCoreArray(this.getReactGameCore()?.state, "characterSkillMap", "characterSkills");
    }
    getCharacterQuests() {
      if (this.characterData && this.characterQuests.length) return this.characterQuests;
      const fromCore = readCoreArray(this.getReactGameCore()?.state, "characterQuestMap", "characterQuests");
      return fromCore.length ? fromCore : this.characterQuests;
    }
    getMarketListings() {
      const data = this.getCharacterData();
      if (this.characterData && Array.isArray(data?.myMarketListings)) return data.myMarketListings;
      return readCoreArray(this.getReactGameCore()?.state, "myMarketListingMap");
    }
    getHouseRooms() {
      if (this.houseRooms.size) return this.houseRooms;
      const st = this.getReactGameCore()?.state;
      if (st?.characterHouseRoomMap instanceof Map) return st.characterHouseRoomMap;
      if (st?.characterHouseRoomDict && typeof st.characterHouseRoomDict === "object") {
        return new Map(Object.entries(st.characterHouseRoomDict));
      }
      return this.houseRooms;
    }
    getCharacterAbilities() {
      if (this.characterAbilities.length) return this.characterAbilities;
      const fromCore = readCoreArray(this.getReactGameCore()?.state, "characterAbilityMap", "characterAbilities");
      return fromCore.length ? fromCore : this.characterAbilities;
    }
    getAbilityCombatTriggers() {
      if (Object.keys(this.abilityCombatTriggersMap).length) return this.abilityCombatTriggersMap;
      const st = this.getReactGameCore()?.state;
      if (st?.abilityCombatTriggersDict && typeof st.abilityCombatTriggersDict === "object") return st.abilityCombatTriggersDict;
      if (st?.abilityCombatTriggersMap instanceof Map) return Object.fromEntries(st.abilityCombatTriggersMap);
      if (st?.abilityCombatTriggersMap && typeof st.abilityCombatTriggersMap === "object") return st.abilityCombatTriggersMap;
      return this.abilityCombatTriggersMap;
    }
    getActionTypeDrinkSlots() {
      if (this.drinkSlotsMap.size) return this.drinkSlotsMap;
      const st = this.getReactGameCore()?.state;
      if (st?.actionTypeDrinkSlotsMap instanceof Map) return st.actionTypeDrinkSlotsMap;
      if (st?.actionTypeDrinkSlotsDict && typeof st.actionTypeDrinkSlotsDict === "object") {
        return new Map(Object.entries(st.actionTypeDrinkSlotsDict).map(([k, v]) => [k, Array.isArray(v) ? v : []]));
      }
      return this.drinkSlotsMap;
    }
    getPersonalBuffs() {
      return this.hasInitCharBuffs ? this.personalBuffs : this.getReactGameCore()?.state?.personalActionTypeBuffsDict || this.personalBuffs;
    }
    getGuildActionBuffs() {
      return this.hasInitCharBuffs ? this.guildActionBuffs : this.getReactGameCore()?.state?.guildActionTypeBuffsDict || this.guildActionBuffs;
    }
    getActionTypeBuffSources() {
      const st = this.hasInitCharBuffs ? null : this.getReactGameCore()?.state;
      return {
        mooPass: st?.mooPassActionTypeBuffsDict || this.mooPassBuffs,
        community: st?.communityActionTypeBuffsDict || this.communityBuffs,
        house: st?.houseActionTypeBuffsDict || this.houseBuffs,
        guild: st?.guildActionTypeBuffsDict || this.guildActionBuffs,
        achievement: st?.achievementActionTypeBuffsDict || this.achievementBuffs,
        consumable: st?.consumableActionTypeBuffsDict || this.consumableBuffs,
        equipment: st?.equipmentActionTypeBuffsDict || this.equipmentBuffs,
        personal: st?.personalActionTypeBuffsDict || this.personalBuffs,
        talisman: st?.talismanActionTypeBuffsDict || this.talismanBuffs,
        equipmentTaskActionBuffs: Array.isArray(st?.equipmentTaskActionBuffs) ? st.equipmentTaskActionBuffs : this.equipmentTaskActionBuffs
      };
    }
    getCharacterLoadouts() {
      return Object.keys(this.characterLoadouts).length ? this.characterLoadouts : this.getReactGameCore()?.state?.characterLoadoutDict || this.characterLoadouts;
    }
    getCharacterTalismans() {
      if (this.hasInitCharTalismans || this.characterTalismans.length) return this.characterTalismans;
      const st = this.getReactGameCore()?.state;
      return this.extractTalismansFromPayload(st);
    }
    getEquippedTalismans() {
      return this.getCharacterTalismans().filter(isTalismanEquipped);
    }
    getActiveBeltInfo() {
      return computeActiveBeltInfo(this.getCharacterItems(), this.getClientData());
    }
    getTalismanModifiers() {
      return computeTalismanModifiers(this.getCharacterTalismans(), this.getActiveBeltInfo(), this.getClientData());
    }
    getLabyrinthData() {
      const reactLab = this.getReactGameCore()?.state?.characterLabyrinth ?? null;
      if (!this.labyrinthData) return reactLab;
      if (reactLab && reactLab !== this.labyrinthData) {
        const memTs = Date.parse(this.labyrinthData.updatedAt || "");
        const reactTs = Date.parse(reactLab.updatedAt || "");
        if (Number.isFinite(reactTs) && (!Number.isFinite(memTs) || reactTs > memTs) || reactLab.characterID && this.labyrinthData.characterID && reactLab.characterID !== this.labyrinthData.characterID) {
          this.labyrinthData = reactLab;
          this.labyrinthRev++;
        }
      }
      return this.labyrinthData;
    }
    getLabyrinthMeta() {
      const st = this.getReactGameCore()?.state;
      return {
        pathCap: this.labyrinthPathCap > 0 ? this.labyrinthPathCap : Number(st?.characterInfo?.labyrinthPathCap) || 3,
        maxAttempts: this.hasLabyrinthSetting ? this.labyrinthMaxAttempts : st?.characterSetting?.labyrinthMaxAttemptsPerRoom ?? 1,
        fullAutoFloor: this.hasLabyrinthSetting ? this.labyrinthFullAutoFloor : st?.characterSetting?.labyrinthFullAutoFloor || 0,
        autoRestart: this.hasLabyrinthSetting ? this.labyrinthAutoRestart : readLabyrinthAutoRestart(st?.characterSetting),
        skipThresholds: this.hasLabyrinthSetting ? this.labyrinthSkipThresholds : extractSkipThresholds(st?.characterSetting),
        rev: this.labyrinthRev
      };
    }
    getBattleData() {
      return this.battleData;
    }
    getReactGameCore(forceRefresh = false) {
      if (!forceRefresh) {
        if (this.cachedCore && this.cachedCoreEl?.isConnected) return this.cachedCore;
        if (this.lastCoreMissTs > 0 && Date.now() - this.lastCoreMissTs < 500) return null;
      }
      const el = document.querySelector('[class^="GamePage_gamePage"]') || document.querySelector('[class*="GamePage_gamePage"]') || document.querySelector('[class^="GamePage"]');
      if (!el) {
        this.lastCoreMissTs = Date.now();
        return null;
      }
      const found = walkReactFiber(
        el,
        (f) => {
          const sn = f.stateNode;
          return sn && typeof sn === "object" && (sn.state?.character || sn.state?.skillingActionTypeBuffsDict || sn.props?.i18n || sn.handleMoveCharacterActionByOne) ? sn : null;
        },
        24
      );
      if (found) {
        this.cachedCoreEl = el;
        this.cachedCore = found;
        this.lastCoreMissTs = 0;
      } else {
        this.lastCoreMissTs = Date.now();
      }
      return found;
    }
    on(event, handler) {
      let set = this.listeners.get(event);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        this.listeners.set(event, set);
      }
      set.add(handler);
      return () => set.delete(handler);
    }
    emit(event, data) {
      const set = this.listeners.get(event);
      if (!set) return;
      for (const fn of set) {
        try {
          fn(data);
        } catch (err) {
          console.error(`[MWI Lite gameData] listener error (${event}):`, err);
        }
      }
    }
  };
  var gameData = new InMemoryGameData();

  // src/core/i18n.ts
  var FALLBACK_MONSTER_NAMES_ZH = {
    "/monsters/frostfire_dragon": "冰火龙",
    "/monsters/evergreen_dragon": "常青龙",
    "/monsters/sky_dragon": "天空龙",
    "/monsters/elder_dragon": "远古巨龙",
    "/monsters/pegasus": "飞马座",
    "/monsters/gemini": "双子座",
    "/monsters/leo": "狮子座",
    "/monsters/taurus": "金牛座",
    "/monsters/draco": "天龙座",
    "/monsters/orion": "猎户座"
  };
  var LiteI18n = class {
    reverseItemMap = null;
    reverseSourceRef = null;
    getLang = () => {
      try {
        const lng = (localStorage.getItem("i18nextLng") || "").toLowerCase();
        if (lng.startsWith("zh")) return "zh";
        if (lng.startsWith("en")) return "en";
      } catch {
      }
      if ((document.documentElement?.lang || "").toLowerCase().startsWith("zh")) return "zh";
      if (location.hostname.includes("milkywayidlecn")) return "zh";
      const reactLang = gameData.getReactGameCore()?.language;
      return typeof reactLang === "string" && reactLang.toLowerCase().startsWith("zh") ? "zh" : "en";
    };
    isZh = () => this.getLang() === "zh";
    t = (zh, en) => this.isZh() ? zh : en;
    getName = (hrid, category) => {
      if (!hrid) return "";
      const core = gameData.getReactGameCore();
      const i18nObj = core?.props?.i18n;
      const rawLang = i18nObj?.language || core?.language || this.getLang();
      const langs = Array.from(new Set([rawLang, typeof rawLang === "string" ? rawLang.split("-")[0] : "", this.getLang()].filter(Boolean)));
      for (const resources of [i18nObj?.store?.data, i18nObj?.options?.resources]) {
        if (!resources) continue;
        for (const lang of langs) {
          const val = resources[lang]?.translation?.[category]?.[hrid];
          if (typeof val === "string" && val) return val;
        }
      }
      return "";
    };
    resolve = (hrid, cat, mapKey, prefix) => this.getName(hrid, cat) || gameData.getClientData()?.[mapKey]?.[hrid]?.name || hrid.replace(prefix, "").replace(/_/g, " ");
    getItemName = (h) => this.resolve(h, "itemNames", "itemDetailMap", "/items/");
    getActionName = (h) => this.resolve(h, "actionNames", "actionDetailMap", "/actions/");
    getSkillName = (h) => this.resolve(h, "skillNames", "skillDetailMap", "/skills/");
    getMonsterName = (h) => this.getName(h, "monsterNames") || (this.isZh() ? FALLBACK_MONSTER_NAMES_ZH[h] : "") || gameData.getClientData()?.combatMonsterDetailMap?.[h]?.name || gameData.getClientData()?.monsterDetailMap?.[h]?.name || h.replace("/monsters/", "").replace(/_/g, " ");
    getHouseRoomName = (h) => this.resolve(h, "houseRoomNames", "houseRoomDetailMap", "/house_rooms/");
    getItemHridByName = (name) => {
      const target = name.trim().toLowerCase();
      if (!target) return null;
      const core = gameData.getReactGameCore();
      const resources = core?.props?.i18n?.options?.resources;
      const itemMap = gameData.getClientData()?.itemDetailMap;
      const ref = resources || itemMap;
      if (!this.reverseItemMap || this.reverseSourceRef !== ref) {
        const idx = /* @__PURE__ */ new Map();
        if (itemMap) {
          for (const [hrid, item] of Object.entries(itemMap)) {
            if (typeof item?.name === "string") idx.set(item.name.trim().toLowerCase(), hrid);
          }
        }
        if (resources) {
          for (const lang of ["en", "zh", this.getLang(), core?.language].filter(Boolean)) {
            const names = resources[lang]?.translation?.itemNames;
            if (!names) continue;
            for (const [hrid, label] of Object.entries(names)) {
              if (typeof label === "string") idx.set(label.trim().toLowerCase(), hrid);
            }
          }
        }
        this.reverseItemMap = idx;
        this.reverseSourceRef = ref;
      }
      return this.reverseItemMap.get(target) ?? null;
    };
  };
  var i18n = new LiteI18n();

  // src/core/market-store.ts
  var MARKET_API_FALLBACK_URLS = [
    "https://www.milkywayidlecn.com/game_data/marketplace.json",
    "https://www.milkywayidle.com/game_data/marketplace.json"
  ];
  var Q7_API_HOST = "https://q7.nainai.eu.org";
  var DB_NAME = "MWILiteMarketDB";
  var STORE_PRICES = "prices";
  var STORE_VOLUME = "volume";
  var PRICES_TTL_MS = 30 * 60 * 1e3;
  var VOLUME_TTL_MS = 5 * 60 * 1e3;
  function getMarketApiUrls() {
    const urls = [];
    try {
      const { protocol, origin, hostname } = window.location;
      if ((protocol === "https:" || protocol === "http:") && hostname.includes("milkywayidle")) {
        urls.push(`${origin}/game_data/marketplace.json`);
      }
    } catch {
    }
    for (const fallback of MARKET_API_FALLBACK_URLS) {
      if (!urls.includes(fallback)) urls.push(fallback);
    }
    return urls;
  }
  function isValidMarketData(data) {
    return !!data && typeof data === "object" && Object.keys(data).length > 0;
  }
  function normalizePrice(val) {
    return typeof val === "number" && Number.isFinite(val) && val >= 0 ? val : null;
  }
  async function requestJson(url, timeoutMs = 8e3) {
    if (!url.startsWith(location.origin) && typeof GM_xmlhttpRequest === "function") {
      return new Promise((resolve, reject) => {
        GM_xmlhttpRequest({
          method: "GET",
          url,
          timeout: timeoutMs,
          onload: (res) => {
            if (res.status >= 200 && res.status < 300) {
              try {
                resolve(JSON.parse(res.responseText));
              } catch (err) {
                reject(err);
              }
            } else reject(new Error(`HTTP ${res.status}`));
          },
          onerror: (err) => reject(err || new Error("GM_xmlhttpRequest error")),
          ontimeout: () => reject(new Error("GM_xmlhttpRequest timeout"))
        });
      });
    }
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : void 0);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  function evictOldest(map, max) {
    if (map.size > max) {
      const k = map.keys().next().value;
      if (k !== void 0) map.delete(k);
    }
  }
  var LiteMarketStore = class {
    initialized = false;
    dbPromise = null;
    marketData = null;
    lastFetchTs = 0;
    loadingPrices = null;
    livePricePatches = /* @__PURE__ */ new Map();
    orderBookCache = /* @__PURE__ */ new Map();
    volumeMemCache = /* @__PURE__ */ new Map();
    volumePending = /* @__PURE__ */ new Map();
    listeners = /* @__PURE__ */ new Set();
    writeCount = 0;
    init() {
      if (this.initialized) return;
      this.initialized = true;
      wsBus.on("market_item_order_books_updated", (data) => {
        const itemHrid = data?.marketItemOrderBooks?.itemHrid;
        const orderBooks = data?.marketItemOrderBooks?.orderBooks;
        if (!itemHrid || !orderBooks) return;
        const entries = Array.isArray(orderBooks) ? orderBooks.map((ob, idx) => [String(idx), ob]) : Object.entries(orderBooks);
        const now = Date.now();
        for (const [enhKey, ob] of entries) {
          if (!ob) continue;
          const asks = Array.isArray(ob.asks) ? ob.asks : [];
          const bids = Array.isArray(ob.bids) ? ob.bids : [];
          const key = `${itemHrid}:${enhKey}`;
          this.orderBookCache.set(key, { asks, bids });
          evictOldest(this.orderBookCache, 400);
          this.livePricePatches.set(key, {
            ask: typeof asks[0]?.price === "number" ? asks[0].price : null,
            bid: typeof bids[0]?.price === "number" ? bids[0].price : null,
            ts: now
          });
        }
        this.notify();
      });
      void this.ensurePricesLoaded(false);
    }
    openDB() {
      if (this.dbPromise) return this.dbPromise;
      if (typeof indexedDB === "undefined") return this.dbPromise = Promise.resolve(null);
      this.dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(DB_NAME, 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            for (const name of [STORE_PRICES, STORE_VOLUME]) {
              if (!db.objectStoreNames.contains(name)) db.createObjectStore(name, { keyPath: "key" });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      return this.dbPromise;
    }
    async idbGet(storeName, key) {
      const db = await this.openDB();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const req = db.transaction([storeName], "readonly").objectStore(storeName).get(key);
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
    }
    async idbSet(storeName, record) {
      const db = await this.openDB();
      if (!db) return;
      await new Promise((resolve) => {
        try {
          const tx = db.transaction([storeName], "readwrite");
          tx.objectStore(storeName).put(record);
          tx.oncomplete = tx.onerror = () => resolve();
        } catch {
          resolve();
        }
      });
      if (storeName === STORE_VOLUME && ++this.writeCount % 25 === 0) {
        try {
          const cutoff = Date.now() - VOLUME_TTL_MS * 3;
          const req = db.transaction([STORE_VOLUME], "readwrite").objectStore(STORE_VOLUME).openCursor();
          req.onsuccess = () => {
            const cursor = req.result;
            if (!cursor) return;
            if ((cursor.value?.ts || 0) < cutoff) cursor.delete();
            cursor.continue();
          };
        } catch {
        }
      }
    }
    async ensurePricesLoaded(force = false) {
      if (!force && this.marketData && Date.now() - this.lastFetchTs < PRICES_TTL_MS) return true;
      if (this.loadingPrices) return this.loadingPrices;
      this.loadingPrices = (async () => {
        try {
          if (!force) {
            const cached = await this.idbGet(STORE_PRICES, "snapshot");
            if (isValidMarketData(cached?.marketData) && Date.now() - cached.fetchedAt < PRICES_TTL_MS) {
              this.marketData = cached.marketData;
              this.lastFetchTs = cached.fetchedAt;
              this.notify();
              return true;
            }
          }
          for (const url of getMarketApiUrls()) {
            try {
              const data = await requestJson(url, 7e3);
              if (isValidMarketData(data?.marketData)) {
                this.marketData = data.marketData;
                this.lastFetchTs = Date.now();
                void this.idbSet(STORE_PRICES, {
                  key: "snapshot",
                  marketData: data.marketData,
                  apiTimestamp: data.timestamp || 0,
                  fetchedAt: this.lastFetchTs
                });
                this.notify();
                return true;
              }
            } catch {
            }
          }
        } finally {
          if (!this.marketData) {
            const stale = await this.idbGet(STORE_PRICES, "snapshot");
            if (isValidMarketData(stale?.marketData)) {
              this.marketData = stale.marketData;
              this.lastFetchTs = stale.fetchedAt || 0;
              this.notify();
            }
          }
          this.loadingPrices = null;
        }
        return this.marketData !== null;
      })();
      return this.loadingPrices;
    }
    isPricesLoaded() {
      return this.marketData !== null;
    }
    getPrice(itemHrid, enhancementLevel = 0) {
      if (!itemHrid) return null;
      const patch = this.livePricePatches.get(`${itemHrid}:${enhancementLevel}`);
      if (patch && patch.ts >= this.lastFetchTs) return { ask: patch.ask, bid: patch.bid };
      const entry = this.marketData?.[itemHrid]?.[String(enhancementLevel)];
      return entry ? { ask: normalizePrice(entry.a), bid: normalizePrice(entry.b) } : null;
    }
    getOrderBook(itemHrid, enhancementLevel = 0) {
      return this.orderBookCache.get(`${itemHrid}:${enhancementLevel}`) ?? null;
    }
    async getVolumeStats(itemHrid, enhancementLevel = 0) {
      if (!itemHrid || itemHrid === "/items/") return null;
      const key = `${itemHrid}:${enhancementLevel}`;
      const mem = this.volumeMemCache.get(key);
      if (mem && Date.now() - mem.ts < VOLUME_TTL_MS) return mem.stats;
      const inflight = this.volumePending.get(key);
      if (inflight) return inflight;
      const promise = (async () => {
        try {
          const cached = await this.idbGet(STORE_VOLUME, key);
          let rows = null;
          if (cached && Array.isArray(cached.rows) && Date.now() - cached.ts < VOLUME_TTL_MS) {
            rows = cached.rows;
          } else {
            const raw = await requestJson(
              `${Q7_API_HOST}/api/market/history?item_id=${encodeURIComponent(itemHrid)}&variant=${enhancementLevel}&days=7`,
              6e3
            );
            if (Array.isArray(raw)) rows = raw;
            else if (raw && typeof raw === "object") {
              const first = Array.isArray(raw[itemHrid]) ? raw[itemHrid] : Object.values(raw).find(Array.isArray);
              rows = Array.isArray(first) ? first : [];
            }
            if (rows?.length) void this.idbSet(STORE_VOLUME, { key, rows, ts: Date.now() });
          }
          if (!rows) return null;
          const stats = this.computeVolumeStats(itemHrid, enhancementLevel, rows);
          this.volumeMemCache.set(key, { stats, ts: Date.now() });
          evictOldest(this.volumeMemCache, 200);
          return stats;
        } catch {
          return null;
        } finally {
          this.volumePending.delete(key);
        }
      })();
      this.volumePending.set(key, promise);
      return promise;
    }
    computeVolumeStats(itemHrid, enhancementLevel, rows) {
      const nowSec = Math.floor(Date.now() / 1e3);
      const calcWindow = (days) => {
        const cutoff = nowSec - days * 86400;
        const slice = rows.filter((r) => typeof r?.time === "number" && r.time >= cutoff && r.v > 0);
        let volume = 0;
        let pv = 0;
        let buyVolume = 0;
        let sellVolume = 0;
        const hourly = /* @__PURE__ */ new Map();
        const priceList = [];
        for (const r of slice) {
          volume += r.v;
          pv += r.p * r.v;
          if (r.p > 0) priceList.push({ price: r.p, volume: r.v });
          const hr = Math.floor(r.time / 3600);
          const list = hourly.get(hr);
          if (list) list.push(r);
          else hourly.set(hr, [r]);
        }
        let prevAsk = 0;
        let prevBid = 0;
        for (const hr of Array.from(hourly.keys()).sort((a, b) => a - b)) {
          const hrRows = hourly.get(hr);
          let askSum = 0;
          let askN = 0;
          let bidSum = 0;
          let bidN = 0;
          for (const x of hrRows) {
            if ((x.a || 0) > 0) {
              askSum += x.a;
              askN++;
            }
            if ((x.b || 0) > 0) {
              bidSum += x.b;
              bidN++;
            }
          }
          const avgAsk = askN ? askSum / askN : prevAsk;
          const avgBid = bidN ? bidSum / bidN : prevBid;
          for (const r of hrRows) {
            if (avgAsk > 0 && r.p >= avgAsk || prevAsk > 0 && r.p >= prevAsk) buyVolume += r.v;
            else if (avgBid > 0 && r.p <= avgBid || prevBid > 0 && r.p <= prevBid) sellVolume += r.v;
            else if (avgAsk > avgBid && avgBid > 0) {
              const ratio = Math.max(0, Math.min(1, (r.p - avgBid) / (avgAsk - avgBid)));
              buyVolume += r.v * ratio;
              sellVolume += r.v * (1 - ratio);
            } else {
              buyVolume += r.v * 0.5;
              sellVolume += r.v * 0.5;
            }
          }
          if (avgAsk > 0) prevAsk = avgAsk;
          if (avgBid > 0) prevBid = avgBid;
        }
        priceList.sort((a, b) => a.price - b.price);
        let medianPrice = 0;
        let accum = 0;
        const midVol = volume / 2;
        for (const entry of priceList) {
          accum += entry.volume;
          if (accum >= midVol) {
            medianPrice = entry.price;
            break;
          }
        }
        return {
          volume,
          avgPrice: volume > 0 ? pv / volume : 0,
          medianPrice,
          buyVolume: Math.round(buyVolume),
          sellVolume: Math.round(sellVolume),
          minPrice: priceList.length ? this.roundLegalPrice(priceList[0].price, "down") : 0,
          maxPrice: priceList.length ? this.roundLegalPrice(priceList[priceList.length - 1].price, "up") : 0
        };
      };
      let minP = Infinity;
      let maxP = 0;
      for (const r of rows) {
        if (typeof r.p === "number" && r.p > 0) {
          if (r.p < minP) minP = r.p;
          if (r.p > maxP) maxP = r.p;
        }
      }
      return {
        itemHrid,
        enhancementLevel,
        updatedAt: Date.now(),
        d1: calcWindow(1),
        d3: calcWindow(3),
        d5: calcWindow(5),
        minPrice: minP < Infinity ? this.roundLegalPrice(minP, "down") : 0,
        maxPrice: maxP > 0 ? this.roundLegalPrice(maxP, "up") : 0
      };
    }
    getPriceStepAt(price) {
      const p = Math.trunc(price);
      if (p < 100) return 1;
      const text = String(p);
      const digits = text.length;
      const lead = text[0];
      if (lead === "1" || lead === "2") return digits >= 4 ? 5 * Math.pow(10, digits - 4) : 1;
      if (lead === "3" || lead === "4") return digits >= 3 ? Math.pow(10, digits - 3) : 1;
      return digits >= 3 ? 2 * Math.pow(10, digits - 3) : 1;
    }
    roundLegalPrice(price, direction) {
      if (!Number.isFinite(price) || price <= 0) return 0;
      const p = Math.trunc(price);
      if (p <= 1) return 1;
      const step = this.getPriceStepAt(p);
      const lower = p - p % step;
      return direction === "up" && p > lower ? lower + step : Math.max(1, lower);
    }
    stepLegalPrice(price, deltaSteps) {
      if (!Number.isFinite(price) || price <= 0) return 1;
      let cur = this.roundLegalPrice(price, deltaSteps >= 0 ? "up" : "down");
      const steps = Math.abs(Math.trunc(deltaSteps));
      const dir = deltaSteps >= 0 ? 1 : -1;
      for (let i = 0; i < steps; i++) {
        if (dir > 0) cur += this.getPriceStepAt(cur);
        else if (cur <= 1) {
          cur = 1;
          break;
        } else {
          const down = cur - 1;
          cur = Math.max(1, down - down % this.getPriceStepAt(down));
        }
      }
      return Math.max(1, cur);
    }
    onPriceUpdate(cb) {
      this.listeners.add(cb);
      return () => this.listeners.delete(cb);
    }
    notify() {
      for (const cb of this.listeners) {
        try {
          cb();
        } catch (err) {
          console.error("[MWI Lite marketStore] listener error:", err);
        }
      }
    }
  };
  var marketStore = new LiteMarketStore();

  // src/core/dom-scheduler.ts
  var ROUTE_SELECTORS = [
    ["market", '[class*="MarketplacePanel_marketplacePanel"]'],
    ["labyrinth", '[class*="LabyrinthPanel_labyrinthPanel"]'],
    ["combat", '[class*="BattlePanel_"], [class*="CombatPanel_"], [class*="DungeonPanel_"]'],
    ["tasks", '[class*="TasksPanel_"]'],
    ["house", ['[class*="HousePanel_housePanel"]', '[class*="HousePanel_"]']],
    ["guild", '[class*="GuildPanel_guildPanel"]'],
    [
      "production",
      '[class*="GatheringProductionSkillPanel_"], [class*="SkillActionDetail_"], [class*="EnhancingPanel_"], [class*="AlchemyPanel_"]'
    ],
    ["calculator", "#mwi-lite-calculator-panel"]
  ];
  var ROUTE_CLASS_RE = /Panel_|TabPanel_|hidden-route/;
  var CHAT_SEL = '[class*="Chat_"], [class*="ChatHistory_"]';
  var MODAL_SEL = '[class*="Modal_"], .MuiModal-root, [class*="QueuedActions_"]';
  var HEADER_SEL = '[class*="Header_"], [class*="NavigationBar_"]';
  function isPureLiteNode(node) {
    if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
    const el = node;
    return el.hasAttribute("data-mwi-lite") || el.closest("[data-mwi-lite]") !== null;
  }
  function classText(el) {
    return el && typeof el.className === "string" ? el.className : "";
  }
  var SingleRafDomScheduler = class {
    observer = null;
    tasks = /* @__PURE__ */ new Map();
    routeListeners = /* @__PURE__ */ new Set();
    activeRoute = "other";
    activeRouteEl = null;
    rafId = null;
    lastRunTs = 0;
    cooldownTimer = null;
    pendingDirty = 0;
    minIntervalMs = 100;
    classifyTarget(node) {
      const el = node && node.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement || null;
      if (!el || el === document.body || el === document.documentElement) return DOM_SCOPE.ALL;
      if (el.closest(CHAT_SEL)) return 0;
      if (this.activeRouteEl && this.activeRouteEl.contains(el)) return DOM_SCOPE.ROUTE;
      if (el.closest(".MuiTooltip-popper")) return DOM_SCOPE.TOOLTIP;
      if (el.closest(MODAL_SEL)) return DOM_SCOPE.MODAL;
      if (el.closest(HEADER_SEL)) return DOM_SCOPE.HEADER;
      return DOM_SCOPE.ALL;
    }
    start() {
      if (this.observer) return;
      const attach = () => {
        if (!document.body) {
          setTimeout(attach, 20);
          return;
        }
        this.observer = new MutationObserver((mutations) => {
          let dirty = 0;
          for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            if (m.target instanceof Element && isPureLiteNode(m.target)) continue;
            if (m.type === "attributes") {
              if (m.target instanceof Element) {
                if (m.target === this.activeRouteEl || this.activeRouteEl && m.target.contains(this.activeRouteEl) || ROUTE_CLASS_RE.test(classText(m.target))) {
                  dirty |= DOM_SCOPE.ALL;
                }
              }
              if (dirty === DOM_SCOPE.ALL) break;
              continue;
            }
            if (m.addedNodes.length > 0) {
              let allLite = true;
              for (let j = 0; j < m.addedNodes.length; j++) {
                const added = m.addedNodes[j];
                if (added.nodeType !== Node.ELEMENT_NODE || !isPureLiteNode(added)) {
                  allLite = false;
                  if (m.target === document.body && added.nodeType === Node.ELEMENT_NODE) {
                    const cls = classText(added);
                    if (cls.includes("MuiTooltip-popper")) dirty |= DOM_SCOPE.TOOLTIP;
                    else if (cls.includes("Modal_") || cls.includes("MuiModal")) dirty |= DOM_SCOPE.MODAL;
                    else dirty |= DOM_SCOPE.ALL;
                  }
                  break;
                }
              }
              if (allLite) continue;
            }
            if (m.target !== document.body || m.removedNodes.length > 0) {
              dirty |= this.classifyTarget(m.target);
            }
            if (dirty === DOM_SCOPE.ALL) break;
          }
          if (dirty !== 0) {
            this.pendingDirty |= dirty;
            this.scheduleRun(false);
          }
        });
        this.observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ["class", "hidden"]
        });
        this.pendingDirty = DOM_SCOPE.ALL;
        this.scheduleRun(true);
      };
      attach();
    }
    findVisibleEl(selector) {
      const selectors = typeof selector === "string" ? [selector] : selector;
      for (let s = 0; s < selectors.length; s++) {
        const els = document.querySelectorAll(selectors[s]);
        for (let i = 0; i < els.length; i++) {
          if (isFastVisible(els[i])) return els[i];
        }
      }
      return null;
    }
    detectRoute() {
      if (this.activeRoute !== "other" && this.activeRoute !== "calculator" && isFastVisible(this.activeRouteEl)) {
        return this.activeRoute;
      }
      for (let i = 0; i < ROUTE_SELECTORS.length; i++) {
        const [route, sel] = ROUTE_SELECTORS[i];
        const el = this.findVisibleEl(sel);
        if (el) {
          this.activeRouteEl = el;
          return route;
        }
      }
      this.activeRouteEl = null;
      return "other";
    }
    getActiveRoute() {
      return this.activeRoute;
    }
    getActiveRouteElement() {
      if (this.activeRouteEl && this.activeRouteEl.isConnected) {
        return this.activeRouteEl;
      }
      return null;
    }
    registerDomHandler(id, routes, cb, scope = DOM_SCOPE.ROUTE) {
      this.tasks.set(id, { id, routes, scope, cb });
      this.pendingDirty |= DOM_SCOPE.ALL;
      this.scheduleRun(true);
      return () => {
        this.tasks.delete(id);
      };
    }
    onRouteChange(cb) {
      this.routeListeners.add(cb);
      return () => this.routeListeners.delete(cb);
    }
    scheduleRun(immediate = false) {
      if (this.pendingDirty === 0) this.pendingDirty = DOM_SCOPE.ALL;
      if (immediate) {
        this.flush();
        return;
      }
      const now = performance.now();
      const elapsed = now - this.lastRunTs;
      if (elapsed < this.minIntervalMs) {
        if (this.cooldownTimer === null) {
          this.cooldownTimer = window.setTimeout(() => {
            this.cooldownTimer = null;
            this.queueRaf();
          }, Math.max(16, this.minIntervalMs - elapsed));
        }
        return;
      }
      this.queueRaf();
    }
    queueRaf() {
      if (this.rafId !== null) return;
      this.rafId = requestAnimationFrame(() => {
        this.rafId = null;
        this.flush();
      });
    }
    flush() {
      if (!document.body) return;
      this.lastRunTs = performance.now();
      let dirty = this.pendingDirty || DOM_SCOPE.ALL;
      this.pendingDirty = 0;
      const prevRoute = this.activeRoute;
      const needRouteCheck = !this.activeRouteEl || !this.activeRouteEl.isConnected || (dirty & DOM_SCOPE.ALL) === DOM_SCOPE.ALL;
      const nextRoute = needRouteCheck ? this.detectRoute() : prevRoute;
      if (nextRoute !== prevRoute) {
        this.activeRoute = nextRoute;
        dirty = DOM_SCOPE.ALL;
        for (const fn of this.routeListeners) {
          try {
            fn(nextRoute, prevRoute);
          } catch (err) {
            console.error("[MWI Lite domScheduler] route listener error:", err);
          }
        }
      }
      for (const task of this.tasks.values()) {
        if (task.routes && !task.routes.includes(nextRoute)) continue;
        if ((task.scope & dirty) === 0) continue;
        try {
          task.cb(document, nextRoute, dirty);
        } catch (err) {
          console.error(`[MWI Lite domScheduler] task error (${task.id}):`, err);
        }
      }
    }
  };
  var domScheduler = new SingleRafDomScheduler();

  // src/core/registry.ts
  var TOGGLES_STORAGE_KEY = "feature_toggles_v1";
  var FeatureRegistry = class {
    entries = /* @__PURE__ */ new Map();
    savedToggles = {};
    initialized = false;
    constructor() {
      this.savedToggles = storage.get(TOGGLES_STORAGE_KEY, {});
    }
    register(mod) {
      const saved = this.savedToggles[mod.id];
      const enabled = typeof saved === "boolean" ? saved : mod.defaultEnabled;
      this.entries.set(mod.id, { module: mod, enabled });
      if (this.initialized && enabled) {
        this.startModule(this.entries.get(mod.id));
      }
    }
    registerAll(mods) {
      for (const m of mods) {
        this.register(m);
      }
    }
    initAll() {
      if (this.initialized) return;
      this.initialized = true;
      for (const entry of this.entries.values()) {
        if (entry.enabled) {
          this.startModule(entry);
        }
      }
    }
    isEnabled(id) {
      return this.entries.get(id)?.enabled ?? false;
    }
    setEnabled(id, enabled) {
      const entry = this.entries.get(id);
      if (!entry || entry.enabled === enabled) return;
      entry.enabled = enabled;
      this.savedToggles[id] = enabled;
      storage.set(TOGGLES_STORAGE_KEY, this.savedToggles);
      if (enabled) {
        this.startModule(entry);
        domScheduler.scheduleRun(true);
      } else {
        this.stopModule(entry);
      }
    }
    list() {
      return Array.from(this.entries.values()).map((e) => ({
        module: e.module,
        enabled: e.enabled
      }));
    }
    createContext() {
      return {
        pageWindow: getPageWindow(),
        wsBus,
        gameData,
        marketStore,
        domScheduler,
        storage,
        i18n,
        addStyle,
        isFeatureEnabled: (id) => this.isEnabled(id)
      };
    }
    startModule(entry) {
      const ctx = this.createContext();
      try {
        const cleanup = entry.module.init(ctx);
        if (typeof cleanup === "function") {
          entry.dispose = cleanup;
        }
      } catch (err) {
        console.error(`[MWI Lite] Failed to init ${entry.module.id}:`, err);
      }
      if (typeof entry.module.onDom === "function") {
        const mod = entry.module;
        entry.unregDom = domScheduler.registerDomHandler(
          mod.id,
          mod.routes,
          (doc, route, dirty) => {
            mod.onDom?.(doc, route, dirty);
          },
          mod.domScope
        );
      }
    }
    stopModule(entry) {
      try {
        entry.unregDom?.();
      } catch {
      }
      entry.unregDom = void 0;
      try {
        entry.dispose?.();
      } catch (err) {
        console.error(`[MWI Lite] Failed to dispose ${entry.module.id}:`, err);
      }
      entry.dispose = void 0;
    }
  };
  var registry = new FeatureRegistry();

  // src/core/pixel-theme.ts
  function mountPixelTheme() {
    addStyle(
      "core-pixel-theme",
      `
    :root {
      --mwi-px-panel-bg: linear-gradient(180deg, #121c3b 0%, #0c1228 100%);
      --mwi-px-card-bg: linear-gradient(180deg, #17244d 0%, #0e1634 100%);
      --mwi-px-head-bg: linear-gradient(180deg, #1d2c5e 0%, #141f46 100%);
      --mwi-px-btn-bg: linear-gradient(180deg, #324a8f 0%, #22356b 100%);
      --mwi-px-btn-hover: linear-gradient(180deg, #405eb3 0%, #2b4385 100%);
      --mwi-px-btn-green: linear-gradient(180deg, #1f6d43 0%, #165132 100%);
      --mwi-px-btn-green-hover: linear-gradient(180deg, #278452 0%, #1d643e 100%);
      --mwi-px-btn-gold: linear-gradient(180deg, #7c580c 0%, #523907 100%);
      --mwi-px-btn-red: linear-gradient(180deg, #7f1d1d 0%, #581313 100%);
      --mwi-px-border: #9dbbff;
      --mwi-px-border-bright: #d5e5ff;
      --mwi-px-border-inner: #4f6fc4;
      --mwi-px-border-dark: #070b16;
      --mwi-px-text: #e2e8f0;
      --mwi-px-sub: #9dbbff;
      --mwi-px-muted: #7f95cc;
      --mwi-px-green: #4ade80;
      --mwi-px-green-soft: #86efac;
      --mwi-px-gold: #fde047;
      --mwi-px-accent: #93c5fd;
      --mwi-px-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      --mwi-px-shadow-panel: 0 0 0 2px #060913, 0 14px 36px rgba(0, 0, 0, 0.72), inset 0 0 0 2px #1c2b59, inset 0 0 0 4px #4f6fc4;
      --mwi-px-shadow-card: 0 0 0 2px #070b16, inset 0 0 0 2px #293e7a, inset 0 1px 0 2px #5273c7;
      --mwi-px-shadow-btn: 0 0 0 1px #080d1a, inset 1px 1px 0 #7096ee, inset -1px -1px 0 #152147;
    }
    .mwi-px-panel {
      background: var(--mwi-px-panel-bg);
      border: 2px solid var(--mwi-px-border-bright);
      border-radius: 0;
      box-shadow: var(--mwi-px-shadow-panel);
      color: var(--mwi-px-text);
      font-family: var(--mwi-px-mono);
      font-variant-numeric: tabular-nums;
      box-sizing: border-box;
    }
    .mwi-px-card {
      background: var(--mwi-px-card-bg);
      border: 2px solid var(--mwi-px-border);
      border-radius: 0;
      box-shadow: var(--mwi-px-shadow-card);
      color: var(--mwi-px-text);
      font-family: var(--mwi-px-mono);
      font-variant-numeric: tabular-nums;
      box-sizing: border-box;
    }
    .mwi-px-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 12px;
      background: var(--mwi-px-head-bg);
      border-bottom: 2px solid var(--mwi-px-border-inner);
    }
    .mwi-px-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      padding: 3px 9px;
      border: 1px solid var(--mwi-px-border);
      border-radius: 0;
      background: var(--mwi-px-btn-bg);
      box-shadow: var(--mwi-px-shadow-btn);
      color: #f8fafc;
      font-family: var(--mwi-px-mono);
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.25;
      cursor: pointer;
      white-space: nowrap;
      box-sizing: border-box;
    }
    .mwi-px-btn:hover:not(:disabled) { background: var(--mwi-px-btn-hover); color: #fff; }
    .mwi-px-btn:active:not(:disabled) { transform: translateY(1px); }
    .mwi-px-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .mwi-px-btn-green {
      background: var(--mwi-px-btn-green);
      border-color: var(--mwi-px-green-soft);
      box-shadow: 0 0 0 1px #06140c, inset 1px 1px 0 #4ade80, inset -1px -1px 0 #0e3821;
    }
    .mwi-px-btn-green:hover:not(:disabled) { background: var(--mwi-px-btn-green-hover); }
    .mwi-px-btn-gold {
      background: var(--mwi-px-btn-gold);
      border-color: var(--mwi-px-gold);
      color: #fef08a;
    }
    .mwi-px-btn-red {
      background: var(--mwi-px-btn-red);
      border-color: #fca5a5;
      box-shadow: 0 0 0 1px #080d1a, inset 1px 1px 0 #f87171;
      color: #fff;
    }
    .mwi-px-input {
      background: #0b1124;
      color: #f8fafc;
      border: 1px solid #5c7cd4;
      border-radius: 0;
      padding: 3px 6px;
      font-family: var(--mwi-px-mono);
      font-size: 12px;
      box-sizing: border-box;
    }
    .mwi-px-modal-bg {
      position: fixed;
      inset: 0;
      z-index: 9900;
      background: rgba(5, 8, 18, 0.78);
      display: none;
      align-items: center;
      justify-content: center;
    }
    .mwi-px-modal-bg.open { display: flex; }
    `
    );
  }
  var HUGUNN_ICON_PATHS = '<path fill="#070b16" d="M6 1h5v1H6zM5 2h1v1H5zM11 2h1v1H11zM4 3h1v1H4zM12 3h1v1H12zM4 4h1v1H4zM12 4h3v1H12zM3 5h1v1H3zM10 5h1v1H10zM15 5h1v1H15zM3 6h1v1H3zM10 6h1v1H10zM15 6h1v1H15zM2 7h1v1H2zM10 7h5v1H10zM2 8h1v1H2zM10 8h1v1H10zM1 9h1v1H1zM9 9h1v1H9zM1 10h1v1H1zM4 10h2v1H4zM8 10h1v1H8zM2 11h2v1H2zM6 11h3v1H6z"/><path fill="#121c3b" d="M9 5h1v1H9zM3 7h1v1H3zM3 8h2v1H3zM9 8h1v1H9zM2 9h3v1H2zM8 9h1v1H8zM2 10h2v1H2zM6 10h2v1H6z"/><path fill="#25418c" d="M8 3h1v1H8zM7 4h2v1H7zM10 4h1v1H10zM7 5h2v1H7zM5 6h2v1H5zM9 6h1v1H9zM5 7h3v1H5zM9 7h1v1H9zM6 8h3v1H6zM6 9h2v1H6z"/><path fill="#4f7ce8" d="M6 2h4v1H6zM5 3h1v1H5zM5 4h1v1H5zM4 5h2v1H4zM4 6h1v1H4zM7 6h2v1H7zM4 7h1v1H4zM8 7h1v1H8zM5 8h1v1H5zM5 9h1v1H5z"/><path fill="#9dbbff" d="M10 2h1v1H10zM6 3h2v1H6zM6 4h1v1H6zM6 5h1v1H6z"/><path fill="#38bdf8" d="M11 3h1v1H11zM9 4h1v1H9zM11 4h1v1H11z"/><path fill="#ffffff" d="M9 3h2v1H9z"/><path fill="#fde047" d="M2 0h1v1H2zM11 5h4v1H11zM14 11h1v1H14z"/><path fill="#f59e0b" d="M11 6h2v1H11zM5 12h1v1H5zM8 12h1v1H8zM4 13h2v1H4zM8 13h2v1H8z"/><path fill="#b45309" d="M13 6h2v1H13z"/>';
  function getHugunnIconSvg(size = 16) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true" style="display:inline-block;flex:0 0 auto;image-rendering:pixelated">${HUGUNN_ICON_PATHS}</svg>`;
  }

  // src/core/version.ts
  var HUGUNN_VERSION = true ? "1.11.2" : "dev";

  // src/core/settings-ui.ts
  var SETTINGS_BTN_ID = "mwi-lite-settings-btn";
  var SETTINGS_MODAL_ID = "mwi-lite-settings-modal";
  var CATEGORY_LABELS = {
    market: ["市场与经济", "Market & Economy"],
    planner: ["规划与队列", "Planner & Queue"],
    combat: ["战斗与迷宫", "Combat & Labyrinth"]
  };
  function mountSettingsUI(isWorkerActiveFn) {
    addStyle(
      "settings-ui",
      `
    #${SETTINGS_BTN_ID} { margin-left: 8px; gap: 5px; user-select: none; }
    #${SETTINGS_BTN_ID}.mwi-lite-floating { position: fixed; right: 14px; bottom: 14px; z-index: 9500; box-shadow: 0 0 0 2px #070b16, 0 4px 12px rgba(0,0,0,0.6); }
    #${SETTINGS_MODAL_ID} { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    #${SETTINGS_MODAL_ID} .mwi-lite-card { width: min(640px, 92vw); max-height: 82vh; display: flex; flex-direction: column; overflow: hidden; }
    #${SETTINGS_MODAL_ID} .mwi-lite-title { display: inline-flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 800; color: #fff; text-shadow: 2px 2px 0 #070b16; }
    #${SETTINGS_MODAL_ID} .mwi-lite-status { font-size: 11.5px; color: var(--mwi-px-sub); margin-top: 2px; font-family: var(--mwi-px-mono); }
    #${SETTINGS_MODAL_ID} .mwi-lite-body { padding: 12px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
    #${SETTINGS_MODAL_ID} .mwi-lite-group-title { font-size: 11.5px; font-weight: 800; color: var(--mwi-px-gold); margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px dashed #2b3f7d; }
    #${SETTINGS_MODAL_ID} .mwi-lite-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 10px; background: var(--mwi-px-card-bg); border: 1px solid #2b3f7d; margin-bottom: 5px; cursor: pointer; }
    #${SETTINGS_MODAL_ID} .mwi-lite-row:hover { border-color: var(--mwi-px-border); }
    #${SETTINGS_MODAL_ID} .mwi-lite-row-name { font-size: 13px; font-weight: 700; color: #f8fafc; }
    #${SETTINGS_MODAL_ID} .mwi-lite-row-desc { font-size: 11px; color: var(--mwi-px-sub); margin-top: 2px; line-height: 1.35; }
    #${SETTINGS_MODAL_ID} input[type="checkbox"] { width: 16px; height: 16px; accent-color: #4ade80; flex-shrink: 0; cursor: pointer; }
    #${SETTINGS_MODAL_ID} .mwi-lite-credits { margin-top: 4px; padding: 8px 11px; background: #091024; border: 1px solid var(--mwi-px-border-inner); font-size: 10.5px; line-height: 1.5; color: var(--mwi-px-muted); }
    #${SETTINGS_MODAL_ID} .mwi-lite-credits b { color: var(--mwi-px-sub); }
    `
    );
    const renderModal = () => {
      let modal = document.getElementById(SETTINGS_MODAL_ID);
      if (!modal) {
        modal = createEl("div", { id: SETTINGS_MODAL_ID, className: "mwi-px-modal-bg", "data-mwi-lite": "1" });
        modal.addEventListener("click", (ev) => {
          if (ev.target === modal) modal?.classList.remove("open");
        });
        document.body.appendChild(modal);
      }
      const items = registry.list();
      const enabledCount = items.filter((i) => i.enabled).length;
      const workerTxt = isWorkerActiveFn() ? i18n.t("迷宫 Worker 运行中 (1 线程)", "Labyrinth Worker Active (1 thread)") : i18n.t("迷宫 Worker 休眠 (0 线程)", "Labyrinth Worker Idle (0 threads)");
      const groupsHtml = ["market", "planner", "combat"].map((cat) => {
        const list = items.filter((x) => x.module.category === cat);
        if (!list.length) return "";
        const [zhCat, enCat] = CATEGORY_LABELS[cat];
        const rowsHtml = list.map(
          ({ module, enabled }) => `<label class="mwi-lite-row"><div><div class="mwi-lite-row-name">${i18n.t(module.nameZh, module.nameEn)}</div><div class="mwi-lite-row-desc">${i18n.t(module.descriptionZh, module.descriptionEn)}</div></div><input type="checkbox" data-mwi-lite-toggle="${module.id}" ${enabled ? "checked" : ""} /></label>`
        ).join("");
        return `<div><div class="mwi-lite-group-title">${i18n.t(zhCat, enCat)}</div>${rowsHtml}</div>`;
      }).join("");
      modal.innerHTML = `
      <div class="mwi-lite-card mwi-px-panel">
        <div class="mwi-lite-header mwi-px-head">
          <div>
            <div class="mwi-lite-title">${getHugunnIconSvg(18)}<span>MWI · Hugunn v${HUGUNN_VERSION}</span></div>
            <div class="mwi-lite-status">${i18n.t(`已启用 ${enabledCount}/${items.length} 模块`, `${enabledCount}/${items.length} modules enabled`)} · ${i18n.t("当前路由", "Route")}: <b>${domScheduler.getActiveRoute()}</b> · ${workerTxt}</div>
          </div>
          <button type="button" class="mwi-lite-close mwi-px-btn mwi-px-btn-red">${i18n.t("关闭", "Close")}</button>
        </div>
        <div class="mwi-lite-body">
          ${groupsHtml}
          <div class="mwi-lite-credits">
            <b>${i18n.t("致谢与上游原作者 (CC-BY-NC-SA-4.0 / MIT)：", "Credits & Upstream Authors (CC-BY-NC-SA-4.0 / MIT):")}</b><br/>
            ${i18n.t(
        "迷宫胜率引擎：dakonglong (@dakonlong3, #566829) & shykai (MWICombatSimulatorTest)；经济/净资产/强化/规划算法：Toolasha (Celasha) & MWITools (bot7420, shykai, DrDucky, Frotty, Truth_Light 等)；市场快捷/排序：Foreversunny (#577171)、adudu；交易量显示：baozhi、perfectpure & Q7 行情 API；掉落运气统计：Weierstras (#536205)；动作与任务参考：zqzhang1996 (MWI_Toolkit)。",
        "Labyrinth Clear Rate: dakonglong (@dakonlong3, #566829) & shykai (MWICombatSimulatorTest); Economy/Networth/Enhancing/Planner: Toolasha (Celasha) & MWITools (bot7420, shykai, DrDucky, Frotty, Truth_Light, et al.); Market Shortcuts/Sort: Foreversunny (#577171), adudu; Market Volume: baozhi, perfectpure & Q7 Market API; Loot Luck Stats: Weierstras (#536205); Task/Action helpers: zqzhang1996 (MWI_Toolkit)."
      )}
          </div>
        </div>
      </div>`;
      modal.querySelector(".mwi-lite-close")?.addEventListener("click", () => modal?.classList.remove("open"));
      modal.querySelectorAll("input[data-mwi-lite-toggle]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const id = cb.getAttribute("data-mwi-lite-toggle");
          if (id) {
            registry.setEnabled(id, cb.checked);
            renderModal();
          }
        });
      });
      return modal;
    };
    const openSettings = () => renderModal().classList.add("open");
    if (typeof GM_registerMenuCommand === "function") {
      try {
        GM_registerMenuCommand("✦ MWI · Hugunn 设置 / Settings", openSettings);
      } catch {
      }
    }
    const ensureButton = () => {
      if (!document.body) return;
      let btn = document.getElementById(SETTINGS_BTN_ID);
      if (btn && btn.isConnected && !btn.classList.contains("mwi-lite-floating") && btn.previousElementSibling?.matches('[class*="Header_totalLevel"]')) {
        return;
      }
      const headerTarget = document.querySelector('[class*="Header_totalLevel"]') || document.querySelector('[class*="Header_info"]') || document.querySelector('[class*="Header_header"]');
      if (!btn) {
        btn = createEl("button", {
          id: SETTINGS_BTN_ID,
          type: "button",
          className: "mwi-px-btn",
          "data-mwi-lite": "1",
          title: i18n.t("打开 MWI · Hugunn 设置", "Open MWI · Hugunn Settings"),
          innerHTML: `${getHugunnIconSvg(15)}<span>Hugunn</span>`,
          onClick: openSettings
        });
      }
      if (headerTarget?.parentElement) {
        btn.classList.remove("mwi-lite-floating");
        if (btn.parentElement !== headerTarget.parentElement || btn.previousElementSibling !== headerTarget) {
          headerTarget.parentElement.insertBefore(btn, headerTarget.nextSibling);
        }
      } else if (!btn.isConnected) {
        btn.classList.add("mwi-lite-floating");
        document.body.appendChild(btn);
      }
    };
    domScheduler.registerDomHandler("core-settings-btn", void 0, ensureButton, DOM_SCOPE.HEADER);
  }

  // src/features/combat/combat-luck-engine.ts
  var DUNGEON_PREFIXES = ["chimerical", "sinister", "enchanted", "pirate", "constellation"];
  var DUNGEON_ENTRY_KEYS = Object.fromEntries(
    DUNGEON_PREFIXES.map((p) => [`/items/${p}_chest`, `/items/${p}_entry_key`])
  );
  var DUNGEON_CHEST_KEYS = Object.fromEntries(
    DUNGEON_PREFIXES.flatMap((p) => [[`/items/${p}_chest`, `/items/${p}_chest_key`], [`/items/${p}_refinement_chest`, `/items/${p}_chest_key`]])
  );
  var CHEST_COST_FALLBACKS = {
    "/items/chimerical_chest": { keyAsk: 36e5, keyBid: 34e5, entryAsk: 21e4, entryBid: 19e4 },
    "/items/sinister_chest": { keyAsk: 67e5, keyBid: 64e5, entryAsk: 33e4, entryBid: 3e5 },
    "/items/enchanted_chest": { keyAsk: 82e5, keyBid: 78e5, entryAsk: 4e5, entryBid: 37e4 },
    "/items/pirate_chest": { keyAsk: 94e5, keyBid: 92e5, entryAsk: 46e4, entryBid: 44e4 }
  };
  var DUNGEON_CHEST_RE = /^\/items\/([a-z0-9_]+?)(_refinement)?_chest$/;
  function resolveDungeonKeyHrids(chestHrid, clientData) {
    if (!chestHrid || typeof chestHrid !== "string") return {};
    const itemMap = clientData?.itemDetailMap;
    const openableDetail = itemMap?.[chestHrid]?.openableDetail;
    let chestKeyHrid = typeof openableDetail?.keyItemHrid === "string" && openableDetail.keyItemHrid ? openableDetail.keyItemHrid : void 0;
    let entryKeyHrid;
    const match = DUNGEON_CHEST_RE.exec(chestHrid);
    const isRefinement = Boolean(match?.[2]);
    if (match) {
      const prefix = match[1];
      const candChestKey = `/items/${prefix}_chest_key`;
      if (!chestKeyHrid && (itemMap?.[candChestKey] || DUNGEON_CHEST_KEYS[chestHrid])) {
        chestKeyHrid = candChestKey;
      }
      if (!isRefinement) {
        const candEntryKey = `/items/${prefix}_entry_key`;
        if (itemMap?.[candEntryKey] || DUNGEON_ENTRY_KEYS[chestHrid]) {
          entryKeyHrid = candEntryKey;
        }
      }
    }
    if (!isRefinement && !entryKeyHrid && clientData?.actionDetailMap) {
      for (const detail of Object.values(clientData.actionDetailMap)) {
        if (!detail?.combatZoneInfo?.isDungeon) continue;
        const dInfo = detail.combatZoneInfo.dungeonInfo;
        const rewards = Array.isArray(dInfo?.rewardDropTable) ? dInfo.rewardDropTable : [];
        if (rewards.some((r) => r?.itemHrid === chestHrid)) {
          if (typeof dInfo?.keyItemHrid === "string" && dInfo.keyItemHrid) {
            entryKeyHrid = dInfo.keyItemHrid;
          }
          break;
        }
      }
    }
    return { chestKeyHrid, entryKeyHrid };
  }
  var AURA_ABILITY_SUFFIXES = [
    "revive",
    "insanity",
    "invincible",
    "fierce_aura",
    "aqua_aura",
    "sylvan_aura",
    "flame_aura",
    "speed_aura",
    "critical_aura"
  ];
  function getLuckColor(luck) {
    if (luck === null || !Number.isFinite(luck)) return "#cbd5e1";
    const c = Math.min(Math.max(luck, 0), 1);
    const h = c * 0.34, s = 0.9 - c * 0.25, v = 1 - c * 0.25;
    const i = Math.floor(h * 6), f = h * 6 - i;
    const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    const [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
    return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
  }
  function formatLuckPercent(luck) {
    return luck === null || !Number.isFinite(luck) ? "--" : `${(Math.min(Math.max(luck, 0), 1) * 100).toFixed(2)}%`;
  }
  var PRICE_UNITS = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];
  function formatCombatPrice(value) {
    if (!Number.isFinite(value)) return "0";
    const sign = value < 0 ? "-" : "", abs = Math.abs(value);
    if (abs < 1e4) return `${sign}${Math.round(abs)}`;
    for (const [unit, suffix] of PRICE_UNITS) {
      if (abs >= unit) return `${sign}${(abs / unit).toPrecision(4).replace(/\.?0+$/, "")}${suffix}`;
    }
    return `${sign}${Math.round(abs)}`;
  }
  function formatBattleDuration(seconds) {
    const sec = Math.max(0, Math.floor(seconds));
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
    return `${m}m ${String(sec % 60).padStart(2, "0")}s`;
  }
  function formatChatSummary(stat, mapName, tier, isZh) {
    const tag = tier > 0 ? ` T${tier}` : "";
    const dur = formatBattleDuration(stat.durationSec);
    const [inc, daily, exp, prof] = [stat.currentIncome, stat.dailyIncome, stat.dailyExpectation, stat.dailyProfit].map(formatCombatPrice);
    const luck = formatLuckPercent(stat.luck);
    return isZh ? `${mapName}${tag} (${dur}, ${stat.eph.toFixed(1)} 场/h) | 总计价值: ${inc}   每天收入: ${daily}/d   期望日入: ${exp}/d   预计日利: ${prof}/d   当前运气: ${luck}` : `${mapName}${tag} (${dur}, ${stat.eph.toFixed(1)} EPH) | Income: ${inc}   Daily: ${daily}/d   Expected: ${exp}/d   Profit: ${prof}/d   Luck: ${luck}`;
  }
  var fftTables = /* @__PURE__ */ new Map();
  function getFftTable(n) {
    let table = fftTables.get(n);
    if (table) return table;
    const bits = Math.round(Math.log2(n)), rev = new Uint32Array(n), half = n >>> 1;
    for (let i = 0; i < n; i++) {
      let x = i, r = 0;
      for (let b = 0; b < bits; b++) {
        r = r << 1 | x & 1;
        x >>>= 1;
      }
      rev[i] = r;
    }
    const cos = new Float64Array(half), sin = new Float64Array(half);
    for (let k = 0; k < half; k++) {
      const ang = -2 * Math.PI * k / n;
      cos[k] = Math.cos(ang);
      sin[k] = Math.sin(ang);
    }
    fftTables.set(n, table = { rev, cos, sin });
    return table;
  }
  function fftInPlace(re, im) {
    const n = re.length;
    if (n <= 1) return;
    const { rev, cos, sin } = getFftTable(n);
    for (let i = 0; i < n; i++) {
      const j = rev[i];
      if (i < j) {
        const tr = re[i];
        re[i] = re[j];
        re[j] = tr;
        const ti = im[i];
        im[i] = im[j];
        im[j] = ti;
      }
    }
    for (let size = 2; size <= n; size <<= 1) {
      const half = size >>> 1, step = n / size;
      for (let i = 0; i < n; i += size) {
        for (let j = 0; j < half; j++) {
          const wr = cos[j * step], wi = sin[j * step], k = i + j, l = k + half;
          const tr = wr * re[l] - wi * im[l], ti = wr * im[l] + wi * re[l];
          re[l] = re[k] - tr;
          im[l] = im[k] - ti;
          re[k] += tr;
          im[k] += ti;
        }
      }
    }
  }
  var rootCap = 0;
  var rootScratch = [];
  var cfPool = [];
  var cfPoolDepth = 0;
  function getRootScratch(n) {
    if (rootCap < n) {
      rootCap = n;
      rootScratch = Array.from({ length: 6 }, () => new Float64Array(n));
    }
    return rootScratch;
  }
  function fillRoots(angleStep, samples, cos, sin) {
    cos[0] = 1;
    sin[0] = 0;
    if (samples > 1) {
      cos[1] = Math.cos(angleStep);
      sin[1] = Math.sin(angleStep);
    }
    for (let i = 2; i < samples; i++) {
      const j = i >>> 1, k = i - j;
      sin[i] = sin[j] * cos[k] + cos[j] * sin[k];
      cos[i] = cos[j] * cos[k] - sin[j] * sin[k];
    }
  }
  function borrowBuf(samples) {
    const idx = cfPoolDepth++;
    let pair = cfPool[idx];
    if (!pair || pair.re.length < samples) cfPool[idx] = pair = { re: new Float64Array(samples), im: new Float64Array(samples) };
    return pair;
  }
  function constantCF(x) {
    return (samples, _scale, outRe, outIm) => {
      outRe.fill(x, 0, samples);
      outIm.fill(0, 0, samples);
    };
  }
  function mulListCF(cfs) {
    if (cfs.length === 0) return constantCF(1);
    if (cfs.length === 1) return cfs[0];
    return (samples, scale, outRe, outIm) => {
      cfs[0](samples, scale, outRe, outIm);
      const tmp = borrowBuf(samples);
      try {
        for (let c = 1; c < cfs.length; c++) {
          cfs[c](samples, scale, tmp.re, tmp.im);
          for (let i = 0; i < samples; i++) {
            const ar = outRe[i], ai = outIm[i], br = tmp.re[i], bi = tmp.im[i];
            outRe[i] = ar * br - ai * bi;
            outIm[i] = ar * bi + ai * br;
          }
        }
      } finally {
        cfPoolDepth--;
      }
    };
  }
  function powCF(cf, n) {
    if (n === 1) return cf;
    if (n <= 0) return constantCF(1);
    if (Number.isInteger(n)) {
      return (samples, scale, outRe, outIm) => {
        cf(samples, scale, outRe, outIm);
        for (let i = 0; i < samples; i++) {
          let rr = 1, ri = 0, br = outRe[i], bi = outIm[i], e = n;
          while (e > 0) {
            if (e & 1) {
              const tr = rr * br - ri * bi;
              ri = rr * bi + ri * br;
              rr = tr;
            }
            e >>>= 1;
            if (e > 0) {
              const tr = br * br - bi * bi;
              bi = 2 * br * bi;
              br = tr;
            }
          }
          outRe[i] = rr;
          outIm[i] = ri;
        }
      };
    }
    return (samples, scale, outRe, outIm) => {
      cf(samples, scale, outRe, outIm);
      for (let i = 0; i < samples; i++) {
        const r = outRe[i], im = outIm[i], arg = Math.atan2(im, r) * n, mag = Math.pow(r * r + im * im, n * 0.5);
        outRe[i] = mag * Math.cos(arg);
        outIm[i] = mag * Math.sin(arg);
      }
    };
  }
  function itemCountExpt(item) {
    return item.dropRate * (item.minCount + item.maxCount) * 0.5;
  }
  function itemCountVar(item) {
    const { minCount: l, maxCount: r, dropRate } = item;
    const F = (x) => {
      const a = Math.floor(x), p = x - a;
      return a * ((a * a + 0.5) / 3 + p * (a + p)) + p * p * 0.5;
    };
    let ex2;
    if (r > l + 1e-5) ex2 = (F(r) - F(l)) / (r - l);
    else {
      const x = (l + r) * 0.5, a = Math.floor(x), p = x - a;
      ex2 = a * a + 2 * a * p + p;
    }
    const ex = itemCountExpt(item);
    return Math.max(0, dropRate * ex2 - ex * ex);
  }
  function dropItemCharaFunc(item) {
    const { minCount: l, maxCount: r, dropRate, price } = item;
    if (dropRate <= 0 || price <= 0 || r <= 0) return constantCF(1);
    const eps = 1e-8, L = Math.ceil(l), R = Math.floor(r), mr = 1 - dropRate;
    if (L > R || r - l < eps) {
      const p = (l + r) * 0.5 - R, pr = p * dropRate, mpr = (1 - p) * dropRate;
      return (samples, scale, outRe, outIm) => {
        const [c1, s1, cR, sR] = getRootScratch(samples);
        const base = 2 * Math.PI * scale * price;
        fillRoots(base * (R + 1), samples, c1, s1);
        fillRoots(base * R, samples, cR, sR);
        for (let T = 0; T < samples; T++) {
          outRe[T] = c1[T] * pr + cR[T] * mpr + mr;
          outIm[T] = s1[T] * pr + sR[T] * mpr;
        }
      };
    }
    if (L === R) {
      const pL = dropRate * (L - l) * (L - l) / ((r - l) * 2);
      const pR = dropRate * (r - R) * (r - R) / ((r - l) * 2);
      const sumP = pL + pR, diffP = pR - pL;
      return (samples, scale, outRe, outIm) => {
        const [c, s, cR, sR] = getRootScratch(samples);
        const base = 2 * Math.PI * scale * price;
        fillRoots(base, samples, c, s);
        fillRoots(base * R, samples, cR, sR);
        for (let T = 0; T < samples; T++) {
          const a0 = dropRate + sumP * (c[T] - 1), a1 = diffP * s[T];
          outRe[T] = cR[T] * a0 - sR[T] * a1 + mr;
          outIm[T] = cR[T] * a1 + sR[T] * a0;
        }
      };
    }
    const dL = L - l, dR = r - R, dL2 = dL * dL, dR2 = dR * dR;
    const span = R - L, invLen = dropRate / (r - l), hasFracEnds = dL !== 0 || dR !== 0;
    return (samples, scale, outRe, outIm) => {
      const [c, s, cR, sR, cLBuf, sLBuf] = getRootScratch(samples);
      const base = 2 * Math.PI * scale * price;
      fillRoots(base, samples, c, s);
      fillRoots(base * R, samples, cR, sR);
      const cL = L === 1 ? c : cLBuf, sL = L === 1 ? s : sLBuf;
      if (L !== 1) fillRoots(base * L, samples, cL, sL);
      for (let T = 0; T < samples; T++) {
        const ctm1d2 = (c[T] - 1) * 0.5, std2 = s[T] * 0.5;
        const el0 = cL[T], el1 = sL[T], er0 = cR[T], er1 = sR[T];
        let ir0, ir1;
        if (ctm1d2 > -eps && std2 < eps && std2 > -eps) {
          ir0 = span * el0;
          ir1 = span * (el1 + std2 * (span - 1));
        } else {
          const n0 = er0 - el0, n1 = er1 - el1, d0 = ctm1d2 * 2, d1 = std2 * 2, mag = d0 * d0 + d1 * d1;
          ir0 = mag ? (n0 * d0 + n1 * d1) / mag : 0;
          ir1 = mag ? (n1 * d0 - n0 * d1) / mag : 0;
        }
        const m0 = 1 + ctm1d2;
        let sum0 = ir0 * m0 - ir1 * std2, sum1 = ir0 * std2 + ir1 * m0;
        if (hasFracEnds) {
          const kL0 = dL + dL2 * ctm1d2, kL1 = -dL2 * std2, kR0 = dR + dR2 * ctm1d2, kR1 = dR2 * std2;
          sum0 += kL0 * el0 - kL1 * el1 + kR0 * er0 - kR1 * er1;
          sum1 += kL0 * el1 + kL1 * el0 + kR0 * er1 + kR1 * er0;
        }
        outRe[T] = mr + invLen * sum0;
        outIm[T] = invLen * sum1;
      }
    };
  }
  var scaledBuf = [new Float64Array(0), new Float64Array(0), new Float64Array(0)];
  function getScaledCDF(cf, samples, scale) {
    const offset = 0.4, N = samples * 2;
    if (scaledBuf[0].length < N) scaledBuf = [new Float64Array(N), new Float64Array(N), new Float64Array(N)];
    const re = scaledBuf[0].subarray(0, N), im = scaledBuf[1].subarray(0, N), rawCdf = scaledBuf[2];
    cf(samples, scale * (1 - offset), re, im);
    re.fill(0, samples);
    im.fill(0, samples);
    fftInPlace(re, im);
    let sum = 0;
    for (let i = 0; i < N; i++) {
      re[i] -= 0.5;
      sum += re[i];
    }
    if (sum <= 0 || !Number.isFinite(sum)) return () => 0.5;
    const invSum = 1 / sum;
    for (let i = 0; i < N; i++) re[i] *= invSum;
    rawCdf[0] = (re[0] + re[N - 1]) * 0.5;
    for (let i = 1; i < N; i++) rawCdf[i] = rawCdf[i - 1] + (re[i] + re[i - 1]) * 0.5;
    const cdf = new Float64Array(N);
    const med4 = (a, b, c, d) => (a + b + c + d - Math.min(a, b, c, d) - Math.max(a, b, c, d)) * 0.5;
    cdf[0] = med4(rawCdf[N - 1] - 1, rawCdf[0], rawCdf[1], rawCdf[2]);
    for (let i = 1; i < N - 2; i++) cdf[i] = med4(rawCdf[i - 1], rawCdf[i], rawCdf[i + 1], rawCdf[i + 2]);
    cdf[N - 2] = med4(rawCdf[N - 3], rawCdf[N - 2], rawCdf[N - 1], rawCdf[0] + 1);
    cdf[N - 1] = med4(rawCdf[N - 2], rawCdf[N - 1], rawCdf[0] + 1, rawCdf[1] + 1);
    const base = cdf[Math.floor(N * (1 - offset))] - 1;
    cdf[0] -= base;
    for (let i = 1; i < N; i++) {
      const v = cdf[i] - base;
      cdf[i] = v < cdf[i - 1] ? cdf[i - 1] : v;
    }
    return (x) => {
      if (x < 0) return 0;
      if (x >= 1) return 1;
      const t = x * (1 - offset) * N - 0.5;
      const i = Math.min(N - 1, Math.max(0, Math.floor(t + 0.5)));
      const r = t - i, ci = cdf[i];
      const L = i === 0 ? cdf[N - 1] - 1 : cdf[i - 1];
      const R = i + 1 === N ? cdf[0] + 1 : cdf[i + 1];
      const ret = (r + 1) * (r - 0.5) * (r - 0.5) * (ci + L) + (1 - r) * (r + 0.5) * (r + 0.5) * (ci + R) + (r * r - 0.25) * ((r - 0.5) * (ci - L) + (r + 0.5) * (R - ci));
      return ret < 0 ? 0 : ret > 1 ? 1 : ret;
    };
  }
  function getCharaFuncCDF(cf, initialLimit, samples = 1024) {
    const eps = 1e-4, speed = 0.9;
    let limit = Math.max(100, initialLimit);
    for (let iter = 0; iter < 20; iter++) {
      const rough = getScaledCDF(cf, 64, 1 / limit);
      if (rough(speed) < 1 - eps) break;
      let l = 0, r = 1;
      for (let b = 0; b < 36; b++) {
        const mid = (l + r) * 0.5;
        if (rough(mid) < 1 - eps) l = mid;
        else r = mid;
      }
      const x = (l + r) * 0.5;
      if (x / speed > 1 - 1e-4 || x <= 1e-6) break;
      limit *= x / speed;
    }
    const finalCdf = getScaledCDF(cf, samples, 1 / limit);
    return { limit, cdf: (x) => finalCdf(x / limit) };
  }
  function computeExpectedSpawns(spawns, maxSpawnCount, maxTotalStrength) {
    const res = {};
    for (const m of spawns) res[m.hrid] = 0;
    if (!spawns.length || maxSpawnCount <= 0 || maxTotalStrength <= 0) return res;
    const N = Math.min(200, Math.floor(maxTotalStrength)), K = Math.min(50, Math.floor(maxSpawnCount)), stride = K + 1;
    const dp = new Float64Array((N + 1) * stride);
    dp[0] = 1;
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= K; j++) {
        const cur = dp[i * stride + j];
        if (!cur) continue;
        for (const m of spawns) {
          const ni = i + Math.max(1, Math.round(m.strength || 1)), nj = j + 1;
          if (ni > N || nj > K) continue;
          const val = cur * m.rate;
          dp[ni * stride + nj] += val;
          res[m.hrid] = (res[m.hrid] || 0) + val;
        }
      }
    }
    return res;
  }
  function normalWaveCF(spawnInfo, monsterDrops) {
    const { spawns, maxSpawnCount, maxTotalStrength } = spawnInfo;
    if (!spawns.length || maxSpawnCount <= 0 || maxTotalStrength <= 0) return constantCF(1);
    const spawnCfs = spawns.map((m) => mulListCF((monsterDrops[m.hrid] || []).map(dropItemCharaFunc)));
    const K = Math.min(50, Math.floor(maxSpawnCount)), N = Math.min(200, Math.floor(maxTotalStrength));
    const idMap = /* @__PURE__ */ new Map();
    const graph = [];
    const getId = (i, j) => {
      const k = i * (K + 1) + j;
      let id = idMap.get(k);
      if (id === void 0) {
        id = graph.length;
        idMap.set(k, id);
        graph.push({ init: 0, edges: [] });
      }
      return id;
    };
    getId(0, 0);
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= K; j++) {
        const id = idMap.get(i * (K + 1) + j);
        if (id === void 0) continue;
        for (let s = 0; s < spawns.length; s++) {
          const ni = i + Math.max(1, Math.round(spawns[s].strength || 1)), nj = j + 1;
          if (ni > N || nj > K) graph[id].init += spawns[s].rate;
          else graph[id].edges.push({ to: getId(ni, nj), spawnIdx: s });
        }
      }
    }
    let tabRe = new Float64Array(0), tabIm = new Float64Array(0);
    let dpRe = new Float64Array(0), dpIm = new Float64Array(0);
    return (samples, scale, outRe, outIm) => {
      if (tabRe.length < spawns.length * samples) {
        tabRe = new Float64Array(spawns.length * samples);
        tabIm = new Float64Array(spawns.length * samples);
      }
      if (dpRe.length < graph.length * samples) {
        dpRe = new Float64Array(graph.length * samples);
        dpIm = new Float64Array(graph.length * samples);
      }
      for (let s = 0; s < spawns.length; s++) {
        const sRe = tabRe.subarray(s * samples, (s + 1) * samples), sIm = tabIm.subarray(s * samples, (s + 1) * samples);
        spawnCfs[s](samples, scale, sRe, sIm);
        const rate = spawns[s].rate;
        for (let i = 0; i < samples; i++) {
          sRe[i] *= rate;
          sIm[i] *= rate;
        }
      }
      for (let u = graph.length - 1; u >= 0; u--) {
        const node = graph[u];
        const uRe = u === 0 ? outRe : dpRe.subarray(u * samples, (u + 1) * samples);
        const uIm = u === 0 ? outIm : dpIm.subarray(u * samples, (u + 1) * samples);
        uRe.fill(node.init, 0, samples);
        uIm.fill(0, 0, samples);
        for (const edge of node.edges) {
          const cOff = edge.to * samples, mOff = edge.spawnIdx * samples;
          for (let i = 0; i < samples; i++) {
            const cr = dpRe[cOff + i], ci = dpIm[cOff + i], mr = tabRe[mOff + i], mi = tabIm[mOff + i];
            uRe[i] += cr * mr - ci * mi;
            uIm[i] += cr * mi + ci * mr;
          }
        }
      }
    };
  }
  function forEachMapDrop(dropData, fn) {
    for (const drops of Object.values(dropData.bossDrops)) for (const item of drops) fn(item, dropData.bossCount);
    const expSpawns = dropData.spawnInfo.expectedSpawns;
    for (const [hrid, drops] of Object.entries(dropData.monsterDrops)) {
      const cnt = (expSpawns[hrid] || 0) * dropData.normalCount;
      if (cnt > 0) for (const item of drops) fn(item, cnt);
    }
  }
  function computeDropExpectation(dropData) {
    let total = 0;
    forEachMapDrop(dropData, (it, cnt) => {
      total += cnt * itemCountExpt(it) * it.price;
    });
    return total;
  }
  function computeDropVariance(dropData) {
    let total = 0;
    forEachMapDrop(dropData, (it, cnt) => {
      total += cnt * itemCountVar(it) * it.price * it.price;
    });
    return total;
  }
  function computeBattleLuckCDF(dropData, expectation, stddev, samples = 1024) {
    const totalWaves = dropData.bossCount + dropData.normalCount;
    if (totalWaves <= 0 || expectation <= 0 || stddev <= 0) return null;
    const dungeonDrops = dropData.bossDrops["_dungeon"];
    if (dropData.mapType === "dungeon" && dungeonDrops?.length) {
      let offset = 0;
      const randomCFs = [];
      for (const drop of dungeonDrops) {
        if (drop.price <= 0 || drop.dropRate <= 0) continue;
        if (drop.dropRate >= 1 && Math.abs(drop.maxCount - drop.minCount) < 1e-8) {
          const baseInt = Math.floor(drop.minCount), frac = drop.minCount - baseInt;
          offset += baseInt * drop.price * dropData.bossCount;
          if (frac > 1e-6) randomCFs.push(powCF(dropItemCharaFunc({ ...drop, dropRate: 1, minCount: frac, maxCount: frac }), dropData.bossCount));
        } else {
          randomCFs.push(powCF(dropItemCharaFunc(drop), dropData.bossCount));
        }
      }
      if (!randomCFs.length) return null;
      const initLimit2 = Math.max(1e6, Math.max(100, expectation - offset) + 10 * stddev, 2e5 * dropData.bossCount);
      const { cdf } = getCharaFuncCDF(mulListCF(randomCFs), initLimit2, samples);
      return (income) => cdf(income - offset);
    }
    const parts = [];
    if (dropData.normalCount > 0) parts.push(powCF(normalWaveCF(dropData.spawnInfo, dropData.monsterDrops), dropData.normalCount));
    if (dropData.bossCount > 0) {
      const bossItems = Object.values(dropData.bossDrops).flat().map(dropItemCharaFunc);
      if (bossItems.length) parts.push(powCF(mulListCF(bossItems), dropData.bossCount));
    }
    const initLimit = Math.max(1e8, 2e5 * totalWaves, (expectation + 10 * stddev) * 1.5);
    return getCharaFuncCDF(mulListCF(parts), initLimit, samples).cdf;
  }
  var scalePrice = (p, div) => ({ ask: p.ask / div, bid: p.bid / div, bidNet: p.bidNet / div });
  var CombatPriceResolver = class {
    marketStore;
    clientData = null;
    specialPrices = /* @__PURE__ */ new Map();
    cacheKey = "";
    constructor(marketStore2) {
      this.marketStore = marketStore2;
    }
    ensureCache(clientData, marketLoadedKey) {
      const key = `${clientData ? "cd1" : "cd0"}:${marketLoadedKey}`;
      if (this.cacheKey === key && this.clientData === clientData) return;
      this.cacheKey = key;
      this.clientData = clientData;
      this.specialPrices.clear();
      this.specialPrices.set("/items/coin", { ask: 1, bid: 1, bidNet: 1 });
      if (!clientData) return;
      const bagP = this.readRawPrice("/items/bag_of_10_cowbells");
      if (bagP.ask > 0 || bagP.bid > 0) this.specialPrices.set("/items/cowbell", scalePrice(bagP, 10));
      const mirrorP = this.readRawPrice("/items/mirror_of_protection");
      if (mirrorP.ask > 0 || mirrorP.bid > 0) {
        for (const h of ["/items/chimerical_quiver", "/items/sinister_cape", "/items/enchanted_cloak"]) this.specialPrices.set(h, mirrorP);
      }
      const costBest = /* @__PURE__ */ new Map();
      for (const detail of Object.values(clientData.shopItemDetailMap || {})) {
        if (!detail?.itemHrid || !Array.isArray(detail.costs) || !detail.costs.length) continue;
        const outP = this.getAllPriceModes(detail.itemHrid);
        for (const c of detail.costs) {
          if (!c?.itemHrid || c.itemHrid === "/items/coin" || !c.count) continue;
          const next = scalePrice(outP, detail.costs.length * c.count);
          const prev = costBest.get(c.itemHrid);
          if (!prev || next.bidNet > prev.bidNet) costBest.set(c.itemHrid, next);
        }
      }
      for (const [hrid, p] of costBest) this.specialPrices.set(hrid, p);
      const openables = clientData.openableLootDropMap || {}, taskShop = clientData.taskShopItemDetailMap || {};
      for (let iter = 0; iter < 12; iter++) {
        for (const [boxHrid, items] of Object.entries(openables)) {
          if (boxHrid === "/items/bag_of_10_cowbells" || !Array.isArray(items)) continue;
          let ask = 0, bid = 0, bidNet = 0;
          for (const drop of items) {
            if (!drop?.itemHrid) continue;
            const p = this.getAllPriceModes(drop.itemHrid);
            const ec = (drop.dropRate || 0) * ((drop.minCount || 0) + (drop.maxCount ?? drop.minCount ?? 0)) * 0.5;
            ask += p.ask * ec;
            bid += p.bid * ec;
            bidNet += p.bidNet * ec;
          }
          const { chestKeyHrid, entryKeyHrid } = resolveDungeonKeyHrids(boxHrid, clientData);
          if (chestKeyHrid) {
            const fb = CHEST_COST_FALLBACKS[boxHrid], kp = this.getAllPriceModes(chestKeyHrid);
            const ep = entryKeyHrid ? this.getAllPriceModes(entryKeyHrid) : null;
            const cAsk = (kp.ask || fb?.keyAsk || 0) + (ep ? ep.ask || fb?.entryAsk || 0 : 0);
            const cBid = (kp.bidNet || fb?.keyBid || 0) + (ep ? ep.bidNet || fb?.entryBid || 0 : 0);
            this.specialPrices.set(boxHrid, { ask: Math.max(0, ask - cBid), bid: Math.max(0, bid - cAsk), bidNet: Math.max(0, bidNet - cAsk) });
          } else {
            this.specialPrices.set(boxHrid, { ask, bid, bidNet });
          }
        }
        let tAsk = 0, tBid = 0, tBidNet = 0;
        for (const item of Object.values(taskShop)) {
          if (item?.cost?.itemHrid !== "/items/task_token" || !item.cost.count) continue;
          const p = this.getAllPriceModes(item.itemHrid || `/items/${String(item.name || "").toLowerCase().replace(/\s+/g, "_")}`);
          tAsk = Math.max(tAsk, p.ask / item.cost.count);
          tBid = Math.max(tBid, p.bid / item.cost.count);
          tBidNet = Math.max(tBidNet, p.bidNet / item.cost.count);
        }
        if (tBidNet > 0 || tAsk > 0) this.specialPrices.set("/items/task_token", { ask: tAsk, bid: tBid, bidNet: tBidNet });
      }
    }
    readRawPrice(itemHrid, enh = 0) {
      if (itemHrid === "/items/coin") return { ask: 1, bid: 1, bidNet: 1 };
      const m = this.marketStore.getPrice(itemHrid, enh);
      const rawAsk = m?.ask && m.ask > 0 ? m.ask : 0, rawBid = m?.bid && m.bid > 0 ? m.bid : 0;
      if (rawAsk > 0 || rawBid > 0) {
        const ask = rawAsk > 0 ? rawAsk : Math.ceil(rawBid / 0.98);
        const bid = rawBid > 0 ? rawBid : Math.floor(rawAsk * 0.98);
        return { ask, bid, bidNet: Math.floor(bid * (itemHrid === "/items/bag_of_10_cowbells" ? 0.82 : 0.98)) };
      }
      const sell = this.clientData?.itemDetailMap?.[itemHrid]?.sellPrice;
      return typeof sell === "number" && sell > 0 ? { ask: sell, bid: sell, bidNet: sell } : { ask: 0, bid: 0, bidNet: 0 };
    }
    getAllPriceModes(itemHrid, enh = 0) {
      return (enh === 0 ? this.specialPrices.get(itemHrid) : void 0) ?? this.readRawPrice(itemHrid, enh);
    }
    getUnitPrice(itemHrid, mode, enh = 0, clientData = null, marketEpoch = "0") {
      this.ensureCache(clientData, marketEpoch);
      const all = this.getAllPriceModes(itemHrid, enh);
      return mode === "ask" ? all.ask : all.bidNet;
    }
    getAskPrice(itemHrid, enh = 0, clientData = null, marketEpoch = "0") {
      this.ensureCache(clientData, marketEpoch);
      return this.getAllPriceModes(itemHrid, enh).ask;
    }
  };
  var mapRawDrop = (d, isRare) => ({
    isRare,
    itemHrid: d.itemHrid,
    dropRate: Number(d.dropRate) || 0,
    dropRatePerDifficultyTier: Number(d.dropRatePerDifficultyTier) || 0,
    minCount: Number(d.minCount) || 0,
    maxCount: Number(d.maxCount ?? d.minCount) || 0,
    minDifficultyTier: Number(d.minDifficultyTier ?? d.minEliteTier ?? 0) || 0
  });
  var CombatMapRegistry = class {
    clientDataRef = null;
    maps = /* @__PURE__ */ new Map();
    itemFreq = /* @__PURE__ */ new Map();
    rebuildIfNeeded(clientData) {
      if (!clientData || this.clientDataRef === clientData) return;
      this.clientDataRef = clientData;
      this.maps.clear();
      this.itemFreq.clear();
      const monsterMap = clientData.combatMonsterDetailMap || {};
      const collectDrops = (hrid) => {
        const md = monsterMap[hrid];
        return md ? [...(md.dropTable || []).map((d) => mapRawDrop(d, false)), ...(md.rareDropTable || []).map((d) => mapRawDrop(d, true))] : [];
      };
      for (const [actionHrid, detail] of Object.entries(clientData.actionDetailMap || {})) {
        if (!actionHrid.startsWith("/actions/combat/") || !detail?.combatZoneInfo) continue;
        if (detail.combatZoneInfo.isDungeon) {
          const rewardTable = detail.combatZoneInfo.dungeonInfo?.rewardDropTable || [];
          this.maps.set(actionHrid, {
            info: { type: "dungeon", mapHrid: actionHrid, name: detail.name || actionHrid, order: detail.sortIndex || 0 },
            spawnInfo: { bossWave: 1, maxSpawnCount: 0, maxTotalStrength: 0, spawns: [], expectedSpawns: {} },
            monsterDrops: {},
            bossDrops: { _dungeon: rewardTable.map((d) => mapRawDrop(d, false)) }
          });
          continue;
        }
        const fightInfo = detail.combatZoneInfo.fightInfo, rawSpawn = fightInfo?.randomSpawnInfo;
        const rawSpawns = Array.isArray(rawSpawn?.spawns) ? rawSpawn.spawns : [];
        const totalRate = rawSpawns.reduce((s, x) => s + (Number(x.rate) || 0), 0);
        if (!rawSpawns.length || totalRate <= 0) continue;
        const spawns = rawSpawns.map((s) => ({
          hrid: s.combatMonsterHrid,
          strength: Number(s.strength) || 1,
          rate: (Number(s.rate) || 0) / totalRate,
          difficultyTier: Number(s.difficultyTier ?? s.eliteTier ?? 0) || 0
        }));
        const bossWave = Number(fightInfo.battlesPerBoss) || 0;
        const monsterDrops = {};
        for (const s of spawns) monsterDrops[s.hrid] ??= collectDrops(s.hrid);
        const bossDrops = {};
        for (const bs of Array.isArray(fightInfo.bossSpawns) ? fightInfo.bossSpawns : []) {
          if (bs?.combatMonsterHrid) bossDrops[bs.combatMonsterHrid] ??= collectDrops(bs.combatMonsterHrid);
        }
        const maxSpawnCount = Number(rawSpawn.maxSpawnCount) || 1, maxTotalStrength = Number(rawSpawn.maxTotalStrength) || 1;
        this.maps.set(actionHrid, {
          info: { type: spawns.length > 1 || bossWave > 0 ? "group" : "solo", mapHrid: actionHrid, name: detail.name || actionHrid, order: detail.sortIndex || 0 },
          spawnInfo: { bossWave, maxSpawnCount, maxTotalStrength, spawns, expectedSpawns: computeExpectedSpawns(spawns, maxSpawnCount, maxTotalStrength) },
          monsterDrops,
          bossDrops
        });
      }
      const itemTotal = /* @__PURE__ */ new Map(), itemNum = /* @__PURE__ */ new Map();
      const acc = (drops, mult) => {
        for (const d of drops) {
          itemTotal.set(d.itemHrid, (itemTotal.get(d.itemHrid) || 0) + (d.minCount + d.maxCount) * 0.5 * d.dropRate * mult);
          itemNum.set(d.itemHrid, (itemNum.get(d.itemHrid) || 0) + 1);
        }
      };
      for (const entry of this.maps.values()) {
        for (const [h, drops] of Object.entries(entry.monsterDrops)) acc(drops, entry.spawnInfo.expectedSpawns[h] || 0);
        if (entry.spawnInfo.bossWave > 0) for (const drops of Object.values(entry.bossDrops)) acc(drops, 1 / entry.spawnInfo.bossWave);
      }
      for (const [hrid, tot] of itemTotal) this.itemFreq.set(hrid, tot / (itemNum.get(hrid) || 1));
    }
    getMapEntry(clientData, mapHrid) {
      if (!mapHrid) return null;
      this.rebuildIfNeeded(clientData);
      return this.maps.get(mapHrid) ?? null;
    }
    buildDropData(clientData, mapHrid, difficultyTier, runCount, playerCount, player, priceResolver, priceMode, marketEpoch) {
      const entry = this.getMapEntry(clientData, mapHrid);
      if (!entry) return null;
      const completed = Math.max(0, runCount - 1), bossWave = entry.spawnInfo.bossWave;
      const bossCount = bossWave > 0 ? Math.floor(completed / bossWave) : 0;
      const normalCount = bossWave > 0 ? bossCount * (bossWave - 1) + completed % bossWave : completed;
      const partySize = Math.max(1, playerCount), tier = Math.max(0, difficultyTier || 0);
      const dq = Math.max(0, player.combatDropQuantity || 0), dr = Math.max(0, player.combatDropRate || 0), rf = Math.max(0, player.combatRareFind || 0);
      const priceOf = (hrid) => priceResolver.getUnitPrice(hrid, priceMode, 0, clientData, marketEpoch);
      if (entry.info.type === "dungeon") {
        const chestsPerRun = 5 / partySize * (1 + dq);
        const dungeonModels = [];
        for (const drop of entry.bossDrops["_dungeon"] || []) {
          if (drop.minDifficultyTier > tier) continue;
          const rate = Math.min(1, Math.max(0, drop.dropRate + drop.dropRatePerDifficultyTier * tier));
          if (rate <= 0) continue;
          const mult = rate >= 1 ? chestsPerRun : 1;
          dungeonModels.push({ hrid: drop.itemHrid, dropRate: rate >= 1 ? 1 : rate, minCount: drop.minCount * mult, maxCount: drop.maxCount * mult, price: priceOf(drop.itemHrid) });
        }
        return { mapType: "dungeon", spawnInfo: entry.spawnInfo, bossCount: completed, normalCount: 0, bossDrops: { _dungeon: dungeonModels }, monsterDrops: {} };
      }
      const tierMult = 1 + 0.2 * tier, qtyMult = (1 + dq) / partySize;
      const convert = (drops) => {
        const list = [];
        for (const drop of drops) {
          if (drop.minDifficultyTier > tier) continue;
          const rate = Math.min(1, Math.max(0, drop.isRare ? drop.dropRate * (1 + rf) : tierMult * (drop.dropRate + drop.dropRatePerDifficultyTier * tier) * (1 + dr)));
          if (rate > 0) list.push({ hrid: drop.itemHrid, dropRate: rate, minCount: drop.minCount * qtyMult, maxCount: drop.maxCount * qtyMult, price: priceOf(drop.itemHrid) });
        }
        return list;
      };
      return {
        mapType: entry.info.type,
        spawnInfo: entry.spawnInfo,
        bossCount,
        normalCount,
        bossDrops: Object.fromEntries(Object.entries(entry.bossDrops).map(([h, d]) => [h, convert(d)])),
        monsterDrops: Object.fromEntries(Object.entries(entry.monsterDrops).map(([h, d]) => [h, convert(d)]))
      };
    }
    getItemRarity(itemHrid, unitPrice) {
      const freq = this.itemFreq.get(itemHrid) ?? 0;
      if (freq >= 1 || unitPrice <= 1e3) return itemHrid.includes("_chest") || itemHrid.includes("purdoras_box") ? 0 : -1;
      if (itemHrid.includes("_aura") || itemHrid === "/items/revive" || itemHrid === "/items/insanity" || itemHrid === "/items/invincible") return 6;
      if (unitPrice >= 2e6) return 5;
      if (unitPrice >= 8e5) return 4;
      if (unitPrice >= 25e4) return 3;
      if (unitPrice >= 2e5 || unitPrice >= 1e5 && freq <= 0.02 || unitPrice >= 5e4 && freq <= 7e-3) return 2;
      return unitPrice >= 3e4 ? 1 : 0;
    }
  };
  var RARITY_COLORS = ["#f8fafc", "#b9f1be", "#a9d5ff", "#e586ff", "#ffa844", "#ff8888", "#64dbff"];
  var getRarityColor = (rarity) => RARITY_COLORS[rarity] ?? "#94a3b8";
  function estimateConsumablesCost(player, clientData, priceResolver, marketEpoch) {
    let costPerSec = 0;
    const items = [];
    const drinkConc = Math.max(0, player.drinkConcentration || 0);
    for (const cons of player.consumables) {
      if (!cons?.itemHrid) continue;
      const hrid = cons.itemHrid;
      const askPrice = priceResolver.getAskPrice(hrid, 0, clientData, marketEpoch) || 500;
      const detail = clientData?.itemDetailMap?.[hrid];
      const cdRaw = Number(detail?.consumableDetail?.cooldownDuration) || 0;
      const isDrink = detail?.categoryHrid === "/item_categories/drink" || /coffee|tea/i.test(hrid);
      const cdSec = cdRaw > 1e6 ? cdRaw / 1e9 : cdRaw > 0 ? cdRaw : isDrink ? 300 : 60;
      const effCd = Math.max(1, isDrink ? cdSec / (1 + drinkConc) : cdSec);
      const perSec = askPrice / effCd;
      costPerSec += perSec;
      items.push({ itemHrid: hrid, remainingCount: cons.count, askPrice, dailyCount: 86400 / effCd, dailyCost: perSec * 86400 });
    }
    return { costPerSec, dailyCost: costPerSec * 86400, items };
  }
  var CombatLuckEngine = class {
    priceResolver;
    mapRegistry = new CombatMapRegistry();
    coreCache = /* @__PURE__ */ new Map();
    constructor(marketStore2) {
      this.priceResolver = new CombatPriceResolver(marketStore2);
    }
    getMapRegistry() {
      return this.mapRegistry;
    }
    clearCache() {
      this.coreCache.clear();
    }
    analyzePlayer(params) {
      const { clientData, mapHrid, difficultyTier, durationSec, runCount, playerCount, player, priceMode, marketEpoch } = params;
      const safeDuration = Math.max(1, durationSec), completedRuns = Math.max(0, runCount - 1);
      const dropData = mapHrid && completedRuns > 0 ? this.mapRegistry.buildDropData(clientData, mapHrid, difficultyTier, runCount, playerCount, player, this.priceResolver, priceMode, marketEpoch) : null;
      const expectedCountByHrid = /* @__PURE__ */ new Map();
      if (dropData) forEachMapDrop(dropData, (d, mult) => expectedCountByHrid.set(d.hrid, (expectedCountByHrid.get(d.hrid) || 0) + mult * itemCountExpt(d)));
      let currentIncome = 0;
      const lootItems = [];
      for (const item of player.loot) {
        if (!item?.itemHrid || item.count <= 0) continue;
        const enh = item.enhancementLevel || 0;
        const unitPrice = this.priceResolver.getUnitPrice(item.itemHrid, priceMode, enh, clientData, marketEpoch);
        const totalPrice = unitPrice * item.count;
        currentIncome += totalPrice;
        const bidRef = this.priceResolver.getUnitPrice(item.itemHrid, "bid_net", enh, clientData, marketEpoch);
        lootItems.push({
          itemHrid: item.itemHrid,
          count: item.count,
          enhancementLevel: enh,
          unitPrice,
          totalPrice,
          expectedCount: expectedCountByHrid.get(item.itemHrid) || 0,
          rarity: this.mapRegistry.getItemRarity(item.itemHrid, bidRef)
        });
      }
      let expectation = 0, variance = 0, luck = null;
      if (dropData) {
        const coreKey = [
          mapHrid || "",
          difficultyTier,
          runCount,
          playerCount,
          player.characterId,
          player.combatDropQuantity.toFixed(4),
          player.combatDropRate.toFixed(4),
          player.combatRareFind.toFixed(4),
          priceMode,
          marketEpoch
        ].join("|");
        let entry = this.coreCache.get(coreKey);
        if (!entry) {
          const exp = computeDropExpectation(dropData), vari = computeDropVariance(dropData);
          entry = { expectation: exp, variance: vari, cdfFn: computeBattleLuckCDF(dropData, exp, Math.sqrt(Math.max(0, vari)), 1024) };
          if (this.coreCache.size > 24) {
            const oldest = this.coreCache.keys().next().value;
            if (oldest) this.coreCache.delete(oldest);
          }
          this.coreCache.set(coreKey, entry);
        }
        expectation = entry.expectation;
        variance = entry.variance;
        if (entry.cdfFn) {
          const val = entry.cdfFn(currentIncome);
          if (Number.isFinite(val)) luck = Math.min(Math.max(val, 0), 1);
        }
      }
      const dailyIncome = 86400 * currentIncome / safeDuration, dailyExpectation = 86400 * expectation / safeDuration;
      const cons = estimateConsumablesCost(player, clientData, this.priceResolver, marketEpoch);
      const skillExpEntries = Object.entries(player.skillExp).map(([skillHrid, xp]) => ({ skillHrid, xp: Number(xp) || 0, xpPerHour: 3600 * (Number(xp) || 0) / safeDuration })).filter((e) => e.xp > 0).sort((a, b) => b.xp - a.xp);
      const totalXp = skillExpEntries.reduce((s, e) => s + e.xp, 0), topSkill = skillExpEntries[0] || null;
      return {
        characterId: player.characterId,
        name: player.name,
        priceMode,
        durationSec: safeDuration,
        runCount,
        completedRuns,
        eph: completedRuns > 0 ? 3600 * completedRuns / safeDuration : 0,
        currentIncome,
        expectation,
        variance,
        stddev: Math.sqrt(Math.max(0, variance)),
        hourlyIncome: 3600 * currentIncome / safeDuration,
        dailyIncome,
        dailyExpectation,
        dailyStddev: Math.sqrt(Math.max(0, 86400 * variance / safeDuration)),
        foodDailyCost: cons.dailyCost,
        currentProfit: currentIncome - cons.costPerSec * safeDuration,
        profitExpectation: expectation - cons.costPerSec * safeDuration,
        dailyProfit: dailyIncome - cons.dailyCost,
        dailyProfitExpectation: dailyExpectation - cons.dailyCost,
        luck,
        luckColor: getLuckColor(luck),
        topSkillHrid: topSkill?.skillHrid ?? null,
        topSkillXp: topSkill?.xp ?? 0,
        topSkillXpPerHour: topSkill?.xpPerHour ?? 0,
        totalXp,
        totalXpPerHour: 3600 * totalXp / safeDuration,
        skillExpEntries,
        lootItems,
        consumables: cons.items,
        aura: player.aura,
        deathCount: player.deathCount,
        hasMapModel: Boolean(dropData)
      };
    }
  };

  // src/features/combat/chest-luck-engine.ts
  var MAX_CDF_CACHE_ENTRIES = 16;
  var RARITY_THRESHOLDS = [
    { maxRate: 1e-3, tier: 6 },
    { maxRate: 0.01, tier: 5 },
    { maxRate: 0.02, tier: 4 },
    { maxRate: 0.05, tier: 3 },
    { maxRate: 0.15, tier: 2 },
    { maxRate: 0.5, tier: 1 }
  ];
  function classifyDropRateTier(dropRate) {
    if (dropRate === null || !Number.isFinite(dropRate) || dropRate <= 0) return 0;
    for (const entry of RARITY_THRESHOLDS) if (dropRate <= entry.maxRate) return entry.tier;
    return 0;
  }
  function parseLootOpenedPayload(raw, id, now = Date.now()) {
    if (!raw || typeof raw !== "object") return null;
    const payload = raw;
    const opened = payload.openedItem;
    if (!opened || typeof opened !== "object") return null;
    const openedItemHrid = typeof opened.itemHrid === "string" ? opened.itemHrid.trim() : "";
    const openedCount = Number(opened.count);
    if (!openedItemHrid || !Number.isFinite(openedCount) || openedCount <= 0) return null;
    const rawGained = payload.gainedItems;
    if (rawGained !== void 0 && rawGained !== null && !Array.isArray(rawGained)) return null;
    const gainedItems = [];
    if (Array.isArray(rawGained)) {
      for (const entry of rawGained) {
        if (!entry || typeof entry !== "object") continue;
        const rec = entry;
        const itemHrid = typeof rec.itemHrid === "string" ? rec.itemHrid.trim() : "";
        const count = Number(rec.count);
        if (!itemHrid || !Number.isFinite(count) || count <= 0) continue;
        const rawEnh = Number(rec.enhancementLevel);
        gainedItems.push({ itemHrid, count, enhancementLevel: Number.isFinite(rawEnh) && rawEnh > 0 ? Math.floor(rawEnh) : 0 });
      }
    }
    return { id, openedItemHrid, openedCount, gainedItems, timestamp: now };
  }
  function computeChestDropModels(chestHrid, clientData, priceResolver, priceMode, marketEpoch) {
    const rawDrops = clientData?.openableLootDropMap?.[chestHrid];
    if (!Array.isArray(rawDrops) || !rawDrops.length) return null;
    const models = [];
    for (const d of rawDrops) {
      if (!d || typeof d.itemHrid !== "string" || !d.itemHrid) continue;
      models.push({
        hrid: d.itemHrid,
        dropRate: Number(d.dropRate) || 0,
        minCount: Number(d.minCount) || 0,
        maxCount: Number(d.maxCount ?? d.minCount) || 0,
        price: priceResolver.getUnitPrice(d.itemHrid, priceMode, 0, clientData, marketEpoch)
      });
    }
    return models.length ? models : null;
  }
  function computeChestCost(chestHrid, openedCount, priceMode, priceResolver, clientData, marketEpoch) {
    if (openedCount <= 0) return 0;
    const { chestKeyHrid, entryKeyHrid } = resolveDungeonKeyHrids(chestHrid, clientData);
    if (!chestKeyHrid && !entryKeyHrid) return 0;
    const costMode = priceMode === "bid_net" ? "ask" : "bid_net";
    const fb = CHEST_COST_FALLBACKS[chestHrid];
    const priceOr = (hrid, fbVal) => hrid ? priceResolver.getUnitPrice(hrid, costMode, 0, clientData, marketEpoch) || fbVal || 0 : 0;
    return (priceOr(chestKeyHrid, costMode === "ask" ? fb?.keyAsk : fb?.keyBid) + priceOr(entryKeyHrid, costMode === "ask" ? fb?.entryAsk : fb?.entryBid)) * openedCount;
  }
  function getOrComputeChestCdf(cacheKey, models, openedCount, expectation, stddev, cdfCache) {
    const cached = cdfCache?.get(cacheKey);
    if (cached && cdfCache) {
      cdfCache.delete(cacheKey);
      cdfCache.set(cacheKey, cached);
      return cached;
    }
    let maxSingleDrop = 0;
    for (const d of models) maxSingleDrop = Math.max(maxSingleDrop, d.price * d.maxCount);
    const entry = getCharaFuncCDF(
      powCF(mulListCF(models.map(dropItemCharaFunc)), openedCount),
      Math.max(maxSingleDrop + expectation * 3, expectation + 10 * stddev),
      1024
    );
    if (cdfCache) {
      if (cdfCache.size >= MAX_CDF_CACHE_ENTRIES) {
        const oldest = cdfCache.keys().next().value;
        if (oldest !== void 0) cdfCache.delete(oldest);
      }
      cdfCache.set(cacheKey, entry);
    }
    return entry;
  }
  function analyzeChestOpen(event, clientData, priceResolver, priceMode, marketEpoch, cdfCache) {
    const models = computeChestDropModels(event.openedItemHrid, clientData, priceResolver, priceMode, marketEpoch);
    const hasDropModel = Boolean(models?.length);
    const baseDropByHrid = /* @__PURE__ */ new Map();
    let expectation = 0, variance = 0;
    if (models) {
      let perExp = 0, perVar = 0;
      for (const d of models) {
        const prev = baseDropByHrid.get(d.hrid);
        if (!prev || d.dropRate > prev.dropRate) baseDropByHrid.set(d.hrid, { dropRate: d.dropRate, maxCount: d.maxCount });
        perExp += itemCountExpt(d) * d.price;
        perVar += itemCountVar(d) * d.price * d.price;
      }
      expectation = perExp * event.openedCount;
      variance = perVar * event.openedCount;
    }
    let income = 0;
    const items = [];
    for (const g of event.gainedItems) {
      const enh = g.enhancementLevel || 0;
      const unitPrice = priceResolver.getUnitPrice(g.itemHrid, priceMode, enh, clientData, marketEpoch);
      const totalPrice = unitPrice * g.count;
      income += totalPrice;
      const baseDrop = baseDropByHrid.get(g.itemHrid);
      const dropRate = baseDrop ? baseDrop.dropRate : null;
      items.push({
        itemHrid: g.itemHrid,
        count: g.count,
        enhancementLevel: enh,
        tier: classifyDropRateTier(dropRate),
        jackpot: baseDrop !== void 0 && g.count > baseDrop.maxCount * event.openedCount * 2,
        dropRate,
        unitPrice,
        totalPrice
      });
    }
    const stddev = Math.sqrt(Math.max(0, variance));
    let luck = null;
    if (hasDropModel && models && variance > 0) {
      const cacheKey = `${event.openedItemHrid}|${event.openedCount}|${priceMode}|${marketEpoch}`;
      const rawLuck = getOrComputeChestCdf(cacheKey, models, event.openedCount, expectation, stddev, cdfCache).cdf(income);
      if (Number.isFinite(rawLuck)) luck = Math.min(Math.max(rawLuck, 0), 1);
    }
    const cost = computeChestCost(event.openedItemHrid, event.openedCount, priceMode, priceResolver, clientData, marketEpoch);
    return {
      openedItemHrid: event.openedItemHrid,
      openedCount: event.openedCount,
      priceMode,
      income,
      expectation,
      stddev,
      delta: hasDropModel ? income - expectation : 0,
      cost,
      profit: income - cost,
      luck,
      luckColor: getLuckColor(luck),
      items,
      hasDropModel
    };
  }

  // src/features/combat/chest-luck.ts
  var PRICE_MODE_STORAGE_KEY = "combat_luck_price_mode_v1";
  var CARD_CLASS = "mwi-lite-chest-luck-card";
  var RARITY_ATTR = "data-mwi-chest-rarity";
  var JACKPOT_ATTR = "data-mwi-chest-jackpot";
  var STYLE_ID = "combat-chest-luck";
  var GAINED = '[class*="Inventory_gainedItems"]';
  var CHEST_LUCK_STYLES = `
  ${GAINED} [${RARITY_ATTR}="0"] { border: 1px solid rgba(112,118,134,0.95) !important; background-color: rgba(96,96,109,0.42) !important; }
  ${GAINED} [${RARITY_ATTR}="1"] { border: 1px solid rgba(116,178,126,0.95) !important; background-color: rgba(84,132,92,0.44) !important; }
  ${GAINED} [${RARITY_ATTR}="2"] { border: 1px solid rgba(120,168,226,0.98) !important; background-color: rgba(92,128,172,0.46) !important; }
  ${GAINED} [${RARITY_ATTR}="3"] { border: 1px solid rgba(182,128,224,0.98) !important; background-color: rgba(139,102,168,0.48) !important; }
  ${GAINED} [${RARITY_ATTR}="4"] { border: 1px solid rgba(235,176,104,1) !important; background-color: rgba(196,144,86,0.48) !important; }
  ${GAINED} [${RARITY_ATTR}="5"] { border: 1px solid rgb(236,118,118) !important; background-color: rgba(189,92,92,0.5) !important; box-shadow: 0 0 4px 1px rgba(236,118,118,0.85), inset 0 0 0 1px rgba(255,190,190,0.45) !important; }
  ${GAINED} [${RARITY_ATTR}="6"] { border: 1px solid rgb(250,238,128) !important; background-color: rgba(224,212,110,0.48) !important; box-shadow: 0 0 6px 2px rgba(250,238,128,0.9), inset 0 0 0 1px rgba(255,250,200,0.65) !important; }
  ${GAINED} [${JACKPOT_ATTR}="1"] { box-shadow: 0 0 5px 1.5px rgba(253,224,71,0.85), inset 0 0 0 1px rgba(254,240,138,0.65) !important; }
  ${GAINED} [${RARITY_ATTR}="5"][${JACKPOT_ATTR}="1"] { box-shadow: 0 0 6px 2px rgba(248,113,113,0.95), 0 0 10px 2px rgba(253,224,71,0.55) !important; }
  ${GAINED} [${RARITY_ATTR}="6"][${JACKPOT_ATTR}="1"] { box-shadow: 0 0 8px 2.5px rgba(254,240,138,1), inset 0 0 0 1px rgba(255,255,255,0.8) !important; }

  .${CARD_CLASS} { width: 100%; max-width: 340px; margin: 10px auto 6px; padding: 8px 10px; font-size: 11.5px; line-height: 1.35; text-align: left; }
  .${CARD_CLASS} * { box-sizing: border-box; }
  .${CARD_CLASS}-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 5px; margin-bottom: 6px; border-bottom: 1px solid #2b3f77; }
  .${CARD_CLASS}-luck { font-size: 13px; font-weight: 800; text-shadow: 1px 1px 0 #070b16; }
  .${CARD_CLASS}-mode { padding: 1px 5px; border: 1px solid var(--mwi-px-border-inner); background: #101937; color: var(--mwi-px-sub); font-size: 10px; font-weight: 700; white-space: nowrap; }
  .${CARD_CLASS}-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; }
  .${CARD_CLASS}-cell { display: flex; flex-direction: column; gap: 1px; padding: 3px 6px; background: rgba(10,16,36,0.68); border: 1px solid #293e7a; }
  .${CARD_CLASS}-cell-wide { grid-column: 1 / -1; flex-direction: row; align-items: baseline; justify-content: space-between; gap: 8px; }
  .${CARD_CLASS}-lbl { font-size: 10px; color: var(--mwi-px-sub); font-weight: 600; }
  .${CARD_CLASS}-val { font-size: 12px; font-weight: 800; color: #f8fafc; white-space: nowrap; }
  .${CARD_CLASS}-sub { font-size: 10px; font-weight: 600; color: #94a3b8; margin-left: 3px; }
`;
  function renderCardHtml(analysis, ctx) {
    const modeLabel = analysis.priceMode === "bid_net" ? ctx.i18n.t("买价税后", "Bid Net") : ctx.i18n.t("卖价", "Ask");
    const title = analysis.luck !== null ? `${ctx.i18n.t("本次运气", "Luck")} ${formatLuckPercent(analysis.luck)}` : ctx.i18n.t("开箱估值", "Loot Value");
    const cell = (lbl, valHtml, color, extraCls = "", tip = "") => `<div class="${CARD_CLASS}-cell${extraCls}"${tip ? ` title="${escapeHtml(tip)}"` : ""}><span class="${CARD_CLASS}-lbl">${escapeHtml(lbl)}</span><span class="${CARD_CLASS}-val" style="color:${color}">${valHtml}</span></div>`;
    const cells = [cell(ctx.i18n.t("实际价值", "Value"), escapeHtml(formatCombatPrice(analysis.income)), "#fde047")];
    if (analysis.hasDropModel) {
      const stdSub = analysis.stddev > 0 ? `<span class="${CARD_CLASS}-sub">±${escapeHtml(formatCombatPrice(analysis.stddev))}</span>` : "";
      cells.push(
        cell(
          ctx.i18n.t("期望价值", "Expected"),
          `${escapeHtml(formatCombatPrice(analysis.expectation))}${stdSub}`,
          "#7dd3fc",
          "",
          analysis.stddev > 0 ? `σ ${formatCombatPrice(analysis.stddev)}` : ""
        ),
        cell(
          analysis.delta >= 0 ? ctx.i18n.t("高于期望", "Above EV") : ctx.i18n.t("低于期望", "Below EV"),
          escapeHtml((analysis.delta >= 0 ? "+" : "") + formatCombatPrice(analysis.delta)),
          analysis.delta >= 0 ? "#4ade80" : "#f87171",
          analysis.cost > 0 ? "" : ` ${CARD_CLASS}-cell-wide`
        )
      );
    }
    if (analysis.cost > 0) {
      cells.push(
        cell(
          ctx.i18n.t("扣除钥匙净利", "Net Profit"),
          escapeHtml(formatCombatPrice(analysis.profit)),
          analysis.profit >= 0 ? "#4ade80" : "#f87171",
          "",
          `${ctx.i18n.t("钥匙成本", "Key Cost")}: ${formatCombatPrice(analysis.cost)}`
        )
      );
    }
    return `<div class="${CARD_CLASS}-head"><span class="${CARD_CLASS}-luck" style="color:${analysis.luck !== null ? analysis.luckColor : "#fde047"}">${escapeHtml(title)}</span><span class="${CARD_CLASS}-mode">${escapeHtml(modeLabel)}</span></div><div class="${CARD_CLASS}-grid">${cells.join("")}</div>`;
  }
  function clearModalEnhancements(doc) {
    doc.querySelectorAll(`.${CARD_CLASS}`).forEach((el) => el.remove());
    doc.querySelectorAll(`[${RARITY_ATTR}],[${JACKPOT_ATTR}]`).forEach((el) => {
      el.removeAttribute(RARITY_ATTR);
      el.removeAttribute(JACKPOT_ATTR);
    });
    doc.querySelectorAll("[data-mwi-chest-sig]").forEach((el) => delete el.dataset.mwiChestSig);
  }
  function createChestLuckModule() {
    let ctx = null;
    let priceResolver = null;
    let unsubs = [];
    let latestEvent = null;
    let nextEventId = 0;
    let priceBump = 0;
    let marketEpoch = "0";
    const cdfCache = /* @__PURE__ */ new Map();
    const enhanceModal = (doc) => {
      if (!ctx || !latestEvent || !priceResolver) return;
      const gainedItemsEl = doc.querySelector(GAINED);
      const modalContent = gainedItemsEl?.closest('[class*="Inventory_modalContent"]');
      if (!gainedItemsEl || !modalContent) return;
      const priceMode = ctx.storage.get(PRICE_MODE_STORAGE_KEY, "bid_net") === "ask" ? "ask" : "bid_net";
      const clientData = ctx.gameData.getClientData();
      const sig = `${latestEvent.id}|${priceMode}|${marketEpoch}|${clientData ? 1 : 0}|${ctx.i18n.getLang()}`;
      const existingCard = modalContent.querySelector(`.${CARD_CLASS}`);
      if (existingCard?.dataset.sig === sig && gainedItemsEl.dataset.mwiChestSig === sig) return;
      const analysis = analyzeChestOpen(latestEvent, clientData, priceResolver, priceMode, marketEpoch, cdfCache);
      const tiles = Array.from(gainedItemsEl.children).filter(
        (el) => el instanceof HTMLElement && !el.hasAttribute("data-mwi-lite") && !(typeof el.className === "string" && el.className.includes("Inventory_label"))
      );
      for (let i = 0; i < tiles.length; i++) {
        const target = tiles[i].querySelector('[class*="Item_item__"]') ?? tiles[i];
        const info = analysis.items[i];
        if (info) {
          target.setAttribute(RARITY_ATTR, String(info.tier));
          if (info.jackpot) target.setAttribute(JACKPOT_ATTR, "1");
          else target.removeAttribute(JACKPOT_ATTR);
        } else {
          target.removeAttribute(RARITY_ATTR);
          target.removeAttribute(JACKPOT_ATTR);
        }
      }
      gainedItemsEl.dataset.mwiChestSig = sig;
      const card = existingCard ?? createEl("div", { className: `mwi-px-card ${CARD_CLASS}`, "data-mwi-lite": "1" });
      if (card.dataset.sig !== sig) {
        card.dataset.sig = sig;
        card.innerHTML = renderCardHtml(analysis, ctx);
      }
      const closeBtn = Array.from(modalContent.children).reverse().find((el) => el.tagName === "BUTTON");
      if (closeBtn) {
        if (card.nextElementSibling !== closeBtn) modalContent.insertBefore(card, closeBtn);
      } else if (!card.isConnected) modalContent.appendChild(card);
    };
    return {
      id: "combat-chest-luck",
      nameZh: "开箱运气与稀有度高亮",
      nameEn: "Chest Opening Luck & Rarity",
      descriptionZh: "开箱时在原版弹窗内原位显示本次开箱运气分位、期望收益与净利，并按掉落稀有度高亮物品边框",
      descriptionEn: "In-place luck percentile, expected value, net profit, and rarity borders inside the native Opened Loot modal",
      category: "combat",
      defaultEnabled: true,
      domScope: DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        priceResolver = new CombatPriceResolver(ctx.marketStore);
        marketEpoch = ctx.marketStore.isPricesLoaded() ? `loaded:${++priceBump}` : `init:${++priceBump}`;
        unsubs = [
          ctx.addStyle(STYLE_ID, CHEST_LUCK_STYLES),
          ctx.wsBus.on("loot_opened", (raw) => {
            const parsed = parseLootOpenedPayload(raw, ++nextEventId);
            if (!parsed) return;
            latestEvent = parsed;
            if (!ctx?.marketStore.isPricesLoaded()) void ctx?.marketStore.ensurePricesLoaded();
            ctx?.domScheduler.scheduleRun(false);
          }),
          ctx.marketStore.onPriceUpdate(() => {
            marketEpoch = `upd:${++priceBump}`;
            cdfCache.clear();
            enhanceModal(document);
          }),
          ctx.gameData.on("client_data_ready", () => {
            cdfCache.clear();
            enhanceModal(document);
          })
        ];
        return () => {
          unsubs.forEach((u) => u());
          unsubs = [];
          cdfCache.clear();
          latestEvent = null;
          priceResolver = null;
          ctx = null;
          clearModalEnhancements(document);
        };
      },
      onDom(doc) {
        enhanceModal(doc);
      }
    };
  }

  // src/features/combat/combat-pixel-ui.ts
  var PIXEL_SWORD_SVG = `<svg width="16" height="16" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-3px;flex-shrink:0"><rect x="11" y="1" width="3" height="2" fill="#e2e8f0"/><rect x="9" y="3" width="3" height="2" fill="#cbd5e1"/><rect x="7" y="5" width="3" height="2" fill="#cbd5e1"/><rect x="5" y="7" width="3" height="2" fill="#94a3b8"/><rect x="3" y="8" width="2" height="2" fill="#facc15"/><rect x="5" y="10" width="2" height="2" fill="#facc15"/><rect x="2" y="11" width="2" height="2" fill="#a16207"/><rect x="1" y="12" width="2" height="2" fill="#78350f"/><rect x="2" y="1" width="3" height="2" fill="#cbd5e1"/><rect x="4" y="3" width="3" height="2" fill="#94a3b8"/><rect x="9" y="9" width="2" height="2" fill="#facc15"/><rect x="11" y="11" width="2" height="2" fill="#a16207"/><rect x="12" y="12" width="2" height="2" fill="#78350f"/></svg>`;
  var PIXEL_BAR_ICON_SVG = `<svg width="12" height="12" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-1px"><rect x="1" y="6" width="2" height="5" fill="#60a5fa"/><rect x="5" y="3" width="2" height="8" fill="#4ade80"/><rect x="9" y="1" width="2" height="10" fill="#facc15"/></svg>`;
  var PIXEL_SKULL_SVG = `<svg width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true" style="vertical-align:-2px"><rect x="4" y="1" width="6" height="2" fill="#f8fafc"/><rect x="2" y="3" width="10" height="5" fill="#f8fafc"/><rect x="4" y="5" width="2" height="2" fill="#0f172a"/><rect x="8" y="5" width="2" height="2" fill="#0f172a"/><rect x="3" y="8" width="8" height="2" fill="#cbd5e1"/><rect x="4" y="10" width="2" height="2" fill="#f8fafc"/><rect x="8" y="10" width="2" height="2" fill="#f8fafc"/></svg>`;
  var PIXEL_CHEST_SVG = `<svg width="24" height="24" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0"><rect x="1" y="3" width="14" height="10" fill="#1e120a"/><rect x="2" y="4" width="12" height="3" fill="#b45309"/><rect x="2" y="4" width="12" height="1" fill="#fbbf24"/><rect x="2" y="7" width="12" height="1" fill="#f59e0b"/><rect x="2" y="8" width="12" height="4" fill="#92400e"/><rect x="2" y="4" width="2" height="8" fill="#f59e0b"/><rect x="12" y="4" width="2" height="8" fill="#f59e0b"/><rect x="7" y="6" width="2" height="3" fill="#fef08a"/><rect x="7" y="8" width="2" height="1" fill="#ca8a04"/></svg>`;
  var pixelGemSvg = (color) => `<svg width="20" height="20" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true" style="flex-shrink:0"><rect x="4" y="1" width="4" height="2" fill="#fff" fill-opacity="0.45"/><rect x="2" y="3" width="8" height="6" fill="${color}"/><rect x="3" y="3" width="2" height="2" fill="#fff" fill-opacity="0.6"/><rect x="4" y="9" width="4" height="2" fill="${color}"/></svg>`;
  var ITEM_HRID_SYMBOL_RE = /^\/items\/([a-zA-Z0-9_-]+)$/;
  var cachedItemsSpriteUrl = null;
  var itemsSpriteManifestPromise = null;
  function resolveItemSpriteSymbol(itemHrid) {
    if (typeof itemHrid !== "string") return null;
    const match = ITEM_HRID_SYMBOL_RE.exec(itemHrid.trim());
    return match ? match[1] : null;
  }
  function detectItemsSpriteFromDom() {
    if (typeof document === "undefined") return null;
    const u = document.querySelector('use[href*="items_sprite"]');
    const href = u?.getAttribute("href") || u?.getAttribute("xlink:href") || u?.href?.baseVal || "";
    const base = href.split("#")[0].trim();
    if (base) cachedItemsSpriteUrl = base;
    return cachedItemsSpriteUrl;
  }
  function getCachedItemsSpriteUrl() {
    return cachedItemsSpriteUrl || detectItemsSpriteFromDom();
  }
  function ensureItemsSpriteUrl(onResolved) {
    const existing = getCachedItemsSpriteUrl();
    if (existing) return Promise.resolve(existing);
    if (!itemsSpriteManifestPromise) {
      if (typeof fetch !== "function") return Promise.resolve(null);
      itemsSpriteManifestPromise = (async () => {
        try {
          const res = await fetch("/asset-manifest.json");
          if (!res.ok) return null;
          const manifest = await res.json();
          for (const [k, val] of Object.entries(manifest?.files || manifest || {})) {
            if (typeof val !== "string" || !val.endsWith(".svg")) continue;
            if (k.includes("items_sprite") || val.includes("items_sprite")) {
              cachedItemsSpriteUrl = val.trim();
              return cachedItemsSpriteUrl;
            }
          }
        } catch {
        }
        return null;
      })();
    }
    return itemsSpriteManifestPromise.then((url) => {
      if (url && onResolved) onResolved(url);
      return url;
    });
  }
  function renderItemIconHtml(itemHrid, spriteUrl, size = 16) {
    const symbolId = resolveItemSpriteSymbol(itemHrid);
    const base = typeof spriteUrl === "string" ? spriteUrl.split("#")[0].trim() : "";
    if (!symbolId || !base) return "";
    const px = Number.isFinite(size) && size > 0 ? Math.round(size) : 16;
    return `<svg class="mwi-combat-item-icon" width="${px}" height="${px}" style="width:${px}px;height:${px}px" aria-hidden="true"><use href="${escapeHtml(base)}#${escapeHtml(symbolId)}"></use></svg>`;
  }
  function getCombatPixelStyles(ids) {
    const { counterId, lootBarId, modalId } = ids;
    const m = `#${modalId}`;
    return `
    #${counterId} { color: #dbeafe; margin-left: 6px; font: 12px var(--mwi-px-mono); white-space: nowrap; }
    #${lootBarId} { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; padding: 6px 10px; margin: 5px 2px 7px; font-size: 12px; line-height: 1.4; }
    #${lootBarId} .mwi-combat-bar-metrics { display: flex; flex-wrap: wrap; align-items: center; gap: 3px 5px; }
    #${lootBarId} .mwi-combat-dot { color: #5b72b4; font-weight: 700; }
    #${lootBarId} .mwi-combat-bar-actions { display: inline-flex; align-items: center; gap: 6px; }
    #${lootBarId} .mwi-combat-bar-btn { padding: 3px 8px; font-size: 11px; line-height: 1.2; }

    ${m} { z-index: 9910; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    ${m} * { box-sizing: border-box; }
    ${m} .mwi-combat-card { width: min(760px, 94vw); max-height: 86vh; display: flex; flex-direction: column; color: #edf2ff; overflow: hidden; font-family: inherit; }
    ${m} .mwi-combat-card.is-solo { width: min(740px, 94vw); }
    ${m} .mwi-combat-card.is-party { width: min(940px, 95vw); }
    ${m} .mwi-combat-modal-header { padding: 10px 14px; gap: 10px; }
    ${m} .mwi-combat-title-wrap { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 14px; font-weight: 800; }
    ${m} .mwi-combat-map-name { color: #fff; text-shadow: 2px 2px 0 #090e1f; letter-spacing: 0.3px; }
    ${m} .mwi-combat-badge { padding: 1px 6px; background: #1b2852; border: 1px solid #facc15; box-shadow: 0 0 0 1px #080c18; color: var(--mwi-px-gold); font: 800 11px var(--mwi-px-mono); }
    ${m} .mwi-combat-meta { font: 600 12px var(--mwi-px-mono); color: #7dd3fc; }
    ${m} .mwi-combat-header-actions { display: flex; align-items: center; gap: 7px; flex-shrink: 0; }
    ${m} .mwi-combat-hbtn { padding: 4px 10px; font-size: 12px; }
    ${m} .mwi-combat-close { width: 26px; height: 26px; padding: 0; font-size: 15px; font-weight: 800; line-height: 1; }

    ${m} .mwi-combat-tabs { display: flex; gap: 6px; padding: 8px 14px 0; background: #0d142c; border-bottom: 2px solid #5878cc; }
    ${m} .mwi-combat-tab { padding: 6px 14px; clip-path: polygon(0 4px, 4px 0, calc(100% - 4px) 0, 100% 4px, 100% 100%, 0 100%); border: 1px solid #3c528f; border-bottom: none; background: linear-gradient(180deg, #25335e 0%, #1a2444 100%); color: #9fb4e8; font-size: 12px; font-weight: 700; cursor: pointer; }
    ${m} .mwi-combat-tab:hover { color: #fff; }
    ${m} .mwi-combat-tab.active { background: linear-gradient(180deg, #5273d1 0%, #3854a8 100%); border-color: #c2d6ff; color: #fff; text-shadow: 1px 1px 0 #16244f; box-shadow: inset 0 2px 0 #9fc0ff; }
    ${m} .mwi-combat-body { padding: 14px; overflow-y: auto; font-size: 12px; }

    ${m} .mwi-pixel-solo-grid { display: grid; grid-template-columns: minmax(0, 1.44fr) minmax(0, 1fr); gap: 12px; align-items: start; }
    @media (max-width: 600px) { ${m} .mwi-pixel-solo-grid { grid-template-columns: 1fr; } }
    ${m} .mwi-pixel-box { background: linear-gradient(180deg, #141f42 0%, #0f1733 100%); border: 2px solid #b9d1ff; box-shadow: 0 0 0 2px var(--mwi-px-border-dark), inset 0 0 0 2px #2c417d; padding: 10px 12px; }
    ${m} .mwi-pixel-gold-card { background: linear-gradient(180deg, #6b480e 0%, #422b07 100%); border: 2px solid #fbbf24; box-shadow: 0 0 0 2px var(--mwi-px-border-dark), inset 0 0 0 2px #926111; padding: 8px 11px; }
    ${m} .mwi-pixel-side-col { display: flex; flex-direction: column; gap: 12px; }
    ${m} .mwi-combat-player-title { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding-bottom: 7px; margin-bottom: 8px; border-bottom: 2px solid #2b3f77; font-size: 14px; font-weight: 800; color: #fff; }
    ${m} .mwi-combat-player-left { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
    ${m} .mwi-combat-aura { font-size: 11px; font-weight: 700; padding: 1px 6px; background: #5b21b6; border: 1px solid #c4b5fd; box-shadow: 0 0 0 1px var(--mwi-px-border-dark); color: #f3e8ff; }
    ${m} .mwi-combat-death { display: inline-flex; align-items: center; gap: 4px; font: 800 13px var(--mwi-px-mono); color: #f8fafc; }

    ${m} .mwi-pixel-luck-box { margin-bottom: 9px; }
    ${m} .mwi-pixel-luck-header { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 5px; font-size: 13px; font-weight: 800; }
    ${m} .mwi-pixel-luck-track { height: 17px; width: 100%; background: #0a1022; border: 2px solid #050811; box-shadow: inset 0 0 0 1px #39508c; padding: 2px; overflow: hidden; }
    ${m} .mwi-pixel-luck-fill { height: 100%; transition: width 0.2s steps(12, end); box-shadow: inset 0 2px 0 rgba(255,255,255,0.35), inset 0 -2px 0 rgba(0,0,0,0.25); }

    ${m} .mwi-pixel-stat-rows { display: flex; flex-direction: column; gap: 6px; }
    ${m} .mwi-pixel-stat-row { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 3px 6px; padding: 6px 8px; background: #101937; border: 1px solid #2e437f; box-shadow: inset 0 1px 0 #1d2d5e; font: 11.5px var(--mwi-px-mono); }
    ${m} .mwi-pixel-stat-main { display: inline-flex; align-items: baseline; gap: 6px; font-weight: 800; }
    ${m} .mwi-pixel-stat-lbl { color: #cbd5e1; font-weight: 700; }
    ${m} .mwi-pixel-stat-sub { font-size: 11px; color: #94a3b8; }

    ${m} .mwi-pixel-gold-row { display: flex; justify-content: space-between; align-items: center; padding: 5px 0; font: 700 12px var(--mwi-px-mono); color: #fef3c7; }
    ${m} .mwi-pixel-gold-row + .mwi-pixel-gold-row { border-top: 1px solid rgba(251, 191, 36, 0.3); }
    ${m} .mwi-pixel-gold-val { color: var(--mwi-px-gold); font-weight: 800; text-shadow: 1px 1px 0 #2b1a04; }

    ${m} .mwi-pixel-loot-featured { display: flex; align-items: center; gap: 10px; padding: 6px 8px; background: #0f1733; border: 1px solid #354c8f; }
    ${m} .mwi-pixel-loot-featured + .mwi-pixel-loot-featured { margin-top: 6px; }
    ${m} .mwi-pixel-loot-fmeta { flex: 1; min-width: 0; display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-family: var(--mwi-px-mono); }

    ${m} .mwi-combat-cards-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    ${m} .mwi-combat-table, ${m} .mwi-combat-detail-table { width: 100%; border-collapse: collapse; font: 12px var(--mwi-px-mono); }
    ${m} .mwi-combat-table td { padding: 2px 0; }
    ${m} .mwi-combat-table td:last-child { text-align: right; }
    ${m} .mwi-combat-row-gap td { height: 4px; }
    ${m} .mwi-combat-sep { height: 2px; background: #2b3f77; margin: 6px 0; }
    ${m} .mwi-combat-drops-list { margin-top: 8px; padding-top: 6px; border-top: 2px solid #2b3f77; display: flex; flex-direction: column; gap: 4px; font-family: var(--mwi-px-mono); }
    ${m} .mwi-combat-drop-row { display: flex; justify-content: space-between; align-items: center; gap: 6px; font-size: 12px; }
    ${m} .mwi-combat-drop-cnt { color: var(--mwi-px-text); min-width: 34px; font-weight: 700; flex-shrink: 0; }
    ${m} .mwi-combat-drop-name { flex: 1; min-width: 0; display: inline-flex; align-items: center; gap: 6px; }
    ${m} .mwi-combat-drop-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ${m} .mwi-combat-drop-val { color: #cbd5e1; font-weight: 700; flex-shrink: 0; }
    ${m} .mwi-combat-item-cell { display: inline-flex; align-items: center; gap: 6px; vertical-align: middle; }
    ${m} .mwi-combat-item-icon { width: 16px; height: 16px; flex-shrink: 0; display: block; }

    ${m} .mwi-combat-player-pills { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
    ${m} .mwi-combat-pill { padding: 4px 10px; border: 1px solid #6b8ee0; background: #1b2852; box-shadow: 0 0 0 1px var(--mwi-px-border-dark); color: #cbd5e1; font-size: 12px; font-weight: 700; cursor: pointer; }
    ${m} .mwi-combat-pill.active { background: linear-gradient(180deg, #4b6fd1 0%, #3450a3 100%); border-color: var(--mwi-px-border-bright); color: #fff; }
    ${m} .mwi-combat-section-title { font-size: 13px; font-weight: 800; margin: 10px 0 6px; color: #dbeafe; text-shadow: 1px 1px 0 var(--mwi-px-border-dark); }
    ${m} .mwi-combat-table-wrap { overflow-x: auto; border: 2px solid #6f90e0; box-shadow: 0 0 0 2px var(--mwi-px-border-dark); background: #0f1733; }
    ${m} .mwi-combat-detail-table th, ${m} .mwi-combat-detail-table td { padding: 6px 9px; border-bottom: 1px solid #223160; text-align: left; white-space: nowrap; }
    ${m} .mwi-combat-detail-table th { background: #1a2752; color: #bae6fd; font-weight: 800; border-bottom: 2px solid #4865b8; }
    ${m} .mwi-combat-detail-table tbody tr:hover { background: rgba(82, 115, 209, 0.14); }
    ${m} .mwi-combat-history-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; color: #cbd5e1; font-weight: 600; }
    ${m} .mwi-combat-empty, ${m} .mwi-combat-empty-sm { color: #94a3b8; text-align: center; padding: 16px 8px; }
    ${m} .mwi-combat-empty-sm { padding: 6px 0; }
  `;
  }
  var formatItemLabel = (i18n2, d) => i18n2.getItemName(d.itemHrid) + (d.enhancementLevel > 0 ? ` +${d.enhancementLevel}` : "");
  var buildXpTooltip = (i18n2, stat) => stat.skillExpEntries.map((e) => `${i18n2.getSkillName(e.skillHrid)}: ${formatCombatPrice(e.xp)} (${formatCombatPrice(e.xpPerHour)}/h)`).join("\n");
  function renderPlayerHeader(stat, i18n2) {
    const aura = stat.aura ? `<span class="mwi-combat-aura">${escapeHtml(i18n2.getName(stat.aura, "abilityNames") || stat.aura.replace("/abilities/", ""))}</span>` : "";
    const death = stat.deathCount > 0 ? `<span class="mwi-combat-death">${PIXEL_SKULL_SVG}${stat.deathCount}</span>` : "";
    return `<div class="mwi-combat-player-title"><span class="mwi-combat-player-left"><span>${escapeHtml(stat.name)}</span>${aura}</span>${death}</div>`;
  }
  function renderLuckGauge(stat, isZh, compact) {
    const pct = stat.luck !== null ? Math.min(100, Math.max(0, stat.luck * 100)) : 0;
    const fill = `width:${pct.toFixed(1)}%;background:${stat.luckColor};background-image:repeating-linear-gradient(-45deg,rgba(255,255,255,0.24) 0 6px,rgba(0,0,0,0.12) 6px 12px);`;
    return `<div class="mwi-pixel-luck-box"${compact ? ' style="margin-bottom:7px"' : ""}>
    <div class="mwi-pixel-luck-header"${compact ? ' style="font-size:12px"' : ""}>
      <span>${escapeHtml(isZh ? "当前运气" : "Luck")}</span>
      <span style="color:${stat.luckColor}">${escapeHtml(formatLuckPercent(stat.luck))}</span>
    </div>
    <div class="mwi-pixel-luck-track"${compact ? ' style="height:12px"' : ""}><div class="mwi-pixel-luck-fill" style="${fill}"></div></div>
  </div>`;
  }
  var renderDropRow = (d, i18n2, itemSpriteUrl) => `<div class="mwi-combat-drop-row">
    <span class="mwi-combat-drop-cnt">${escapeHtml(formatCombatPrice(d.count))}</span>
    <span class="mwi-combat-drop-name" style="color:${getRarityColor(d.rarity)}">${renderItemIconHtml(d.itemHrid, itemSpriteUrl, 16)}<span class="mwi-combat-drop-label">${escapeHtml(formatItemLabel(i18n2, d))}</span></span>
    <span class="mwi-combat-drop-val">${escapeHtml(formatCombatPrice(d.totalPrice))}</span>
  </div>`;
  function renderDataTable(headers, rowsHtml, emptyText) {
    const ths = headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("");
    const body = rowsHtml || `<tr><td colspan="${headers.length}">${escapeHtml(emptyText)}</td></tr>`;
    return `<div class="mwi-combat-table-wrap"><table class="mwi-combat-detail-table"><thead><tr>${ths}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  function renderLootBarState(params) {
    const { primary, priceMode, i18n: i18n2 } = params;
    const isZh = i18n2.isZh();
    const priceLabel = priceMode === "bid_net" ? isZh ? "Bid净" : "Bid Net" : "Ask";
    const detailsLabel = isZh ? "详情" : "Details";
    const dur = formatBattleDuration(primary.durationSec);
    const ephText = primary.completedRuns > 0 ? `${primary.eph.toFixed(1)} ${isZh ? "场/h" : "EPH"} (${dur})` : `#${primary.runCount} (${dur})`;
    const incVal = `${formatCombatPrice(primary.currentIncome)} (${formatCombatPrice(primary.dailyIncome)}/d)`;
    const expText = primary.hasMapModel && primary.completedRuns > 0 ? `${isZh ? "期望" : "Exp"} ${formatCombatPrice(primary.dailyExpectation)}/d` : "";
    const profitText = `${isZh ? "净利" : "Profit"} ≥${formatCombatPrice(primary.dailyProfit)}/d`;
    const luckText = primary.luck !== null ? `${isZh ? "运气" : "Luck"} ${formatLuckPercent(primary.luck)}` : "";
    const xpText = `${primary.topSkillHrid ? i18n2.getSkillName(primary.topSkillHrid) : isZh ? "经验" : "XP"} ${formatCombatPrice(primary.topSkillXpPerHour)}/h`;
    const parts = [
      `<span style="display:inline-flex;align-items:center;gap:5px">${PIXEL_SWORD_SVG}<strong style="color:#f8fafc">${escapeHtml(ephText)}</strong></span>`,
      `<span>${escapeHtml(isZh ? "收益" : "Loot")} <strong style="color:#facc15">${escapeHtml(incVal)}</strong></span>`
    ];
    if (expText) parts.push(`<span style="color:#7dd3fc">${escapeHtml(expText)}</span>`);
    parts.push(`<span style="color:#4ade80">${escapeHtml(profitText)}</span>`);
    if (luckText) parts.push(`<strong style="color:${primary.luckColor}">${escapeHtml(luckText)}</strong>`);
    parts.push(`<strong title="${escapeHtml(buildXpTooltip(i18n2, primary))}" style="color:#fbbf24">${escapeHtml(xpText)}</strong>`);
    return {
      signature: [ephText, incVal, expText, profitText, luckText, xpText, priceLabel, isZh].join("|"),
      metricsHtml: parts.join(`<span class="mwi-combat-dot">·</span>`),
      priceLabel,
      detailsLabel
    };
  }
  function renderSoloOverview(stat, i18n2, itemSpriteUrl) {
    const isZh = i18n2.isZh();
    const skillName = stat.topSkillHrid ? i18n2.getSkillName(stat.topSkillHrid) : isZh ? "战斗" : "Combat";
    const avgZ = stat.stddev > 0 ? (stat.currentIncome - stat.expectation) / stat.stddev : 0;
    const subColor = stat.hasMapModel ? avgZ >= 0 ? "#a7f3d0" : "#fecaca" : "#94a3b8";
    const meanLbl = isZh ? "期望" : "Mean";
    const stdLbl = isZh ? "标准差" : "σ";
    const topDrops = [...stat.lootItems].sort((a, b) => b.unitPrice - a.unitPrice || b.totalPrice - a.totalPrice).slice(0, 10);
    let dropsBody;
    if (!topDrops.length) {
      dropsBody = `<div class="mwi-combat-empty-sm">${escapeHtml(isZh ? "尚无掉落" : "No loot yet")}</div>`;
    } else if (topDrops.length <= 3) {
      dropsBody = topDrops.map((d) => {
        const color = getRarityColor(d.rarity);
        const nativeIcon = renderItemIconHtml(d.itemHrid, itemSpriteUrl, 20);
        const icon = nativeIcon || (d.itemHrid.includes("_chest") || d.itemHrid.includes("purdoras_box") ? PIXEL_CHEST_SVG : pixelGemSvg(color));
        return `<div class="mwi-pixel-loot-featured">${icon}<div class="mwi-pixel-loot-fmeta"><span style="color:${color};font-weight:700">${escapeHtml(formatCombatPrice(d.count))} ${escapeHtml(formatItemLabel(i18n2, d))}</span><strong style="color:#f8fafc">${escapeHtml(formatCombatPrice(d.totalPrice))}</strong></div></div>`;
      }).join("");
    } else {
      dropsBody = `<div class="mwi-combat-drops-list" style="margin-top:0;padding-top:0;border-top:none">${topDrops.map((d) => renderDropRow(d, i18n2, itemSpriteUrl)).join("")}</div>`;
    }
    const statRow = (lbl, val, sub) => `<div class="mwi-pixel-stat-row"><span class="mwi-pixel-stat-main"><span class="mwi-pixel-stat-lbl">${escapeHtml(lbl)}</span><strong style="color:${stat.luckColor}">${escapeHtml(val)}</strong></span><span class="mwi-pixel-stat-sub" style="color:${subColor}">${escapeHtml(sub)}</span></div>`;
    const goldRow = (lbl, val) => `<div class="mwi-pixel-gold-row"><span>${escapeHtml(lbl)}</span><span class="mwi-pixel-gold-val">${escapeHtml(val)}</span></div>`;
    return `<div class="mwi-pixel-solo-grid">
    <div class="mwi-pixel-box">
      ${renderPlayerHeader(stat, i18n2)}
      ${renderLuckGauge(stat, isZh, false)}
      <div class="mwi-pixel-stat-rows">
        ${statRow(isZh ? "当前收入:" : "Income:", formatCombatPrice(stat.currentIncome), `(${meanLbl} ${stat.hasMapModel ? formatCombatPrice(stat.expectation) : "--"} / ${stdLbl} ${stat.hasMapModel ? formatCombatPrice(stat.stddev) : "--"})`)}
        ${statRow(isZh ? "每日收入:" : "Daily:", `${formatCombatPrice(stat.dailyIncome)}/d`, `(${meanLbl} ${stat.hasMapModel ? `${formatCombatPrice(stat.dailyExpectation)}/d` : "--"} / ${stdLbl} ${stat.hasMapModel ? `${formatCombatPrice(stat.dailyStddev)}/d` : "--"})`)}
        ${statRow(isZh ? "每日净利:" : "Profit:", `≥${formatCombatPrice(stat.dailyProfit)}/d`, `(${meanLbl} ${stat.hasMapModel ? `≥${formatCombatPrice(stat.dailyProfitExpectation)}/d` : "--"})`)}
      </div>
    </div>
    <div class="mwi-pixel-side-col">
      <div class="mwi-pixel-gold-card" title="${escapeHtml(buildXpTooltip(i18n2, stat))}">
        ${goldRow(skillName + (isZh ? "经验" : " XP"), `${formatCombatPrice(stat.topSkillXpPerHour)}/h`)}
        ${goldRow(isZh ? "总经验 / 时" : "Total XP/h", `${formatCombatPrice(stat.totalXpPerHour)}/h`)}
        ${goldRow(isZh ? "日均消耗估" : "Daily Cost", `${formatCombatPrice(stat.foodDailyCost)}/d`)}
      </div>
      <div class="mwi-pixel-box">${dropsBody}</div>
    </div>
  </div>`;
  }
  function renderModalOverviewHtml(params) {
    const { analyses, primary, i18n: i18n2 } = params;
    const itemSpriteUrl = params.itemSpriteUrl !== void 0 ? params.itemSpriteUrl : getCachedItemsSpriteUrl();
    const isZh = i18n2.isZh();
    if (!analyses.length) {
      return `<div class="mwi-combat-empty">${escapeHtml(isZh ? "暂无进行中的战斗数据，请切换至“历史记录”查看过往场次。" : "No active battle data yet. Switch to History tab to view saved runs.")}</div>`;
    }
    if (analyses.length === 1) return renderSoloOverview(analyses[0], i18n2, itemSpriteUrl);
    const ordered = [...analyses].sort(
      (a, b) => primary && a.characterId === primary.characterId ? -1 : primary && b.characterId === primary.characterId ? 1 : 0
    );
    const meanLbl = isZh ? "期望" : "Mean";
    const cardsHtml = ordered.map((stat) => {
      const avgZ = stat.stddev > 0 ? (stat.currentIncome - stat.expectation) / stat.stddev : 0;
      const avgColor = stat.hasMapModel ? avgZ >= 0 ? "#86efac" : "#fca5a5" : "#94a3b8";
      const skillName = stat.topSkillHrid ? i18n2.getSkillName(stat.topSkillHrid) : isZh ? "战斗" : "Combat";
      const topDrops = [...stat.lootItems].sort((a, b) => b.unitPrice - a.unitPrice || b.totalPrice - a.totalPrice).slice(0, 8);
      const dropsHtml = topDrops.length ? topDrops.map((d) => renderDropRow(d, i18n2, itemSpriteUrl)).join("") : `<div class="mwi-combat-empty-sm">${escapeHtml(isZh ? "尚无掉落" : "No loot yet")}</div>`;
      const tr = (style, l, r) => `<tr style="${style}"><td>${escapeHtml(l)}</td><td>${escapeHtml(r)}</td></tr>`;
      return `<div class="mwi-pixel-box">
      ${renderPlayerHeader(stat, i18n2)}
      ${renderLuckGauge(stat, isZh, true)}
      <table class="mwi-combat-table"><tbody>
        ${tr(`color:${stat.luckColor};font-weight:700`, isZh ? "当前收入" : "Income", formatCombatPrice(stat.currentIncome))}
        ${tr(`color:${avgColor}`, `├ ${meanLbl}`, stat.hasMapModel ? formatCombatPrice(stat.expectation) : "--")}
        ${tr(`color:${avgColor}`, `└ ${isZh ? "标准差" : "StdDev"}`, stat.hasMapModel ? formatCombatPrice(stat.stddev) : "--")}
        <tr class="mwi-combat-row-gap"><td colspan="2"></td></tr>
        ${tr(`color:${stat.luckColor};font-weight:700`, isZh ? "每日收入" : "Daily Income", `${formatCombatPrice(stat.dailyIncome)}/d`)}
        ${tr(`color:${avgColor}`, `├ ${meanLbl}`, stat.hasMapModel ? `${formatCombatPrice(stat.dailyExpectation)}/d` : "--")}
        <tr class="mwi-combat-row-gap"><td colspan="2"></td></tr>
        ${tr(`color:${stat.luckColor};font-weight:700`, isZh ? "每日净利" : "Daily Profit", `≥${formatCombatPrice(stat.dailyProfit)}/d`)}
        ${tr(`color:${avgColor}`, `└ ${meanLbl}`, stat.hasMapModel ? `≥${formatCombatPrice(stat.dailyProfitExpectation)}/d` : "--")}
        <tr><td colspan="2"><div class="mwi-combat-sep"></div></td></tr>
        ${tr("color:#fbbf24;font-weight:700", skillName + (isZh ? "经验" : " XP"), `${formatCombatPrice(stat.topSkillXpPerHour)}/h`)}
        ${tr("color:#94a3b8", isZh ? "日均消耗估" : "Daily Cost", `${formatCombatPrice(stat.foodDailyCost)}/d`)}
      </tbody></table>
      <div class="mwi-combat-drops-list">${dropsHtml}</div>
    </div>`;
    }).join("");
    return `<div class="mwi-combat-cards-grid">${cardsHtml}</div>`;
  }
  function renderModalDetailsHtml(params) {
    const { analyses, activeStat, selectedPlayerKey, i18n: i18n2 } = params;
    const itemSpriteUrl = params.itemSpriteUrl !== void 0 ? params.itemSpriteUrl : getCachedItemsSpriteUrl();
    const isZh = i18n2.isZh();
    if (!activeStat || !analyses.length) {
      return `<div class="mwi-combat-empty">${escapeHtml(isZh ? "暂无战斗明细数据。" : "No battle details available.")}</div>`;
    }
    const playerSwitch = analyses.length > 1 ? `<div class="mwi-combat-player-pills">${analyses.map(
      (a) => `<button type="button" class="mwi-combat-pill ${String(a.characterId) === selectedPlayerKey ? "active" : ""}" data-player="${escapeHtml(String(a.characterId))}">${escapeHtml(a.name)}</button>`
    ).join("")}</div>` : "";
    const totalVal = Math.max(1, activeStat.currentIncome);
    const dropRows = [...activeStat.lootItems].sort((a, b) => b.totalPrice - a.totalPrice).map(
      (d) => `<tr><td style="color:${getRarityColor(d.rarity)};font-weight:700"><span class="mwi-combat-item-cell">${renderItemIconHtml(d.itemHrid, itemSpriteUrl, 16)}<span>${escapeHtml(formatItemLabel(i18n2, d))}</span></span></td><td>${escapeHtml(formatCombatPrice(d.count))}</td><td>${escapeHtml(d.expectedCount > 0 ? d.expectedCount.toFixed(1) : "--")}</td><td>${escapeHtml(formatCombatPrice(d.unitPrice))}</td><td>${escapeHtml(formatCombatPrice(d.totalPrice))}</td><td>${(d.totalPrice / totalVal * 100).toFixed(1)}%</td></tr>`
    ).join("");
    const consRows = activeStat.consumables.map(
      (c) => `<tr><td><span class="mwi-combat-item-cell">${renderItemIconHtml(c.itemHrid, itemSpriteUrl, 16)}<span>${escapeHtml(i18n2.getItemName(c.itemHrid))}</span></span></td><td>${escapeHtml(String(c.remainingCount))}</td><td>${escapeHtml(formatCombatPrice(c.askPrice))}</td><td>${escapeHtml(c.dailyCount.toFixed(1))}/d</td><td>${escapeHtml(formatCombatPrice(c.dailyCost))}/d</td></tr>`
    ).join("");
    return `${playerSwitch}
    <div class="mwi-combat-section-title">${escapeHtml(isZh ? "掉落明细" : "Loot Breakdown")}</div>
    ${renderDataTable(isZh ? ["物品", "实得", "期望", "单价", "总价", "占比"] : ["Item", "Actual", "Expected", "Unit", "Total", "Share"], dropRows, isZh ? "暂无掉落" : "No loot")}
    <div class="mwi-combat-section-title">${escapeHtml(isZh ? "消耗品估算" : "Consumables Estimate")}</div>
    ${renderDataTable(isZh ? ["消耗品", "剩余", "Ask单价", "日耗量", "日成本"] : ["Consumable", "Left", "Ask", "Per Day", "Cost/d"], consRows, isZh ? "无战斗消耗品" : "No consumables")}`;
  }
  function renderModalHistoryHtml(params) {
    const { history, i18n: i18n2 } = params;
    const isZh = i18n2.isZh();
    const rows = history.map((h) => {
      const luckCell = h.luck !== null ? `<span style="color:${getLuckColor(h.luck)};font-weight:700">${escapeHtml(formatLuckPercent(h.luck))}</span>` : "--";
      return `<tr><td>${escapeHtml(new Date(h.startTime * 1e3).toLocaleString())}</td><td>${escapeHtml(h.mapName)} T${h.difficultyTier}</td><td>${escapeHtml(formatBattleDuration(h.durationSec))}</td><td>#${h.runCount} (${h.eph.toFixed(1)}/h)</td><td>${escapeHtml(formatCombatPrice(h.income))}</td><td>${escapeHtml(formatCombatPrice(h.dailyProfit))}/d</td><td>${luckCell}</td></tr>`;
    }).join("");
    return `<div class="mwi-combat-history-toolbar">
      <span>${escapeHtml(isZh ? `共保存 ${history.length} 条记录` : `${history.length} saved runs`)}</span>
      <button type="button" class="mwi-px-btn mwi-combat-hbtn" data-history-action="clear">${escapeHtml(isZh ? "清空历史" : "Clear History")}</button>
    </div>
    ${renderDataTable(isZh ? ["开始时间", "地图", "时长", "场次 / EPH", "总收入", "日净利", "运气"] : ["Start Time", "Zone", "Duration", "Runs / EPH", "Income", "Profit/d", "Luck"], rows, isZh ? "暂无历史记录" : "No history yet")}`;
  }

  // src/features/combat/combat-light.ts
  var COUNTER_ID = "mwi-lite-combat-counter";
  var LOOT_BAR_ID = "mwi-lite-combat-loot-bar";
  var MODAL_ID = "mwi-lite-combat-modal";
  var HISTORY_STORAGE_KEY = "combat_luck_history_v1";
  var PRICE_MODE_STORAGE_KEY2 = "combat_luck_price_mode_v1";
  var MAX_HISTORY_ENTRIES = 30;
  var LOADOUT_BADGE_CLASS = "mwi-lite-loadout-enh";
  var SCORE_BADGE_CLASS = "mwi-lite-combat-score";
  var isCombatAction = (a) => Boolean(!a?.isDone && a?.actionHrid?.startsWith("/actions/combat/"));
  var isLabExploreAction = (a) => Boolean(!a?.isDone && a?.actionHrid === "/actions/labyrinth/explore");
  var readTier = (a) => Number(a?.difficultyTier ?? (a?.actionHrid?.includes("_elite") ? 1 : 0)) || 0;
  function parsePlayerSnapshot(raw, currentCharId, fallbackName) {
    if (!raw) return null;
    const charId = raw?.character?.id ?? raw?.characterId ?? currentCharId ?? 0;
    const loot = [];
    if (raw.totalLootMap && typeof raw.totalLootMap === "object") {
      for (const e of Object.values(raw.totalLootMap)) {
        const count = Number(e?.count) || 0;
        if (e?.itemHrid && count > 0) loot.push({ itemHrid: e.itemHrid, count, enhancementLevel: Number(e.enhancementLevel) || 0 });
      }
    }
    const skillExp = {};
    if (raw.totalSkillExperienceMap && typeof raw.totalSkillExperienceMap === "object") {
      for (const [k, v] of Object.entries(raw.totalSkillExperienceMap)) {
        const n = Number(v) || 0;
        if (n > 0) skillExp[k] = n;
      }
    }
    const consumables = Array.isArray(raw.combatConsumables) ? raw.combatConsumables.filter((c) => c?.itemHrid).map((c) => ({ itemHrid: c.itemHrid, count: Number(c.count) || 0 })) : [];
    const auraAb = Array.isArray(raw.combatAbilities) ? raw.combatAbilities.find((ab) => AURA_ABILITY_SUFFIXES.some((s) => (ab?.abilityHrid || "").endsWith(s))) : null;
    const stats = raw?.combatDetails?.combatStats || {};
    return {
      characterId: charId,
      name: raw?.character?.name || fallbackName || `Player#${charId}`,
      isCurrentPlayer: fallbackName !== void 0 || currentCharId !== null && String(charId) === String(currentCharId),
      loot,
      skillExp,
      consumables,
      combatDropQuantity: Number(stats.combatDropQuantity) || 0,
      combatDropRate: Number(stats.combatDropRate) || 0,
      combatRareFind: Number(stats.combatRareFind) || 0,
      drinkConcentration: Number(stats.drinkConcentration) || 0,
      deathCount: Number(raw.deathCount) || 0,
      aura: auraAb?.abilityHrid || null
    };
  }
  function createCombatLightTrackerModule() {
    let ctx = null;
    let engine = null;
    let unsubs = [];
    let keydownHandler = null;
    let session = null;
    let trackedCombatHrid = null;
    let trackedDifficultyTier = 0;
    let isLabyrinth = false;
    let labyrinthAttempt = 0;
    let priceMode = "bid_net";
    let marketEpoch = "0";
    let priceBump = 0;
    let lastBarSignature = "";
    let modalTab = "overview";
    let selectedPlayerKey = null;
    let lastHistorySaveTs = 0;
    const loadHistory = () => {
      const list = ctx?.storage.get(HISTORY_STORAGE_KEY, []);
      return Array.isArray(list) ? list : [];
    };
    const saveHistoryList = (list) => ctx?.storage.set(HISTORY_STORAGE_KEY, list.slice(0, MAX_HISTORY_ENTRIES));
    const resetSession = () => {
      session = null;
      trackedCombatHrid = null;
      trackedDifficultyTier = 0;
      isLabyrinth = false;
      labyrinthAttempt = 0;
      lastBarSignature = "";
    };
    const trackAction = (act) => {
      if (act?.actionHrid?.startsWith("/actions/combat/")) {
        trackedCombatHrid = act.actionHrid;
        trackedDifficultyTier = readTier(act);
      }
    };
    const resolveActiveCombatContext = () => {
      const actions = ctx?.gameData.getCharacterActions() || [];
      const activeAction = actions.find((a) => isCombatAction(a) || isLabExploreAction(a));
      const combatAct = actions.find(isCombatAction);
      const party = ctx?.gameData.getCharacterData()?.partyInfo?.party;
      let mapHrid = combatAct?.actionHrid || (party?.actionHrid?.startsWith("/actions/combat/") ? party.actionHrid : null) || trackedCombatHrid;
      const tier = combatAct ? readTier(combatAct) : party?.actionHrid?.startsWith("/actions/combat/") ? readTier(party) : trackedDifficultyTier;
      const isDungeon = Boolean(mapHrid && ctx?.gameData.getClientData()?.actionDetailMap?.[mapHrid]?.combatZoneInfo?.isDungeon);
      return { activeCombat: Boolean(activeAction || session), mapHrid, difficultyTier: tier, isDungeon };
    };
    const computeSessionAnalyses = () => {
      const { mapHrid, difficultyTier, isDungeon } = resolveActiveCombatContext();
      const clientData = ctx?.gameData.getClientData() ?? null;
      const mapName = mapHrid ? ctx?.i18n.getActionName(mapHrid) || mapHrid.replace("/actions/combat/", "") : ctx?.i18n.t("战斗统计", "Combat") || "Combat";
      if (!session || !engine || !session.players.length) {
        return { analyses: [], primary: null, mapHrid, mapName, difficultyTier, isDungeon };
      }
      const durationSec = session.startTimeSec > 0 ? Math.max(1, Date.now() / 1e3 - session.startTimeSec) : 1;
      const analyses = session.players.map(
        (player) => engine.analyzePlayer({
          clientData,
          mapHrid,
          difficultyTier,
          durationSec,
          runCount: session.runCount,
          playerCount: Math.max(1, session.players.length),
          player,
          priceMode,
          marketEpoch
        })
      );
      const charId = ctx?.gameData.getCharacterId(), charName = ctx?.gameData.getCharacterName();
      const primary = analyses.find((a) => charId != null && String(a.characterId) === String(charId)) || analyses.find((a) => charName && a.name === charName) || analyses[0] || null;
      return { analyses, primary, mapHrid, mapName, difficultyTier, isDungeon };
    };
    const maybeRecordHistory = (force = false) => {
      if (!ctx || !session || session.runCount <= 1) return;
      const { primary, mapHrid, mapName, difficultyTier } = computeSessionAnalyses();
      if (!primary || !mapHrid) return;
      const bossWave = engine?.getMapRegistry().getMapEntry(ctx.gameData.getClientData(), mapHrid)?.spawnInfo.bossWave || 0;
      const now = Date.now();
      if (!force && !(bossWave > 0 && (session.runCount - 1) % bossWave === 0) && now - lastHistorySaveTs < 3e4) return;
      lastHistorySaveTs = now;
      const startTime = Math.round(session.startTimeSec || now / 1e3);
      const key = `${primary.characterId}:${mapHrid}:T${difficultyTier}:${startTime}`;
      const entry = {
        key,
        characterId: primary.characterId,
        playerName: primary.name,
        mapHrid,
        mapName,
        difficultyTier,
        startTime,
        durationSec: primary.durationSec,
        runCount: primary.runCount,
        eph: primary.eph,
        income: primary.currentIncome,
        dailyIncome: primary.dailyIncome,
        dailyProfit: primary.dailyProfit,
        luck: primary.luck,
        priceMode: primary.priceMode
      };
      saveHistoryList([entry, ...loadHistory().filter((h) => h.key !== key)]);
    };
    const refreshAllAndModal = () => {
      renderAll();
      if (document.getElementById(MODAL_ID)?.classList.contains("open")) renderModalContent();
    };
    const applyNewBattle = (data) => {
      if (!data) return;
      const charId = ctx?.gameData.getCharacterId() ?? null;
      const players = (Array.isArray(data.players) ? data.players : []).map((p) => parsePlayerSnapshot(p, charId)).filter((p) => p !== null);
      if (!players.length) return;
      isLabyrinth = false;
      labyrinthAttempt = 0;
      const startMs = data.combatStartTime ? new Date(data.combatStartTime).getTime() : 0;
      session = {
        startTimeSec: Number.isFinite(startMs) && startMs > 0 ? startMs / 1e3 : Date.now() / 1e3,
        lastUpdatedTs: Date.now(),
        runCount: Math.max(1, Number(data.battleId) || 1),
        wave: Number(data.wave ?? 0) || 0,
        players,
        fromNewBattle: true
      };
      maybeRecordHistory(false);
      refreshAllAndModal();
    };
    const applyBattleUnitFallback = (data) => {
      if (session?.fromNewBattle || !data?.unit) return;
      const fallbackName = ctx?.gameData.getCharacterName() || ctx?.i18n.t("当前角色", "Current") || "Current";
      const player = parsePlayerSnapshot(data.unit, ctx?.gameData.getCharacterId() ?? null, fallbackName);
      if (!player) return;
      session = {
        startTimeSec: session?.startTimeSec || Date.now() / 1e3,
        lastUpdatedTs: Date.now(),
        runCount: session?.runCount || 1,
        wave: session?.wave || 0,
        players: [player],
        fromNewBattle: false
      };
      refreshAllAndModal();
    };
    const togglePriceMode = () => {
      priceMode = priceMode === "bid_net" ? "ask" : "bid_net";
      ctx?.storage.set(PRICE_MODE_STORAGE_KEY2, priceMode);
      lastBarSignature = "";
      refreshAllAndModal();
    };
    const closeModal = () => document.getElementById(MODAL_ID)?.classList.remove("open");
    const ensureModal = () => {
      const existing = document.getElementById(MODAL_ID);
      if (existing) return existing;
      const modal = createEl("div", {
        id: MODAL_ID,
        className: "mwi-px-modal-bg",
        "data-mwi-lite": "1",
        innerHTML: `<div class="mwi-px-panel mwi-combat-card">
        <div class="mwi-px-head mwi-combat-modal-header">
          <div class="mwi-combat-title-wrap"></div>
          <div class="mwi-combat-header-actions">
            <button type="button" class="mwi-px-btn mwi-combat-hbtn" data-action="toggle-price"></button>
            <button type="button" class="mwi-px-btn mwi-combat-hbtn" data-action="copy"></button>
            <button type="button" class="mwi-px-btn mwi-px-btn-red mwi-combat-close" data-action="close">×</button>
          </div>
        </div>
        <div class="mwi-combat-tabs"></div>
        <div class="mwi-combat-body"></div>
      </div>`,
        onClick: (e) => {
          if (e.target === modal) {
            closeModal();
            return;
          }
          const btn = e.target?.closest("[data-action],[data-tab],[data-player],[data-history-action]");
          if (!btn) return;
          if (btn.dataset.action === "close") closeModal();
          else if (btn.dataset.action === "toggle-price") togglePriceMode();
          else if (btn.dataset.action === "copy") {
            const { primary, mapName, difficultyTier } = computeSessionAnalyses();
            if (primary) {
              navigator.clipboard?.writeText(formatChatSummary(primary, mapName, difficultyTier, ctx?.i18n.isZh() ?? true)).catch(() => {
              });
              const orig = btn.textContent || "";
              btn.textContent = ctx?.i18n.t("✓ 已复制", "✓ Copied") || "✓ Copied";
              setTimeout(() => {
                if (btn.isConnected) btn.textContent = orig;
              }, 1400);
            }
          }
          const tab = btn.dataset.tab;
          if (tab) {
            modalTab = tab;
            if (tab === "history") maybeRecordHistory(true);
            renderModalContent();
          }
          if (btn.dataset.player) {
            selectedPlayerKey = btn.dataset.player;
            renderModalContent();
          }
          if (btn.dataset.historyAction === "clear") {
            saveHistoryList([]);
            renderModalContent();
          }
        }
      });
      document.body.appendChild(modal);
      return modal;
    };
    const openModal = (initialTab) => {
      modalTab = initialTab ?? (session ? modalTab : "history");
      ensureModal().classList.add("open");
      renderModalContent();
    };
    const renderModalContent = () => {
      const modal = document.getElementById(MODAL_ID);
      if (!modal || !ctx) return;
      const isZh = ctx.i18n.isZh();
      const { analyses, primary, mapName, difficultyTier } = computeSessionAnalyses();
      const titleWrap = modal.querySelector(".mwi-combat-title-wrap");
      const tabsEl = modal.querySelector(".mwi-combat-tabs");
      const bodyEl = modal.querySelector(".mwi-combat-body");
      if (!titleWrap || !tabsEl || !bodyEl) return;
      const cardEl = modal.querySelector(".mwi-combat-card");
      cardEl?.classList.toggle("is-solo", modalTab === "overview" && analyses.length === 1);
      cardEl?.classList.toggle("is-party", modalTab === "overview" && analyses.length > 1);
      const ephStr = primary && primary.completedRuns > 0 ? `${primary.eph.toFixed(1)} EPH` : `#${session?.runCount || 0}`;
      titleWrap.innerHTML = session && primary ? `${PIXEL_SWORD_SVG}<span class="mwi-combat-map-name">${escapeHtml(mapName)}</span> <span class="mwi-combat-badge">T${difficultyTier}</span> <span class="mwi-combat-meta">${escapeHtml(ephStr)} · ${escapeHtml(formatBattleDuration(primary.durationSec))} · #${primary.runCount}</span>` : `${PIXEL_SWORD_SVG}<span class="mwi-combat-map-name">${escapeHtml(isZh ? "康康战斗统计" : "Combat Luck Stats")}</span>`;
      const priceBtn = modal.querySelector('[data-action="toggle-price"]');
      if (priceBtn) priceBtn.textContent = priceMode === "bid_net" ? isZh ? "估值: Bid净值" : "Price: Bid Net" : isZh ? "估值: Ask" : "Price: Ask";
      const copyBtn = modal.querySelector('[data-action="copy"]');
      if (copyBtn) {
        copyBtn.style.display = primary ? "" : "none";
        copyBtn.textContent = isZh ? "复制战报" : "Copy";
      }
      const tabs = [
        ["overview", isZh ? "总览" : "Overview"],
        ["details", isZh ? "掉落明细与消耗" : "Drops & Costs"],
        ["history", isZh ? "历史记录" : "History"]
      ];
      tabsEl.innerHTML = tabs.map(([id, lbl]) => `<button type="button" class="mwi-combat-tab ${modalTab === id ? "active" : ""}" data-tab="${id}">${escapeHtml(lbl)}</button>`).join("");
      const itemSpriteUrl = getCachedItemsSpriteUrl();
      if (!itemSpriteUrl && (modalTab === "overview" || modalTab === "details")) {
        void ensureItemsSpriteUrl(() => {
          if (document.getElementById(MODAL_ID)?.classList.contains("open")) renderModalContent();
        });
      }
      if (modalTab === "overview") bodyEl.innerHTML = renderModalOverviewHtml({ analyses, primary, i18n: ctx.i18n, itemSpriteUrl });
      else if (modalTab === "details") {
        const activeStat = analyses.find((a) => String(a.characterId) === selectedPlayerKey) || primary || analyses[0] || null;
        if (activeStat) selectedPlayerKey = String(activeStat.characterId);
        bodyEl.innerHTML = renderModalDetailsHtml({ analyses, activeStat, selectedPlayerKey, i18n: ctx.i18n, itemSpriteUrl });
      } else bodyEl.innerHTML = renderModalHistoryHtml({ history: loadHistory(), i18n: ctx.i18n });
    };
    const removeLootBar = () => {
      const el = document.getElementById(LOOT_BAR_ID);
      if (el) {
        el.remove();
        lastBarSignature = "";
      }
    };
    const renderAll = () => {
      if (!ctx) return;
      const activeRoute = ctx.domScheduler.getActiveRoute();
      const isCombatRoute = activeRoute === "combat" || activeRoute === "labyrinth";
      if (!session && !isLabyrinth && !isCombatRoute) {
        document.getElementById(COUNTER_ID)?.remove();
        removeLootBar();
        return;
      }
      const isZh = ctx.i18n.isZh();
      const { activeCombat, isDungeon } = resolveActiveCombatContext();
      const nameRow = document.querySelector('[class*="Header_actionName"]');
      if (nameRow) {
        const hasCount = isLabyrinth ? labyrinthAttempt > 0 : Boolean(session && session.runCount > 0);
        if (!activeCombat || !hasCount) document.getElementById(COUNTER_ID)?.remove();
        else {
          let counterEl = document.getElementById(COUNTER_ID);
          if (!counterEl) {
            counterEl = createEl("span", { id: COUNTER_ID, "data-mwi-lite": "1" });
            nameRow.appendChild(counterEl);
          }
          const text = isLabyrinth ? ` · #${labyrinthAttempt}` : isDungeon ? ` · W${session?.wave ?? 0} · #${session?.runCount ?? 0}` : ` · #${session?.runCount ?? 0}`;
          if (counterEl.textContent !== text) counterEl.textContent = text;
        }
      }
      if (!isCombatRoute) {
        removeLootBar();
        return;
      }
      const routeEl = ctx.domScheduler.getActiveRouteElement();
      const combatPanel = (routeEl && /BattlePanel_/.test(routeEl.className) ? routeEl : null) || document.querySelector('[class*="BattlePanel_"]') || (routeEl && /CombatPanel_/.test(routeEl.className) ? routeEl : null) || document.querySelector('[class*="CombatPanel_"]');
      if (!combatPanel) {
        removeLootBar();
        return;
      }
      const { primary } = computeSessionAnalyses();
      const historyCount = loadHistory().length;
      if ((!activeCombat || !session || !primary) && historyCount === 0) {
        removeLootBar();
        return;
      }
      let summary = document.getElementById(LOOT_BAR_ID);
      if (!summary) {
        summary = createEl("div", {
          id: LOOT_BAR_ID,
          className: "mwi-px-card",
          "data-mwi-lite": "1",
          innerHTML: `<span class="mwi-combat-bar-metrics"></span><span class="mwi-combat-bar-actions"><button type="button" class="mwi-px-btn mwi-combat-bar-btn" data-bar-action="price"></button><button type="button" class="mwi-px-btn mwi-combat-bar-btn" data-bar-action="details"></button></span>`,
          onClick: (e) => {
            const act = e.target?.closest("[data-bar-action]")?.dataset.barAction;
            if (act === "price") togglePriceMode();
            else if (act === "details") openModal(session && computeSessionAnalyses().primary ? "overview" : "history");
          }
        });
        const gainedExp = combatPanel.querySelector('[class*="BattlePanel_gainedExp"]');
        if (gainedExp?.parentElement) gainedExp.insertAdjacentElement("afterend", summary);
        else combatPanel.insertBefore(summary, combatPanel.firstChild);
        lastBarSignature = "";
      }
      const metricsEl = summary.querySelector(".mwi-combat-bar-metrics");
      const priceBtnEl = summary.querySelector('[data-bar-action="price"]');
      const detailsBtnEl = summary.querySelector('[data-bar-action="details"]');
      if (!metricsEl || !priceBtnEl || !detailsBtnEl) return;
      if (!activeCombat || !session || !primary) {
        const sig = `hist:${historyCount}:${isZh}`;
        if (sig !== lastBarSignature) {
          lastBarSignature = sig;
          metricsEl.innerHTML = "";
          priceBtnEl.style.display = "none";
          detailsBtnEl.innerHTML = `${PIXEL_BAR_ICON_SVG}<span>${escapeHtml(isZh ? `战斗历史 (${historyCount})` : `History (${historyCount})`)}</span>`;
        }
        return;
      }
      priceBtnEl.style.display = "";
      const bar = renderLootBarState({ primary, priceMode, i18n: ctx.i18n });
      if (bar.signature !== lastBarSignature) {
        lastBarSignature = bar.signature;
        metricsEl.innerHTML = bar.metricsHtml;
        priceBtnEl.textContent = bar.priceLabel;
        detailsBtnEl.innerHTML = `${PIXEL_BAR_ICON_SVG}<span>${escapeHtml(bar.detailsLabel)}</span>`;
      }
    };
    return {
      id: "combat-light-tracker",
      nameZh: "康康战斗掉落与运气统计",
      nameEn: "Kangkang Combat & Luck Tracker",
      descriptionZh: "采用康康运气统计路线：16-bit 像素风 HUD 状态栏与紧凑战报弹窗，提供运气%、日均净利与明细统计",
      descriptionEn: "Kangkang Luck route with 16-bit pixel HUD & compact modal: FFT luck %, daily net profit and breakdown",
      category: "combat",
      defaultEnabled: true,
      domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.HEADER | DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        engine = new CombatLuckEngine(ctx.marketStore);
        priceMode = ctx.storage.get(PRICE_MODE_STORAGE_KEY2, "bid_net") === "ask" ? "ask" : "bid_net";
        marketEpoch = ctx.marketStore.isPricesLoaded() ? `loaded:${++priceBump}` : `init:${++priceBump}`;
        keydownHandler = (e) => {
          if (e.key === "Escape") closeModal();
        };
        document.addEventListener("keydown", keydownHandler);
        unsubs = [
          ctx.addStyle("combat-light-tracker", getCombatPixelStyles({ counterId: COUNTER_ID, lootBarId: LOOT_BAR_ID, modalId: MODAL_ID })),
          ctx.marketStore.onPriceUpdate(() => {
            marketEpoch = `upd:${++priceBump}`;
            lastBarSignature = "";
            refreshAllAndModal();
          }),
          ctx.wsBus.on("init_client_data", () => {
            engine?.clearCache();
            renderAll();
          }),
          ctx.wsBus.on("init_character_data", (data) => {
            resetSession();
            trackAction(Array.isArray(data?.characterActions) && data.characterActions.find(isCombatAction) || data?.partyInfo?.party);
            renderAll();
          }),
          ctx.wsBus.on("new_battle", applyNewBattle),
          ctx.wsBus.on("battle_unit_fetched", applyBattleUnitFallback),
          ctx.wsBus.on("labyrinth_updated", (data) => {
            const lab = data?.labyrinth;
            if (!lab?.isActive || !(ctx?.gameData.getCharacterActions() || []).some(isLabExploreAction)) return;
            try {
              const path = JSON.parse(lab.pathData || "[]"), active = path[path.length - 1];
              const room = lab.roomData?.[active?.y]?.[active?.x];
              if (room?.roomType === "/labyrinth_room_types/combat" && (room.entryCount || 0) > 0) {
                isLabyrinth = true;
                labyrinthAttempt = room.entryCount;
                renderAll();
              }
            } catch {
            }
          }),
          ctx.wsBus.on("action_completed", (data) => {
            if (isCombatAction(data?.endCharacterAction)) trackAction(data.endCharacterAction);
            if (session) renderAll();
          }),
          ctx.wsBus.on("actions_updated", (data) => {
            const actions = ctx?.gameData.getCharacterActions() || [];
            trackAction(actions.find(isCombatAction));
            const hasAny = actions.some((a) => isCombatAction(a) || isLabExploreAction(a));
            const ended = Array.isArray(data?.endCharacterActions) && data.endCharacterActions.some((a) => a?.isDone && a?.actionHrid?.startsWith("/actions/combat/"));
            if (!hasAny && (ended || actions.length > 0)) {
              maybeRecordHistory(true);
              resetSession();
              renderAll();
            }
          }),
          ctx.wsBus.on("party_updated", (data) => trackAction(data?.partyInfo?.party))
        ];
        const cachedBattle = ctx.gameData.getBattleData();
        if (cachedBattle?.players?.length) applyNewBattle(cachedBattle);
        return () => {
          unsubs.forEach((u) => u());
          unsubs = [];
          if (keydownHandler) {
            document.removeEventListener("keydown", keydownHandler);
            keydownHandler = null;
          }
          [COUNTER_ID, LOOT_BAR_ID, MODAL_ID].forEach((id) => document.getElementById(id)?.remove());
          engine?.clearCache();
          engine = null;
          resetSession();
          ctx = null;
        };
      },
      onDom() {
        renderAll();
      }
    };
  }
  function createLoadoutBadgeModule() {
    let ctx = null;
    let unregStyle = null;
    const renderBadges = () => {
      if (!ctx) return;
      const root = ctx.domScheduler.getActiveRouteElement() || document;
      const equipDiv = root.querySelector('[class*="LoadoutsPanel_selectedLoadout"] [class*="LoadoutsPanel_equipment"]');
      if (!equipDiv || !isFastVisible(equipDiv)) return;
      const enhMap = /* @__PURE__ */ new Map();
      for (const item of ctx.gameData.getCharacterItems()) {
        const lvl = item?.enhancementLevel || 0;
        if (item?.itemHrid && lvl > (enhMap.get(item.itemHrid) || 0)) enhMap.set(item.itemHrid, lvl);
      }
      const uses = equipDiv.querySelectorAll("use"), pairs = [];
      let sig = "";
      for (let i = 0; i < uses.length; i++) {
        const u = uses[i], href = u.getAttribute("href") || u.getAttribute("xlink:href") || "";
        if (!href.includes("items_sprite")) continue;
        const slug = href.split("#")[1], enh = slug ? enhMap.get(`/items/${slug}`) || 0 : 0;
        sig += `${slug}:${enh}|`;
        if (enh > 0) pairs.push([u, enh]);
      }
      if (equipDiv.dataset.mwiEnhSig === sig) return;
      equipDiv.dataset.mwiEnhSig = sig;
      equipDiv.querySelectorAll(`.${LOADOUT_BADGE_CLASS}`).forEach((el) => el.remove());
      for (const [useEl, enh] of pairs) {
        const slot = useEl.closest('[class*="LoadoutsPanel_equipmentSlot"], [class*="Item_itemContainer"]') || useEl.parentElement?.parentElement;
        if (!slot) continue;
        if (getComputedStyle(slot).position === "static") slot.style.position = "relative";
        slot.appendChild(createEl("span", { className: LOADOUT_BADGE_CLASS, "data-mwi-lite": "1", textContent: `+${enh}` }));
      }
    };
    return {
      id: "combat-loadout-badge",
      nameZh: "配装强化等级角标",
      nameEn: "Loadout Enhancement Badges",
      descriptionZh: "在配装面板装备图标上直接显示仓库最高 +N 强化等级",
      descriptionEn: "Overlay +N enhancement level badges on equipment icons in Loadouts panel",
      category: "combat",
      defaultEnabled: true,
      routes: ["combat", "labyrinth", "production", "tasks", "other"],
      domScope: DOM_SCOPE.ROUTE,
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          "combat-loadout-badge",
          `.${LOADOUT_BADGE_CLASS} { position: absolute; top: 1px; left: 2px; z-index: 5; font: 800 10px/1.2 var(--mwi-px-mono, monospace); color: var(--mwi-px-gold, #fde047); background: #0e1634; border: 1px solid var(--mwi-px-border-inner, #4f6fc4); padding: 0 3px; pointer-events: none; text-shadow: 1px 1px 0 #070b16; }`
        );
        return () => {
          unregStyle?.();
          unregStyle = null;
          document.querySelectorAll(`.${LOADOUT_BADGE_CLASS}`).forEach((el) => el.remove());
          document.querySelectorAll("[data-mwi-enh-sig]").forEach((el) => delete el.dataset.mwiEnhSig);
          ctx = null;
        };
      },
      onDom() {
        renderBadges();
      }
    };
  }
  var COMBAT_HOUSES = ["archery_range", "armory", "dining_room", "library", "observatory", "gym", "alchemy_lab"];
  function createCombatScoreModule() {
    let ctx = null;
    let unsubs = [];
    let lastProfile = null;
    const marketVal = (hrid, enh = 0) => {
      const p = ctx?.marketStore.getPrice(hrid, enh);
      return p?.ask ?? p?.bid ?? 0;
    };
    const computeScore = (profileWrapper) => {
      const profile = profileWrapper?.profile || profileWrapper || {}, clientData = ctx?.gameData.getClientData();
      if (!clientData) return { total: 0, house: 0, ability: 0, gear: 0 };
      let houseCost = 0, abilityCost = 0, gearCost = 0;
      for (const [roomHrid, info] of Object.entries(profile.characterHouseRoomMap || {})) {
        const costsMap = COMBAT_HOUSES.some((k) => roomHrid.includes(k)) ? clientData.houseRoomDetailMap?.[roomHrid]?.upgradeCostsMap : null;
        if (!costsMap) continue;
        for (let i = 1; i <= (info?.level || 0); i++) {
          for (const c of costsMap[i] || []) houseCost += (c.itemHrid === "/items/coin" ? 1 : marketVal(c.itemHrid)) * (c.count || 0);
        }
      }
      const expTable = clientData.abilityExperienceThresholdTable || clientData.levelExperienceTable || [];
      for (const ab of profile.equippedAbilities || []) {
        const bookPrice = ab?.abilityHrid && ab.level ? marketVal(`/items/${ab.abilityHrid.replace("/abilities/", "")}`) : 0;
        if (bookPrice > 0) abilityCost += Math.ceil((expTable[ab.level] || ab.level * 50) / 50) * bookPrice;
      }
      const wearableEntries = profile.wearableItemMap instanceof Map ? Array.from(profile.wearableItemMap.values()) : Object.values(profile.wearableItemMap || {});
      for (const item of wearableEntries) {
        if (!item?.itemHrid) continue;
        const enh = item.enhancementLevel || 0, direct = marketVal(item.itemHrid, enh);
        gearCost += direct > 0 ? direct : marketVal(item.itemHrid) * Math.pow(1.35, Math.min(enh, 12));
      }
      const house = houseCost / 1e6, ability = abilityCost / 1e6, gear = gearCost / 1e6;
      return { total: house + ability + gear, house, ability, gear };
    };
    const injectScore = () => {
      if (!ctx) return;
      document.querySelectorAll('[class*="Profile_profile"]').forEach((panel) => {
        if (panel.querySelector(`.${SCORE_BADGE_CLASS}`) || !isFastVisible(panel)) return;
        const charData = ctx.gameData.getCharacterData();
        const source = lastProfile || (charData ? {
          profile: {
            characterHouseRoomMap: Object.fromEntries(ctx.gameData.getHouseRooms()),
            wearableItemMap: Object.fromEntries(ctx.gameData.getCharacterItems().filter((i) => i.itemLocationHrid !== "/item_locations/inventory").map((i) => [i.itemLocationHrid, i]))
          }
        } : null);
        const s = source ? computeScore(source) : null;
        if (!s || s.total <= 0) return;
        const badge = createEl("div", {
          className: `mwi-px-card ${SCORE_BADGE_CLASS}`,
          "data-mwi-lite": "1",
          textContent: `🛡 ${ctx.i18n.t("战斗评分", "Combat Score")}: ${s.total.toFixed(1)}M (${ctx.i18n.t("房", "H")} ${s.house.toFixed(1)} + ${ctx.i18n.t("技", "A")} ${s.ability.toFixed(1)} + ${ctx.i18n.t("装", "G")} ${s.gear.toFixed(1)})`
        });
        const header = panel.querySelector('[class*="Profile_characterName"]') || panel.querySelector('[class*="Profile_header"]') || panel.firstElementChild;
        header?.parentElement?.insertBefore(badge, header.nextSibling);
      });
    };
    return {
      id: "combat-score",
      nameZh: "角色战斗评分",
      nameEn: "Combat Score",
      descriptionZh: "在角色资料面板展示综合战力估值（战斗房屋 + 已装备技能书 + 装备价值）",
      descriptionEn: "Show Combat Score breakdown (houses + equipped abilities + gear) on Profile panel",
      category: "combat",
      defaultEnabled: true,
      domScope: DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        unsubs = [
          ctx.addStyle("combat-score", `.${SCORE_BADGE_CLASS} { display: inline-block; margin: 4px 0; padding: 3px 9px; box-shadow: 0 0 0 1px #070b16, inset 1px 1px 0 #293e7a; color: var(--mwi-px-accent, #93c5fd); font-size: 12px; font-weight: 700; }`),
          ctx.wsBus.on("profile_shared", (data) => {
            lastProfile = data;
            document.querySelectorAll(`.${SCORE_BADGE_CLASS}`).forEach((el) => el.remove());
            ctx?.domScheduler.scheduleRun(false);
          })
        ];
        return () => {
          unsubs.forEach((u) => u());
          unsubs = [];
          document.querySelectorAll(`.${SCORE_BADGE_CLASS}`).forEach((el) => el.remove());
          lastProfile = null;
          ctx = null;
        };
      },
      onDom() {
        injectScore();
      }
    };
  }

  // src/features/combat/labyrinth-route-engine.ts
  var SKILL_KEYS = [
    "milking",
    "foraging",
    "woodcutting",
    "cheesesmithing",
    "crafting",
    "tailoring",
    "cooking",
    "brewing",
    "alchemy",
    "enhancing"
  ];
  var MONSTER_KEYS = [
    "mimic",
    "shadow_archer",
    "pyre_hunter",
    "frost_sniper",
    "siren",
    "salamander",
    "dryad",
    "giant_scorpion",
    "giant_mantis",
    "cyclops"
  ];
  var DEFAULT_ROUTE_CONFIG = {
    wantSkills: ["milking", "foraging", "woodcutting", "cooking", "brewing", "alchemy"],
    wantMonsters: ["mimic"],
    costAvoidSkilling: 6,
    costAvoidCombat: 8,
    costHidden: 4
  };
  var TREASURE = "/labyrinth_room_types/treasure";
  var DESCEND = "/labyrinth_room_types/descend";
  var SKILLING = "/labyrinth_room_types/skilling";
  var COMBAT = "/labyrinth_room_types/combat";
  var DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];
  var VALID_SKILLS = new Set(SKILL_KEYS);
  var VALID_MONSTERS = new Set(MONSTER_KEYS);
  var [CLS_CLEARED, CLS_HIDDEN, CLS_WANT, CLS_AVOID, CLS_EXIT] = [0, 1, 2, 3, 4];
  var coordKey = (x, y) => `${x},${y}`;
  var tail = (hrid) => hrid ? hrid.slice(hrid.lastIndexOf("/") + 1) : "";
  function parseLabyrinthPath(raw) {
    if (typeof raw !== "string" || !raw) return [];
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v.filter((c) => Number.isInteger(c?.x) && Number.isInteger(c?.y)) : [];
    } catch {
      return [];
    }
  }
  function normalizeRouteConfig(raw) {
    const cfg = {
      ...DEFAULT_ROUTE_CONFIG,
      wantSkills: [...DEFAULT_ROUTE_CONFIG.wantSkills],
      wantMonsters: [...DEFAULT_ROUTE_CONFIG.wantMonsters]
    };
    if (!raw || typeof raw !== "object") return cfg;
    const src = raw;
    const pick = (v, valid, fb) => Array.isArray(v) ? Array.from(new Set(v.filter((x) => typeof x === "string" && valid.has(x)))) : fb;
    const pos = (v, fb) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : fb;
    cfg.wantSkills = pick(src.wantSkills, VALID_SKILLS, cfg.wantSkills);
    cfg.wantMonsters = pick(src.wantMonsters, VALID_MONSTERS, cfg.wantMonsters);
    cfg.costAvoidSkilling = pos(src.costAvoidSkilling, cfg.costAvoidSkilling);
    cfg.costAvoidCombat = pos(src.costAvoidCombat, cfg.costAvoidCombat);
    cfg.costHidden = pos(src.costHidden, cfg.costHidden);
    return cfg;
  }
  var isRoomRevealed = (room) => !!room && (Boolean(room.isCleared) || Boolean(room.roomType));
  var shroudable = (room) => isRoomRevealed(room) && !room.isCleared && (room.roomType === SKILLING || room.roomType === COMBAT);
  function computeCrateSkillBuffs(teaCrateHrid, coffeeCrateHrid, crateDetailMap) {
    const out = {};
    if (!crateDetailMap || typeof crateDetailMap !== "object") return out;
    for (const hrid of [teaCrateHrid, coffeeCrateHrid]) {
      const buffs = typeof hrid === "string" && hrid ? crateDetailMap[hrid] : null;
      if (!Array.isArray(buffs)) continue;
      for (const b of buffs) {
        const t = b?.typeHrid;
        if (typeof t !== "string" || !t.startsWith("/buff_types/") || !t.endsWith("_level")) continue;
        const skillKey = t.slice(12, -6);
        if (skillKey) out[`/skills/${skillKey}`] = (out[`/skills/${skillKey}`] || 0) + (Number(b.flatBoost) || 0);
      }
    }
    return out;
  }
  function computeCombatLevel(levels) {
    const maxOff = Math.max(levels.melee, levels.ranged, levels.magic);
    const sum = levels.stamina + levels.intelligence + levels.attack + levels.defense + maxOff;
    return Math.floor(0.1 * sum + 0.5 * Math.max(levels.attack, levels.defense, maxOff));
  }
  function getEffectiveLevelForRoom(room, skillLevels, crateBuffs) {
    if (!room || !skillLevels) return 0;
    const eff = (hrid) => (skillLevels[hrid] || 1) + (crateBuffs?.[hrid] || 0);
    if (room.roomType === SKILLING && room.skillHrid) return eff(room.skillHrid);
    if (room.roomType !== COMBAT) return 0;
    return computeCombatLevel({
      stamina: eff("/skills/stamina"),
      intelligence: eff("/skills/intelligence"),
      attack: eff("/skills/attack"),
      defense: eff("/skills/defense"),
      melee: eff("/skills/melee"),
      ranged: eff("/skills/ranged"),
      magic: eff("/skills/magic")
    });
  }
  function wouldRoomBeSkipped(room, skipThresholds, skillLevels, crateBuffs) {
    if (!room || !skipThresholds || !skillLevels || room.roomType !== SKILLING && room.roomType !== COMBAT) return false;
    const roomKey = tail(room.roomType === SKILLING ? room.skillHrid : room.monsterHrid);
    const threshold = roomKey ? skipThresholds[roomKey] : void 0;
    if (typeof threshold !== "number" || !Number.isFinite(threshold)) return false;
    return (room.recommendedLevel || 0) - getEffectiveLevelForRoom(room, skillLevels, crateBuffs) >= threshold;
  }
  function classifyCode(room, skills, monsters) {
    if (!isRoomRevealed(room)) return CLS_HIDDEN;
    if (room.isCleared) return CLS_CLEARED;
    if (room.roomType === DESCEND) return CLS_EXIT;
    if (room.roomType === TREASURE) return CLS_WANT;
    if (room.roomType === SKILLING) return skills.has(tail(room.skillHrid)) ? CLS_WANT : CLS_AVOID;
    if (room.roomType === COMBAT) return monsters.has(tail(room.monsterHrid)) ? CLS_WANT : CLS_AVOID;
    return CLS_AVOID;
  }
  function wantRoute(s, cfg) {
    const n = s.rooms.length;
    if (n === 0 || s.path.length >= s.pathCap) return [];
    const cells = n * n, wantSkills = new Set(cfg.wantSkills), wantMonsters = new Set(cfg.wantMonsters);
    const cls = new Uint8Array(cells), blocked = new Uint8Array(cells), queued = new Uint8Array(cells);
    const cost = new Float64Array(cells);
    for (let y = 0; y < n; y++) {
      const row = s.rooms[y];
      for (let x = 0; x < n; x++) {
        const id = y * n + x, r = row?.[x] ?? null;
        const c = classifyCode(r, wantSkills, wantMonsters);
        cls[id] = c;
        cost[id] = c === CLS_CLEARED ? 0 : c === CLS_HIDDEN ? cfg.costHidden : c === CLS_AVOID ? r?.roomType === SKILLING ? cfg.costAvoidSkilling : cfg.costAvoidCombat : 1;
        if ((s.blocked?.has(coordKey(x, y)) ?? false) || c === CLS_HIDDEN || c !== CLS_CLEARED && r.roomType !== TREASURE && r.roomType !== DESCEND && ((r.failCount || 0) >= s.maxAttempts || wouldRoomBeSkipped(r, s.skipThresholds, s.skillLevels, s.crateBuffs))) blocked[id] = 1;
      }
    }
    for (const c of s.path) {
      if (c.x < 0 || c.y < 0 || c.x >= n || c.y >= n) continue;
      const id = c.y * n + c.x;
      if (cls[id] === CLS_EXIT) return [];
      queued[id] = 1;
    }
    const dist = new Float64Array(cells), prev = new Int16Array(cells);
    const done = new Uint8Array(cells), inBase = new Uint8Array(cells);
    const stack = new Int16Array(cells), order = new Int16Array(cells);
    const stepBuf = [], out = [];
    while (s.path.length + out.length < s.pathCap) {
      inBase.fill(0);
      done.fill(0);
      dist.fill(Infinity);
      prev.fill(-1);
      let stackTop = 1, orderLen = 1;
      inBase[0] = 1;
      dist[0] = 0;
      stack[0] = 0;
      order[0] = 0;
      while (stackTop > 0) {
        const cur = stack[--stackTop], cx = cur % n, cy = (cur - cx) / n;
        for (let d = 0; d < 4; d++) {
          const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
          if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
          const nid = ny * n + nx;
          if (inBase[nid] || cls[nid] !== CLS_CLEARED && !queued[nid]) continue;
          inBase[nid] = 1;
          dist[nid] = 0;
          stack[stackTop++] = nid;
          order[orderLen++] = nid;
        }
      }
      for (; ; ) {
        let cur = -1, best = Infinity;
        for (let i = 0; i < orderLen; i++) {
          const id = order[i];
          if (!done[id] && dist[id] < best) {
            best = dist[id];
            cur = id;
          }
        }
        if (cur < 0) break;
        done[cur] = 1;
        if (cls[cur] === CLS_EXIT) continue;
        const cx = cur % n, cy = (cur - cx) / n;
        for (let d = 0; d < 4; d++) {
          const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
          if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
          const nid = ny * n + nx;
          if (done[nid] || blocked[nid]) continue;
          const nd = best + (inBase[nid] ? 0 : cost[nid]);
          if (nd < dist[nid]) {
            if (dist[nid] === Infinity) order[orderLen++] = nid;
            dist[nid] = nd;
            prev[nid] = cur;
          }
        }
      }
      let bestId = -1, bestCost = Infinity;
      for (let i = 0; i < orderLen; i++) {
        const id = order[i];
        if (!inBase[id] && !queued[id] && cls[id] === CLS_WANT && dist[id] < bestCost) {
          bestCost = dist[id];
          bestId = id;
        }
      }
      if (bestId < 0) break;
      stepBuf.length = 0;
      for (let c = bestId; c >= 0 && !inBase[c]; c = prev[c]) stepBuf.push(c);
      const remaining = s.pathCap - (s.path.length + out.length);
      let added = 0;
      for (let i = stepBuf.length - 1; i >= 0 && added < remaining; i--) {
        const id = stepBuf[i];
        if (cls[id] === CLS_HIDDEN) break;
        queued[id] = 1;
        const x = id % n;
        out.push({ x, y: (id - x) / n });
        added++;
      }
      if (added === 0) break;
    }
    return out;
  }
  function filterShroudPicks(picks, rooms, noShroud) {
    const remaining = [];
    let skippedCount = 0;
    for (const c of picks) {
      if (!shroudable(rooms[c.y]?.[c.x])) continue;
      if (noShroud?.has(coordKey(c.x, c.y))) skippedCount++;
      else remaining.push(c);
    }
    return { remaining, skippedCount };
  }
  function pickNextShroudTarget(picks, rooms) {
    return picks.length ? picks.find((r) => DIRS.some(([dx, dy]) => Boolean(rooms[r.y + dy]?.[r.x + dx]?.isCleared))) ?? picks[0] : null;
  }

  // src/features/combat/labyrinth-helper.ts
  var STORAGE_KEY = "labyrinth_helper_pref_v1";
  var LEGACY_MUNINN_KEY = "mwi-muninn";
  var PANEL_ID = "mwi-lite-lab-helper-panel";
  var ENTRY_CLASS = "mwi-lite-lab-entry";
  var ROUTE_BTN_CLASS = "mwi-lite-lab-route-btn";
  var SHROUD_BAR_CLASS = "mwi-lite-lab-shroud-bar";
  var GRID_SEL = '[class*="LabyrinthPanel_roomGrid"]';
  var ATTR_ROUTE_STEP = "data-mwi-lab-step";
  var ATTR_SHROUD_PICK = "data-mwi-lab-shroud";
  var ACTION_TIMEOUT_MS = 2200;
  var ITEM_LABELS = {
    milking: ["挤奶", "Milking"],
    foraging: ["采摘", "Foraging"],
    woodcutting: ["伐木", "Woodcutting"],
    cheesesmithing: ["奶酪锻造", "Cheesesmithing"],
    crafting: ["制作", "Crafting"],
    tailoring: ["缝纫", "Tailoring"],
    cooking: ["烹饪", "Cooking"],
    brewing: ["冲泡", "Brewing"],
    alchemy: ["炼金", "Alchemy"],
    enhancing: ["强化", "Enhancing"],
    mimic: ["宝箱怪", "Mimic"],
    shadow_archer: ["暗影弓手", "Shadow Archer"],
    pyre_hunter: ["火焰猎手", "Pyre Hunter"],
    frost_sniper: ["霜冻狙击手", "Frost Sniper"],
    siren: ["海妖", "Siren"],
    salamander: ["火蜥蜴", "Salamander"],
    dryad: ["树精", "Dryad"],
    giant_scorpion: ["巨蝎", "Giant Scorpion"],
    giant_mantis: ["巨螳螂", "Giant Mantis"],
    cyclops: ["独眼巨人", "Cyclops"]
  };
  var MUNINN_ICON_PATHS = '<path fill="#070b16" d="M6 1h5v1H6zM5 2h1v1H5zM11 2h1v1H11zM4 3h1v1H4zM12 3h1v1H12zM4 4h1v1H4zM12 4h3v1H12zM3 5h1v1H3zM10 5h1v1H10zM15 5h1v1H15zM3 6h1v1H3zM10 6h1v1H10zM15 6h1v1H15zM2 7h1v1H2zM10 7h5v1H10zM2 8h1v1H2zM10 8h1v1H10zM1 9h1v1H1zM9 9h1v1H9zM1 10h1v1H1zM4 10h2v1H4zM8 10h1v1H8zM2 11h2v1H2zM6 11h3v1H6z"/><path fill="#121c3b" d="M9 5h1v1H9zM3 7h1v1H3zM3 8h2v1H3zM9 8h1v1H9zM2 9h3v1H2zM8 9h1v1H8zM2 10h2v1H2zM6 10h2v1H6z"/><path fill="#5b2a86" d="M8 3h1v1H8zM7 4h2v1H7zM10 4h1v1H10zM7 5h2v1H7zM5 6h2v1H5zM9 6h1v1H9zM5 7h3v1H5zM9 7h1v1H9zM6 8h3v1H6zM6 9h2v1H6z"/><path fill="#9b5de5" d="M6 2h4v1H6zM5 3h1v1H5zM5 4h1v1H5zM4 5h2v1H4zM4 6h1v1H4zM7 6h2v1H7zM4 7h1v1H4zM8 7h1v1H8zM5 8h1v1H5zM5 9h1v1H5z"/><path fill="#d8b4fe" d="M10 2h1v1H10zM6 3h2v1H6zM6 4h1v1H6zM6 5h1v1H6z"/><path fill="#f0abfc" d="M11 3h1v1H11zM9 4h1v1H9zM11 4h1v1H11z"/><path fill="#ffffff" d="M9 3h2v1H9z"/><path fill="#fde047" d="M2 0h1v1H2zM11 5h4v1H11zM14 11h1v1H14z"/><path fill="#f59e0b" d="M11 6h2v1H11zM5 12h1v1H5zM8 12h1v1H8zM4 13h2v1H4zM8 13h2v1H8z"/><path fill="#b45309" d="M13 6h2v1H13z"/>';
  var muninnIconSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true" style="display:inline-block;flex:0 0 auto;image-rendering:pixelated"><g transform="matrix(-1 0 0 1 16 0)">${MUNINN_ICON_PATHS}</g></svg>`;
  var BTN_SEC = `[class*="LabyrinthPanel_buttonsSection"]:has(> .${ROUTE_BTN_CLASS})`;
  var LAB_HELPER_STYLES = `
  [class*="LabyrinthPanel_gridContainer"], [class*="LabyrinthPanel_labyrinthTab"] { position: relative; }
  .${ENTRY_CLASS} { position: absolute; left: 6px; top: 6px; z-index: 5; width: 30px; height: 30px; margin: 0; padding: 0; user-select: none; }
  #${PANEL_ID} { position: fixed; top: 0; left: 0; z-index: 9500; width: 240px; padding: 8px; font-size: 12px; line-height: 1.4; }
  #${PANEL_ID} * { box-sizing: border-box; }
  #${PANEL_ID} .mwi-lh-head { display: flex; align-items: center; gap: 6px; color: var(--mwi-px-gold); padding-bottom: 4px; border-bottom: 1px solid var(--mwi-px-border-inner); }
  #${PANEL_ID} .mwi-lh-head b { flex: 1; font-size: 12px; }
  #${PANEL_ID} .mwi-lh-close { padding: 2px 6px; font-size: 12px; line-height: 1; }
  #${PANEL_ID} .mwi-lh-sub { color: var(--mwi-px-sub); margin-top: 6px; font-weight: 700; }
  #${PANEL_ID} .mwi-lh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 6px; margin: 3px 0 4px; }
  #${PANEL_ID} .mwi-lh-grid label { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
  #${PANEL_ID} .mwi-lh-status { margin-top: 6px; min-height: 16px; color: var(--mwi-px-green-soft); word-break: break-word; font-size: 11px; }
  .${ROUTE_BTN_CLASS} { margin-top: 6px; height: 28px; padding: 0 12px; font-size: 12px; }
  ${BTN_SEC} { display: grid !important; grid-template-columns: auto auto; column-gap: 6px; row-gap: 4px; align-items: start; }
  ${BTN_SEC} > [class*="LabyrinthPanel_label"] { grid-column: 1 / -1; justify-self: center; }
  ${BTN_SEC} > .${ROUTE_BTN_CLASS} { grid-column: 1; grid-row: 2; margin-top: 4px; width: fit-content; justify-self: end; height: 30px; align-self: start; }
  ${BTN_SEC} > [class*="LabyrinthPanel_buttonsGrid"] { grid-column: 2; grid-row: 2; }
  .${SHROUD_BAR_CLASS} { display: inline-flex; flex-wrap: nowrap; align-items: center; align-self: flex-end; gap: 4px; margin: 0 0 0 6px; }
  .${SHROUD_BAR_CLASS} .mwi-lh-sbtn { height: 24px; padding: 0 8px; font-size: 11.5px; }
  .${SHROUD_BAR_CLASS} .mwi-lh-sbtn-sub { border-color: #64748b; background: linear-gradient(180deg, #27324a 0%, #1a2235 100%); color: #cbd5e1; }
  [${ATTR_ROUTE_STEP}], [${ATTR_SHROUD_PICK}] { position: relative; }
  [${ATTR_ROUTE_STEP}="1"] { outline: 2px solid #38bdf8; outline-offset: -2px; }
  [${ATTR_ROUTE_STEP}]::before { content: attr(${ATTR_ROUTE_STEP}); position: absolute; left: 1px; bottom: 1px; z-index: 4; padding: 0 3px; font: 700 10px/1.2 var(--mwi-px-mono); color: #e0f2fe; background: rgba(14, 116, 144, 0.92); border: 1px solid #38bdf8; pointer-events: none; }
  [${ATTR_ROUTE_STEP}="1"]::before { color: #082f49; background: #38bdf8; }
  [${ATTR_SHROUD_PICK}] { outline: 2px solid var(--mwi-px-gold); outline-offset: -2px; }
  [${ATTR_SHROUD_PICK}]::after { content: attr(${ATTR_SHROUD_PICK}); position: absolute; left: 1px; bottom: 1px; z-index: 5; padding: 0 3px; font: 700 10.5px/1.2 var(--mwi-px-mono); color: #111827; background: var(--mwi-px-gold); pointer-events: none; }
`;
  function loadSettings(ctx) {
    const saved = ctx.storage.get(STORAGE_KEY, null);
    if (saved && typeof saved === "object" && saved.cfg) {
      return { collapsed: typeof saved.collapsed === "boolean" ? saved.collapsed : true, migratedLegacy: Boolean(saved.migratedLegacy), cfg: normalizeRouteConfig(saved.cfg) };
    }
    let cfg = { ...DEFAULT_ROUTE_CONFIG, wantSkills: [...DEFAULT_ROUTE_CONFIG.wantSkills], wantMonsters: [...DEFAULT_ROUTE_CONFIG.wantMonsters] };
    let collapsed = true, migrated = false;
    try {
      const parsed = JSON.parse(localStorage.getItem(LEGACY_MUNINN_KEY) || "null");
      if (parsed && typeof parsed === "object") {
        if (parsed.cfg) cfg = normalizeRouteConfig(parsed.cfg);
        if (typeof parsed.collapsed === "boolean") collapsed = parsed.collapsed;
        migrated = true;
      }
    } catch {
    }
    const next = { collapsed, migratedLegacy: migrated, cfg };
    ctx.storage.set(STORAGE_KEY, next);
    return next;
  }
  var serializeMap = (rec) => rec ? Object.entries(rec).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}:${v}`).join(",") : "";
  var isShroudArmed = (btn) => {
    const txt = (btn?.textContent || "").trim();
    return txt === "X" || txt === "×" || /取消|Cancel/i.test(txt);
  };
  function describeRoom(ctx, room, c) {
    const coord = `(${c.x},${c.y})`;
    if (!room) return `${coord} ${ctx.i18n.t("未探索", "Hidden")}`;
    if (room.roomType === "/labyrinth_room_types/treasure") return `${coord} ${ctx.i18n.t("宝藏", "Treasure")}`;
    const isSkill = room.roomType === "/labyrinth_room_types/skilling" && room.skillHrid;
    const hrid = isSkill ? room.skillHrid : room.roomType === "/labyrinth_room_types/combat" ? room.monsterHrid : null;
    if (!hrid) return coord;
    const pair = ITEM_LABELS[hrid.slice(hrid.lastIndexOf("/") + 1)];
    const name = pair ? ctx.i18n.t(pair[0], pair[1]) : isSkill ? ctx.i18n.getSkillName(hrid) : ctx.i18n.getMonsterName(hrid);
    return `${coord} ${name}${room.recommendedLevel ? ` Lv.${room.recommendedLevel}` : ""}`;
  }
  function createLabyrinthHelperModule() {
    let ctx = null;
    let settings = null;
    let destroyed = false;
    let currentFloor = 0;
    const blocked = /* @__PURE__ */ new Set(), noShroud = /* @__PURE__ */ new Set();
    let pending = null;
    let pickingShrouds = false, shroudPicks = [], shroudSkipped = 0;
    let stopPickListener = null, bypassPickSwallow = false, shroudArmRaf = 0;
    let routeCache = { sig: "", route: [] }, statusText = "", lastShroudSig = "";
    let entryBtn = null, panelEl = null;
    let statusEl = null, routeBtn = null, shroudBar = null;
    const t = (zh, en) => ctx.i18n.t(zh, en);
    const labRoot = () => ctx?.domScheduler.getActiveRouteElement() || document;
    const cellOf = (x, y) => labRoot().querySelector(`${GRID_SEL} [data-room-x="${x}"][data-room-y="${y}"]`);
    const findShroudButton = () => {
      for (const box of labRoot().querySelectorAll('[class*="LabyrinthPanel_supplyWithButton"]')) {
        if ((box.querySelector("use")?.getAttribute("href") || "").includes("shroud")) return box.querySelector("button");
      }
      return null;
    };
    const saveSettings = () => {
      if (ctx && settings) ctx.storage.set(STORAGE_KEY, settings);
    };
    const clearMapMarks = (attr) => document.querySelectorAll(`[${attr}]`).forEach((el) => el.removeAttribute(attr));
    const clearPending = () => {
      if (pending) {
        window.clearTimeout(pending.timerId);
        pending = null;
      }
      if (shroudArmRaf) {
        window.cancelAnimationFrame(shroudArmRaf);
        shroudArmRaf = 0;
      }
    };
    const stopPicking = () => {
      pickingShrouds = false;
      shroudPicks = [];
      shroudSkipped = 0;
      stopPickListener?.();
      stopPickListener = null;
      clearMapMarks(ATTR_SHROUD_PICK);
    };
    const setStatus = (text) => {
      statusText = text;
      if (statusEl && statusEl.textContent !== text) statusEl.textContent = text;
      if (entryBtn && ctx) {
        const next = `${t("迷宫助手", "Labyrinth Helper")}${text ? ` · ${text}` : ""}`;
        if (entryBtn.title !== next) entryBtn.title = next;
      }
    };
    const getLabState = () => {
      if (!ctx) return null;
      const lab = ctx.gameData.getLabyrinthData();
      if (!lab?.isActive || !Array.isArray(lab.roomData) || !lab.roomData.length) return null;
      const meta = ctx.gameData.getLabyrinthMeta();
      const skillLevels = {};
      for (const sk of ctx.gameData.getCharacterSkills()) if (sk?.skillHrid) skillLevels[sk.skillHrid] = Number(sk.level) || 1;
      return {
        floor: lab.currentFloor || 1,
        rooms: lab.roomData,
        path: parseLabyrinthPath(lab.pathData),
        shroud: lab.shroudCount || 0,
        pathCap: meta.pathCap,
        maxAttempts: meta.maxAttempts,
        skipThresholds: meta.skipThresholds,
        skillLevels: Object.keys(skillLevels).length ? skillLevels : void 0,
        crateBuffs: computeCrateSkillBuffs(lab.teaCrateItemHrid, lab.coffeeCrateItemHrid, ctx.gameData.getClientData()?.labyrinthCrateDetailMap),
        blocked,
        noShroud
      };
    };
    const syncFloor = (labState) => {
      const floor = labState?.floor || 0;
      if (floor !== currentFloor) {
        currentFloor = floor;
        blocked.clear();
        noShroud.clear();
        clearPending();
        stopPicking();
        routeCache = { sig: "", route: [] };
      }
    };
    const collectEffectiveBlocked = (labState) => {
      if (!labRoot().querySelector(GRID_SEL)) return blocked;
      const rooms = labState.rooms, n = rooms.length, pathFull = labState.path.length >= labState.pathCap;
      const isCleared = (x, y) => Boolean(rooms[y]?.[x]?.isCleared);
      const queued = new Set(labState.path.map((c) => coordKey(c.x, c.y)));
      let merged = null;
      const add = (k) => {
        (merged ??= new Set(blocked)).add(k);
      };
      for (let y = 0; y < n; y++) {
        const row = rooms[y];
        if (!row) continue;
        for (let x = 0; x < n; x++) {
          const room = row[x], k = coordKey(x, y);
          if (!room || room.isCleared || blocked.has(k) || queued.has(k)) continue;
          const el = cellOf(x, y);
          if (!el) continue;
          if (/LabyrinthPanel_fogRoom/.test(el.className) || el.querySelector('[class*="LabyrinthPanel_roomLevelWarning"]')) add(k);
          else if (!pathFull && (isCleared(x + 1, y) || isCleared(x - 1, y) || isCleared(x, y + 1) || isCleared(x, y - 1)) && !/LabyrinthPanel_interaction/.test(el.className)) add(k);
        }
      }
      return merged || blocked;
    };
    const getSuggestedRoute = (labState) => {
      if (!labState || !settings || !ctx) return [];
      const meta = ctx.gameData.getLabyrinthMeta(), effBlocked = collectEffectiveBlocked(labState);
      const roomsSig = labState.rooms.map(
        (row) => row ? row.map((r) => !r || !r.isCleared && !r.roomType ? "." : r.isCleared ? "C" : `${r.roomType?.[22] || "?"}:${r.skillHrid || r.monsterHrid || ""}:${r.recommendedLevel || 0}:${r.failCount || 0}`).join(",") : "-"
      ).join(",");
      const sig = [
        meta.rev,
        labState.floor,
        labState.path.map((c) => coordKey(c.x, c.y)).join(";"),
        labState.pathCap,
        labState.maxAttempts,
        serializeMap(meta.skipThresholds),
        serializeMap(labState.skillLevels),
        serializeMap(labState.crateBuffs),
        roomsSig,
        Array.from(effBlocked).sort().join(";"),
        settings.cfg.wantSkills.join(","),
        settings.cfg.wantMonsters.join(",")
      ].join("|");
      if (sig !== routeCache.sig) routeCache = { sig, route: wantRoute({ ...labState, blocked: effBlocked }, settings.cfg) };
      return routeCache.route;
    };
    const settlePending = (labState) => {
      if (!pending || !labState) return false;
      const p = pending, cleared = Boolean(labState.rooms[p.y]?.[p.x]?.isCleared);
      if (p.kind === "queue" ? cleared || labState.path.some((c) => c.x === p.x && c.y === p.y) : cleared) {
        clearPending();
        if (p.kind === "shroud") {
          shroudPicks = filterShroudPicks(shroudPicks, labState.rooms, noShroud).remaining;
          if (!shroudPicks.length) {
            const skip = shroudSkipped ? t(`（跳过 ${shroudSkipped} 个）`, ` (${shroudSkipped} skipped)`) : "";
            setStatus(t(`斗篷使用完成${skip}`, `Shrouds complete${skip}`));
            stopPicking();
          } else setStatus(t(`已罩住 (${p.x},${p.y})，剩 ${shroudPicks.length} 个`, `Shrouded (${p.x},${p.y}), ${shroudPicks.length} left`));
        } else setStatus(t(`已排入 (${p.x},${p.y})`, `Queued (${p.x},${p.y})`));
        return true;
      }
      if (Date.now() < p.deadline) return false;
      clearPending();
      if (p.kind === "queue") {
        blocked.add(p.key);
        routeCache.sig = "";
        setStatus(t(`(${p.x},${p.y}) 未响应，已跳过并重选`, `(${p.x},${p.y}) timed out, skipped`));
      } else {
        noShroud.add(p.key);
        shroudSkipped++;
        shroudPicks = shroudPicks.filter((c) => coordKey(c.x, c.y) !== p.key);
        const sb = findShroudButton();
        if (isShroudArmed(sb)) sb?.click();
        if (!shroudPicks.length) stopPicking();
        setStatus(t(`(${p.x},${p.y}) 游戏未接受斗篷，已跳过`, `(${p.x},${p.y}) rejected shroud, skipped`));
      }
      return true;
    };
    const armPendingTimeout = (kind, c) => {
      clearPending();
      const timerId = window.setTimeout(() => {
        if (!destroyed && settlePending(getLabState())) refreshUi();
      }, ACTION_TIMEOUT_MS + 40);
      pending = { kind, x: c.x, y: c.y, key: coordKey(c.x, c.y), deadline: Date.now() + ACTION_TIMEOUT_MS, timerId };
    };
    const triggerCellQueue = (x, y) => {
      const el = cellOf(x, y);
      if (!el) return "missing";
      if (!/LabyrinthPanel_interaction/.test(el.className)) return "refused";
      if (!/LabyrinthPanel_interactionClickable/.test(el.className)) return "missing";
      const r = el.getBoundingClientRect();
      const opts = { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
      el.dispatchEvent(new PointerEvent("pointerdown", { ...opts, buttons: 1 }));
      window.requestAnimationFrame(() => (cellOf(x, y) || el).dispatchEvent(new PointerEvent("pointerup", { ...opts, buttons: 0 })));
      return "ok";
    };
    const handleQueueNextClick = () => {
      if (!ctx || destroyed || pending) return;
      const labState = getLabState();
      syncFloor(labState);
      if (!labState) {
        setStatus(t("未进入迷宫", "No active labyrinth"));
        refreshUi();
        return;
      }
      for (let guard = 0; guard < 12; guard++) {
        const route = getSuggestedRoute(labState);
        if (!route.length) {
          setStatus(labState.path.length >= labState.pathCap ? t("路径已满", "Path full") : t("无推荐目标房间", "No wanted rooms reachable"));
          break;
        }
        const next = route[0], res = triggerCellQueue(next.x, next.y);
        if (res === "refused") {
          blocked.add(coordKey(next.x, next.y));
          routeCache.sig = "";
          continue;
        }
        if (res === "missing") {
          setStatus(t(`无法点击 (${next.x},${next.y})`, `Room (${next.x},${next.y}) not clickable`));
          break;
        }
        armPendingTimeout("queue", next);
        setStatus(t(`排队 (${next.x},${next.y})…`, `Queueing (${next.x},${next.y})…`));
        break;
      }
      refreshUi();
    };
    const togglePickRoom = (x, y) => {
      const labState = ctx ? getLabState() : null;
      if (!ctx || !labState) return;
      const idx = shroudPicks.findIndex((c) => c.x === x && c.y === y);
      if (idx >= 0) shroudPicks.splice(idx, 1);
      else {
        if (!shroudable(labState.rooms[y]?.[x])) return;
        if (shroudPicks.length >= labState.shroud) {
          setStatus(t(`最多选择 ${labState.shroud} 个房间（受斗篷数限制）`, `Max ${labState.shroud} rooms (shroud limit)`));
          refreshUi();
          return;
        }
        shroudPicks.push({ x, y });
      }
      setStatus(shroudPicks.length ? t(`已选 ${shroudPicks.length} 个斗篷目标，点击下方按钮逐个使用`, `${shroudPicks.length} picked; click button to use 1 by 1`) : t("点击地图房间选择斗篷目标", "Click map rooms to pick shroud targets"));
      refreshUi();
    };
    const startPickingShrouds = () => {
      if (!ctx || destroyed) return;
      const labState = getLabState();
      syncFloor(labState);
      if (!labState || labState.shroud <= 0) {
        setStatus(t("没有可用斗篷", "No shrouds owned"));
        refreshUi();
        return;
      }
      pickingShrouds = true;
      shroudPicks = [];
      shroudSkipped = 0;
      noShroud.clear();
      stopPickListener?.();
      const swallow = (ev) => {
        if (bypassPickSwallow || !pickingShrouds) return;
        const cell = ev.target instanceof Element ? ev.target.closest(`${GRID_SEL} [data-room-x][data-room-y]`) : null;
        if (!cell) return;
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (ev.type === "pointerdown") togglePickRoom(Number(cell.dataset.roomX), Number(cell.dataset.roomY));
      };
      const evTypes = ["pointerdown", "mousedown", "click"];
      evTypes.forEach((ev) => window.addEventListener(ev, swallow, true));
      stopPickListener = () => evTypes.forEach((ev) => window.removeEventListener(ev, swallow, true));
      setStatus(t("点击地图房间选择斗篷目标", "Click map rooms to pick shroud targets"));
      refreshUi();
    };
    const handleUseNextShroudClick = () => {
      if (!ctx || destroyed || pending) return;
      const labState = getLabState();
      syncFloor(labState);
      if (!labState) return;
      const filtered = filterShroudPicks(shroudPicks, labState.rooms, noShroud);
      shroudPicks = filtered.remaining;
      shroudSkipped += filtered.skippedCount;
      if (!shroudPicks.length || labState.shroud <= 0) {
        setStatus(!shroudPicks.length ? t("没有待使用的斗篷目标", "No shroud targets left") : t("斗篷不足", "Out of shrouds"));
        stopPicking();
        refreshUi();
        return;
      }
      const target = pickNextShroudTarget(shroudPicks, labState.rooms);
      const shroudBtn = target ? findShroudButton() : null;
      if (!target || !shroudBtn || shroudBtn.disabled || !cellOf(target.x, target.y)) {
        setStatus(t("未找到原生斗篷按钮或目标房间", "Shroud button or target cell unavailable"));
        refreshUi();
        return;
      }
      armPendingTimeout("shroud", target);
      setStatus(t(`使用斗篷 (${target.x},${target.y})…`, `Shrouding (${target.x},${target.y})…`));
      refreshUi();
      const clickTargetCell = () => {
        const cell = cellOf(target.x, target.y);
        if (!cell) return;
        bypassPickSwallow = true;
        try {
          cell.click();
        } finally {
          bypassPickSwallow = false;
        }
      };
      if (isShroudArmed(shroudBtn)) {
        clickTargetCell();
        return;
      }
      shroudBtn.click();
      let frames = 0;
      const waitArmed = () => {
        shroudArmRaf = 0;
        if (destroyed || pending?.kind !== "shroud") return;
        if (isShroudArmed(findShroudButton()) || ++frames >= 10) {
          clickTargetCell();
          return;
        }
        shroudArmRaf = window.requestAnimationFrame(waitArmed);
      };
      shroudArmRaf = window.requestAnimationFrame(waitArmed);
    };
    const positionPanel = () => {
      if (!panelEl || !entryBtn || !settings) return;
      const visible = !settings.collapsed && entryBtn.isConnected;
      const display = visible ? "block" : "none";
      if (panelEl.style.display !== display) panelEl.style.display = display;
      if (!visible) return;
      const er = entryBtn.getBoundingClientRect(), pr = panelEl.getBoundingClientRect();
      const left = Math.min(Math.max(4, er.left), Math.max(4, window.innerWidth - pr.width - 4));
      let top = er.bottom + 6;
      if (top + pr.height > window.innerHeight - 4) top = er.top - pr.height - 6;
      panelEl.style.left = `${Math.round(left)}px`;
      panelEl.style.top = `${Math.round(Math.min(Math.max(4, top), Math.max(4, window.innerHeight - pr.height - 4)))}px`;
    };
    const ensurePanelAndEntry = () => {
      if (!ctx || !settings) return;
      const root = labRoot();
      const host = root.querySelector('[class*="LabyrinthPanel_gridContainer"]') || root.querySelector('[class*="LabyrinthPanel_labyrinthTab"]');
      if (!host) {
        entryBtn?.remove();
        if (panelEl) panelEl.style.display = "none";
        return;
      }
      if (!entryBtn) {
        entryBtn = createEl("button", {
          type: "button",
          className: `mwi-px-btn ${ENTRY_CLASS}`,
          "data-mwi-lite": "1",
          "aria-label": "Labyrinth Route Preferences",
          innerHTML: muninnIconSvg(20),
          onClick: (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (settings) {
              settings.collapsed = !settings.collapsed;
              saveSettings();
              positionPanel();
            }
          }
        });
      }
      if (entryBtn.parentElement !== host) host.prepend(entryBtn);
      if (!panelEl) {
        const checks = (keys, sel, group) => keys.map((k) => `<label><input type="checkbox" data-group="${group}" value="${k}"${sel.includes(k) ? " checked" : ""}><span>${ITEM_LABELS[k] ? t(ITEM_LABELS[k][0], ITEM_LABELS[k][1]) : k}</span></label>`).join("");
        panelEl = createEl("div", {
          id: PANEL_ID,
          className: "mwi-px-panel",
          "data-mwi-lite": "1",
          style: "display:none",
          innerHTML: `<div class="mwi-lh-head"><b>${t("迷宫推荐路线偏好", "Labyrinth Route Prefs")}</b><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lh-close" data-act="close" aria-label="Close">×</button></div>
          <div class="mwi-lh-sub">${t("要做的生活房", "Wanted Skilling Rooms")}</div>
          <div class="mwi-lh-grid">${checks(SKILL_KEYS, settings.cfg.wantSkills, "wantSkills")}</div>
          <div class="mwi-lh-sub">${t("要打的怪物", "Wanted Monsters")}</div>
          <div class="mwi-lh-grid">${checks(MONSTER_KEYS, settings.cfg.wantMonsters, "wantMonsters")}</div>
          <div class="mwi-lh-status"></div>`,
          onClick: (e) => {
            if (e.target instanceof Element && e.target.closest("[data-act]")?.dataset.act === "close" && settings) {
              settings.collapsed = true;
              saveSettings();
              positionPanel();
            }
          },
          onChange: (e) => {
            const input = e.target instanceof HTMLInputElement ? e.target : null;
            const group = input?.dataset.group;
            if (!input || !settings || group !== "wantSkills" && group !== "wantMonsters") return;
            const next = new Set(settings.cfg[group]);
            if (input.checked) next.add(input.value);
            else next.delete(input.value);
            settings.cfg[group] = Array.from(next);
            saveSettings();
            routeCache.sig = "";
            refreshUi();
          }
        });
        document.body.appendChild(panelEl);
        statusEl = panelEl.querySelector(".mwi-lh-status");
        if (statusEl) statusEl.textContent = statusText;
      }
      positionPanel();
    };
    const syncRouteButton = (labState, route) => {
      if (!ctx) return;
      const host = labRoot().querySelector('[class*="LabyrinthPanel_buttonsSection"]');
      if (!host || !labState) {
        routeBtn?.remove();
        routeBtn = null;
        return;
      }
      if (!routeBtn) {
        routeBtn = createEl("button", {
          type: "button",
          className: `mwi-px-btn ${ROUTE_BTN_CLASS}`,
          "data-mwi-lite": "1",
          onClick: (e) => {
            e.preventDefault();
            e.stopPropagation();
            handleQueueNextClick();
          }
        });
      }
      const grid = host.querySelector(':scope > [class*="LabyrinthPanel_buttonsGrid"]');
      if (grid) {
        if (routeBtn.nextElementSibling !== grid) grid.before(routeBtn);
      } else if (routeBtn.parentElement !== host) host.appendChild(routeBtn);
      const busy = pending !== null, count = route.length, ready = count > 0 && !busy;
      const label = pending?.kind === "queue" ? t(`排队中… (${count})`, `Queueing… (${count})`) : count > 0 ? t(`排入下一个 (${count})`, `Queue Next (${count})`) : labState.path.length >= labState.pathCap ? t("路径已满", "Path Full") : t("排入推荐路线", "Queue Next");
      const title = count > 0 ? t(`点击排入下一格：${describeRoom(ctx, labState.rooms[route[0].y]?.[route[0].x], route[0])}（每次点击排 1 格）`, `Click to queue next: ${describeRoom(ctx, labState.rooms[route[0].y]?.[route[0].x], route[0])} (1 click = 1 room)`) : t("当前没有可排入的推荐目标房间", "No reachable wanted rooms to queue");
      if (routeBtn.textContent !== label) routeBtn.textContent = label;
      if (routeBtn.title !== title) routeBtn.title = title;
      routeBtn.disabled = busy || count === 0;
      routeBtn.classList.toggle("mwi-px-btn-green", ready);
      routeBtn.dataset.ready = ready ? "1" : "0";
    };
    const syncShroudBar = (labState) => {
      if (!ctx) return;
      const supplyHost = labRoot().querySelector('[class*="LabyrinthPanel_supplyWithButton"]')?.parentElement ?? null;
      if (!supplyHost || !labState) {
        shroudBar?.remove();
        shroudBar = null;
        lastShroudSig = "";
        return;
      }
      if (pickingShrouds) shroudPicks = filterShroudPicks(shroudPicks, labState.rooms, noShroud).remaining.slice(0, labState.shroud);
      if (!shroudBar) {
        shroudBar = createEl("div", {
          className: SHROUD_BAR_CLASS,
          "data-mwi-lite": "1",
          onClick: (e) => {
            const btn = e.target instanceof Element ? e.target.closest("button[data-act]") : null;
            if (!btn || btn.disabled) return;
            e.preventDefault();
            e.stopPropagation();
            if (btn.dataset.act === "pick") startPickingShrouds();
            else if (btn.dataset.act === "use-next") handleUseNextShroudClick();
            else if (btn.dataset.act === "cancel") {
              const sb = findShroudButton();
              if (isShroudArmed(sb)) sb?.click();
              stopPicking();
              setStatus(t("已取消斗篷选房", "Shroud picking cancelled"));
              refreshUi();
            }
          }
        });
      }
      if (shroudBar.parentElement !== supplyHost || shroudBar.nextElementSibling !== null) supplyHost.appendChild(shroudBar);
      const busy = pending !== null, picked = shroudPicks.length;
      const nextShroud = pickingShrouds ? pickNextShroudTarget(shroudPicks, labState.rooms) : null;
      const nextHint = nextShroud ? describeRoom(ctx, labState.rooms[nextShroud.y]?.[nextShroud.x], nextShroud) : "";
      const sig = `${pickingShrouds ? 1 : 0}|${picked}|${labState.shroud}|${busy ? 1 : 0}|${pending?.kind === "shroud" ? 1 : 0}|${nextHint}|${ctx.i18n.getLang()}`;
      if (sig === lastShroudSig) return;
      lastShroudSig = sig;
      if (!pickingShrouds) {
        shroudBar.innerHTML = `<button type="button" class="mwi-px-btn mwi-lh-sbtn" data-act="pick"${labState.shroud <= 0 || busy ? " disabled" : ""}>${t("批量使用斗篷", "Batch Shroud")}</button>`;
      } else {
        const ready = picked > 0 && labState.shroud > 0 && !busy;
        const useLabel = pending?.kind === "shroud" ? t(`使用中… (${picked})`, `Using… (${picked})`) : t(`使用下一个 (${picked})`, `Use Next (${picked})`);
        const tip = t(`点地图选房 (≤${labState.shroud})`, `Pick rooms (≤${labState.shroud})`);
        const useTitle = nextHint ? t(`点击对 ${nextHint} 使用 1 个斗篷（1 点击 = 1 个）· ${tip}`, `Click to shroud ${nextHint} (1 click = 1 shroud) · ${tip}`) : tip;
        shroudBar.innerHTML = `<button type="button" class="mwi-px-btn mwi-lh-sbtn${ready ? " mwi-px-btn-gold" : ""}"${ready ? ' data-ready="1"' : ""} data-act="use-next" title="${escapeHtml(useTitle)}"${ready ? "" : " disabled"}>${escapeHtml(useLabel)}</button><button type="button" class="mwi-px-btn mwi-lh-sbtn mwi-lh-sbtn-sub" data-act="cancel">${escapeHtml(t("取消", "Cancel"))}</button>`;
      }
    };
    const syncAttrMarks = (attr, coords) => {
      const want = /* @__PURE__ */ new Map();
      coords.forEach((c, idx) => {
        const cell = cellOf(c.x, c.y);
        if (cell) want.set(cell, String(idx + 1));
      });
      document.querySelectorAll(`[${attr}]`).forEach((el) => {
        if (!want.has(el)) el.removeAttribute(attr);
      });
      for (const [el, label] of want) if (el.getAttribute(attr) !== label) el.setAttribute(attr, label);
    };
    const refreshUi = () => {
      if (!ctx || destroyed || ctx.domScheduler.getActiveRoute() !== "labyrinth") return;
      ensurePanelAndEntry();
      const labState = getLabState();
      syncFloor(labState);
      settlePending(labState);
      const route = getSuggestedRoute(labState);
      syncRouteButton(labState, route);
      syncShroudBar(labState);
      if (!labState || !labRoot().querySelector(GRID_SEL)) {
        clearMapMarks(ATTR_ROUTE_STEP);
        clearMapMarks(ATTR_SHROUD_PICK);
      } else if (pickingShrouds && shroudPicks.length) {
        syncAttrMarks(ATTR_SHROUD_PICK, shroudPicks);
        clearMapMarks(ATTR_ROUTE_STEP);
      } else {
        clearMapMarks(ATTR_SHROUD_PICK);
        syncAttrMarks(ATTR_ROUTE_STEP, route);
      }
    };
    return {
      id: "combat-labyrinth-helper",
      nameZh: "迷宫推荐路线与斗篷助手",
      nameEn: "Labyrinth Route & Shroud Helper",
      descriptionZh: "在迷宫面板提供推荐路线「排入下一个」(1:1 点击)与「批量使用斗篷」(选房后逐个使用)，原位复用且纯只读总线驱动",
      descriptionEn: "1:1 Queue Next for recommended labyrinth routes and 1:1 batch shroud targeting, reusing original Muninn placements",
      category: "combat",
      defaultEnabled: true,
      routes: ["labyrinth"],
      init(context) {
        ctx = context;
        destroyed = false;
        settings = loadSettings(context);
        const onLabUpdate = () => {
          if (destroyed) return;
          const st = getLabState();
          syncFloor(st);
          settlePending(st);
          if (ctx?.domScheduler.getActiveRoute() === "labyrinth") refreshUi();
        };
        const unsubs = [
          context.addStyle("combat-labyrinth-helper-css", LAB_HELPER_STYLES),
          ...["labyrinth_updated", "skills_updated", "client_data_ready", "character_initialized"].map((ev) => context.gameData.on(ev, onLabUpdate)),
          context.domScheduler.onRouteChange((nextRoute) => {
            if (nextRoute !== "labyrinth") {
              clearPending();
              stopPicking();
              clearMapMarks(ATTR_ROUTE_STEP);
              if (panelEl) panelEl.style.display = "none";
            } else refreshUi();
          })
        ];
        if (context.domScheduler.getActiveRoute() === "labyrinth") refreshUi();
        return () => {
          destroyed = true;
          clearPending();
          stopPicking();
          clearMapMarks(ATTR_ROUTE_STEP);
          unsubs.forEach((u) => u());
          entryBtn?.remove();
          panelEl?.remove();
          routeBtn?.remove();
          shroudBar?.remove();
          entryBtn = panelEl = statusEl = routeBtn = shroudBar = null;
          lastShroudSig = "";
          blocked.clear();
          noShroud.clear();
          routeCache = { sig: "", route: [] };
          currentFloor = 0;
          ctx = null;
        };
      },
      onDom(_doc, route) {
        if (route === "labyrinth") refreshUi();
      }
    };
  }

  // src/features/combat/labyrinth-engine.js
  var BASE_SKILLING_SUCCESS_RATE = 0.7;
  var SIMULATOR_SUPPORTED_EQUIPMENT_TYPES = new Set([
    "head",
    "body",
    "legs",
    "feet",
    "hands",
    "main_hand",
    "two_hand",
    "off_hand",
    "pouch",
    "back",
    "neck",
    "earrings",
    "ring",
    "charm",
    "belt"
  ].map((s) => `/equipment_types/${s}`));
  var COMBAT_SIM_CHUNK_CACHE_BUST = "20261224-1.8.3";
  var COMBAT_MODEL_SIGNATURE = "official-simulator-core-v3-1224";
  var SIMULATOR_BASE_URL_TEST = "https://shykai.github.io/MWICombatSimulatorTest/Test/";
  var SIMULATOR_BASE_URL_DIST = "https://shykai.github.io/MWICombatSimulatorTest/dist/";
  function resolveCombatSimUrls(initClientData = null, hostname = null) {
    const host = String(hostname ?? (typeof location !== "undefined" ? location.hostname : "")).toLowerCase();
    const isTestHost = /(?:^|\.)test\.milkywayidle(?:cn)?\.com$/.test(host);
    const has1224ClientData = Boolean(
      initClientData && typeof initClientData === "object" && (initClientData.talismanInfo || initClientData.talismanDetailMap || initClientData.equipmentTypeDetailMap?.["/equipment_types/belt"] || initClientData.itemDetailMap?.["/items/constellation_chest"] || initClientData.actionDetailMap?.["/actions/combat/constellation_temple"])
    );
    const useTestChannel = isTestHost || !initClientData || has1224ClientData;
    const channel = useTestChannel ? "Test" : "dist";
    const baseUrl = useTestChannel ? SIMULATOR_BASE_URL_TEST : SIMULATOR_BASE_URL_DIST;
    return {
      channel,
      baseUrl,
      vendorUrl: `${baseUrl}vendors-node_modules_heap-js_dist_heap-js_es5_js.bundle.js?v=${COMBAT_SIM_CHUNK_CACHE_BUST}`,
      workerUrl: `${baseUrl}src_worker_js.bundle.js?v=${COMBAT_SIM_CHUNK_CACHE_BUST}`
    };
  }
  function computeSkillingSuccessChance(effLevel, roomLevel, successBonus = 0, baseRate = BASE_SKILLING_SUCCESS_RATE) {
    const lv = Number.isFinite(effLevel) ? Number(effLevel) : 0;
    const target = Number.isFinite(roomLevel) ? Number(roomLevel) : 0;
    const bonus = Number.isFinite(successBonus) ? Number(successBonus) : 0;
    const base = Number.isFinite(baseRate) ? Number(baseRate) : BASE_SKILLING_SUCCESS_RATE;
    const d = lv - target;
    const levelBonus = d >= 0 ? d * 5e-3 : d * 0.01;
    const raw = base * (1 + levelBonus + bonus);
    return !Number.isFinite(raw) ? 0 : raw < 0 ? 0 : raw > 1 ? 1 : raw;
  }
  function extractEquipmentChallengeSuccess(totals, skillId) {
    if (!totals || typeof totals !== "object") return 0;
    const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
    return num(skillId ? totals[`${skillId}ChallengeSuccess`] : 0) + num(totals.skillingChallengeSuccess) + num(totals.challengeSuccess) + num(totals.successRate);
  }
  function extractEquipmentDoubleProgress(totals, skillId) {
    if (!totals || typeof totals !== "object") return 0;
    const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
    return num(skillId ? totals[`${skillId}ChallengeDoubleProgress`] : 0) + num(totals.skillingChallengeDoubleProgress) + num(totals.challengeDoubleProgress) + num(totals.labyrinthDoubleProgress) + num(totals.doubleProgress);
  }
  function readFiniteNum(v) {
    if (v === null || v === void 0 || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  function normalizeTalismanStatKey(rawKey, modifierDetail = null) {
    const candidate = typeof modifierDetail?.noncombatStat === "string" && modifierDetail.noncombatStat || typeof modifierDetail?.stat === "string" && modifierDetail.stat || typeof modifierDetail?.statKey === "string" && modifierDetail.statKey || String(rawKey || "");
    if (!candidate) return "";
    const tail2 = candidate.includes("/") ? candidate.slice(candidate.lastIndexOf("/") + 1) : candidate;
    if (!tail2) return "";
    if (tail2.includes("_")) {
      return tail2.toLowerCase().replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
    }
    return tail2.charAt(0).toLowerCase() + tail2.slice(1);
  }
  function parseLoadoutItemRef(rawValue) {
    if (!rawValue) return null;
    if (typeof rawValue === "object") {
      const itemHrid = typeof rawValue.itemHrid === "string" ? rawValue.itemHrid : typeof rawValue.hrid === "string" ? rawValue.hrid : "";
      if (!itemHrid) return null;
      const enh = readFiniteNum(rawValue.enhancementLevel);
      return {
        itemHrid,
        enhancementLevel: enh !== null ? Math.max(0, Math.floor(enh)) : 0,
        fromCurrentEquipment: Boolean(rawValue.fromCurrentEquipment)
      };
    }
    const str = String(rawValue);
    if (str.includes("::")) {
      const parts = str.split("::");
      const itemHrid = parts[2] || "";
      if (!itemHrid) return null;
      const enh = readFiniteNum(parts[3]);
      return { itemHrid, enhancementLevel: enh !== null ? Math.max(0, Math.floor(enh)) : 0, fromCurrentEquipment: false };
    }
    if (str.startsWith("/items/")) {
      return { itemHrid: str, enhancementLevel: 0, fromCurrentEquipment: false };
    }
    return null;
  }
  function getItemDetailLookup(state, initClientData, itemHrid) {
    if (!itemHrid) return null;
    const fromState = state?.itemDetailDict instanceof Map ? state.itemDetailDict.get(itemHrid) : state?.itemDetailDict?.[itemHrid];
    if (fromState) return fromState;
    const fromClient = initClientData?.itemDetailMap instanceof Map ? initClientData.itemDetailMap.get(itemHrid) : initClientData?.itemDetailMap?.[itemHrid];
    return fromClient || null;
  }
  function resolveItemEnhancementLevel(entry, loadout, maxEnhByItem) {
    if (!entry) return 0;
    const baseEnh = Math.max(0, Math.floor(readFiniteNum(entry.enhancementLevel) ?? 0));
    if (entry.fromCurrentEquipment || loadout?.useExactEnhancement) return baseEnh;
    const highest = maxEnhByItem instanceof Map ? readFiniteNum(maxEnhByItem.get(entry.itemHrid)) : maxEnhByItem && typeof maxEnhByItem === "object" ? readFiniteNum(maxEnhByItem[entry.itemHrid]) : null;
    return highest !== null ? Math.max(0, Math.floor(highest)) : baseEnh;
  }
  function getEnhancementMultiplier(initClientData, lv) {
    const level = Math.max(0, Math.floor(readFiniteNum(lv) ?? 0));
    const tbl = initClientData?.enhancementLevelTotalBonusMultiplierTable;
    if (tbl && Object.hasOwn(tbl, level) && Number.isFinite(Number(tbl[level]))) return Number(tbl[level]);
    return level;
  }
  function iterContainerEntries(container) {
    if (!container) return [];
    if (container instanceof Map) return Array.from(container.entries());
    if (Array.isArray(container)) return container.map((v, i) => [String(i), v]);
    if (typeof container === "object") return Object.entries(container);
    return [];
  }
  function isCharacterTalismanEquipped(t) {
    if (!t || typeof t !== "object") return false;
    if (typeof t.isEquipped === "boolean") return t.isEquipped;
    const slotIdx = readFiniteNum(t.slotIndex) ?? readFiniteNum(t.talismanSlotIndex);
    if (slotIdx !== null) return slotIdx > 0;
    if (typeof t.itemLocationHrid === "string" && t.itemLocationHrid && t.itemLocationHrid !== "/item_locations/inventory") return true;
    return false;
  }
  function resolveBeltTalismanConfig(loadout, state, initClientData, maxEnhByItem) {
    const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
    let beltEntry = null;
    const wearableTalismans = [];
    if (loadout?.wearableMap) {
      for (const [slotKey, rawRef] of iterContainerEntries(loadout.wearableMap)) {
        const parsed = parseLoadoutItemRef(rawRef);
        if (!parsed) continue;
        const eq = getItemDetailLookup(state, initClientData, parsed.itemHrid)?.equipmentDetail;
        if (eq?.type === "/equipment_types/talisman") {
          wearableTalismans.push({ entry: parsed, slotIdx: null, oneBased: true });
          continue;
        }
        const hasBeltSlots = (readFiniteNum(eq?.combatStats?.talismanSlots) ?? 0) > 0 || (readFiniteNum(eq?.noncombatStats?.talismanSlots) ?? 0) > 0 || (readFiniteNum(eq?.talismanSlots) ?? 0) > 0;
        if (!beltEntry && (slotKey === "/item_locations/belt" || eq?.type === "/equipment_types/belt" || hasBeltSlots)) {
          beltEntry = parsed;
        }
      }
    } else if (state) {
      const locMap = state.characterItemByLocationMap;
      const rawBelt = locMap instanceof Map ? locMap.get("/item_locations/belt") : locMap?.["/item_locations/belt"];
      if (rawBelt?.itemHrid && !(readFiniteNum(rawBelt.count) !== null && Number(rawBelt.count) <= 0)) {
        beltEntry = {
          itemHrid: String(rawBelt.itemHrid),
          enhancementLevel: Math.max(0, Math.floor(readFiniteNum(rawBelt.enhancementLevel) ?? 0)),
          fromCurrentEquipment: true
        };
      }
    }
    let talismanSlots = 0;
    let talismanPower = 0;
    if (beltEntry) {
      const eq = getItemDetailLookup(state, initClientData, beltEntry.itemHrid)?.equipmentDetail;
      if (eq) {
        const lv = resolveItemEnhancementLevel(beltEntry, loadout, maxEnhByItem);
        const mult = getEnhancementMultiplier(initClientData, lv);
        const rawSlots = readFiniteNum(eq.combatStats?.talismanSlots) ?? readFiniteNum(eq.noncombatStats?.talismanSlots) ?? readFiniteNum(eq.talismanSlots) ?? 0;
        talismanSlots = Math.max(0, Math.trunc(rawSlots));
        const hasNestedPower = eq.combatStats?.talismanPower != null || eq.noncombatStats?.talismanPower != null;
        const basePower = hasNestedPower ? num(eq.combatStats?.talismanPower) + num(eq.noncombatStats?.talismanPower) : num(eq.talismanPower);
        const hasNestedEnhPower = eq.combatEnhancementBonuses?.talismanPower != null || eq.noncombatEnhancementBonuses?.talismanPower != null;
        const enhPower = hasNestedEnhPower ? num(eq.combatEnhancementBonuses?.talismanPower) + num(eq.noncombatEnhancementBonuses?.talismanPower) : num(eq.enhancementBonuses?.talismanPower);
        talismanPower = Math.max(0, basePower + enhPower * mult);
      }
    }
    return { talismanSlots, talismanPower, wearableTalismans };
  }
  function resolveLoadoutTalismanEntries(loadout, state, initClientData, maxEnhByItem) {
    const { talismanSlots, talismanPower, wearableTalismans } = resolveBeltTalismanConfig(
      loadout,
      state,
      initClientData,
      maxEnhByItem
    );
    if (talismanSlots <= 0) {
      return { talismanSlots: 0, talismanPower, entries: [] };
    }
    const charTalismanLookup = /* @__PURE__ */ new Map();
    const charTalismans = [];
    for (const [k, t] of iterContainerEntries(state?.characterTalismanMap)) {
      if (!t || typeof t !== "object") continue;
      charTalismans.push(t);
      charTalismanLookup.set(String(k), t);
      if (t.id != null) charTalismanLookup.set(String(t.id), t);
      if (typeof t.itemHash === "string" && t.itemHash) charTalismanLookup.set(t.itemHash, t);
      if (typeof t.talismanHash === "string" && t.talismanHash) charTalismanLookup.set(t.talismanHash, t);
      if (typeof t.talismanHrid === "string" && t.talismanHrid) charTalismanLookup.set(t.talismanHrid, t);
      if (typeof t.itemHrid === "string" && t.itemHrid) charTalismanLookup.set(t.itemHrid, t);
    }
    const rawEntries = [...wearableTalismans];
    let hasExplicitLoadoutTalismans = false;
    if (loadout && typeof loadout === "object") {
      const idMapSource = loadout.talismanIdMap;
      const legacyMapSource = loadout.talismanMap ?? loadout.talismanItemHashMap;
      const arrSource = Array.isArray(loadout.talismans) ? loadout.talismans : Array.isArray(loadout.talismanItemHrids) ? loadout.talismanItemHrids : Array.isArray(loadout.talismanIds) ? loadout.talismanIds : null;
      if (idMapSource && typeof idMapSource === "object") {
        const mapEntries = iterContainerEntries(idMapSource);
        if (mapEntries.length > 0) {
          hasExplicitLoadoutTalismans = true;
          mapEntries.sort((a, b) => (readFiniteNum(a[0]) ?? 999) - (readFiniteNum(b[0]) ?? 999));
          for (const [slotKey, val] of mapEntries) {
            if (val == null || val === "" || val === 0 || val === "0") continue;
            const slotIdx = /^\d+$/.test(String(slotKey)) ? Number(slotKey) : null;
            rawEntries.push({ entry: val, slotIdx, oneBased: true });
          }
        }
      } else if (legacyMapSource && typeof legacyMapSource === "object") {
        const mapEntries = iterContainerEntries(legacyMapSource);
        if (mapEntries.length > 0) {
          hasExplicitLoadoutTalismans = true;
          const isZeroBased = mapEntries.some(
            ([k, v]) => String(k) === "0" || v && typeof v === "object" && readFiniteNum(v.slotIndex) === 0
          );
          mapEntries.sort((a, b) => (readFiniteNum(a[0]) ?? 999) - (readFiniteNum(b[0]) ?? 999));
          for (const [slotKey, val] of mapEntries) {
            if (val == null || val === "" || val === 0 || val === "0") continue;
            const slotIdx = /^\d+$/.test(String(slotKey)) ? Number(slotKey) : null;
            rawEntries.push({ entry: val, slotIdx, oneBased: !isZeroBased });
          }
        }
      } else if (arrSource) {
        hasExplicitLoadoutTalismans = true;
        for (const val of arrSource) {
          if (val == null || val === "" || val === 0 || val === "0") continue;
          rawEntries.push({ entry: val, slotIdx: null, oneBased: true });
        }
      }
    }
    if (!hasExplicitLoadoutTalismans && rawEntries.length === 0 && charTalismans.length > 0) {
      const equipped = charTalismans.filter((t) => isCharacterTalismanEquipped(t)).sort((a, b) => (readFiniteNum(a.slotIndex) ?? readFiniteNum(a.talismanSlotIndex) ?? 999) - (readFiniteNum(b.slotIndex) ?? readFiniteNum(b.talismanSlotIndex) ?? 999));
      for (const t of equipped) {
        const tSlot = readFiniteNum(t.slotIndex) ?? readFiniteNum(t.talismanSlotIndex);
        const isZeroBasedLegacy = t.isEquipped === true && tSlot === 0;
        rawEntries.push({ entry: t, slotIdx: tSlot, oneBased: !isZeroBasedLegacy });
      }
    }
    const entries = [];
    for (const item of rawEntries) {
      if (entries.length >= talismanSlots) break;
      let tal = item.entry;
      if (typeof tal === "number" || typeof tal === "string") {
        const lookedUp = charTalismanLookup.get(String(tal));
        tal = lookedUp || parseLoadoutItemRef(tal);
      } else if (tal && typeof tal === "object" && !tal.modifiers && !tal.talismanModifiers && !tal.modifierMap) {
        const lookupKey = tal.id != null ? String(tal.id) : tal.talismanId != null ? String(tal.talismanId) : typeof tal.itemHash === "string" ? tal.itemHash : "";
        const lookedUp = lookupKey ? charTalismanLookup.get(lookupKey) : null;
        if (lookedUp) tal = { ...lookedUp, ...tal };
      }
      if (!tal || typeof tal !== "object") continue;
      const slotIdx = item.slotIdx ?? readFiniteNum(tal.slotIndex) ?? readFiniteNum(tal.talismanSlotIndex);
      if (slotIdx !== null) {
        if (item.oneBased) {
          if (slotIdx < 1 || slotIdx > talismanSlots) continue;
        } else {
          if (slotIdx < 0 || slotIdx >= talismanSlots) continue;
        }
      }
      const dtoSlotIndex = slotIdx !== null ? item.oneBased ? Math.trunc(slotIdx) : Math.trunc(slotIdx) + 1 : entries.length + 1;
      entries.push({ tal, slotIndex: dtoSlotIndex });
    }
    return { talismanSlots, talismanPower, entries };
  }
  function resolveLoadoutSlottedTalismans(loadout, state, initClientData, maxEnhByItem) {
    const { entries } = resolveLoadoutTalismanEntries(loadout, state, initClientData, maxEnhByItem);
    const slotted = [];
    for (const { tal, slotIndex } of entries) {
      const rawMods = Array.isArray(tal.modifiers) ? tal.modifiers : Array.isArray(tal.talismanModifiers) ? tal.talismanModifiers : [];
      const modifiers = [];
      for (const mod of rawMods) {
        if (!mod || typeof mod !== "object") continue;
        const hrid = typeof mod.hrid === "string" && mod.hrid || typeof mod.talismanModifierHrid === "string" && mod.talismanModifierHrid || typeof mod.modifierHrid === "string" && mod.modifierHrid || "";
        const grade = readFiniteNum(mod.grade);
        if (!hrid || grade === null || grade < 1) continue;
        modifiers.push({ hrid, grade: Math.trunc(grade) });
      }
      slotted.push({
        talismanTypeHrid: typeof tal.talismanTypeHrid === "string" ? tal.talismanTypeHrid : "",
        modifiers,
        slotIndex
      });
    }
    return slotted;
  }
  function applyLoadoutTalismanBonuses(totals, loadout, state, initClientData, maxEnhByItem) {
    if (!totals || typeof totals !== "object") {
      return { talismanSlots: 0, talismanPower: 0, activeCount: 0 };
    }
    const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
    const { talismanSlots, talismanPower, entries } = resolveLoadoutTalismanEntries(
      loadout,
      state,
      initClientData,
      maxEnhByItem
    );
    if (talismanSlots <= 0) {
      return { talismanSlots: 0, talismanPower, activeCount: 0 };
    }
    const scale = 1 + talismanPower;
    const modDetailMap = initClientData?.talismanModifierDetailMap || {};
    const specialModsByHrid = /* @__PURE__ */ new Map();
    let activeCount = 0;
    const resolveModifierKeys = (rawKey, detail) => {
      if (Array.isArray(detail?.keys) && detail.keys.length > 0) {
        return detail.keys.map((k) => normalizeTalismanStatKey(k, null)).filter(Boolean);
      }
      const single = normalizeTalismanStatKey(rawKey, detail);
      return single ? [single] : [];
    };
    const resolveModifierValue = (mod, detail) => {
      if (mod && typeof mod === "object") {
        const grade = readFiniteNum(mod.grade);
        if (grade !== null && Array.isArray(detail?.gradeValues)) {
          const idx = Math.trunc(grade) - 1;
          if (idx >= 0 && idx < detail.gradeValues.length) {
            const gv = readFiniteNum(detail.gradeValues[idx]);
            if (gv !== null) return gv;
          }
        }
        return readFiniteNum(mod.value) ?? readFiniteNum(mod.amount) ?? readFiniteNum(mod.ratioBoost) ?? readFiniteNum(mod.flatBoost) ?? readFiniteNum(detail?.baseValue) ?? readFiniteNum(detail?.value) ?? readFiniteNum(detail?.ratioBoost) ?? readFiniteNum(detail?.flatBoost) ?? 0;
      }
      return readFiniteNum(mod) ?? readFiniteNum(detail?.baseValue) ?? 0;
    };
    const applyModifierList = (rawMods) => {
      if (!rawMods) return;
      const seenHrids = /* @__PURE__ */ new Set();
      if (Array.isArray(rawMods)) {
        for (const mod of rawMods) {
          if (!mod || typeof mod !== "object") continue;
          const rawKey = typeof mod.hrid === "string" && mod.hrid || typeof mod.talismanModifierHrid === "string" && mod.talismanModifierHrid || typeof mod.modifierHrid === "string" && mod.modifierHrid || typeof mod.typeHrid === "string" && mod.typeHrid || typeof mod.statHrid === "string" && mod.statHrid || typeof mod.stat === "string" && mod.stat || typeof mod.key === "string" && mod.key || typeof mod.name === "string" && mod.name || "";
          if (!rawKey || seenHrids.has(rawKey)) continue;
          seenHrids.add(rawKey);
          const detail = modDetailMap[rawKey] || null;
          const val = resolveModifierValue(mod, detail);
          const keys = resolveModifierKeys(rawKey, detail);
          if (keys.length === 0 || val === 0) continue;
          if (detail?.groupHrid === "/talisman_modifier_groups/special") {
            const grade = readFiniteNum(mod.grade) ?? 0;
            const prev = specialModsByHrid.get(rawKey);
            if (!prev || grade > prev.grade || grade === prev.grade && val > prev.val) {
              specialModsByHrid.set(rawKey, { grade, val, keys });
            }
            continue;
          }
          for (const statKey of keys) {
            totals[statKey] = num(totals[statKey]) + val * scale;
          }
        }
        return;
      }
      if (typeof rawMods === "object") {
        for (const [rawKey, rawVal] of Object.entries(rawMods)) {
          if (!rawKey || seenHrids.has(rawKey)) continue;
          seenHrids.add(rawKey);
          const detail = modDetailMap[rawKey] || null;
          const val = resolveModifierValue(rawVal, detail);
          const keys = resolveModifierKeys(rawKey, detail);
          if (keys.length === 0 || val === 0) continue;
          if (detail?.groupHrid === "/talisman_modifier_groups/special") {
            const grade = rawVal && typeof rawVal === "object" ? readFiniteNum(rawVal.grade) ?? 0 : 0;
            const prev = specialModsByHrid.get(rawKey);
            if (!prev || grade > prev.grade || grade === prev.grade && val > prev.val) {
              specialModsByHrid.set(rawKey, { grade, val, keys });
            }
            continue;
          }
          for (const statKey of keys) {
            totals[statKey] = num(totals[statKey]) + val * scale;
          }
        }
      }
    };
    for (const { tal } of entries) {
      if (tal.talismanTypeHrid && tal.talismanTypeHrid !== "/talisman_types/skilling") continue;
      activeCount += 1;
      applyModifierList(tal.modifiers ?? tal.talismanModifiers ?? tal.modifierMap);
      const itemHrid = typeof tal.itemHrid === "string" ? tal.itemHrid : typeof tal.talismanHrid === "string" ? tal.talismanHrid : "";
      if (itemHrid) {
        const detail = getItemDetailLookup(state, initClientData, itemHrid);
        const td = detail?.talismanDetail;
        const eq = detail?.equipmentDetail;
        const lv = resolveItemEnhancementLevel(tal, loadout, maxEnhByItem);
        const mult = getEnhancementMultiplier(initClientData, lv);
        if (td?.modifiers) applyModifierList(td.modifiers);
        const statsSrc = eq?.type === "/equipment_types/talisman" && eq.noncombatStats ? eq.noncombatStats : td?.noncombatStats;
        const enhSrc = eq?.type === "/equipment_types/talisman" && eq.noncombatEnhancementBonuses ? eq.noncombatEnhancementBonuses : td?.noncombatEnhancementBonuses;
        for (const [k, v] of Object.entries(statsSrc || {})) {
          if (Number.isFinite(Number(v))) totals[k] = num(totals[k]) + Number(v) * scale;
        }
        for (const [k, v] of Object.entries(enhSrc || {})) {
          if (Number.isFinite(Number(v))) totals[k] = num(totals[k]) + Number(v) * mult * scale;
        }
      }
    }
    for (const spec of specialModsByHrid.values()) {
      for (const statKey of spec.keys) {
        totals[statKey] = num(totals[statKey]) + spec.val * scale;
      }
    }
    return { talismanSlots, talismanPower, activeCount };
  }
  function buildSkillingLoadoutBuffs(totals, skillId) {
    const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
    const src = totals && typeof totals === "object" ? totals : {};
    const buffs = [];
    const pushBuff = (typeHrid, val, isRatio) => {
      const n = num(val);
      if (typeHrid && n !== 0) {
        buffs.push({
          typeHrid,
          flatBoost: isRatio ? 0 : n,
          flatBoostLevelBonus: 0,
          ratioBoost: isRatio ? n : 0,
          ratioBoostLevelBonus: 0
        });
      }
    };
    if (skillId) {
      pushBuff(`/buff_types/${skillId}_level`, num(src[`${skillId}Level`]) + num(src.skillingLevel), false);
      pushBuff(`/buff_types/${skillId}_success`, src[`${skillId}Success`], true);
    }
    pushBuff("/buff_types/action_speed", num(skillId ? src[`${skillId}Speed`] : 0) + num(src.skillingSpeed), false);
    pushBuff("/buff_types/efficiency", num(skillId ? src[`${skillId}Efficiency`] : 0) + num(src.skillingEfficiency), false);
    pushBuff("/buff_types/gathering", src.gatheringQuantity, false);
    pushBuff("/buff_types/success_rate", extractEquipmentChallengeSuccess(src, skillId), true);
    pushBuff("/buff_types/labyrinth_double_progress", extractEquipmentDoubleProgress(src, skillId), false);
    pushBuff("/buff_types/wisdom", num(src.wisdom) + num(src.skillingExperience), true);
    pushBuff(
      "/buff_types/action_experience",
      num(skillId ? src[`${skillId}Experience`] : 0) + num(src.actionExperience) + num(skillId ? src[`${skillId}ActionExperience`] : 0),
      true
    );
    return buffs;
  }
  function evaluateSkillingBuffMetrics(skillId, buffs) {
    const num = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
    const m = {
      skillLevelBonus: 0,
      efficiencyBonus: 0,
      actionSpeedBonus: 0,
      successBonus: 0,
      experienceBonus: 0,
      genericExperienceBonus: 0,
      skillingExperienceBonus: 0,
      skillExperienceBonus: 0,
      crateDoubleProgressBonus: 0,
      gatheringBonus: 0
    };
    const lvlType = `/buff_types/${skillId}_level`;
    const succType = `/buff_types/${skillId}_success`;
    const expType = `/buff_types/${skillId}_experience`;
    const dblType = `/buff_types/${skillId}_challenge_double_progress`;
    const isGatherOrGourmet = (type) => {
      if (type === "/buff_types/gathering") return skillId === "milking" || skillId === "foraging" || skillId === "woodcutting";
      if (type === "/buff_types/gourmet") return skillId === "cooking" || skillId === "brewing";
      return false;
    };
    for (const buff of Array.isArray(buffs) ? buffs : []) {
      const type = buff?.typeHrid;
      if (!type) continue;
      const amt = num(buff.flatBoost) + num(buff.flatBoostLevelBonus) + num(buff.ratioBoost) + num(buff.ratioBoostLevelBonus);
      if (!Number.isFinite(amt) || amt === 0) continue;
      if (type === lvlType) m.skillLevelBonus += amt;
      else if (type === "/buff_types/efficiency") m.efficiencyBonus += amt;
      else if (type === "/buff_types/action_speed") m.actionSpeedBonus += amt;
      else if (type === "/buff_types/labyrinth_double_progress" || type === "/buff_types/skilling_challenge_double_progress" || type === dblType || type === "/buff_types/double_progress") m.crateDoubleProgressBonus += amt;
      else if (type === "/buff_types/experience" || type === "/buff_types/wisdom") {
        m.experienceBonus += amt;
        m.genericExperienceBonus += amt;
      } else if (type === "/buff_types/skilling_experience") {
        m.experienceBonus += amt;
        m.skillingExperienceBonus += amt;
      } else if (type === expType || type === "/buff_types/action_experience") {
        m.experienceBonus += amt;
        m.skillExperienceBonus += amt;
      } else if (isGatherOrGourmet(type)) m.gatheringBonus += amt;
      else if (type === "/buff_types/success_rate" || type === succType || type === `/buff_types/${skillId}_challenge_success` || type === "/buff_types/skilling_challenge_success" || type === "/buff_types/challenge_success") m.successBonus += amt;
    }
    return m;
  }
  function computeFloorExitRewards(floor) {
    const f = Math.max(1, Math.floor(Number.isFinite(floor) ? Number(floor) : 1));
    const tokens = f >= 6 ? 5 * f + 5 * (f - 5) * (f - 4) / 2 : 5 * f;
    const box = f >= 4 ? (f - 3) / 2 : 0;
    const refiningChests = f >= 6 ? 1 + (f - 6) / 5 : 0;
    return { floor: f, tokens, skillingBoxes: box, combatBoxes: box, refiningChests };
  }
  function createLabyrinthEngine(adapters) {
    "use strict";
    const ROOM_DURATION_SECONDS = 120;
    const ROOM_ENTRY_SECONDS = 1;
    const BASE_ACTION_SECONDS = 10;
    const BASE_ENHANCING_ACTION_SECONDS = 8;
    const LABYRINTH_COMBAT_ROOM_TYPE = "/labyrinth_room_types/combat";
    const LABYRINTH_SKILLING_ROOM_TYPE = "/labyrinth_room_types/skilling";
    const LABYRINTH_TREASURE_ROOM_TYPE = "/labyrinth_room_types/treasure";
    const LABYRINTH_DESCEND_ROOM_TYPE = "/labyrinth_room_types/descend";
    const DEFAULT_COMBAT_SIM_TRIALS = 100;
    const DEFAULT_AUTOMATION_COMBAT_SIM_TRIALS = 500;
    const DEFAULT_AUTOMATION_TARGET_WIN_RATE = 70;
    const MIN_COMBAT_SIM_TRIALS = 1;
    const MAX_COMBAT_SIM_TRIALS = 2e3;
    const COMBAT_SIM_TRIALS_STORAGE_KEY = "mwi_lab_clear_rate_combat_trials";
    const AUTOMATION_COMBAT_SIM_TRIALS_STORAGE_KEY = "mwi_lab_auto_combat_trials";
    const AUTOMATION_TARGET_WIN_RATE_STORAGE_KEY = "mwi_lab_auto_target_win_rate";
    const COMBAT_SIM_CACHE_LIMIT = 500;
    const COMBAT_ONE_SECOND_NS = 1e9;
    const COMBAT_SLOT_COUNT = 5;
    const ABILITY_ZH_BY_TAIL = {
      critical_aura: "暴击光环",
      elusiveness: "闪避",
      rain_of_arrows: "箭雨",
      penetrating_shot: "贯穿射击",
      steady_shot: "稳定射击",
      precision: "精确",
      flame_arrow: "烈焰箭",
      silencing_shot: "沉默之箭",
      aqua_arrow: "流水箭",
      quick_shot: "快速射击",
      mystic_aura: "元素光环",
      elemental_affinity: "元素增幅",
      frost_surge: "冰霜爆裂",
      mana_spring: "法力喷泉",
      water_strike: "流水冲击",
      firestorm: "火焰风暴",
      smoke_burst: "烟爆灭影",
      fireball: "火球",
      guardian_aura: "守护光环",
      toxic_pollen: "剧毒粉尘",
      natures_veil: "自然菌幕",
      life_drain: "生命吸取",
      entangle: "缠绕",
      fierce_aura: "物理光环",
      berserk: "狂暴",
      impale: "透骨之刺",
      puncture: "破甲之刺",
      penetrating_strike: "贯心之刺",
      cleave: "分裂斩",
      maim: "血刃斩",
      crippling_slash: "致残斩",
      toughness: "坚韧",
      sweep: "重扫",
      stunning_blow: "重锤",
      fracturing_impact: "碎裂冲击",
      speed_aura: "速度光环",
      frenzy: "狂速"
    };
    const MONSTER_ZH_BY_TAIL = {
      shadow_archer: "暗影弓手",
      pyre_hunter: "火焰猎手",
      frost_sniper: "霜冻狙击手",
      siren: "海妖",
      salamander: "火蜥蜴",
      dryad: "树精",
      giant_scorpion: "巨蝎",
      giant_mantis: "巨螳螂",
      cyclops: "独眼巨人",
      mimic: "宝箱怪"
    };
    const COMBAT_SKILL_KEYS = ["stamina", "intelligence", "attack", "melee", "defense", "ranged", "magic"];
    const STYLE_ID3 = "mwi-lab-clear-rate-style";
    const CONTROL_ID = "mwi-lab-clear-rate-control";
    const PREVIEW_TOOLTIP_ID = "mwi-lab-clear-rate-preview";
    const ROOM_LOG_FLOAT_ID = "mwi-lab-room-log-floating";
    const LIVE_ACTION_RATE_ID = "mwi-lab-live-action-rate";
    const AUTOMATION_ESTIMATE_CONTROL_ID = "mwi-lab-auto-estimate-control";
    const BADGE_CLASS2 = "mwi-lab-clear-rate-badge";
    const CTRL_CLS = "mwi-lab-clear-rate-control";
    const LOG_CLS = "mwi-lab-room-log-floating";
    const AUTO_CLS = "mwi-lab-auto-estimate-control";
    const TIP_CLS = "mwi-lab-clear-rate-preview";
    const AUTO_TABLE_CLASSES = [
      "mwi-lab-auto-floor-header",
      "mwi-lab-auto-floor-cell",
      "mwi-lab-auto-estimate-header",
      "mwi-lab-auto-estimate-cell",
      "mwi-lab-auto-recommend-header",
      "mwi-lab-auto-recommend-cell"
    ];
    const ROOM_LOG_STORAGE_KEY = "mwi_lab_skilling_room_logs_v1";
    const ROOM_LOG_POSITION_STORAGE_KEY = "mwi_lab_skilling_room_logs_position_v1";
    const ROOM_LOG_MAX_SESSIONS = 30;
    const AUTOMATION_RECOMMEND_COMBAT_TRIALS = Math.max(MIN_COMBAT_SIM_TRIALS, Math.min(MAX_COMBAT_SIM_TRIALS, Math.floor(3600 / ROOM_DURATION_SECONDS)));
    const LABYRINTH_UPGRADE_LEVELS_STORAGE_KEY = "mwi_labyrinth_upgrade_levels_v1";
    const LABYRINTH_UPGRADE_INFO_FIELDS = [
      ["/labyrinth_upgrades/skill_action_speed", "labyrinthSkillActionSpeedLevel"],
      ["/labyrinth_upgrades/skilling_efficiency", "labyrinthSkillingEfficiencyLevel"],
      ["/labyrinth_upgrades/skilling_success", "labyrinthSkillingSuccessLevel"],
      ["/labyrinth_upgrades/skilling_double_progress", "labyrinthSkillingDoubleProgressLevel"],
      ["/labyrinth_upgrades/combat_damage", "labyrinthCombatDamageLevel"],
      ["/labyrinth_upgrades/attack_speed", "labyrinthAttackSpeedLevel"],
      ["/labyrinth_upgrades/cast_speed", "labyrinthCastSpeedLevel"],
      ["/labyrinth_upgrades/critical_rate", "labyrinthCriticalRateLevel"],
      ["/labyrinth_upgrades/labyrinth_experience", "labyrinthExperienceLevel"]
    ];
    const LABYRINTH_UPGRADE_KEYS = LABYRINTH_UPGRADE_INFO_FIELDS.map(([k]) => k);
    const LABYRINTH_SKILL_DEFS = [
      ["milking", "挤奶", "Milking"],
      ["foraging", "采摘", "Foraging"],
      ["woodcutting", "伐木", "Woodcutting"],
      ["cheesesmithing", "奶酪锻造", "Cheesesmithing"],
      ["crafting", "制作", "Crafting"],
      ["tailoring", "缝纫", "Tailoring"],
      ["cooking", "烹饪", "Cooking"],
      ["brewing", "冲泡", "Brewing"],
      ["alchemy", "炼金", "Alchemy"],
      ["enhancing", "强化", "Enhancing"]
    ];
    const LABYRINTH_AUTOMATION_SKILL_ROOM_TYPES = LABYRINTH_SKILL_DEFS.map(([key]) => ({ key, skillHrid: `/skills/${key}` }));
    const LABYRINTH_AUTOMATION_COMBAT_ROOM_TYPES = Object.keys(MONSTER_ZH_BY_TAIL).map((key) => ({ key, monsterHrid: `/monsters/${key}` }));
    const LABYRINTH_SKILL_NAME_BY_KEY = Object.fromEntries(LABYRINTH_SKILL_DEFS.map(([k, zh, en]) => [k, { zh, en }]));
    const LABYRINTH_LOAN_SEAL_EFFECTS = [
      ["seal_of_efficiency", "efficiency", 0.14, "flat", false],
      ["seal_of_action_speed", "action_speed", 0.15, "flat", false],
      ["seal_of_gourmet", "gourmet", 0.1, "flat", false],
      ["seal_of_gathering", "gathering", 0.18, "flat", false],
      ["seal_of_damage", "damage", 0.08, "ratio", true],
      ["seal_of_attack_speed", "attack_speed", 0.15, "ratio", true],
      ["seal_of_cast_speed", "cast_speed", 0.15, "flat", true],
      ["seal_of_critical_rate", "critical_rate", 0.1, "flat", true]
    ].map(([item, buff, amount, boostMode, isCombat]) => ({
      itemHrid: `/items/${item}`,
      buffTypeHrid: `/buff_types/${buff}`,
      amount,
      boostMode,
      isCombat
    }));
    const SEAL_ZH_BY_TAIL = {
      seal_of_gathering: "卷轴·采集",
      seal_of_gourmet: "卷轴·美食",
      seal_of_processing: "卷轴·加工",
      seal_of_efficiency: "卷轴·效率",
      seal_of_action_speed: "卷轴·行动速度",
      seal_of_combat_drop: "卷轴·战利品",
      seal_of_attack_speed: "卷轴·攻击速度",
      seal_of_cast_speed: "卷轴·施法速度",
      seal_of_damage: "卷轴·伤害",
      seal_of_critical_rate: "卷轴·暴击率",
      seal_of_wisdom: "卷轴·智慧",
      seal_of_rare_find: "卷轴·稀有掉落"
    };
    const SIMULATOR_BRIDGE_URL_STORAGE_KEY = "mwi_lab_simulator_bridge_url";
    const ETA_INFINITE_TEXT = "999+";
    const UI_LANGUAGE_STORAGE_KEY = "i18nextLng";
    const UI_TEXT_PAIRS = {
      pending: ["Pending", "待计算"],
      tokenExpected: ["Token Expected", "代币期望"],
      experiencePerRoom: ["EXP / Room", "每场经验"],
      experiencePerHour: ["EXP / Hour", "每小时经验"],
      skillingBoxExpected: ["Skilling Box Expected", "生活紫盒期望"],
      combatBoxExpected: ["Combat Box Expected", "战斗紫盒期望"],
      refiningChestExpected: ["Refining Chest Expected", "精炼宝箱期望"],
      skillingRoomPreview: ["Skilling Room Preview", "生活房间预览"],
      combatRoomPreview: ["Combat Room Preview", "战斗房间预览"],
      treasureRoomPreview: ["Treasure Room Preview", "宝箱房间预览"],
      floorExitPreview: ["Floor Exit Preview", "楼层出口预览"],
      roomPreview: ["Room Preview", "房间预览"],
      styleStab: ["Stab", "刺击"],
      styleSlash: ["Slash", "斩击"],
      styleSmash: ["Smash", "钝击"],
      styleRanged: ["Ranged", "远程"],
      styleMagic: ["Magic", "魔法"],
      unknown: ["Unknown", "未知"],
      accuracySuffix: ["Accuracy", "精准度"],
      damageSuffix: ["Damage", "伤害"],
      evasionSuffix: ["Evasion", "闪避"],
      water: ["Water", "水系"],
      nature: ["Nature", "自然系"],
      fire: ["Fire", "火系"],
      physical: ["Physical", "物理"],
      waterResistance: ["Water Resistance", "水系抗性"],
      natureResistance: ["Nature Resistance", "自然系抗性"],
      fireResistance: ["Fire Resistance", "火系抗性"],
      armor: ["Armor", "护甲"],
      failureDefense: ["Insufficient Defense", "防御不足"],
      failureDamage: ["Insufficient Damage", "伤害不足"],
      targetEnhancement: ["Target Enhancement", "目标强化"],
      successRate: ["Success Rate", "成功率"],
      doubleProgress: ["Double Progress", "双倍进度"],
      twoMinuteActions: ["Actions in 2m", "2分钟次数"],
      actionDuration: ["Action Duration", "单次时长"],
      needSpeedForOneMoreAction: ["Speed for +1 Action", "多1次行动需速度"],
      workPower: ["Work Power", "工作能力"],
      needEfficiencyForOneLessProgress: ["Efficiency for -1 Progress", "减1次进度需效率"],
      nextLevelClearChance: ["Next Level Clear %", "等级提升胜率"],
      efficiencyTierClearChance: ["Efficiency Tier Clear %", "效率升档胜率"],
      speedTierClearChance: ["Speed Tier Clear %", "速度升档胜率"],
      nextSkillingSuccessClearChance: ["Next Skilling Success Clear %", "下一级专业成功率胜率"],
      nextSkillingDoubleProgressClearChance: ["Next Double Progress Clear %", "下一级专业双倍进度胜率"],
      alreadyOptimal: ["Already Optimal", "已最优"],
      combatStyle: ["Combat Style", "战斗风格"],
      damageType: ["Damage Type", "伤害类型"],
      attackInterval: ["Attack Interval", "攻击间隔"],
      castSpeed: ["Cast Speed", "施法速度"],
      maxHp: ["Max HP", "最大HP"],
      operation: ["Action", "操作"],
      rightClickOpenSimulator: ["Right-click to open simulator", "右键打开模拟器"],
      failureReason: ["Failure Reason", "失败原因"],
      accuracyDefault: ["Accuracy", "精准度"],
      damageDefault: ["Damage", "伤害"],
      evasionDefault: ["Evasion", "闪避"],
      mitigationDefault: ["Armor", "护甲"],
      automationPreview: ["Automation Preview", "自动化预览"],
      status: ["Status", "状态"],
      level: ["Level", "等级"],
      maxFloor: ["Max Floor", "最高层数"],
      chanceEta: ["Chance / ETA", "胜率/耗时"],
      targetWinRate: ["Target Win %", "目标胜率"],
      recommendDelta: ["Recommend Level", "推荐等级"],
      recommendSettingLevel: ["Recommend Setting Level", "推荐设置等级"],
      skipLevel: ["Skip Level", "跳过等级"],
      skipLevelLong: ["Skip if above level", "跳过如果高出等级"],
      combatTrials: ["Combat Trials", "战斗次数"],
      calcChance: ["Calculate", "计算胜率"],
      calculating: ["Calculating...", "计算中..."],
      calcMaze: ["Calculate Labyrinth", "计算迷宫"],
      automationListNotFound: ["Automation list not found", "未识别到自动化列表"],
      noCalculableRooms: ["No calculable rooms", "无可计算房间"],
      missingClientData: ["Missing client data", "缺少客户端数据"],
      preparing: ["Preparing...", "准备中..."],
      calculatingProgressFmt: ["Calculating {current}/{total}", "计算中 {current}/{total}"],
      skipRoom: ["Skip Room", "跳过房间"],
      calcFailed: ["Calculation failed", "计算失败"],
      calcDone: ["Calculation complete", "计算完成"],
      loanNoOptions: ["No usable scrolls", "没有可用卷轴"],
      loanAlreadyActive: ["Active", "已生效"],
      loanCannotApply: ["No effect data", "无效果数据"],
      roomLog: ["Logs", "日志"],
      roomLogTitleFmt: ["Room Logs (Last {count})", "房间日志（最近{count}场）"],
      roomLogEmpty: ["No logs yet", "暂无日志"],
      roomLogIncomplete: ["Incomplete", "不完整"],
      roomLogModeCombat: ["Combat", "战斗"],
      roomLogActionGap: ["Missed action records", "行动记录缺失"],
      roomLogComingSoon: ["Coming Soon", "敬请期待"],
      roomLogRateFmt: ["Success {success}% / Double {double}%", "成功率 {success}% / 双倍 {double}%"],
      roomLogWorkFmt: ["Work {value}", "工作能力 {value}"],
      roomLogExpFmt: ["EXP {value}", "经验 {value}"],
      roomLogProgressFmt: ["Progress {current}% / {target}%", "进度 {current}% / {target}%"],
      roomLogEnhFmt: ["Enh +{current}/+{target}", "强化 +{current}/+{target}"],
      roomLogDurationFmt: ["{seconds}s", "持续{seconds}秒"],
      roomLogClear: ["Clear", "清理"],
      roomLogClose: ["Close", "关闭"],
      skippedRooms: ["Rooms skipped", "已跳过房间"],
      progressFmt: ["Progress {percent}%", "进度 {percent}%"],
      notInLabyrinth: ["Not in labyrinth", "不在迷宫"],
      noLabyrinthData: ["No labyrinth data", "无迷宫数据"],
      cellsNotFound: ["Grid cells not found", "未找到格子"],
      noNewTiles: ["No new tiles", "无新增地块"],
      roomFmt: ["Room {current}/{total}", "房间 {current}/{total}"],
      combatFmt: ["Combat {current}/{total}", "战斗 {current}/{total}"],
      autoNewTiles: ["New tiles found, auto calculating", "发现新地块，自动计算"],
      readGameDataFailed: ["Unable to read game data. Refresh and try again.", "无法读取游戏数据，请刷新页面后重试。"],
      exportableCombatRoomNotFound: ["Could not identify an exportable combat room.", "未识别到可导出的战斗房间。"],
      skippedCannotExport: ["This room is skipped and cannot be exported.", "该房间当前设置会跳过，无法导出模拟器。"],
      simulatorExportNoLoadout: ["Simulator export failed: missing usable loadout.", "导出模拟器数据失败：缺少可用配装。"],
      combatFlowFailedFmt: ["Labyrinth combat full-flow calculation failed: {message}", "迷宫战斗全流程计算失败：{message}"],
      liveEnhFmt: [" [Clear {chance}% | +{current}/+{target} | {left} left]", " [胜率 {chance}% | +{current}/+{target} | 剩余{left}次]"],
      liveBasicFmt: [" [Clear {chance}% | {left} left]", " [胜率 {chance}% | 剩余{left}次]"],
      liveSuccessFmt: ["Success {chance}%", "成功率 {chance}%"],
      liveDoubleFmt: ["Double {chance}%", "双倍 {chance}%"],
      liveActionsFmt: ["Actions {current}/{total}", "已行动 {current}/{total}"],
      liveEnhTitleFmt: ["Enhance +{current}/+{target}", "强化 +{current}/+{target}"],
      liveProgressFmt: ["Progress {current}/{target}", "进度 {current}/{target}"]
    };
    function getUiLanguage() {
      try {
        const raw = String(localStorage.getItem(UI_LANGUAGE_STORAGE_KEY) || "").trim().toLowerCase();
        if (raw.startsWith("zh")) return "zh";
      } catch (_e) {
      }
      return "en";
    }
    function isChineseUi() {
      return getUiLanguage() === "zh";
    }
    function t(key, vars) {
      const pair = UI_TEXT_PAIRS[key];
      const template = pair ? pair[isChineseUi() ? 1 : 0] : key;
      if (!vars || typeof vars !== "object") return template;
      return String(template).replace(
        /\{([a-zA-Z0-9_]+)\}/g,
        (_, name) => Object.hasOwn(vars, name) ? String(vars[name]) : ""
      );
    }
    let cachedInitClientDataRaw = "";
    let cachedInitClientData = null;
    let cachedGamePageEl = null;
    let cachedLabPanelEl = null;
    let cachedAutoTableEl = null;
    let cachedRoomGridParentEl = null;
    let roomLogResizeHandler = null;
    let combatEstimateCache = /* @__PURE__ */ new Map();
    let manualUpdateRunning = false;
    let combatWorkerScriptPromise = null;
    let combatWorkerScriptChannel = "";
    let combatSimulatorWorker = null;
    let combatSimulatorWorkerUrl = "";
    let combatWorkerRequestId = 0;
    let lastLabyrinthDisplaySignature = "";
    let lastProgressRoomKey = "";
    let wasRoomChallengeRunning = false;
    let lastObservedPathRoomKey = "";
    let autoRecalcArmed = false;
    let autoRecalcLabyrinthSignature = "";
    let lastCalculatedCalculableRoomEntries = /* @__PURE__ */ new Set();
    let pendingAutoRecalcRoomKeys = /* @__PURE__ */ new Set();
    let autoRecalcTimerId = 0;
    const combatWorkerPendingRequests = /* @__PURE__ */ new Map();
    let skillingPreviewByCell = /* @__PURE__ */ new WeakMap();
    let combatPreviewByCell = /* @__PURE__ */ new WeakMap();
    const activeEstimateRoomKeys = /* @__PURE__ */ new Set();
    let lastLiveActionRateToken = "";
    let automationEstimateByRoomTypeKey = /* @__PURE__ */ new Map();
    let automationEstimateSignatureByRoomTypeKey = /* @__PURE__ */ new Map();
    let automationRecommendByRoomTypeKey = /* @__PURE__ */ new Map();
    let automationRecommendSignatureByRoomTypeKey = /* @__PURE__ */ new Map();
    let automationEstimateRunning = false;
    let automationEstimateRunningMode = "";
    let automationEstimateStatusText = t("pending");
    let automationEstimateColumnEnabled = false;
    let automationRecommendColumnEnabled = false;
    let automationWideLayoutNodes = [];
    let loanSealSelectionByItemHrid = /* @__PURE__ */ new Map();
    let latestLabyrinthUpgradeLevels = null;
    let roomLogSessions = [];
    let activeRoomLogSession = null;
    function el(tag, props, ...children) {
      const node = document.createElement(tag);
      if (props) {
        for (const [k, v] of Object.entries(props)) {
          if (v === null || v === void 0 || v === false) continue;
          if (k === "className") node.className = String(v);
          else if (k === "textContent") node.textContent = String(v);
          else if (k === "title") node.title = String(v);
          else if (k === "type") node.type = String(v);
          else if (k === "value") node.value = String(v);
          else if (k === "disabled") node.disabled = Boolean(v);
          else if (k === "checked") node.checked = Boolean(v);
          else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v);
          else node.setAttribute(k, v === true ? "" : String(v));
        }
      }
      for (const ch of children) {
        if (ch !== null && ch !== void 0 && ch !== false) {
          if (typeof ch === "string" || typeof ch === "number") node.append(String(ch));
          else node.appendChild(ch);
        }
      }
      return node;
    }
    function stopEvent(event) {
      if (!event) return;
      event.preventDefault();
      if (typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
      event.stopPropagation();
    }
    function clamp01(value) {
      return !Number.isFinite(value) ? 0 : value < 0 ? 0 : value > 1 ? 1 : value;
    }
    function finiteNumber(value, fallback = 0) {
      return Number.isFinite(value) ? Number(value) : fallback;
    }
    function positiveNumber(value, fallback = 0) {
      const n = finiteNumber(value, fallback);
      return n > 0 ? n : fallback;
    }
    function nonNegInt(value, fallback = 0) {
      return Math.max(0, Math.floor(finiteNumber(value, fallback)));
    }
    function normalizeChance(value) {
      const n = finiteNumber(value);
      return clamp01(n > 1 && n <= 100 ? n / 100 : n);
    }
    function formatTrimNumber(value, digits = 1) {
      const n = Math.max(0, finiteNumber(value));
      return Math.abs(n - Math.round(n)) < 1e-9 ? `${Math.round(n)}` : n.toFixed(digits).replace(/\.?0+$/, "");
    }
    function bindNumberInput(input, { load, save, fallback, intSync = false, capture = false }) {
      if (!input || input.dataset.bound) return;
      input.dataset.bound = "1";
      input.value = String(load());
      const sync = (finalize) => {
        const raw = String(input.value ?? "").trim();
        const parsed = raw ? Number(raw) : NaN;
        if (!Number.isFinite(parsed)) {
          if (finalize) input.value = String(save(fallback));
          return;
        }
        const norm = save(parsed);
        if (finalize || intSync && /^\d+$/.test(raw)) input.value = String(norm);
      };
      const wrap = (fin) => (event) => {
        if (capture && event && typeof event.stopImmediatePropagation === "function") event.stopImmediatePropagation();
        sync(fin);
      };
      input.addEventListener("input", wrap(false), capture);
      input.addEventListener("change", wrap(true), capture);
      input.addEventListener("blur", wrap(true), capture);
    }
    function normalizeLabyrinthUpgradeLevels(raw) {
      const res = {};
      for (const key of LABYRINTH_UPGRADE_KEYS) res[key] = nonNegInt(raw?.[key]);
      return res;
    }
    function readLabyrinthUpgradeLevelsFromState(state) {
      const info = state?.characterInfo;
      if (!info || typeof info !== "object") return null;
      const res = {};
      let matched = 0;
      for (const [key, field] of LABYRINTH_UPGRADE_INFO_FIELDS) {
        if (Number.isFinite(Number(info[field]))) {
          res[key] = Math.max(0, Math.floor(Number(info[field])));
          matched++;
        }
      }
      return matched > 0 ? res : null;
    }
    function getLabyrinthUpgradeLevels() {
      if (!latestLabyrinthUpgradeLevels) {
        try {
          latestLabyrinthUpgradeLevels = normalizeLabyrinthUpgradeLevels(JSON.parse(localStorage.getItem(LABYRINTH_UPGRADE_LEVELS_STORAGE_KEY) || "null"));
        } catch (_e) {
          latestLabyrinthUpgradeLevels = normalizeLabyrinthUpgradeLevels(null);
        }
      }
      const fromState = readLabyrinthUpgradeLevelsFromState(getGameState());
      if (!fromState) return latestLabyrinthUpgradeLevels;
      let changed = false;
      const merged = { ...latestLabyrinthUpgradeLevels };
      for (const key of LABYRINTH_UPGRADE_KEYS) {
        if (Object.hasOwn(fromState, key) && fromState[key] !== merged[key]) {
          merged[key] = fromState[key];
          changed = true;
        }
      }
      if (changed) {
        latestLabyrinthUpgradeLevels = merged;
        try {
          localStorage.setItem(LABYRINTH_UPGRADE_LEVELS_STORAGE_KEY, JSON.stringify(merged));
        } catch (_e) {
        }
      }
      return latestLabyrinthUpgradeLevels;
    }
    function getLabyrinthUpgradeLevel(levels, key) {
      return nonNegInt(levels?.[key]);
    }
    function resolveLabyrinthUpgradeLevels(options = null) {
      return options?.labyrinthUpgradeLevels && typeof options.labyrinthUpgradeLevels === "object" ? normalizeLabyrinthUpgradeLevels(options.labyrinthUpgradeLevels) : getLabyrinthUpgradeLevels();
    }
    function formatRoomLogPercent(pct) {
      const one = Math.round(Math.max(0, finiteNumber(pct)) * 10) / 10;
      return Math.abs(one - Math.round(one)) < 1e-4 ? String(Math.round(one)) : one.toFixed(1);
    }
    function getSkillNameByHrid(skillHrid) {
      const key = String(skillHrid || "").split("/").pop() || "";
      const rec = LABYRINTH_SKILL_NAME_BY_KEY[key];
      return (rec ? isChineseUi() ? rec.zh : rec.en : key) || "--";
    }
    function getMonsterDisplayName(monsterHrid, initClientData, fallback = "--") {
      const hrid = String(monsterHrid || "");
      if (!hrid) return fallback;
      const tail2 = hrid.split("/").pop() || hrid;
      if (isChineseUi() && MONSTER_ZH_BY_TAIL[tail2]) return MONSTER_ZH_BY_TAIL[tail2];
      return String(initClientData?.combatMonsterDetailMap?.[hrid]?.name || tail2 || hrid);
    }
    function getSkillExperienceValue(skillMap, skillHrid) {
      const entry = getContainerValue(skillMap, String(skillHrid || ""));
      return Number.isFinite(entry?.experience) ? Number(entry.experience) : NaN;
    }
    function trimRoomLogSessions(sessions) {
      return Array.isArray(sessions) ? sessions.filter((e) => e && typeof e === "object").slice(0, ROOM_LOG_MAX_SESSIONS) : [];
    }
    const ROOM_LOG_NUM_FIELDS = [
      "progressPerAction",
      "experiencePerAction",
      "actualExperienceGain",
      "startSkillExperience",
      "endSkillExperience",
      "totalExperience",
      "targetWorkValue",
      "currentWorkValue",
      "currentProgressPct"
    ];
    const ROOM_LOG_INT_FIELDS = ["endedAt", "recommendedLevel", "targetLevel", "currentEnhLevel"];
    function sanitizeRoomLogSession(session) {
      if (!session || typeof session !== "object") return null;
      const startedAt = nonNegInt(session.startedAt);
      const actions = Array.isArray(session.actions) ? session.actions.map((a) => !a || typeof a !== "object" ? { counter: 0, outcome: "unknown", text: "?", missing: true } : { counter: nonNegInt(a.counter), outcome: String(a.outcome || "unknown"), text: String(a.text || "?"), missing: a.missing === true }) : [];
      const out = {
        id: String(session.id || `room-log-${startedAt}`),
        startedAt,
        runKey: String(session.runKey || ""),
        roomKey: String(session.roomKey || ""),
        mode: String(session.mode || "skilling"),
        skillHrid: String(session.skillHrid || ""),
        skillName: String(session.skillName || "--"),
        successRate: clamp01(finiteNumber(session.successRate)),
        doubleChance: clamp01(finiteNumber(session.doubleChance)),
        predictedExperience: Math.max(0, finiteNumber(session.predictedExperience, finiteNumber(session.experiencePerAction))),
        actions,
        incomplete: session.incomplete === true,
        incompleteReasons: Array.isArray(session.incompleteReasons) ? Array.from(new Set(session.incompleteReasons.map((r) => String(r || "").trim()).filter(Boolean))) : [],
        completed: session.completed === true
      };
      for (const k of ROOM_LOG_INT_FIELDS) out[k] = nonNegInt(session[k]);
      for (const k of ROOM_LOG_NUM_FIELDS) out[k] = Math.max(0, finiteNumber(session[k]));
      return out;
    }
    function persistRoomLogStorage() {
      try {
        localStorage.setItem(ROOM_LOG_STORAGE_KEY, JSON.stringify({
          sessions: trimRoomLogSessions(roomLogSessions),
          active: sanitizeRoomLogSession(activeRoomLogSession)
        }));
      } catch (_e) {
      }
    }
    function refreshRoomLogPanelIfVisible() {
      const panel = document.getElementById(ROOM_LOG_FLOAT_ID);
      if (panel && !panel.hasAttribute("hidden")) renderRoomLogPanel();
    }
    function markRoomLogSessionIncomplete(session, reason) {
      if (!session || typeof session !== "object") return;
      session.incomplete = true;
      if (!Array.isArray(session.incompleteReasons)) session.incompleteReasons = [];
      const norm = String(reason || "").trim();
      if (norm && !session.incompleteReasons.includes(norm)) session.incompleteReasons.push(norm);
    }
    function getRoomLogRunKey(state) {
      const lab = state?.characterLabyrinth;
      return lab ? `${String(lab.startedAt || "")}|${nonNegInt(lab.currentFloor)}` : "";
    }
    function getCurrentRoomContext(state, expectedType) {
      const roomKey = getCurrentPathRoomKey(state);
      const room = roomKey ? getRoomAtKey(state, roomKey) : null;
      if (!room || room.roomType !== expectedType) return null;
      const isCombat = expectedType === LABYRINTH_COMBAT_ROOM_TYPE;
      const skillHrid = isCombat ? "" : String(room.skillHrid || "");
      return {
        roomKey,
        roomType: String(room.roomType || ""),
        skillHrid,
        skillName: isCombat ? getMonsterDisplayName(room.monsterHrid, getInitClientData(), t("roomLogModeCombat")) : getSkillNameByHrid(skillHrid),
        recommendedLevel: nonNegInt(room.recommendedLevel)
      };
    }
    function buildRoomLogSnapshot(rp) {
      if (!rp || typeof rp !== "object") return null;
      const targetWorkValue = Math.max(0, finiteNumber(rp.targetWorkValue));
      let ratio = clamp01(finiteNumber(rp.currentProgress));
      let currentWorkValue = Math.max(0, finiteNumber(rp.currentWorkValue));
      if (targetWorkValue > 0 && currentWorkValue <= 0 && ratio > 0) currentWorkValue = targetWorkValue * ratio;
      if (targetWorkValue > 0) ratio = clamp01(currentWorkValue / targetWorkValue);
      return {
        isEnhancing: rp.targetLevel !== null && rp.targetLevel !== void 0,
        actionCounter: nonNegInt(rp.actionCounter),
        successRate: normalizeChance(rp.successRate),
        doubleChance: normalizeChance(rp.doubleProgressChance),
        progressPerAction: Math.max(0, finiteNumber(rp.progressPerAction)),
        targetWorkValue,
        currentWorkValue,
        currentProgressRatio: ratio,
        targetLevel: nonNegInt(rp.targetLevel),
        currentEnhLevel: nonNegInt(rp.currentEnhLevel),
        actionTimeMs: Math.max(1, finiteNumber(rp.actionTimeMs, 1))
      };
    }
    function refreshRoomLogSessionExperience(session, state, roomContext) {
      if (!session || !roomContext) return;
      let predicted = 0;
      const skillId = skillHridToSkillId(roomContext.skillHrid);
      const actionTypeHrid = skillIdToActionTypeHrid(skillId);
      if (state && skillId && actionTypeHrid) {
        const liveRoom = getRoomAtKey(state, roomContext.roomKey);
        const baseExp = Math.max(0, finiteNumber(liveRoom?.recommendedLevel, roomContext.recommendedLevel)) * 50;
        if (baseExp > 0) {
          const eqM = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "equipmentActionTypeBuffsDict");
          const talM = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "talismanActionTypeBuffsDict");
          const conM = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "consumableActionTypeBuffsDict");
          const detail = computeSkillingExperienceBonusForRoom(
            state,
            skillId,
            actionTypeHrid,
            [eqM, talM, conM],
            true,
            getLabyrinthUpgradeExperienceBonus(getLabyrinthUpgradeLevels())
          );
          predicted = Math.max(0, baseExp * Math.max(0, finiteNumber(detail?.multiplier, 1)));
        }
      }
      session.experiencePerAction = predicted;
      session.predictedExperience = predicted;
      let actualGain = NaN;
      if (state && session.skillHrid) {
        const latest = getSkillExperienceValue(state.characterSkillMap, session.skillHrid);
        if (Number.isFinite(latest)) session.endSkillExperience = latest;
        const startExp = finiteNumber(session.startSkillExperience, NaN);
        const endExp = finiteNumber(session.endSkillExperience, NaN);
        if (Number.isFinite(startExp) && Number.isFinite(endExp)) {
          actualGain = Math.max(0, endExp - startExp);
          session.actualExperienceGain = actualGain;
        }
      }
      session.totalExperience = Number.isFinite(actualGain) && (actualGain > 0 || session.completed) ? actualGain : Math.max(0, finiteNumber(session.predictedExperience, finiteNumber(session.experiencePerAction, finiteNumber(session.totalExperience))));
    }
    function applyRoomLogSnapshot(session, snap) {
      if (!session || !snap) return;
      session.lastSnapshot = snap;
      session.lastActionCounter = snap.actionCounter;
      session.successRate = snap.successRate;
      session.doubleChance = snap.doubleChance;
      session.progressPerAction = snap.progressPerAction;
      session.targetWorkValue = snap.targetWorkValue;
      session.currentWorkValue = snap.currentWorkValue;
      session.currentProgressPct = snap.currentProgressRatio * 100;
      session.targetLevel = snap.targetLevel;
      session.currentEnhLevel = snap.currentEnhLevel;
      session.totalExperience = Math.max(0, finiteNumber(session.totalExperience, finiteNumber(session.experiencePerAction)));
    }
    function deriveRoomLogAction(prev, next, counter) {
      if (!next) return { counter: nonNegInt(counter), outcome: "unknown", text: "?", missing: true };
      if (next.isEnhancing) {
        const delta = nonNegInt(next.currentEnhLevel) - nonNegInt(prev?.currentEnhLevel);
        return { counter: nonNegInt(counter), outcome: delta >= 2 ? "double" : delta >= 1 ? "success" : "fail", text: `+${nonNegInt(next.currentEnhLevel)}`, missing: false };
      }
      const workDelta = Math.max(0, finiteNumber(next.currentWorkValue)) - Math.max(0, finiteNumber(prev?.currentWorkValue));
      const progDelta = clamp01(finiteNumber(next.currentProgressRatio)) - clamp01(finiteNumber(prev?.currentProgressRatio));
      const single = Math.max(0, finiteNumber(prev?.progressPerAction));
      const outcome = workDelta > 1e-4 || progDelta > 1e-4 ? single > 0 && workDelta >= single * 1.8 ? "double" : "success" : "fail";
      return { counter: nonNegInt(counter), outcome, text: `${formatRoomLogPercent(next.currentProgressRatio * 100)}%`, missing: false };
    }
    function finalizeActiveRoomLogSession(options = {}) {
      if (!activeRoomLogSession) return;
      const session = activeRoomLogSession;
      const latestState = getGameState();
      if (latestState && session.skillHrid) {
        refreshRoomLogSessionExperience(session, latestState, {
          roomKey: String(session.roomKey || ""),
          roomType: LABYRINTH_SKILLING_ROOM_TYPE,
          skillHrid: String(session.skillHrid),
          skillName: String(session.skillName || getSkillNameByHrid(session.skillHrid)),
          recommendedLevel: nonNegInt(session.recommendedLevel)
        });
      }
      if (options.forceIncompleteReason) markRoomLogSessionIncomplete(session, options.forceIncompleteReason);
      let completed = typeof options.completed === "boolean" ? options.completed : session.mode === "combat" ? true : session.mode === "enhancing" ? nonNegInt(session.targetLevel) > 0 && nonNegInt(session.currentEnhLevel) >= nonNegInt(session.targetLevel) : session.targetWorkValue > 0 ? session.currentWorkValue >= session.targetWorkValue - 1e-4 || session.currentProgressPct >= 99.9 : session.currentProgressPct >= 99.9;
      if (!completed) markRoomLogSessionIncomplete(session, "not_complete");
      session.endedAt = Date.now();
      session.completed = completed && !session.incomplete;
      const stored = sanitizeRoomLogSession(session);
      if (stored) {
        roomLogSessions.unshift(stored);
        roomLogSessions = trimRoomLogSessions(roomLogSessions);
      }
      activeRoomLogSession = null;
      persistRoomLogStorage();
      refreshRoomLogPanelIfVisible();
    }
    function ensureRoomLogSession(state, roomContext, snapshot = null) {
      if (!roomContext) return null;
      const mode = snapshot ? snapshot.isEnhancing ? "enhancing" : "skilling" : "combat";
      const sessionKey = [getRoomLogRunKey(state), String(roomContext.roomKey || ""), String(roomContext.skillHrid || ""), mode].join("|");
      if (!sessionKey) return null;
      if (activeRoomLogSession && activeRoomLogSession.sessionKey !== sessionKey) {
        finalizeActiveRoomLogSession({ forceIncompleteReason: "room_switch" });
      }
      if (activeRoomLogSession) return activeRoomLogSession;
      const now = Date.now();
      const startExp = snapshot ? getSkillExperienceValue(state?.characterSkillMap, roomContext.skillHrid) : 0;
      const safeStartExp = Number.isFinite(startExp) ? startExp : 0;
      activeRoomLogSession = {
        id: `room-log-${now}-${Math.random().toString(36).slice(2, 8)}`,
        startedAt: now,
        endedAt: 0,
        runKey: getRoomLogRunKey(state),
        sessionKey,
        roomKey: String(roomContext.roomKey || ""),
        mode,
        skillHrid: String(roomContext.skillHrid || ""),
        skillName: String(roomContext.skillName || (mode === "combat" ? t("roomLogModeCombat") : "--")),
        recommendedLevel: nonNegInt(roomContext.recommendedLevel),
        successRate: snapshot ? snapshot.successRate : 0,
        doubleChance: snapshot ? snapshot.doubleChance : 0,
        progressPerAction: snapshot ? snapshot.progressPerAction : 0,
        experiencePerAction: 0,
        predictedExperience: 0,
        actualExperienceGain: 0,
        startSkillExperience: safeStartExp,
        endSkillExperience: safeStartExp,
        totalExperience: 0,
        targetWorkValue: snapshot ? snapshot.targetWorkValue : 0,
        currentWorkValue: snapshot ? snapshot.currentWorkValue : 0,
        currentProgressPct: snapshot ? snapshot.currentProgressRatio * 100 : 0,
        targetLevel: snapshot ? snapshot.targetLevel : 0,
        currentEnhLevel: snapshot ? snapshot.currentEnhLevel : 0,
        actions: [],
        lastActionCounter: snapshot ? snapshot.actionCounter : 0,
        lastSnapshot: snapshot,
        incomplete: false,
        incompleteReasons: [],
        completed: false
      };
      if (snapshot) {
        refreshRoomLogSessionExperience(activeRoomLogSession, state, roomContext);
        if (snapshot.actionCounter > 0) markRoomLogSessionIncomplete(activeRoomLogSession, "start_midway");
      }
      persistRoomLogStorage();
      if (!snapshot) refreshRoomLogPanelIfVisible();
      return activeRoomLogSession;
    }
    function handleRoomLogProgressMessage(msg) {
      if (!msg || typeof msg !== "object") return;
      const state = getGameState();
      const roomContext = getCurrentRoomContext(state, LABYRINTH_SKILLING_ROOM_TYPE);
      const snapshot = roomContext ? buildRoomLogSnapshot(msg) : null;
      const session = snapshot ? ensureRoomLogSession(state, roomContext, snapshot) : null;
      if (!session) return;
      const prev = session.lastSnapshot || null;
      const prevC = nonNegInt(prev?.actionCounter);
      const nextC = nonNegInt(snapshot.actionCounter);
      if (prev && nextC > prevC) {
        if (!Array.isArray(session.actions)) session.actions = [];
        if (nextC - prevC > 1) {
          markRoomLogSessionIncomplete(session, "action_gap");
          for (let c = prevC + 1; c < nextC; c++) session.actions.push({ counter: c, outcome: "unknown", text: "?", missing: true });
        }
        session.actions.push(deriveRoomLogAction(prev, snapshot, nextC));
        if (session.actions.length > 200) {
          markRoomLogSessionIncomplete(session, "action_overflow");
          session.actions = session.actions.slice(-200);
        }
      }
      applyRoomLogSnapshot(session, snapshot);
      refreshRoomLogSessionExperience(session, state, roomContext);
      persistRoomLogStorage();
      refreshRoomLogPanelIfVisible();
    }
    function syncRoomLogSessionState(state) {
      if (!state?.characterLabyrinth) {
        if (activeRoomLogSession) finalizeActiveRoomLogSession({ forceIncompleteReason: "left_labyrinth", completed: false });
        return;
      }
      const combatCtx = getCurrentRoomContext(state, LABYRINTH_COMBAT_ROOM_TYPE);
      if (combatCtx && Array.isArray(state.labyrinthBattleMonsters) && state.labyrinthBattleMonsters.length > 0) {
        ensureRoomLogSession(state, combatCtx, null);
        return;
      }
      if (!activeRoomLogSession) return;
      if (activeRoomLogSession.mode === "combat") {
        finalizeActiveRoomLogSession({ completed: true });
        return;
      }
      const skillCtx = getCurrentRoomContext(state, LABYRINTH_SKILLING_ROOM_TYPE);
      if (!skillCtx || !state.labyrinthRoomProgress) {
        finalizeActiveRoomLogSession();
        return;
      }
      const snapshot = buildRoomLogSnapshot(state.labyrinthRoomProgress);
      if (!snapshot) return;
      const key = [getRoomLogRunKey(state), skillCtx.roomKey, skillCtx.skillHrid, snapshot.isEnhancing ? "enhancing" : "skilling"].join("|");
      if (activeRoomLogSession.sessionKey !== key) {
        finalizeActiveRoomLogSession({ forceIncompleteReason: "room_switch" });
        return;
      }
      applyRoomLogSnapshot(activeRoomLogSession, snapshot);
      refreshRoomLogSessionExperience(activeRoomLogSession, state, skillCtx);
    }
    function initializeRoomLogState() {
      let loaded = { sessions: [], active: null };
      try {
        const parsed = JSON.parse(localStorage.getItem(ROOM_LOG_STORAGE_KEY) || "null");
        if (parsed && typeof parsed === "object") {
          loaded = {
            sessions: Array.isArray(parsed.sessions) ? trimRoomLogSessions(parsed.sessions.map(sanitizeRoomLogSession).filter(Boolean)) : [],
            active: sanitizeRoomLogSession(parsed.active)
          };
        }
      } catch (_e) {
      }
      roomLogSessions = loaded.sessions;
      activeRoomLogSession = null;
      if (loaded.active) {
        markRoomLogSessionIncomplete(loaded.active, "reload_recovered");
        loaded.active.completed = false;
        loaded.active.endedAt = Date.now();
        const stored = sanitizeRoomLogSession(loaded.active);
        if (stored) {
          roomLogSessions.unshift(stored);
          roomLogSessions = trimRoomLogSessions(roomLogSessions);
        }
      }
      persistRoomLogStorage();
    }
    function buildSimulatorBridgeLaunchUrl(payload) {
      let baseUrl = resolveCombatSimUrls(getInitClientData()).baseUrl;
      try {
        const raw = String(localStorage.getItem(SIMULATOR_BRIDGE_URL_STORAGE_KEY) || "").trim();
        if (raw) {
          const parsed = new URL(raw, window.location.href);
          if (/^https?:$/i.test(parsed.protocol)) baseUrl = parsed.toString();
        }
      } catch (_e) {
      }
      const url = new URL(baseUrl, window.location.href);
      url.hash = `mwiLabBridge=${encodeURIComponent(JSON.stringify(payload || {}))}`;
      return url.toString();
    }
    function normalizeCombatSimTrials(value) {
      const n = Math.floor(Number(value));
      if (!Number.isFinite(n)) return DEFAULT_COMBAT_SIM_TRIALS;
      return Math.min(MAX_COMBAT_SIM_TRIALS, Math.max(MIN_COMBAT_SIM_TRIALS, n));
    }
    function normalizeAutomationTargetWinRate(value) {
      let n = Number(value);
      if (!Number.isFinite(n)) return DEFAULT_AUTOMATION_TARGET_WIN_RATE;
      if (n >= 0 && n <= 1) n *= 100;
      return Math.round(Math.min(100, Math.max(0, n)) * 10) / 10;
    }
    function readNumSetting(key, fallback, normalize) {
      try {
        const raw = String(localStorage.getItem(key) ?? "").trim();
        return raw ? normalize(raw) : fallback;
      } catch (_e) {
        return fallback;
      }
    }
    function writeNumSetting(key, value, normalize) {
      const norm = normalize(value);
      try {
        localStorage.setItem(key, String(norm));
      } catch (_e) {
      }
      return norm;
    }
    const loadCombatSimTrialsSetting = () => readNumSetting(COMBAT_SIM_TRIALS_STORAGE_KEY, DEFAULT_COMBAT_SIM_TRIALS, normalizeCombatSimTrials);
    const saveCombatSimTrialsSetting = (v) => writeNumSetting(COMBAT_SIM_TRIALS_STORAGE_KEY, Number(v), normalizeCombatSimTrials);
    const loadAutomationCombatSimTrialsSetting = () => readNumSetting(AUTOMATION_COMBAT_SIM_TRIALS_STORAGE_KEY, DEFAULT_AUTOMATION_COMBAT_SIM_TRIALS, normalizeCombatSimTrials);
    const saveAutomationCombatSimTrialsSetting = (v) => writeNumSetting(AUTOMATION_COMBAT_SIM_TRIALS_STORAGE_KEY, Number(v), normalizeCombatSimTrials);
    const loadAutomationTargetWinRateSetting = () => readNumSetting(AUTOMATION_TARGET_WIN_RATE_STORAGE_KEY, DEFAULT_AUTOMATION_TARGET_WIN_RATE, normalizeAutomationTargetWinRate);
    const saveAutomationTargetWinRateSetting = (v) => writeNumSetting(AUTOMATION_TARGET_WIN_RATE_STORAGE_KEY, v, normalizeAutomationTargetWinRate);
    function isLikelyGameState(state) {
      return Boolean(state && typeof state === "object" && (Object.hasOwn(state, "characterLabyrinth") || Object.hasOwn(state, "combatUnit") || Object.hasOwn(state, "gameConn")));
    }
    let cachedFiberKey2 = null;
    function findFiber(elNode) {
      if (!elNode) return null;
      if (cachedFiberKey2 && elNode[cachedFiberKey2]) return elNode[cachedFiberKey2];
      const k = Reflect.ownKeys(elNode).find(
        (key) => typeof key === "string" && (key.startsWith("__reactFiber$") || key.startsWith("__reactInternalInstance$"))
      );
      if (k) {
        cachedFiberKey2 = k;
        return elNode[k];
      }
      return null;
    }
    function getGameState() {
      if (!cachedGamePageEl || !cachedGamePageEl.isConnected) {
        cachedGamePageEl = document.querySelector('[class^="GamePage"]');
      }
      const direct = findFiber(cachedGamePageEl)?.return?.stateNode?.state || null;
      if (isLikelyGameState(direct)) return direct;
      let rootContainer = document.getElementById("root")?._reactRootContainer || null;
      if (!rootContainer) {
        const fb = Array.from(document.querySelectorAll("div")).find((n) => Object.hasOwn(n, "_reactRootContainer"));
        rootContainer = fb?._reactRootContainer || null;
      }
      const rootFiber = rootContainer?.current || null;
      if (!rootFiber) return null;
      const queue = [rootFiber];
      const visited = /* @__PURE__ */ new Set();
      for (let steps = 0; queue.length > 0 && steps < 2e4; ) {
        const f = queue.shift();
        if (!f || typeof f !== "object" || visited.has(f)) continue;
        visited.add(f);
        steps++;
        if (isLikelyGameState(f.stateNode?.state)) return f.stateNode.state;
        if (f.child) queue.push(f.child);
        if (f.sibling) queue.push(f.sibling);
      }
      return null;
    }
    function getInitClientData() {
      const raw = localStorage.getItem("initClientData");
      if (!raw) return null;
      if (cachedInitClientData && cachedInitClientDataRaw === raw) return cachedInitClientData;
      const preloaded = adapters.getClientData?.();
      if (preloaded && typeof preloaded === "object") {
        cachedInitClientData = preloaded;
        cachedInitClientDataRaw = raw;
        return cachedInitClientData;
      }
      const parseDecompressed = () => {
        const d = adapters.decompressFromUTF16(raw);
        return d ? JSON.parse(d) : null;
      };
      for (const parse of [() => JSON.parse(raw), parseDecompressed]) {
        try {
          const parsed = parse();
          if (parsed && typeof parsed === "object") {
            cachedInitClientData = parsed;
            cachedInitClientDataRaw = raw;
            return cachedInitClientData;
          }
        } catch (_e) {
        }
      }
      console.error("[Lab Clear Rate] Failed to parse initClientData with all parsers.");
      return null;
    }
    function getContainerValue(container, key) {
      if (!container || key === void 0 || key === null) return void 0;
      return container instanceof Map ? container.get(key) : container[key];
    }
    function getContainerEntries(container) {
      if (!container) return [];
      if (container instanceof Map) return Array.from(container.entries());
      return typeof container === "object" ? Object.entries(container) : [];
    }
    function deepCloneJson(value) {
      if (value === null || value === void 0) return value;
      if (typeof structuredClone === "function") return structuredClone(value);
      try {
        return JSON.parse(JSON.stringify(value));
      } catch (_e) {
        return value;
      }
    }
    function stableStringify(value) {
      if (value === null || value === void 0) return String(value);
      if (typeof value !== "object") return JSON.stringify(value);
      if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
      if (value instanceof Map) {
        return stableStringify(Array.from(value.entries()).sort((a, b) => String(a[0]).localeCompare(String(b[0]))));
      }
      return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(",")}}`;
    }
    function hashString(text) {
      const s = String(text || "");
      let hash = 2166136261;
      for (let i = 0; i < s.length; i++) {
        hash ^= s.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(36);
    }
    function normalizeTriggerList(rawList) {
      if (!Array.isArray(rawList)) return [];
      return rawList.map((tr) => ({
        dependencyHrid: String(tr?.dependencyHrid || ""),
        conditionHrid: String(tr?.conditionHrid || ""),
        comparatorHrid: String(tr?.comparatorHrid || ""),
        value: finiteNumber(tr?.value)
      })).filter((tr) => tr.dependencyHrid && tr.conditionHrid && tr.comparatorHrid);
    }
    function skillHridToSkillId(skillHrid) {
      return typeof skillHrid === "string" && skillHrid ? skillHrid.split("/").pop() || "" : "";
    }
    function skillIdToActionTypeHrid(skillId) {
      return skillId ? `/action_types/${skillId}` : "";
    }
    function isDoubleProgressBuffApplicable(skillId, buffTypeHrid) {
      if (buffTypeHrid === "/buff_types/gathering") return skillId === "milking" || skillId === "foraging" || skillId === "woodcutting";
      if (buffTypeHrid === "/buff_types/gourmet") return skillId === "cooking" || skillId === "brewing";
      return false;
    }
    function getBuffAmount(buff) {
      if (!buff) return 0;
      return finiteNumber(buff.flatBoost) + finiteNumber(buff.flatBoostLevelBonus) + finiteNumber(buff.ratioBoost) + finiteNumber(buff.ratioBoostLevelBonus);
    }
    const SKILLING_METRIC_KEYS = [
      "skillLevelBonus",
      "efficiencyBonus",
      "actionSpeedBonus",
      "successBonus",
      "experienceBonus",
      "genericExperienceBonus",
      "skillingExperienceBonus",
      "skillExperienceBonus",
      "crateDoubleProgressBonus",
      "gatheringBonus"
    ];
    const LAB_UPGRADE_SKILLING_MAP = [
      ["/labyrinth_upgrades/skill_action_speed", "actionSpeedBonus", 0.01],
      ["/labyrinth_upgrades/skilling_efficiency", "efficiencyBonus", 0.01],
      ["/labyrinth_upgrades/skilling_success", "successBonus", 5e-3],
      ["/labyrinth_upgrades/skilling_double_progress", "crateDoubleProgressBonus", 0.01]
    ];
    function createEmptySkillingMetrics() {
      const m = {};
      for (const k of SKILLING_METRIC_KEYS) m[k] = 0;
      return m;
    }
    function cloneSkillingMetrics(metrics) {
      const m = {};
      for (const k of SKILLING_METRIC_KEYS) m[k] = finiteNumber(metrics?.[k]);
      return m;
    }
    function mergeSkillingMetrics(target, source, sign = 1) {
      if (!target || !source) return target;
      for (const k of SKILLING_METRIC_KEYS) target[k] += sign * finiteNumber(source[k]);
      return target;
    }
    function addSkillingMetrics(target, source) {
      return mergeSkillingMetrics(target, source, 1);
    }
    function subtractSkillingMetrics(target, source) {
      return mergeSkillingMetrics(target, source, -1);
    }
    function buildLabyrinthUpgradeSkillingMetrics(levels) {
      const m = createEmptySkillingMetrics();
      for (const [key, field, step] of LAB_UPGRADE_SKILLING_MAP) {
        m[field] += getLabyrinthUpgradeLevel(levels, key) * step;
      }
      return m;
    }
    function getLabyrinthUpgradeExperienceBonus(levels) {
      return getLabyrinthUpgradeLevel(levels, "/labyrinth_upgrades/labyrinth_experience") * 0.01;
    }
    function getSkillingBuffMetrics(skillId, buffs) {
      return evaluateSkillingBuffMetrics(skillId, buffs);
    }
    function getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, stateKey) {
      const buffs = state?.[stateKey]?.[actionTypeHrid];
      return getSkillingBuffMetrics(skillId, Array.isArray(buffs) ? buffs : []);
    }
    function getSkillingGlobalMetrics(state, skillId, actionTypeHrid, options = {}) {
      const includePersonal = options?.includePersonalBuffs !== false;
      const equipmentMetrics = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "equipmentActionTypeBuffsDict");
      const talismanMetrics = getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "talismanActionTypeBuffsDict");
      if (!Array.isArray(state?.skillingActionTypeBuffsDict?.[actionTypeHrid])) {
        const globalMetrics2 = createEmptySkillingMetrics();
        const keys = [
          ...includePersonal ? ["personalActionTypeBuffsDict"] : [],
          "communityActionTypeBuffsDict",
          "houseActionTypeBuffsDict",
          "achievementActionTypeBuffsDict",
          "mooPassActionTypeBuffsDict"
        ];
        for (const k of keys) addSkillingMetrics(globalMetrics2, getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, k));
        return { equipmentMetrics, talismanMetrics, globalMetrics: globalMetrics2 };
      }
      const globalMetrics = cloneSkillingMetrics(getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "skillingActionTypeBuffsDict"));
      subtractSkillingMetrics(globalMetrics, equipmentMetrics);
      subtractSkillingMetrics(globalMetrics, talismanMetrics);
      subtractSkillingMetrics(globalMetrics, getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "consumableActionTypeBuffsDict"));
      if (!includePersonal) {
        subtractSkillingMetrics(globalMetrics, getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "personalActionTypeBuffsDict"));
      }
      return { equipmentMetrics, talismanMetrics, globalMetrics };
    }
    function buildLoanSealEffectCatalog(state, initClientData = null) {
      const itemDetails = state?.itemDetailDict || initClientData?.itemDetailMap || {};
      const buffTypeDetails = state?.buffTypeDetailDict || initClientData?.buffTypeDetailMap || {};
      const itemCountByHrid = /* @__PURE__ */ new Map();
      const itemMap = state?.characterItemMap;
      const items = itemMap instanceof Map ? Array.from(itemMap.values()) : itemMap && typeof itemMap === "object" ? Object.values(itemMap) : [];
      for (const item of items) {
        const hrid = String(item?.itemHrid || item?.hrid || "");
        if (!hrid.startsWith("/items/seal_of_")) continue;
        itemCountByHrid.set(hrid, (itemCountByHrid.get(hrid) || 0) + nonNegInt(item?.count ?? item?.quantity ?? item?.amount));
      }
      const activeByHrid = /* @__PURE__ */ new Map();
      for (const b of Array.isArray(state?.characterBuffs) ? state.characterBuffs : []) {
        const hrid = String(b?.hrid || "");
        if (hrid.startsWith("/personal_buff_types/")) activeByHrid.set(hrid, b);
      }
      return LABYRINTH_LOAN_SEAL_EFFECTS.map((effect) => {
        const itemHrid = String(effect.itemHrid || "");
        const tail2 = itemHrid.split("/").pop() || "";
        const personalBuffHrid = tail2.startsWith("seal_of_") ? `/personal_buff_types/${tail2.slice(8)}` : "";
        const itemDetail = getContainerValue(itemDetails, itemHrid) || null;
        const buffDetail = effect.buffTypeHrid ? getContainerValue(buffTypeDetails, effect.buffTypeHrid) : null;
        const activeBuff = personalBuffHrid ? activeByHrid.get(personalBuffHrid) || null : null;
        const rawName = (isChineseUi() ? SEAL_ZH_BY_TAIL[tail2] : "") || itemDetail?.name || buffDetail?.name || tail2 || itemHrid;
        const displayName = String(rawName || "").trim().replace(/^卷轴[·.．]/, "");
        const amount = Math.max(0, finiteNumber(effect.amount));
        return {
          itemHrid,
          displayName,
          sortIndex: nonNegInt(itemDetail?.sortIndex, 9999),
          quantity: nonNegInt(itemCountByHrid.get(itemHrid), 0),
          buffTypeHrid: String(effect.buffTypeHrid || ""),
          amount,
          boostMode: effect.boostMode === "ratio" ? "ratio" : "flat",
          isCombat: effect.isCombat === true,
          personalBuffHrid,
          isActive: Boolean(activeBuff),
          activeBuff,
          canApply: Boolean(effect.buffTypeHrid) && amount > 0,
          labelText: `${displayName} (+${formatTrimNumber(amount * 100, 1)}%)`
        };
      }).sort((a, b) => a.sortIndex - b.sortIndex || a.displayName.localeCompare(b.displayName));
    }
    function buildLoanSimulationOptions(state, catalog, selectedItemHrids) {
      if (!Array.isArray(catalog) || !catalog.length || !Array.isArray(selectedItemHrids) || !selectedItemHrids.length) return null;
      const selectedSet = new Set(selectedItemHrids.map(String));
      const selectedEffects = catalog.filter((e) => selectedSet.has(e.itemHrid) && !e.isActive && e.canApply);
      if (!selectedEffects.length) return null;
      const src = state?.personalActionTypeBuffsDict || state?.skillingActionTypeBuffsDict || {};
      const actionTypes = Object.keys(src).filter((k) => k.startsWith("/action_types/") && k !== "/action_types/combat" && k !== "/action_types/labyrinth" && k !== "/action_types/special").sort();
      const skillingTypes = actionTypes.length ? actionTypes : LABYRINTH_AUTOMATION_SKILL_ROOM_TYPES.map((e) => `/action_types/${e.key}`);
      const loanPersonalActionTypeBuffsDict = {};
      selectedEffects.forEach((effect, idx) => {
        if (effect.isCombat || !effect.buffTypeHrid || effect.amount <= 0) return;
        const useRatio = effect.boostMode === "ratio";
        const entry = {
          uniqueHrid: `/buff_uniques/loan_seal_${effect.itemHrid.split("/").pop() || idx}`,
          typeHrid: effect.buffTypeHrid,
          ratioBoost: useRatio ? effect.amount : 0,
          ratioBoostLevelBonus: 0,
          flatBoost: useRatio ? 0 : effect.amount,
          flatBoostLevelBonus: 0,
          startTime: "0001-01-01T00:00:00Z",
          duration: 0
        };
        for (const at of skillingTypes) {
          (loanPersonalActionTypeBuffsDict[at] ||= []).push({ ...entry });
        }
      });
      return {
        loanPersonalActionTypeBuffsDict,
        selectedSealItemHrids: selectedEffects.map((e) => e.itemHrid).filter(Boolean),
        selectedEffects
      };
    }
    function getSkillLevel(skillMap, skillHrid) {
      return Number(getContainerValue(skillMap, skillHrid)?.level || 0);
    }
    function getCrateBuffs(initClientData, itemHrid) {
      const buffs = initClientData && itemHrid ? initClientData.labyrinthCrateDetailMap?.[itemHrid] : null;
      return Array.isArray(buffs) ? buffs : [];
    }
    function normalizeCombatBuffEntry(buff) {
      if (!buff?.typeHrid) return null;
      return {
        uniqueHrid: String(buff.uniqueHrid || ""),
        typeHrid: String(buff.typeHrid),
        ratioBoost: finiteNumber(buff.ratioBoost),
        ratioBoostLevelBonus: finiteNumber(buff.ratioBoostLevelBonus),
        flatBoost: finiteNumber(buff.flatBoost),
        flatBoostLevelBonus: finiteNumber(buff.flatBoostLevelBonus),
        startTime: String(buff.startTime || "0001-01-01T00:00:00Z"),
        duration: Math.max(0, finiteNumber(buff.duration))
      };
    }
    function buildLabyrinthCombatBuffs(levels) {
      const defs = [
        ["/labyrinth_upgrades/combat_damage", "combat_damage", "/buff_types/damage", "ratioBoost"],
        ["/labyrinth_upgrades/attack_speed", "attack_speed", "/buff_types/attack_speed", "ratioBoost"],
        ["/labyrinth_upgrades/cast_speed", "cast_speed", "/buff_types/cast_speed", "flatBoost"],
        ["/labyrinth_upgrades/critical_rate", "critical_rate", "/buff_types/critical_rate", "flatBoost"]
      ];
      const buffs = [];
      for (const [upgKey, uqKey, typeHrid, valKey] of defs) {
        const lv = getLabyrinthUpgradeLevel(levels, upgKey);
        if (lv > 0) {
          buffs.push(normalizeCombatBuffEntry({ uniqueHrid: `/buff_uniques/labyrinth_upgrade_${uqKey}`, typeHrid, [valKey]: lv * 0.01 }));
        }
      }
      return buffs;
    }
    function getLabyrinthCrateSelection(state) {
      const lab = state?.characterLabyrinth || {};
      const set = state?.characterSetting || {};
      const runActive = Boolean(state?.characterLabyrinth && (Array.isArray(lab.roomData) && lab.roomData.length > 0 || parseLabyrinthPathData(lab.pathData).length > 0 || state.labyrinthRoomProgress || Array.isArray(state.labyrinthBattleMonsters) && state.labyrinthBattleMonsters.length > 0));
      const hasSettingKeys = ["labyrinthTeaCrateHrid", "labyrinthCoffeeCrateHrid", "labyrinthFoodCrateHrid"].some((k) => Object.hasOwn(set, k));
      if (!runActive && hasSettingKeys) {
        return {
          teaCrateItemHrid: String(set.labyrinthTeaCrateHrid || ""),
          coffeeCrateItemHrid: String(set.labyrinthCoffeeCrateHrid || ""),
          foodCrateItemHrid: String(set.labyrinthFoodCrateHrid || ""),
          source: "setting"
        };
      }
      return {
        teaCrateItemHrid: String(lab.teaCrateItemHrid || ""),
        coffeeCrateItemHrid: String(lab.coffeeCrateItemHrid || ""),
        foodCrateItemHrid: String(lab.foodCrateItemHrid || ""),
        source: "labyrinth"
      };
    }
    function getCombatCrateBuffs(state, initClientData) {
      const sel = getLabyrinthCrateSelection(state);
      const hrids = [sel.coffeeCrateItemHrid, sel.foodCrateItemHrid].filter(Boolean);
      if (!hrids.length && sel.teaCrateItemHrid && (sel.teaCrateItemHrid.includes("coffee_crate") || sel.teaCrateItemHrid.includes("food_crate"))) {
        hrids.push(sel.teaCrateItemHrid);
      }
      const combatBuffs = [];
      const seen = /* @__PURE__ */ new Set();
      for (const itemHrid of hrids) {
        for (const raw of getCrateBuffs(initClientData, itemHrid)) {
          const b = normalizeCombatBuffEntry(raw);
          if (!b) continue;
          const k = [b.typeHrid, b.ratioBoost, b.ratioBoostLevelBonus, b.flatBoost, b.flatBoostLevelBonus, b.duration].join("|");
          if (!seen.has(k)) {
            seen.add(k);
            combatBuffs.push(b);
          }
        }
      }
      return { ...sel, combatCrateItemHrids: hrids, combatCrateSignature: hrids.join("+"), combatBuffs };
    }
    function computeMarkovClearStats({ target, start = 0, attempts, successChance, doubleChance, failDelta = 0 }) {
      if (target <= 0) return { clearChance: 1, expectedAttemptsOnClear: 0 };
      if (!Number.isFinite(attempts) || attempts <= 0) return { clearChance: 0, expectedAttemptsOnClear: null };
      const p = clamp01(successChance);
      const d = clamp01(doubleChance);
      if (failDelta === 0 && (p <= 0 || target > attempts * 2)) return { clearChance: 0, expectedAttemptsOnClear: null };
      const q0 = 1 - p;
      const q1 = p * (1 - d);
      const q2 = p * d;
      let dist = new Float64Array(target + 1);
      dist[Math.min(Math.max(0, start), target)] = 1;
      let expNum = 0;
      for (let step = 1; step <= attempts; step++) {
        const next = new Float64Array(target + 1);
        for (let s = 0; s <= target; s++) {
          const prob = dist[s];
          if (prob <= 0) continue;
          if (s === target) {
            next[target] += prob;
            continue;
          }
          next[Math.max(0, s + failDelta)] += prob * q0;
          next[Math.min(target, s + 1)] += prob * q1;
          next[Math.min(target, s + 2)] += prob * q2;
        }
        const gained = next[target] - dist[target];
        if (gained > 0) expNum += step * gained;
        dist = next;
      }
      const clearChance = clamp01(dist[target]);
      return { clearChance, expectedAttemptsOnClear: clearChance > 0 ? expNum / clearChance : null };
    }
    function computeNonEnhancingClearStats({ attempts, successChance, doubleChance, progressPerSuccess, targetProgress }) {
      const eff = getEffectiveSkillingProgressPerSuccess(progressPerSuccess);
      if (!Number.isFinite(targetProgress) || targetProgress <= 0) return { clearChance: 1, expectedAttemptsOnClear: 0 };
      if (!Number.isFinite(eff) || eff <= 0) return { clearChance: 0, expectedAttemptsOnClear: null };
      const neededUnits = Math.ceil(targetProgress / eff - 1e-9);
      return computeMarkovClearStats({ target: neededUnits, start: 0, attempts, successChance, doubleChance, failDelta: 0 });
    }
    function computeEnhancingClearStats({ attempts, successChance, doubleChance, targetLevel, startLevel }) {
      const target = Math.max(0, Math.floor(finiteNumber(targetLevel)));
      const start = Math.max(0, Math.floor(finiteNumber(startLevel)));
      return computeMarkovClearStats({ target, start, attempts, successChance, doubleChance, failDelta: -1 });
    }
    function getBadgeColor(probability) {
      if (probability >= 0.95) return "#1fbf60";
      if (probability >= 0.8) return "#77b82a";
      if (probability >= 0.6) return "#d2ac19";
      if (probability >= 0.4) return "#d27a1f";
      return "#d84b4b";
    }
    function ensureStyle() {
      if (document.getElementById(STYLE_ID3)) return;
      const style = document.createElement("style");
      style.id = STYLE_ID3;
      style.setAttribute("data-mwi-lite", "1");
      style.textContent = `
.mwi-lab-clear-rate-badge {
  position: absolute; right: 1px; bottom: 1px; z-index: 9; max-width: calc(100% - 2px); max-height: 24%;
  padding: 1px 3px; border-radius: 3px; box-sizing: border-box; display: flex; align-items: baseline;
  justify-content: flex-end; gap: 2px; white-space: nowrap; background: rgba(0,0,0,0.35); color: #fff;
  text-shadow: 0 1px 1px rgba(0,0,0,0.55); pointer-events: none; user-select: none;
}
.mwi-lab-clear-rate-badge__chance { font-size: 9px; font-weight: 700; line-height: 1; flex: 0 0 auto; }
.mwi-lab-clear-rate-badge__eta { font-size: 8px; font-weight: 600; line-height: 1; opacity: 0.95; flex: 0 0 auto; }
.mwi-lab-live-action-rate {
  display: inline-block; margin-left: 6px; font-size: 0.875rem; font-weight: 500;
  line-height: 1.2; color: #ffffff; white-space: nowrap; text-shadow: 0 1px 1px rgba(0,0,0,0.35);
}
.mwi-lab-clear-rate-control {
  position: relative; z-index: 2; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 4px;
  width: min(372px, calc(100vw - 16px)); box-sizing: border-box; padding: 3px 6px; border-radius: 6px;
  background: rgba(0,0,0,0.62); color: var(--mwi-px-text, #f0f4ff); box-shadow: 0 2px 8px rgba(0,0,0,0.28);
  user-select: none; overflow: visible;
}
.mwi-lab-clear-rate-control--inline { margin-left: auto; flex: 0 0 auto; }
.mwi-lab-clear-rate-control--block { margin: 0 0 8px 0; }
.mwi-lab-clear-rate-control__button, .mwi-lab-clear-rate-control__loan-toggle, .mwi-lab-clear-rate-control__log-toggle,
.mwi-lab-auto-estimate-control__button, .mwi-lab-clear-rate-control__loan-calc {
  width: auto; padding: 0 10px; height: 18px; border: 0; border-radius: 5px; background: #3a88ff; color: #fff;
  font-size: 11px; font-weight: 700; line-height: 1; white-space: nowrap; cursor: pointer; flex: 0 0 auto;
}
.mwi-lab-clear-rate-control__button { min-width: 96px; }
.mwi-lab-clear-rate-control__loan-toggle { min-width: 74px; background: rgba(84,126,224,0.95); margin-left: auto; }
.mwi-lab-clear-rate-control__log-toggle { min-width: 54px; background: rgba(77,151,255,0.95); }
.mwi-lab-clear-rate-control__loan-calc { margin-top: 8px; width: 100%; height: 22px; }
.mwi-lab-auto-estimate-control__button { min-width: 74px; height: 24px; }
.mwi-lab-auto-estimate-control__recommend-button { min-width: 88px; }
.mwi-lab-clear-rate-control__button:disabled, .mwi-lab-clear-rate-control__loan-toggle:disabled, .mwi-lab-clear-rate-control__log-toggle:disabled,
.mwi-lab-clear-rate-control__settings-input:disabled, .mwi-lab-auto-estimate-control__button:disabled { opacity: 0.75; cursor: wait; }
.mwi-lab-clear-rate-control__loan-calc:disabled { opacity: 0.72; cursor: not-allowed; }
.mwi-lab-clear-rate-control__loan-panel, .mwi-lab-room-log-floating, .mwi-lab-clear-rate-preview {
  box-sizing: border-box; border: 1px solid rgba(128,170,255,0.45); border-radius: 6px;
  background: rgba(12,16,24,0.96); color: var(--mwi-px-text, #f2f7ff); box-shadow: 0 8px 20px rgba(0,0,0,0.45);
}
.mwi-lab-clear-rate-control__loan-panel {
  position: absolute; top: 0; left: calc(100% + 8px); width: 250px; max-height: 320px; padding: 8px;
  z-index: 2147483645; pointer-events: auto;
}
.mwi-lab-clear-rate-control__loan-panel[hidden], .mwi-lab-room-log-floating[hidden],
.mwi-lab-clear-rate-control__log-panel__title, .mwi-lab-clear-rate-control__text { display: none !important; }
.mwi-lab-clear-rate-control__loan-panel * { pointer-events: auto; }
.mwi-lab-clear-rate-control__loan-panel__title, .mwi-lab-room-log-floating__title, .mwi-lab-clear-rate-preview__title {
  color: var(--mwi-px-sub, #9ec4ff); font-size: 12px; font-weight: 700;
}
.mwi-lab-clear-rate-control__loan-panel__title { margin-bottom: 6px; }
.mwi-lab-clear-rate-control__loan-list, .mwi-lab-clear-rate-control__log-list {
  overflow-y: auto; overflow-x: hidden; display: flex; flex-direction: column; padding-right: 2px;
}
.mwi-lab-clear-rate-control__loan-list { max-height: 230px; gap: 4px; }
.mwi-lab-clear-rate-control__loan-item { display: grid; grid-template-columns: auto 1fr auto; gap: 6px; align-items: center; font-size: 11px; line-height: 1.2; }
.mwi-lab-clear-rate-control__loan-item input[type="checkbox"] { margin: 0; }
.mwi-lab-clear-rate-control__loan-item__name, .mwi-lab-room-log-floating__title { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mwi-lab-clear-rate-control__loan-item-status { font-size: 10px; opacity: 0.85; white-space: nowrap; }
.mwi-lab-clear-rate-control__loan-item-status--warn { color: #ff7b7b; opacity: 1; font-weight: 700; }
.mwi-lab-room-log-floating {
  position: fixed; top: 92px; right: 14px; width: 340px; max-height: min(62vh, 470px);
  border-radius: 8px; background: rgba(10,14,22,0.97); z-index: 2147483646; pointer-events: auto; user-select: none;
}
.mwi-lab-room-log-floating__header {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  padding: 8px 10px 6px; border-bottom: 1px solid rgba(146,182,255,0.24); cursor: move;
}
.mwi-lab-room-log-floating__actions { display: inline-flex; align-items: center; gap: 6px; flex: 0 0 auto; }
.mwi-lab-room-log-floating__clear, .mwi-lab-room-log-floating__close {
  height: 18px; border: 0; border-radius: 4px; background: rgba(255,255,255,0.12); color: #fff; line-height: 1; cursor: pointer;
}
.mwi-lab-room-log-floating__clear { min-width: 40px; font-size: 10px; padding: 0 6px; }
.mwi-lab-room-log-floating__clear:hover { background: rgba(255,181,94,0.45); }
.mwi-lab-room-log-floating__close { width: 18px; font-size: 13px; flex: 0 0 auto; }
.mwi-lab-room-log-floating__close:hover { background: rgba(255,108,108,0.45); }
.mwi-lab-clear-rate-control__log-panel { display: flex; flex-direction: column; gap: 6px; box-sizing: border-box; padding: 8px; }
.mwi-lab-clear-rate-control__log-list { max-height: calc(min(62vh, 470px) - 60px); gap: 6px; }
.mwi-lab-clear-rate-control__log-item {
  border: 1px solid rgba(146,182,255,0.25); border-radius: 5px; background: rgba(22,31,45,0.92);
  padding: 6px 7px; font-size: 11px; line-height: 1.25;
}
.mwi-lab-clear-rate-control__log-item__header { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; font-weight: 700; color: #eef6ff; }
.mwi-lab-clear-rate-control__log-item__time { opacity: 0.85; font-weight: 600; }
.mwi-lab-clear-rate-control__log-meta { font-size: 10px; color: rgba(221,232,255,0.9); margin-bottom: 4px; }
.mwi-lab-clear-rate-control__log-incomplete {
  display: inline-flex; align-items: center; border-radius: 999px; padding: 0 6px;
  background: rgba(244,124,71,0.22); color: #ffba92; font-size: 10px; font-weight: 700; line-height: 1.4;
}
.mwi-lab-clear-rate-control__log-item__actions { display: flex; align-items: center; flex-wrap: wrap; gap: 2px; }
.mwi-lab-clear-rate-control__log-item__sep { opacity: 0.65; }
.mwi-lab-clear-rate-control__log-action { font-weight: 700; }
.mwi-lab-clear-rate-control__log-action--success { color: #3ddc84; }
.mwi-lab-clear-rate-control__log-action--fail { color: #ff6464; }
.mwi-lab-clear-rate-control__log-action--double {
  color: #ffcf5c;
  background-image: linear-gradient(90deg,#ff5e7e 0%,#ffb55e 24%,#ffe45e 42%,#63e67c 60%,#59c8ff 78%,#d78bff 100%);
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.mwi-lab-clear-rate-control__log-action--unknown { color: #9ab0d8; }
.mwi-lab-clear-rate-control__settings { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; }
.mwi-lab-clear-rate-control__settings-label { font-size: 10px; line-height: 1; opacity: 0.92; }
.mwi-lab-clear-rate-control__settings-input, .mwi-lab-auto-estimate-control__trials-input,
.mwi-lab-auto-estimate-control__target-rate-input {
  height: 22px; box-sizing: border-box; border: 1px solid rgba(150,190,255,0.45); border-radius: 4px;
  background: rgba(20,28,42,0.9); color: #fff; font-size: 11px; font-weight: 700; text-align: center; outline: none;
}
.mwi-lab-clear-rate-control__settings-input { width: 46px; height: 18px; }
.mwi-lab-auto-estimate-control__trials-input { width: 68px; }
.mwi-lab-auto-estimate-control__target-rate-input { width: 64px; }
.mwi-lab-clear-rate-control__progress { flex: 1 1 100%; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.mwi-lab-clear-rate-control__track { width: 100%; height: 5px; border-radius: 999px; background: rgba(255,255,255,0.2); overflow: hidden; }
.mwi-lab-clear-rate-control__bar { width: 0%; height: 100%; background: linear-gradient(90deg,#57d08a 0%,#8ed447 100%); transition: width 0.08s linear; }
.mwi-lab-auto-estimate-control { margin: 6px 0 8px 0; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mwi-lab-auto-estimate-control__settings { display: inline-flex; align-items: center; gap: 6px; }
.mwi-lab-auto-estimate-control__settings-label, .mwi-lab-auto-estimate-control__target-rate-label {
  font-size: 11px; color: rgba(240,244,255,0.92);
}
.mwi-lab-auto-estimate-control__status { font-size: 12px; line-height: 1.2; color: rgba(240,244,255,0.9); }
.mwi-lab-auto-floor-header, .mwi-lab-auto-floor-cell { width: 64px; min-width: 64px; max-width: 64px; white-space: nowrap; text-align: right; }
.mwi-lab-auto-estimate-header, .mwi-lab-auto-estimate-cell { width: 84px; min-width: 84px; max-width: 84px; white-space: nowrap; text-align: right; }
.mwi-lab-auto-recommend-header, .mwi-lab-auto-recommend-cell { width: 96px; min-width: 96px; max-width: 96px; white-space: nowrap; text-align: right; }
.mwi-lab-auto-floor-cell, .mwi-lab-auto-estimate-cell, .mwi-lab-auto-recommend-cell { font-size: 11px; font-weight: 700; padding-right: 6px; color: rgba(240,244,255,0.95); }
.mwi-lab-auto-estimate-cell { color: #fff; font-weight: 600; cursor: default; }
.mwi-lab-auto-estimate-cell__text { color: rgba(240,244,255,0.95); font-weight: 600; }
.mwi-lab-auto-estimate-cell__chance { font-size: 11px; font-weight: 700; }
.mwi-lab-auto-estimate-cell__eta { font-size: 11px; font-weight: 600; opacity: 0.92; }
.mwi-lab-auto-estimate-cell__eta--danger { color: #ff5a5a; opacity: 1; font-weight: 700; }
div[class*="LabyrinthPanel_automationSection"] table[class*="LabyrinthPanel_automationTable"] { width: 100%; max-width: 100%; }
table[class*="LabyrinthPanel_automationTable"] thead th:nth-child(3),
table[class*="LabyrinthPanel_automationTable"] tbody td:nth-child(3) { white-space: nowrap; }
.mwi-lab-clear-rate-preview {
  position: fixed; z-index: 2147483646; min-width: 140px; max-width: 220px; padding: 6px 8px;
  font-size: 11px; line-height: 1.35; pointer-events: none; display: none;
}
.mwi-lab-clear-rate-preview__title { margin-bottom: 4px; font-size: 11px; }
.mwi-lab-clear-rate-preview__row { display: flex; align-items: center; justify-content: space-between; gap: 8px; white-space: nowrap; }
.mwi-lab-clear-rate-preview__label { opacity: 0.78; }
.mwi-lab-clear-rate-preview__value { font-weight: 700; color: #fff; }
`;
      document.head.appendChild(style);
    }
    const STYLE_TEXT_KEY = {
      "/combat_styles/stab": "styleStab",
      "/combat_styles/slash": "styleSlash",
      "/combat_styles/smash": "styleSmash",
      "/combat_styles/ranged": "styleRanged",
      "/combat_styles/magic": "styleMagic"
    };
    const DMG_TEXT_KEY = {
      "/damage_types/water": ["water", "waterResistance"],
      "/damage_types/nature": ["nature", "natureResistance"],
      "/damage_types/fire": ["fire", "fireResistance"],
      "/damage_types/physical": ["physical", "armor"]
    };
    const ROOM_TITLE_KEY = {
      [LABYRINTH_SKILLING_ROOM_TYPE]: "skillingRoomPreview",
      [LABYRINTH_COMBAT_ROOM_TYPE]: "combatRoomPreview",
      [LABYRINTH_TREASURE_ROOM_TYPE]: "treasureRoomPreview",
      [LABYRINTH_DESCEND_ROOM_TYPE]: "floorExitPreview"
    };
    function ensurePreviewTooltip() {
      return document.getElementById(PREVIEW_TOOLTIP_ID) || document.body.appendChild(el("div", { id: PREVIEW_TOOLTIP_ID, className: TIP_CLS }));
    }
    function hidePreviewTooltip() {
      const tt = document.getElementById(PREVIEW_TOOLTIP_ID);
      if (!tt) return;
      tt.style.display = "none";
      tt.style.left = "-9999px";
      tt.style.top = "-9999px";
      tt.textContent = "";
    }
    const formatPreviewPercent = (v) => `${(clamp01(v) * 100).toFixed(1)}%`;
    const formatPreviewDeltaPercent = (v, d = 2) => Number.isFinite(v) ? `+${(Math.max(0, finiteNumber(v)) * 100).toFixed(nonNegInt(d, 2))}%` : "--";
    const getEffectiveSkillingProgressPerSuccess = (wp) => nonNegInt(wp);
    function computeEfficiencyDeltaForOneLessProgressUnit(targetProgress, effLevel, curEff, neededUnits) {
      const units = Math.floor(finiteNumber(neededUnits));
      if (!(targetProgress > 0) || !(effLevel > 0) || units <= 1) return null;
      const req = Math.ceil(targetProgress / (units - 1) - 1e-9) / effLevel - 1;
      return Number.isFinite(req) ? Math.max(0, req - finiteNumber(curEff)) : null;
    }
    function computeActionSpeedDeltaForOneMoreAttempt(baseSec, curSpeed, attempts) {
      if (!(baseSec > 0)) return null;
      const req = baseSec * (nonNegInt(attempts) + 1) / ROOM_DURATION_SECONDS - 1;
      return Number.isFinite(req) ? Math.max(0, req - finiteNumber(curSpeed)) : null;
    }
    function createRoomRewardPreview(state, room) {
      const rt = String(room?.roomType || "");
      const floor = Math.max(1, Math.floor(finiteNumber(state?.characterLabyrinth?.currentFloor, 1)));
      const fmt = (v) => formatTrimNumber(v, 2);
      let rows;
      if (rt === LABYRINTH_COMBAT_ROOM_TYPE || rt === LABYRINTH_SKILLING_ROOM_TYPE) {
        rows = [
          { label: t("tokenExpected"), value: fmt(Math.min(floor * 0.05, 0.5)) },
          { label: t(rt === LABYRINTH_SKILLING_ROOM_TYPE ? "skillingBoxExpected" : "combatBoxExpected"), value: fmt(Math.min(floor * 0.01, 0.1)) }
        ];
      } else if (rt === LABYRINTH_TREASURE_ROOM_TYPE) {
        const box = fmt(Math.min(floor * 0.05, 0.5));
        rows = [
          { label: t("tokenExpected"), value: fmt(Math.min(floor, 10)) },
          { label: t("skillingBoxExpected"), value: box },
          { label: t("combatBoxExpected"), value: box }
        ];
      } else if (rt === LABYRINTH_DESCEND_ROOM_TYPE) {
        const exitRewards = computeFloorExitRewards(floor);
        const box = fmt(exitRewards.skillingBoxes);
        rows = [
          { label: t("tokenExpected"), value: fmt(exitRewards.tokens) },
          { label: t("skillingBoxExpected"), value: box },
          { label: t("combatBoxExpected"), value: box },
          { label: t("refiningChestExpected"), value: fmt(exitRewards.refiningChests) }
        ];
      } else {
        return null;
      }
      return { floor, rows };
    }
    function buildRewardOnlyPreview(state, room) {
      const rewardPreview = createRoomRewardPreview(state, room);
      return rewardPreview ? { type: "reward-only", title: t(ROOM_TITLE_KEY[room?.roomType] || "roomPreview"), rewardPreview } : null;
    }
    function appendPreviewRow(tooltip, label, value) {
      tooltip.appendChild(el(
        "div",
        { className: `${TIP_CLS}__row` },
        el("span", { className: `${TIP_CLS}__label`, textContent: label }),
        el("span", { className: `${TIP_CLS}__value`, textContent: value })
      ));
    }
    function renderTooltipWithRows(titleText, rows, rewardPreview) {
      const tt = ensurePreviewTooltip();
      tt.textContent = "";
      tt.appendChild(el("div", { className: `${TIP_CLS}__title`, textContent: titleText }));
      for (const [label, value] of rows) appendPreviewRow(tt, String(label), String(value ?? "--"));
      for (const r of rewardPreview?.rows || []) {
        if (r?.label) appendPreviewRow(tt, String(r.label), String(r.value ?? "--"));
      }
      return tt;
    }
    function deriveCombatFailureReasonFromCounts(totalFailures, failedByTimeout, failedByDeath) {
      if (nonNegInt(totalFailures) <= 0) return "";
      return nonNegInt(failedByDeath) > nonNegInt(failedByTimeout) ? t("failureDefense") : t("failureDamage");
    }
    function renderCellPreviewTooltip(preview) {
      if (preview?.type === "reward-only") {
        return renderTooltipWithRows(String(preview.title || t("roomPreview")), [], preview.rewardPreview);
      }
      if (preview?.type === "combat") {
        const rows2 = [
          [t("combatStyle"), preview.styleLabel || "--"],
          [t("damageType"), preview.damageTypeLabel || "--"],
          [t("attackInterval"), `${finiteNumber(preview.attackIntervalSeconds).toFixed(2)}s`],
          [t("castSpeed"), `${Math.round(finiteNumber(preview.totalCastSpeed) * 100)}%`],
          [preview.styleAccuracyLabel || t("accuracyDefault"), `${Math.round(finiteNumber(preview.styleAccuracy))}`],
          [preview.styleDamageLabel || t("damageDefault"), `${Math.round(finiteNumber(preview.styleDamage))}`],
          [t("maxHp"), `${Math.round(finiteNumber(preview.maxHitpoints))}`],
          [preview.targetEvasionLabel || t("evasionDefault"), `${Math.round(finiteNumber(preview.targetEvasionRating))}`],
          [preview.targetMitigationLabel || t("mitigationDefault"), `${Math.round(finiteNumber(preview.targetMitigationValue))}`],
          ...Array.isArray(preview.abilities) ? preview.abilities.map((ab) => [`Lv.${Math.max(1, nonNegInt(ab.level, 1))}`, ab.name || "--"]) : []
        ];
        const tt = renderTooltipWithRows(String(preview.monsterName || "--"), rows2, preview.rewardPreview);
        appendPreviewRow(tt, t("operation"), t("rightClickOpenSimulator"));
        if (preview.failureReason) appendPreviewRow(tt, t("failureReason"), String(preview.failureReason));
        return tt;
      }
      const isEnh = preview.type === "enhancing";
      const fmtOptPct = (v, fb = "--") => Number.isFinite(v) ? formatPreviewPercent(v) : fb;
      const workRaw = finiteNumber(preview.workPower);
      const workEff = getEffectiveSkillingProgressPerSuccess(preview.effectiveProgressPerSuccess ?? workRaw);
      const workText = Math.abs(workRaw - workEff) < 1e-9 ? workRaw.toFixed(2) : `${workRaw.toFixed(2)} -> ${workEff}`;
      const expPerHr = `${(Math.max(0, finiteNumber(preview.experiencePerHour)) / 1e3).toFixed(1)}K`;
      const rows = [
        isEnh ? [t("targetEnhancement"), `+${nonNegInt(preview.targetLevel)}`] : [t("workPower"), workText],
        [t("successRate"), formatPreviewPercent(preview.successChance)],
        [t("doubleProgress"), formatPreviewPercent(preview.doubleChance)],
        [t("twoMinuteActions"), `${nonNegInt(preview.attempts)}`],
        [t("actionDuration"), `${finiteNumber(preview.actionSeconds).toFixed(2)}s`],
        [t("experiencePerRoom"), formatTrimNumber(preview.experiencePerRoom, 1)],
        [t("experiencePerHour"), expPerHr],
        ...isEnh ? [
          [t("needSpeedForOneMoreAction"), formatPreviewDeltaPercent(preview.speedDeltaForOneMoreAttempt, 2)],
          [t("speedTierClearChance"), fmtOptPct(preview.speedTierClearChance)],
          [t("nextLevelClearChance"), fmtOptPct(preview.nextLevelClearChance)]
        ] : [
          [t("needEfficiencyForOneLessProgress"), preview.efficiencyDeltaForOneLessProgressUnit === null ? t("alreadyOptimal") : formatPreviewDeltaPercent(preview.efficiencyDeltaForOneLessProgressUnit, 2)],
          [t("needSpeedForOneMoreAction"), formatPreviewDeltaPercent(preview.speedDeltaForOneMoreAttempt, 2)],
          [t("nextLevelClearChance"), fmtOptPct(preview.nextLevelClearChance)],
          [t("efficiencyTierClearChance"), fmtOptPct(preview.efficiencyTierClearChance, t("alreadyOptimal"))],
          [t("speedTierClearChance"), fmtOptPct(preview.speedTierClearChance)]
        ],
        ...Number.isFinite(preview.nextSkillingSuccessClearChance) ? [[t("nextSkillingSuccessClearChance"), formatPreviewPercent(preview.nextSkillingSuccessClearChance)]] : [],
        ...Number.isFinite(preview.nextSkillingDoubleProgressClearChance) ? [[t("nextSkillingDoubleProgressClearChance"), formatPreviewPercent(preview.nextSkillingDoubleProgressClearChance)]] : []
      ];
      return renderTooltipWithRows(t("skillingRoomPreview"), rows, preview.rewardPreview);
    }
    function buildCombatPreview(state, room, initClientData, result = null) {
      if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) return null;
      const monster = initClientData?.combatMonsterDetailMap?.[room.monsterHrid];
      const baseDetails = monster?.combatDetails;
      if (!baseDetails?.combatStats) return null;
      const cs = baseDetails.combatStats;
      const styleHrid = getCombatStyleHrid(cs);
      const dmgHrid = getDamageTypeHrid(cs);
      const roomLevel = positiveNumber(room.recommendedLevel, positiveNumber(baseDetails.combatLevel, 100));
      const scale = roomLevel / 100;
      const abilityScale = roomLevel / Math.max(1, positiveNumber(baseDetails.combatLevel, Math.max(1, Math.floor(roomLevel))));
      const loadout = resolveCombatRoomLoadout(state, room)?.loadout;
      let wStyle = "";
      let wDmg = "";
      if (isCombatLoadout(loadout)) {
        for (const slot of ["/item_locations/two_hand", "/item_locations/main_hand"]) {
          const entry = parseWearableReference(loadout.wearableMap?.[slot]);
          const bs = entry?.itemHrid ? getItemDetailByHrid(state, initClientData, entry.itemHrid)?.equipmentDetail?.combatStats : null;
          if (!bs) continue;
          if (!wStyle) wStyle = Array.isArray(bs.combatStyleHrids) && bs.combatStyleHrids[0] || (typeof bs.combatStyleHrid === "string" ? bs.combatStyleHrid : "");
          if (!wDmg && typeof bs.damageType === "string") wDmg = bs.damageType;
          if (wStyle && wDmg) break;
        }
      }
      const pStats = state?.combatUnit?.combatDetails?.combatStats || null;
      const targetStyle = wStyle || getCombatStyleHrid(pStats);
      const targetDmg = wDmg || getDamageTypeHrid(pStats);
      const lv = (k) => positiveNumber(baseDetails[`${k}Level`], 1) * scale;
      const attack = lv("attack");
      const defense = lv("defense");
      const mult = (k) => Math.max(0.05, 1 + (Number(cs[k]) || 0));
      const styleKey = STYLE_STAT_KEY[styleHrid] || "smash";
      const targetStyleKey = STYLE_STAT_KEY[targetStyle] || "smash";
      const dmgStatLv = styleKey === "ranged" ? lv("ranged") : styleKey === "magic" ? lv("magic") : lv("melee");
      const baseInterval = positiveNumber(baseDetails.attackInterval || cs.attackInterval, COMBAT_ONE_SECOND_NS);
      const attackIntervalNs = baseInterval / (1 + attack / 2e3) / Math.max(0.05, 1 + (Number(cs.attackSpeed) || 0));
      const scaledHp = finiteNumber(baseDetails.maxHitpoints, NaN) * scale;
      const maxHitpoints = Number.isFinite(scaledHp) && scaledHp > 0 ? Math.max(1, Math.floor(scaledHp)) : Math.floor(10 * (10 + lv("stamina")) + (Number(cs.maxHitpoints) || 0));
      const [resTotalKey, resStatKey] = RESISTANCE_KEYS[targetDmg] || RESISTANCE_KEYS["/damage_types/physical"];
      const targetMitigationValue = finiteNumber(baseDetails[resTotalKey], 0.2 * defense + (Number(cs[resStatKey]) || 0)) * scale;
      const joiner = isChineseUi() ? "" : " ";
      const styleLabelOf = (h) => t(STYLE_TEXT_KEY[h] || "unknown");
      const dmgPair = (h) => DMG_TEXT_KEY[h] || ["unknown", "armor"];
      const abilities = (Array.isArray(monster.abilities) ? monster.abilities : []).filter((a) => a?.abilityHrid).map((a) => {
        const hrid = String(a.abilityHrid);
        const abDetail = getAbilityDetailByHrid(state, initClientData, hrid) || getContainerValue(initClientData?.abilityDetailMap, hrid);
        return {
          level: Math.max(1, Math.round(positiveNumber(a.level, 1) * abilityScale)),
          name: String((isChineseUi() ? ABILITY_ZH_BY_TAIL[hrid.split("/").pop()] : "") || abDetail?.name || hrid.split("/").pop() || hrid)
        };
      });
      return {
        type: "combat",
        monsterName: getMonsterDisplayName(room.monsterHrid, initClientData),
        styleLabel: styleLabelOf(styleHrid),
        damageTypeLabel: t(dmgPair(dmgHrid)[0]),
        attackIntervalSeconds: positiveNumber(attackIntervalNs, COMBAT_ONE_SECOND_NS) / COMBAT_ONE_SECOND_NS,
        totalCastSpeed: finiteNumber(baseDetails.totalCastSpeed),
        styleAccuracyLabel: `${styleLabelOf(styleHrid)}${joiner}${t("accuracySuffix")}`,
        styleDamageLabel: `${styleLabelOf(styleHrid)}${joiner}${t("damageSuffix")}`,
        maxHitpoints: positiveNumber(maxHitpoints, 1),
        styleAccuracy: positiveNumber((10 + attack) * mult(`${styleKey}Accuracy`), 1),
        styleDamage: positiveNumber((10 + dmgStatLv) * mult(`${styleKey}Damage`), 1),
        targetEvasionLabel: `${styleLabelOf(targetStyle)}${joiner}${t("evasionSuffix")}`,
        targetEvasionRating: positiveNumber((10 + defense) * mult(`${targetStyleKey}Evasion`), 1),
        targetMitigationLabel: t(dmgPair(targetDmg)[1]),
        targetMitigationValue,
        rewardPreview: createRoomRewardPreview(state, room),
        failureReason: String(result?.combatMeta?.failureReason || ""),
        abilities
      };
    }
    function positionPreviewTooltip(tooltip, x, y) {
      tooltip.style.display = "block";
      tooltip.style.left = "0px";
      tooltip.style.top = "0px";
      const w = tooltip.offsetWidth || 180;
      const h = tooltip.offsetHeight || 100;
      let left = x + 12;
      let top = y + 12;
      if (left + w + 8 > window.innerWidth) left = Math.max(8, x - w - 12);
      if (top + h + 8 > window.innerHeight) top = Math.max(8, y - h - 12);
      tooltip.style.left = `${left}px`;
      tooltip.style.top = `${top}px`;
    }
    function bindSkillingPreviewEvents(cell) {
      if (!cell || cell["__mwiLabPreviewBound"]) return;
      cell["__mwiLabPreviewBound"] = true;
      const getPreview = () => combatPreviewByCell.get(cell) || skillingPreviewByCell.get(cell) || null;
      const show = (ev) => {
        const p = getPreview();
        if (!p) {
          hidePreviewTooltip();
          return;
        }
        positionPreviewTooltip(renderCellPreviewTooltip(p), ev.clientX, ev.clientY);
      };
      cell.addEventListener("mouseenter", show);
      cell.addEventListener("mousemove", show);
      cell.addEventListener("mouseleave", hidePreviewTooltip);
      cell.addEventListener("contextmenu", (ev) => {
        if (getPreview()?.type !== "combat") return;
        ev.preventDefault();
        ev.stopPropagation();
        openCombatRoomSimulatorFromCell(cell);
      });
    }
    function setCellSkillingPreview(cell, preview) {
      if (!cell || !preview) return;
      bindSkillingPreviewEvents(cell);
      skillingPreviewByCell.set(cell, preview);
    }
    function setCellCombatPreview(cell, preview) {
      if (!cell || !preview) return;
      bindSkillingPreviewEvents(cell);
      combatPreviewByCell.set(cell, preview);
    }
    function getLabyrinthPanelEl() {
      if (!cachedLabPanelEl || !cachedLabPanelEl.isConnected) {
        cachedLabPanelEl = document.querySelector('div[class*="LabyrinthPanel_labyrinthPanel"]');
      }
      return cachedLabPanelEl;
    }
    function getLabyrinthPanelInstance() {
      const rootFiber = findFiber(getLabyrinthPanelEl());
      if (!rootFiber) return null;
      const queue = [rootFiber];
      const visited = /* @__PURE__ */ new Set();
      for (let steps = 0; queue.length > 0 && steps < 12e3; ) {
        const f = queue.shift();
        if (!f || typeof f !== "object" || visited.has(f)) continue;
        visited.add(f);
        steps++;
        const sn = f.stateNode;
        if (sn && typeof sn === "object" && typeof sn.getSkillingRoomTypes === "function" && typeof sn.getCombatRoomTypes === "function" && typeof sn.getEffectiveLevelForRoom === "function") {
          return sn;
        }
        if (f.child) queue.push(f.child);
        if (f.sibling) queue.push(f.sibling);
        if (f.return) queue.push(f.return);
      }
      return null;
    }
    function getAutomationEstimateTable() {
      if (cachedAutoTableEl && cachedAutoTableEl.isConnected) return cachedAutoTableEl;
      const direct = document.querySelector('table[class*="LabyrinthPanel_automationTable"]');
      if (direct) {
        cachedAutoTableEl = direct;
        return direct;
      }
      const panel = getLabyrinthPanelEl();
      if (!panel) return null;
      for (const table of panel.querySelectorAll("table")) {
        const headers = Array.from(table.querySelectorAll("thead th"), (th) => String(th.textContent || "").trim());
        if (headers.some((x) => /房间类型|room\s*type/i.test(x)) && headers.some((x) => /跳过如果高出等级|跳过等级|skip.*level|skip\s*if/i.test(x))) {
          cachedAutoTableEl = table;
          return table;
        }
      }
      return null;
    }
    function clearAutomationWideLayout() {
      for (const node of automationWideLayoutNodes) {
        if (!node?.style) continue;
        node.style.removeProperty("width");
        node.style.removeProperty("max-width");
        node.style.removeProperty("min-width");
      }
      automationWideLayoutNodes = [];
    }
    function applyAutomationWideLayout(section, table) {
      clearAutomationWideLayout();
      if (!section) return;
      const curW = nonNegInt(section.getBoundingClientRect().width, 0);
      if (!curW) return;
      const targetW = Math.min(Math.max(320, Math.floor(window.innerWidth - 24)), curW + 100);
      section.style.setProperty("width", `${targetW}px`, "important");
      section.style.setProperty("max-width", `${targetW}px`, "important");
      section.style.setProperty("min-width", "0px", "important");
      if (table?.style) {
        table.style.setProperty("width", "100%", "important");
        table.style.setProperty("max-width", "100%", "important");
      }
      automationWideLayoutNodes = table ? [section, table] : [section];
    }
    function getAutomationRoomTypeEntries(panel) {
      const skillingRaw = typeof panel?.getSkillingRoomTypes === "function" ? panel.getSkillingRoomTypes() : null;
      const combatRaw = typeof panel?.getCombatRoomTypes === "function" ? panel.getCombatRoomTypes() : null;
      const sList = Array.isArray(skillingRaw) && skillingRaw.length ? skillingRaw : LABYRINTH_AUTOMATION_SKILL_ROOM_TYPES;
      const cList = Array.isArray(combatRaw) && combatRaw.length ? combatRaw : LABYRINTH_AUTOMATION_COMBAT_ROOM_TYPES;
      const out = [];
      for (const r of sList) {
        if (r?.key && r?.skillHrid) out.push({ key: String(r.key), isCombat: false, skillHrid: String(r.skillHrid) });
      }
      for (const r of cList) {
        if (r?.key && r?.monsterHrid) out.push({ key: String(r.key), isCombat: true, monsterHrid: String(r.monsterHrid) });
      }
      return out;
    }
    function getAutomationRoomTypeEntryByKey(key, panel = null) {
      const k = String(key || "");
      return k ? getAutomationRoomTypeEntries(panel || getLabyrinthPanelInstance()).find((e) => e.key === k) || null : null;
    }
    function createAutomationRoomFromEntry(entry, roomLevel) {
      const level = Math.max(1, Math.floor(finiteNumber(roomLevel, 1)));
      return entry?.isCombat ? { roomType: LABYRINTH_COMBAT_ROOM_TYPE, monsterHrid: String(entry.monsterHrid || ""), recommendedLevel: level } : { roomType: LABYRINTH_SKILLING_ROOM_TYPE, skillHrid: String(entry?.skillHrid || ""), recommendedLevel: level };
    }
    function resolveAutomationRoomLoadoutId(panel, key, state) {
      let val = typeof panel?.getLoadoutIdForRoomType === "function" ? panel.getLoadoutIdForRoomType(key) : null;
      if (!Number.isFinite(Number(val))) val = state?.characterSetting?.[`labyrinthLoadout${toPascalCase(key)}`];
      return nonNegInt(val);
    }
    function resolveAutomationSkipThreshold(panel, key, state, overrides = null) {
      let val = overrides instanceof Map && overrides.has(String(key || "")) ? overrides.get(String(key || "")) : null;
      if (!Number.isFinite(Number(val)) && typeof panel?.getSkipThresholdForRoomType === "function") {
        val = panel.getSkipThresholdForRoomType(key);
      }
      if (!Number.isFinite(Number(val))) val = state?.characterSetting?.[`labyrinthSkip${toPascalCase(key)}`];
      return Math.floor(finiteNumber(Number.isFinite(Number(val)) ? Number(val) : 100, 100));
    }
    const COMBAT_CRATE_SKILL_LEVEL_TYPES = new Set(COMBAT_SKILL_KEYS.map((k) => `/buff_types/${k}_level`));
    function resolveAutomationEffectiveLevel(panel, entry, state, initClientData, options = {}) {
      if (!entry?.isCombat) {
        if (options?.includePersonalBuffs !== false && typeof panel?.getEffectiveLevelForRoom === "function") {
          const fromPanel = finiteNumber(panel.getEffectiveLevelForRoom(createAutomationRoomFromEntry(entry, 1)), NaN);
          if (Number.isFinite(fromPanel)) return Math.max(0, fromPanel);
        }
        const base = positiveNumber(getSkillLevel(state?.characterSkillMap, entry.skillHrid), 1);
        const tea = String(getLabyrinthCrateSelection(state)?.teaCrateItemHrid || "");
        const crateM = getSkillingBuffMetrics(skillHridToSkillId(entry.skillHrid), getCrateBuffs(initClientData, tea));
        return Math.max(0, base + finiteNumber(crateM.skillLevelBonus));
      }
      const candidates = [
        getSkillLevel(state?.characterSkillMap, "/skills/combat"),
        state?.combatUnit?.combatDetails?.combatLevel,
        state?.combatUnit?.combatLevel,
        state?.character?.combatLevel
      ];
      let baseCombat = candidates.find((v) => Number.isFinite(v) && v > 0);
      if (baseCombat === void 0) {
        const levels = getCombatSkillLevelsFromState(state);
        baseCombat = Math.max(0, COMBAT_SKILL_KEYS.reduce((s, k) => s + finiteNumber(levels[k], 1), 0) / 7);
      }
      let directBonus = 0, skillSum = 0, skillCnt = 0;
      if (state && initClientData) {
        for (const buff of getCombatCrateBuffs(state, initClientData).combatBuffs) {
          const amt = getBuffAmount(buff);
          if (!Number.isFinite(amt) || amt === 0) continue;
          if (buff.typeHrid === "/buff_types/combat_level" || buff.typeHrid === "/buff_types/action_level") directBonus += amt;
          else if (COMBAT_CRATE_SKILL_LEVEL_TYPES.has(buff.typeHrid)) {
            skillSum += amt;
            skillCnt++;
          }
        }
      }
      return Math.max(0, baseCombat + Math.max(0, directBonus + (skillCnt > 0 ? skillSum / skillCnt : 0)));
    }
    function computeAutomationTargetRoomLevel(eff, skipThreshold) {
      return Math.floor(finiteNumber(eff) + Math.floor(finiteNumber(skipThreshold, 100)) - 1);
    }
    function getAutomationRoomLabel(entry, initClientData = null) {
      if (entry?.isCombat) return getMonsterDisplayName(entry.monsterHrid, initClientData, "--");
      const rec = LABYRINTH_SKILL_NAME_BY_KEY[String(entry?.key || "")];
      return (rec ? isChineseUi() ? rec.zh : rec.en : entry?.key) || "--";
    }
    function buildAutomationSkipThresholdOverrideMap(entries) {
      const map = /* @__PURE__ */ new Map();
      const table = entries?.length ? getAutomationEstimateTable() : null;
      if (!table) return map;
      const rows = table.querySelectorAll("tbody tr");
      const n = Math.min(entries.length, rows.length);
      for (let i = 0; i < n; i++) {
        if (!entries[i]?.key) continue;
        const m = String(rows[i].querySelectorAll("td")[2]?.textContent || "").match(/-?\d+/);
        if (m && Number.isFinite(Number(m[0]))) map.set(entries[i].key, Math.floor(Number(m[0])));
      }
      return map;
    }
    function buildAutomationSharedSig(state, targetWinRate = null) {
      if (!state?.characterLabyrinth) return "";
      const s = getLabyrinthCrateSelection(state);
      const base = `crate=${s.teaCrateItemHrid}|${s.coffeeCrateItemHrid}|${s.foodCrateItemHrid}|trials=${getSelectedAutomationCombatTrials()}`;
      return targetWinRate === null ? base : `${base}|target=${normalizeAutomationTargetWinRate(targetWinRate)}`;
    }
    function renderAutomationEstimateTooltip(estimate) {
      if (!estimate || estimate.status !== "ready") {
        return renderTooltipWithRows(String(estimate?.roomLabel || t("automationPreview")), [[t("status"), String(estimate?.message || t("pending"))]]);
      }
      const tt = estimate.detailPreview ? renderCellPreviewTooltip(estimate.detailPreview) : ensurePreviewTooltip();
      const hidden = /* @__PURE__ */ new Set([t("combatTrials"), "Combat Trials", "战斗次数", t("successRate"), "胜率", "ETA", "耗时", t("tokenExpected"), "代币期望"]);
      const hiddenParts = ["Box Expected", "盒子期望", "盒期望", "紫盒期望", "宝箱期望"];
      for (const row of Array.from(tt.querySelectorAll(`.${TIP_CLS}__row`))) {
        const label = String(row.querySelector(`.${TIP_CLS}__label`)?.textContent || "").trim();
        if (label && (hidden.has(label) || hiddenParts.some((p) => label.includes(p)))) row.remove();
      }
      if (!estimate.detailPreview) {
        tt.textContent = "";
        tt.appendChild(el("div", { className: `${TIP_CLS}__title`, textContent: String(estimate.roomLabel || t("automationPreview")) }));
      }
      appendPreviewRow(tt, t("level"), `Lv.${Math.max(1, nonNegInt(estimate.roomLevel, 1))}`);
      if (!estimate.detailPreview && estimate.isCombat && estimate.failureReason) {
        appendPreviewRow(tt, t("failureReason"), String(estimate.failureReason));
      }
      return tt;
    }
    const getAutomationEstimateFromCell = (cell) => automationEstimateByRoomTypeKey.get(String(cell?.getAttribute("data-mwi-auto-room-key") || "")) || null;
    const getAutomationRecommendFromCell = (cell) => automationRecommendByRoomTypeKey.get(String(cell?.getAttribute("data-mwi-auto-room-key") || "")) || null;
    function bindAutomationCellEvents(cell, isRecommend) {
      const flag = isRecommend ? "__mwiLabAutoRecommendCellBound" : "__mwiLabAutoEstimateCellBound";
      if (!cell || cell[flag]) return;
      cell[flag] = true;
      const read = () => isRecommend ? getAutomationRecommendFromCell(cell) : getAutomationEstimateFromCell(cell);
      const show = (ev) => {
        const est = read();
        if (!est) {
          hidePreviewTooltip();
          return;
        }
        positionPreviewTooltip(renderAutomationEstimateTooltip(est), ev.clientX, ev.clientY);
      };
      cell.addEventListener("mouseenter", show);
      cell.addEventListener("mousemove", show);
      cell.addEventListener("mouseleave", hidePreviewTooltip);
      cell.addEventListener("contextmenu", (ev) => {
        const key = String(cell.getAttribute("data-mwi-auto-room-key") || "");
        if (!key) return;
        if (!(read()?.isCombat || getAutomationRoomTypeEntryByKey(key)?.isCombat)) return;
        ev.preventDefault();
        ev.stopPropagation();
        openCombatRoomSimulatorFromAutomationCell(cell);
      });
    }
    function ensureTableHeader(table, cls, text, beforeCls = null) {
      const headRow = table?.querySelector("thead tr");
      if (!headRow) return;
      const existing = headRow.querySelector(`.${cls}`);
      if (existing) {
        if (existing.textContent !== text) existing.textContent = text;
        return;
      }
      const th = el("th", { className: cls, textContent: text });
      const ref = beforeCls ? headRow.querySelector(`.${beforeCls}`) : null;
      if (ref) headRow.insertBefore(th, ref);
      else headRow.appendChild(th);
    }
    function removeTableColumns(table, classes) {
      if (!table) return;
      const sel = classes.map((c) => `.${c}`).join(",");
      for (const node of Array.from(table.querySelectorAll(sel))) node.remove();
    }
    function upsertAutomationEstimateCellContent(cell, estimate) {
      if (!cell) return;
      const token = !estimate ? "none" : estimate.status !== "ready" ? `status:${estimate.status || ""}:${estimate.message || ""}` : `ready:${Math.max(1, nonNegInt(estimate.roomLevel, 1))}:${Math.round(clamp01(estimate.clearChance) * 100)}:${estimate.etaText || ETA_INFINITE_TEXT}`;
      if (cell.getAttribute("data-mwi-auto-render-token") === token) return;
      cell.setAttribute("data-mwi-auto-render-token", token);
      cell.classList.add("mwi-lab-auto-estimate-cell");
      cell.removeAttribute("title");
      cell.textContent = "";
      if (!estimate || estimate.status !== "ready") {
        cell.appendChild(el("span", { className: `mwi-lab-auto-estimate-cell__text`, textContent: estimate ? String(estimate.message || t("pending")) : "--" }));
        return;
      }
      const etaText = String(estimate.etaText || ETA_INFINITE_TEXT);
      const danger = etaText === ETA_INFINITE_TEXT || finiteNumber(estimate.expectedSeconds, Infinity) > 999;
      const dCls = danger ? ` mwi-lab-auto-estimate-cell__eta--danger` : "";
      cell.appendChild(el("span", { className: `mwi-lab-auto-estimate-cell__chance${dCls}`, textContent: `${Math.round(clamp01(estimate.clearChance) * 100)}%` }));
      cell.appendChild(el("span", { className: `mwi-lab-auto-estimate-cell__eta${dCls}`, textContent: ` / ${etaText}` }));
    }
    function upsertAutomationRecommendCellContent(cell, estimate) {
      if (!cell) return;
      const token = !estimate ? "none" : estimate.status !== "ready" ? `status:${estimate.status || ""}:${estimate.message || ""}` : `ready:${Math.floor(finiteNumber(estimate.levelDelta))}:${Math.max(1, nonNegInt(estimate.roomLevel, 1))}:${Math.round(clamp01(finiteNumber(estimate.clearChance)) * 1e3) / 10}`;
      if (cell.getAttribute("data-mwi-auto-recommend-token") === token) return;
      cell.setAttribute("data-mwi-auto-recommend-token", token);
      cell.classList.add("mwi-lab-auto-recommend-cell");
      cell.removeAttribute("title");
      if (!estimate) {
        cell.textContent = "--";
        return;
      }
      if (estimate.status !== "ready") {
        cell.textContent = String(estimate.message || t("pending"));
        return;
      }
      const settingLevel = Math.floor(finiteNumber(estimate.levelDelta)) + 1;
      cell.textContent = settingLevel > 0 ? `+${settingLevel}` : String(settingLevel);
    }
    function ensureAutomationEstimateControl(section) {
      if (!section) return null;
      let root = section.querySelector(`#${AUTOMATION_ESTIMATE_CONTROL_ID}`);
      if (root && root.getAttribute("data-mwi-lab-auto-schema") !== "4") {
        root.remove();
        root = null;
      }
      if (!root) {
        root = el("div", {
          id: AUTOMATION_ESTIMATE_CONTROL_ID,
          className: AUTO_CLS,
          ["data-mwi-lab-auto-schema"]: "4"
        });
        root.innerHTML = `
<div class="${AUTO_CLS}__settings">
  <span class="${AUTO_CLS}__settings-label">${t("combatTrials")}</span>
  <input type="number" class="mwi-lab-auto-estimate-control__trials-input" min="${MIN_COMBAT_SIM_TRIALS}" max="${MAX_COMBAT_SIM_TRIALS}" step="1" value="${loadAutomationCombatSimTrialsSetting()}" inputmode="numeric" />
</div>
<button type="button" class="${AUTO_CLS}__button">${t("calcChance")}</button>
<div class="${AUTO_CLS}__settings">
  <span class="mwi-lab-auto-estimate-control__target-rate-label">${t("targetWinRate")}</span>
  <input type="number" class="mwi-lab-auto-estimate-control__target-rate-input" min="0" max="100" step="0.1" value="${loadAutomationTargetWinRateSetting()}" inputmode="decimal" />
</div>
<button type="button" class="${AUTO_CLS}__button mwi-lab-auto-estimate-control__recommend-button">${t("recommendDelta")}</button>
<span class="${AUTO_CLS}__status">${t("pending")}</span>`;
        section.insertBefore(root, section.firstChild);
      }
      const q = (cls) => root.querySelector(`.${cls}`);
      const setTxt = (node, txt) => {
        if (node && node.textContent !== txt) node.textContent = txt;
      };
      setTxt(q(`${AUTO_CLS}__settings-label`), t("combatTrials"));
      setTxt(q("mwi-lab-auto-estimate-control__target-rate-label"), t("targetWinRate"));
      const statusNode = q(`${AUTO_CLS}__status`);
      if (statusNode && !String(statusNode.textContent || "").trim()) statusNode.textContent = t("pending");
      const calcBtn = q(`${AUTO_CLS}__button`);
      if (calcBtn && !calcBtn.dataset.bound) {
        calcBtn.dataset.bound = "1";
        calcBtn.addEventListener("click", () => runAutomationCalculation("estimate"));
      }
      setTxt(calcBtn, t("calcChance"));
      const recBtn = q("mwi-lab-auto-estimate-control__recommend-button");
      if (recBtn && !recBtn.dataset.bound) {
        recBtn.dataset.bound = "1";
        recBtn.addEventListener("click", () => runAutomationCalculation("recommend"));
      }
      setTxt(recBtn, t("recommendDelta"));
      bindNumberInput(q("mwi-lab-auto-estimate-control__trials-input"), {
        load: loadAutomationCombatSimTrialsSetting,
        save: saveAutomationCombatSimTrialsSetting,
        fallback: DEFAULT_AUTOMATION_COMBAT_SIM_TRIALS,
        intSync: true
      });
      bindNumberInput(q("mwi-lab-auto-estimate-control__target-rate-input"), {
        load: loadAutomationTargetWinRateSetting,
        save: saveAutomationTargetWinRateSetting,
        fallback: DEFAULT_AUTOMATION_TARGET_WIN_RATE
      });
      return root;
    }
    function readInputOrSetting(rootId, inputCls, load, normalize) {
      const input = document.getElementById(rootId)?.querySelector(`.${inputCls}`);
      if (!input) return load();
      const norm = normalize(Number(input.value));
      if (input.value !== String(norm)) input.value = String(norm);
      return norm;
    }
    const getSelectedAutomationCombatTrials = () => readInputOrSetting(AUTOMATION_ESTIMATE_CONTROL_ID, "mwi-lab-auto-estimate-control__trials-input", loadAutomationCombatSimTrialsSetting, normalizeCombatSimTrials);
    const getSelectedAutomationTargetWinRate = () => readInputOrSetting(AUTOMATION_ESTIMATE_CONTROL_ID, "mwi-lab-auto-estimate-control__target-rate-input", loadAutomationTargetWinRateSetting, normalizeAutomationTargetWinRate);
    function setAutomationEstimateControlStatus(status = {}) {
      const root = document.getElementById(AUTOMATION_ESTIMATE_CONTROL_ID);
      if (!root) return;
      const calcBtn = root.querySelector(`.${AUTO_CLS}__button`);
      const recBtn = root.querySelector(`.mwi-lab-auto-estimate-control__recommend-button`);
      const text = root.querySelector(`.${AUTO_CLS}__status`);
      if (calcBtn && Object.hasOwn(status, "running")) {
        const running = Boolean(status.running);
        for (const node of [calcBtn, recBtn, root.querySelector(`.mwi-lab-auto-estimate-control__trials-input`), root.querySelector(`.mwi-lab-auto-estimate-control__target-rate-input`)]) {
          if (node && node.disabled !== running) node.disabled = running;
        }
        const nextCalc = running && automationEstimateRunningMode === "estimate" ? t("calculating") : t("calcChance");
        const nextRec = running && automationEstimateRunningMode === "recommend" ? t("calculating") : t("recommendDelta");
        if (calcBtn.textContent !== nextCalc) calcBtn.textContent = nextCalc;
        if (recBtn && recBtn.textContent !== nextRec) recBtn.textContent = nextRec;
      }
      if (text && typeof status.message === "string" && text.textContent !== status.message) text.textContent = status.message;
    }
    function renderAutomationEstimateTable(entries) {
      const table = getAutomationEstimateTable();
      if (!table) return;
      const showEst = automationEstimateColumnEnabled;
      const showRec = automationRecommendColumnEnabled;
      const nextSkipTxt = showEst || showRec ? t("skipLevel") : t("skipLevelLong");
      for (const th of table.querySelectorAll("thead th")) {
        const txt = String(th.textContent || "").trim();
        if (txt === nextSkipTxt) break;
        if (/跳过如果高出等级|跳过等级|skip.*level|skip\s*if/i.test(txt)) {
          th.textContent = nextSkipTxt;
          break;
        }
      }
      if (!showEst || !entries?.length) removeTableColumns(table, ["mwi-lab-auto-floor-header", "mwi-lab-auto-estimate-header", "mwi-lab-auto-floor-cell", "mwi-lab-auto-estimate-cell"]);
      if (!showRec || !entries?.length) removeTableColumns(table, ["mwi-lab-auto-recommend-header", "mwi-lab-auto-recommend-cell"]);
      if (!showEst && !showRec || !entries?.length) return;
      const rows = Array.from(table.querySelectorAll("tbody tr"));
      if (showEst) {
        ensureTableHeader(table, "mwi-lab-auto-floor-header", t("maxFloor"), "mwi-lab-auto-estimate-header");
        ensureTableHeader(table, "mwi-lab-auto-estimate-header", t("chanceEta"));
      }
      if (showRec) {
        ensureTableHeader(table, "mwi-lab-auto-recommend-header", t("recommendSettingLevel"));
      }
      rows.forEach((row, i) => {
        const entry = entries[i] || null;
        const attrKey = entry ? entry.key : "";
        if (showEst) {
          const est = entry ? automationEstimateByRoomTypeKey.get(entry.key) || null : null;
          let estCell = row.querySelector("td.mwi-lab-auto-estimate-cell");
          let flCell = row.querySelector("td.mwi-lab-auto-floor-cell");
          if (!flCell) {
            flCell = el("td", { className: "mwi-lab-auto-floor-cell" });
            if (estCell) row.insertBefore(flCell, estCell);
            else row.appendChild(flCell);
          }
          if (!estCell) estCell = row.appendChild(el("td", { className: "mwi-lab-auto-estimate-cell" }));
          const flText = !est ? "--" : est.status === "skipped" || !(finiteNumber(est.roomLevel, NaN) > 0) || Math.floor(est.roomLevel / 20) < 1 ? t("skipRoom") : String(Math.floor(est.roomLevel / 20));
          if (flCell.textContent !== flText) flCell.textContent = flText;
          flCell.removeAttribute("title");
          if (estCell.getAttribute("data-mwi-auto-room-key") !== attrKey) estCell.setAttribute("data-mwi-auto-room-key", attrKey);
          if (entry) bindAutomationCellEvents(estCell, false);
          upsertAutomationEstimateCellContent(estCell, entry ? est : null);
        }
        if (showRec) {
          const rec = entry ? automationRecommendByRoomTypeKey.get(entry.key) || null : null;
          const recCell = row.querySelector("td.mwi-lab-auto-recommend-cell") || row.appendChild(el("td", { className: "mwi-lab-auto-recommend-cell" }));
          if (recCell.getAttribute("data-mwi-auto-room-key") !== attrKey) recCell.setAttribute("data-mwi-auto-room-key", attrKey);
          if (entry) bindAutomationCellEvents(recCell, true);
          upsertAutomationRecommendCellContent(recCell, entry ? rec : null);
        }
      });
    }
    const AUTO_STEP_TABLE = [[70, 64], [55, 48], [40, 32], [25, 20], [15, 12], [8, 6], [4, 3], [2, 2]];
    function getAutomationRecommendStep(chanceDiff) {
      const dp = Math.abs(clamp01(finiteNumber(chanceDiff))) * 100;
      return (AUTO_STEP_TABLE.find(([th]) => dp >= th) || [0, 1])[1];
    }
    async function findAutomationRecommendedLevelDelta(params) {
      const targetChance = clamp01(finiteNumber(params.targetChance));
      const targetPct = targetChance * 100;
      const effLevel = Math.max(0, finiteNumber(params.effectiveLevel));
      const maxD = Math.max(0, Math.floor(300));
      const minD = Math.min(-1, Math.floor(-300));
      const isCombat = Boolean(params?.entry?.isCombat);
      const cache = /* @__PURE__ */ new Map();
      let best = null;
      const pctOf = (c) => Math.round(clamp01(finiteNumber(c)) * 100);
      const passes = (s) => Boolean(s) && pctOf(s.clearChance) >= targetPct;
      const evalDelta = async (rawD) => {
        const d = Math.max(minD, Math.min(maxD, Math.floor(finiteNumber(rawD))));
        if (cache.has(d)) return cache.get(d);
        const roomLevel = Math.max(1, Math.floor(effLevel + d));
        const room = createAutomationRoomFromEntry(params.entry, roomLevel);
        const res = isCombat ? await computeCombatRoomClearChance(
          params.state,
          params.initClientData,
          room,
          params.maxEnhancementByItem,
          null,
          normalizeCombatSimTrials(params.recommendCombatTrials),
          `auto:recommend:${params.entry.key}:${roomLevel}:target${Math.round(targetChance * 1e3)}`,
          { includePersonalBuffs: false }
        ) : computeRoomClearChance(params.state, params.initClientData, room, params.maxEnhancementByItem, { includePersonalBuffs: false });
        const sample = res ? { levelDelta: d, roomLevel, clearChance: clamp01(finiteNumber(res.clearChance)), result: res } : null;
        cache.set(d, sample);
        if (sample) {
          const dp = pctOf(sample.clearChance);
          const diff = Math.abs(dp - targetPct);
          if (!best || diff < best.diff - 1e-9 || Math.abs(diff - best.diff) <= 1e-9 && d > best.levelDelta) {
            best = { ...sample, displayChancePercent: dp, diff };
          }
        }
        return sample;
      };
      const nextProbeStep = (cur, diff) => Math.max(getAutomationRecommendStep(diff), Math.min(isCombat ? 96 : 64, Math.max(1, cur * 2)));
      const bisect = async (lo, hi) => {
        while (hi - lo > 1) {
          const mid = Math.floor((lo + hi) / 2);
          if (passes(await evalDelta(mid))) {
            lo = mid;
          } else {
            hi = mid;
          }
        }
        await evalDelta(lo);
        await evalDelta(hi);
        return lo;
      };
      const sweepUp = async (startD) => {
        let hiPass = Math.max(minD, Math.min(maxD, startD));
        let streak = 0;
        const maxSteps = isCombat ? 14 : 48;
        const maxStreak = isCombat ? 5 : 14;
        for (let step2 = 0, p = hiPass + 1; p <= maxD && step2 < maxSteps; p++, step2++) {
          if (passes(await evalDelta(p))) {
            hiPass = p;
            streak = 0;
          } else if (++streak >= maxStreak) {
            break;
          }
        }
        await evalDelta(hiPass);
      };
      const base = await evalDelta(0);
      if (!base) return null;
      const basePass = passes(base);
      let passD = basePass ? 0 : minD - 1;
      let failD = basePass ? maxD + 1 : 0;
      let step = Math.max(isCombat ? 8 : 4, getAutomationRecommendStep(base.clearChance - targetChance));
      const dir = basePass ? 1 : -1;
      const bound = basePass ? maxD : minD;
      for (let p = basePass ? Math.min(maxD, step) : Math.max(minD, -step); basePass ? p <= maxD : p >= minD; ) {
        const s = await evalDelta(p);
        if (basePass) {
          if (!passes(s)) {
            failD = p;
            break;
          }
          passD = p;
          if (passD >= maxD) break;
        } else {
          if (!s) break;
          if (passes(s)) {
            passD = p;
            break;
          }
          if (p === minD) break;
          failD = p;
        }
        step = nextProbeStep(step, s.clearChance - targetChance);
        const anchor = basePass ? passD : failD;
        const next = basePass ? Math.min(bound, anchor + dir * step) : Math.max(bound, anchor + dir * step);
        if (basePass ? next <= anchor : next >= anchor) break;
        p = next;
      }
      const hasBracket = basePass ? failD <= maxD : passD >= minD;
      if (hasBracket) {
        passD = await bisect(passD, failD);
      } else {
        const edge = basePass ? passD : failD;
        await evalDelta(edge);
        if (edge !== bound) await evalDelta(bound);
      }
      if (targetPct >= 99 && (basePass || hasBracket) && passD < maxD) {
        await sweepUp(passD);
      }
      return best;
    }
    async function runAutomationCalculation(mode) {
      if (automationEstimateRunning) return;
      automationEstimateRunningMode = "";
      const state = getGameState();
      const panel = getLabyrinthPanelInstance();
      const failEarly = (msgKey) => {
        automationEstimateStatusText = t(msgKey);
        setAutomationEstimateControlStatus({ running: false, message: automationEstimateStatusText });
      };
      if (!state?.characterLabyrinth || !getAutomationEstimateTable()) {
        failEarly("automationListNotFound");
        return;
      }
      const entries = getAutomationRoomTypeEntries(panel);
      if (!entries.length) {
        failEarly("noCalculableRooms");
        return;
      }
      const isRec = mode === "recommend";
      automationEstimateColumnEnabled = !isRec;
      automationRecommendColumnEnabled = isRec;
      if (!isRec) {
        automationRecommendByRoomTypeKey.clear();
        automationRecommendSignatureByRoomTypeKey.clear();
      }
      renderAutomationEstimateTable(entries);
      const initClientData = getInitClientData();
      if (!initClientData) {
        failEarly("missingClientData");
        return;
      }
      automationEstimateRunning = true;
      automationEstimateRunningMode = mode;
      setAutomationEstimateControlStatus({ running: true, message: t("preparing") });
      try {
        const maxEnh = buildMaxEnhancementByItem(state);
        const targetMap = isRec ? automationRecommendByRoomTypeKey : automationEstimateByRoomTypeKey;
        targetMap.clear();
        const combatTrials = isRec ? normalizeCombatSimTrials(AUTOMATION_RECOMMEND_COMBAT_TRIALS) : saveAutomationCombatSimTrialsSetting(getSelectedAutomationCombatTrials());
        const targetChance = isRec ? clamp01(saveAutomationTargetWinRateSetting(getSelectedAutomationTargetWinRate()) / 100) : 0;
        const skipOverrides = isRec ? null : buildAutomationSkipThresholdOverrideMap(entries);
        let computed = 0, skipped = 0;
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          automationEstimateStatusText = t("calculatingProgressFmt", { current: i + 1, total: entries.length });
          setAutomationEstimateControlStatus({ running: true, message: automationEstimateStatusText });
          const roomLabel = getAutomationRoomLabel(entry, initClientData);
          const eff = resolveAutomationEffectiveLevel(panel, entry, state, initClientData, { includePersonalBuffs: false });
          try {
            if (isRec) {
              const match = await findAutomationRecommendedLevelDelta({
                state,
                initClientData,
                entry,
                maxEnhancementByItem: maxEnh,
                recommendCombatTrials: combatTrials,
                effectiveLevel: eff,
                targetChance
              });
              if (!match) {
                targetMap.set(entry.key, { status: "error", roomLabel, isCombat: entry.isCombat, message: t("calcFailed") });
              } else {
                const roomLevel = Math.max(1, nonNegInt(match.roomLevel, 1));
                const room = createAutomationRoomFromEntry(entry, roomLevel);
                targetMap.set(entry.key, {
                  status: "ready",
                  roomLabel,
                  isCombat: entry.isCombat,
                  levelDelta: Math.floor(finiteNumber(match.levelDelta)),
                  roomLevel,
                  clearChance: clamp01(finiteNumber(match.clearChance)),
                  detailPreview: entry.isCombat ? buildCombatPreview(state, room, initClientData, match.result) : match.result?.skillingPreview || null,
                  failureReason: String(match.result?.failureReason || "")
                });
                computed++;
              }
            } else {
              const skip = resolveAutomationSkipThreshold(panel, entry.key, state, skipOverrides);
              const roomLevel = computeAutomationTargetRoomLevel(eff, skip);
              if (roomLevel < 1) {
                targetMap.set(entry.key, { status: "skipped", roomLabel, roomLevel, isCombat: entry.isCombat, message: t("skipRoom") });
                skipped++;
              } else {
                const room = createAutomationRoomFromEntry(entry, roomLevel);
                const res = entry.isCombat ? await computeCombatRoomClearChance(state, initClientData, room, maxEnh, null, combatTrials, `auto:${entry.key}:${roomLevel}`, { disableCache: true, includePersonalBuffs: false }) : computeRoomClearChance(state, initClientData, room, maxEnh, { includePersonalBuffs: false });
                if (!res) {
                  targetMap.set(entry.key, { status: "error", roomLabel, roomLevel, isCombat: entry.isCombat, message: t("calcFailed") });
                } else {
                  const clearChance = clamp01(finiteNumber(res.clearChance));
                  const expectedSeconds = finiteNumber(res.expectedSecondsPerClear, Infinity);
                  targetMap.set(entry.key, {
                    status: "ready",
                    roomLabel,
                    roomLevel,
                    isCombat: entry.isCombat,
                    clearChance,
                    expectedSeconds,
                    etaText: formatEtaText(expectedSeconds, Math.round(clearChance * 100)),
                    failureReason: String(res?.combatMeta?.failureReason || ""),
                    combatTrials: entry.isCombat ? combatTrials : 0,
                    detailPreview: entry.isCombat ? buildCombatPreview(state, room, initClientData, res) : res.skillingPreview || null
                  });
                  computed++;
                }
              }
            }
          } catch (err) {
            console.error(`[Lab Clear Rate] automation ${mode} failed:`, err);
            targetMap.set(entry.key, { status: "error", roomLabel, isCombat: entry.isCombat, message: t("calcFailed") });
          }
          renderAutomationEstimateTable(entries);
          if ((i + 1) % 2 === 0) await nextFrame();
        }
        automationEstimateStatusText = !isRec && computed === 0 && skipped > 0 ? t("skippedRooms") : t("calcDone");
      } finally {
        automationEstimateRunning = false;
        automationEstimateRunningMode = "";
        setAutomationEstimateControlStatus({ running: false, message: automationEstimateStatusText });
      }
    }
    function refreshAutomationEstimatePanel(state) {
      const table = getAutomationEstimateTable();
      if (!table) {
        clearAutomationWideLayout();
        return;
      }
      const panel = getLabyrinthPanelInstance();
      const entries = getAutomationRoomTypeEntries(panel);
      if (entries.length) {
        const estShared = buildAutomationSharedSig(state);
        const recShared = buildAutomationSharedSig(state, getSelectedAutomationTargetWinRate());
        const overrides = buildAutomationSkipThresholdOverrideMap(entries);
        const nextEst = /* @__PURE__ */ new Map(), nextRec = /* @__PURE__ */ new Map();
        let invalidated = false;
        for (const entry of entries) {
          const lid = resolveAutomationRoomLoadoutId(panel, entry.key, state);
          const eff = Math.round(resolveAutomationEffectiveLevel(panel, entry, state, null, { includePersonalBuffs: false }) * 100) / 100;
          const th = resolveAutomationSkipThreshold(panel, entry.key, state, overrides);
          const eSig = `${estShared}|${entry.key}:${th}:${lid}:${eff}`;
          const rSig = `${recShared}|${entry.key}:${lid}:${eff}`;
          nextEst.set(entry.key, eSig);
          nextRec.set(entry.key, rSig);
          if (!automationEstimateRunning) {
            const prevE = automationEstimateSignatureByRoomTypeKey.get(entry.key);
            if (prevE && prevE !== eSig) {
              automationEstimateByRoomTypeKey.delete(entry.key);
              invalidated = true;
            }
            const prevR = automationRecommendSignatureByRoomTypeKey.get(entry.key);
            if (prevR && prevR !== rSig) {
              automationRecommendByRoomTypeKey.delete(entry.key);
              invalidated = true;
            }
          }
        }
        for (const [oldMap, nextMap, dataMap] of [
          [automationEstimateSignatureByRoomTypeKey, nextEst, automationEstimateByRoomTypeKey],
          [automationRecommendSignatureByRoomTypeKey, nextRec, automationRecommendByRoomTypeKey]
        ]) {
          for (const k of Array.from(oldMap.keys())) {
            if (!nextMap.has(k) && dataMap.delete(k)) invalidated = true;
          }
        }
        automationEstimateSignatureByRoomTypeKey = nextEst;
        automationRecommendSignatureByRoomTypeKey = nextRec;
        if (!automationEstimateRunning && invalidated) automationEstimateStatusText = t("pending");
      } else {
        automationEstimateSignatureByRoomTypeKey.clear();
        automationRecommendSignatureByRoomTypeKey.clear();
      }
      const section = table.closest('div[class*="LabyrinthPanel_automationSection"]') || table.parentElement || null;
      applyAutomationWideLayout(section, table);
      ensureAutomationEstimateControl(section);
      setAutomationEstimateControlStatus({ running: automationEstimateRunning, message: automationEstimateStatusText });
      renderAutomationEstimateTable(entries);
    }
    const getSelectedCombatSimTrials = () => readInputOrSetting(CONTROL_ID, `${CTRL_CLS}__settings-input`, loadCombatSimTrialsSetting, normalizeCombatSimTrials);
    function updateLoanCalcButtonState(root = document.getElementById(CONTROL_ID)) {
      const btn = root?.querySelector(`.mwi-lab-clear-rate-control__loan-calc`);
      if (btn) btn.disabled = root.querySelectorAll(`.mwi-lab-clear-rate-control__loan-list input[type="checkbox"]:not(:disabled):checked`).length <= 0;
    }
    function isLoanSealPanelOpen(root = document.getElementById(CONTROL_ID)) {
      const p = root?.querySelector(`.mwi-lab-clear-rate-control__loan-panel`);
      return Boolean(p) && !p.hasAttribute("hidden");
    }
    function positionLoanSealPanel(root = document.getElementById(CONTROL_ID)) {
      const panel = root?.querySelector(`.mwi-lab-clear-rate-control__loan-panel`);
      const list = root?.querySelector(`.mwi-lab-clear-rate-control__loan-list`);
      if (!panel || panel.hasAttribute("hidden")) return;
      const roomRows = Array.isArray(getGameState()?.characterLabyrinth?.roomData) ? getGameState().characterLabyrinth.roomData : [];
      const total = roomRows.flat().length;
      const grid = (total > 0 ? findRoomGridParent(total) : null) || document.querySelector('div[class*="LabyrinthPanel_roomCell"]')?.parentElement || null;
      if (!grid) {
        Object.assign(panel.style, { position: "absolute", top: "0", left: "calc(100% + 8px)", right: "auto", maxHeight: "320px" });
        if (list) list.style.maxHeight = "230px";
        return;
      }
      const r = grid.getBoundingClientRect();
      const vw = Math.max(0, window.innerWidth || document.documentElement.clientWidth || 0);
      const vh = Math.max(0, window.innerHeight || document.documentElement.clientHeight || 0);
      const pw = Math.max(240, Math.ceil(panel.getBoundingClientRect().width || 250));
      let left = Math.round(r.right + 10);
      if (left + pw > vw - 8) left = Math.round(Math.max(8, r.left - pw - 10));
      let top = Math.round(Math.max(8, r.top));
      if (vh > 0) top = Math.min(top, Math.max(8, vh - 140));
      const maxH = Math.max(180, Math.min(420, Math.floor(Math.max(240, vh - top - 8))));
      Object.assign(panel.style, { position: "fixed", left: `${left}px`, top: `${top}px`, right: "auto", maxHeight: `${maxH}px` });
      if (list) list.style.maxHeight = `${Math.max(110, maxH - 90)}px`;
    }
    function renderLoanSealPanel(root = document.getElementById(CONTROL_ID)) {
      const list = root?.querySelector(`.mwi-lab-clear-rate-control__loan-list`);
      const calcBtn = root?.querySelector(`.mwi-lab-clear-rate-control__loan-calc`);
      if (!root?.querySelector(`.mwi-lab-clear-rate-control__loan-panel`) || !list || !calcBtn) return;
      const catalog = buildLoanSealEffectCatalog(getGameState(), getInitClientData());
      const valid = new Set(catalog.map((e) => e.itemHrid));
      if (valid.size) {
        for (const k of Array.from(loanSealSelectionByItemHrid.keys())) if (!valid.has(k)) loanSealSelectionByItemHrid.delete(k);
      }
      list.textContent = "";
      if (!catalog.length) {
        list.appendChild(el("div", { className: "mwi-lab-clear-rate-control__loan-item-status", textContent: t("loanNoOptions") }));
        calcBtn.disabled = true;
        positionLoanSealPanel(root);
        return;
      }
      for (const eff of catalog) {
        const canSel = !eff.isActive && eff.canApply;
        if (!canSel && loanSealSelectionByItemHrid.get(eff.itemHrid)) loanSealSelectionByItemHrid.set(eff.itemHrid, false);
        const cb = el("input", {
          type: "checkbox",
          disabled: !canSel,
          checked: canSel && loanSealSelectionByItemHrid.get(eff.itemHrid) === true,
          onChange: (ev) => {
            loanSealSelectionByItemHrid.set(eff.itemHrid, Boolean(ev?.target?.checked));
            updateLoanCalcButtonState(root);
          }
        });
        const warn = eff.isActive || !eff.canApply;
        const statusText = eff.isActive ? `${t("loanAlreadyActive")} x${eff.quantity}` : !eff.canApply ? `${t("loanCannotApply")} x${eff.quantity}` : `x${eff.quantity}`;
        const row = el(
          "div",
          {
            className: "mwi-lab-clear-rate-control__loan-item",
            onClick: (ev) => {
              if (ev?.target?.closest?.('input[type="checkbox"]') || !canSel || cb.disabled) return;
              cb.checked = !cb.checked;
              loanSealSelectionByItemHrid.set(eff.itemHrid, cb.checked);
              updateLoanCalcButtonState(root);
            }
          },
          cb,
          el("span", { className: `mwi-lab-clear-rate-control__loan-item__name`, textContent: eff.labelText }),
          el("span", {
            className: warn ? `mwi-lab-clear-rate-control__loan-item-status mwi-lab-clear-rate-control__loan-item-status--warn` : "mwi-lab-clear-rate-control__loan-item-status",
            textContent: statusText,
            title: eff.isActive && eff.activeBuff?.expiresAt ? String(eff.activeBuff.expiresAt) : null
          })
        );
        list.appendChild(row);
      }
      updateLoanCalcButtonState(root);
      positionLoanSealPanel(root);
    }
    function loadRoomLogPanelPosition() {
      const fb = { left: Math.max(10, (window.innerWidth || 1280) - 360), top: 92 };
      try {
        const p = JSON.parse(localStorage.getItem(ROOM_LOG_POSITION_STORAGE_KEY) || "null");
        if (p && typeof p === "object") return { left: Math.floor(finiteNumber(p.left, fb.left)), top: Math.floor(finiteNumber(p.top, fb.top)) };
      } catch (_e) {
      }
      return fb;
    }
    function applyRoomLogPanelPosition(panel, pos, persist = false) {
      if (!panel) return;
      const rect = panel.getBoundingClientRect();
      const pw = Math.max(280, Math.ceil(rect?.width || 340));
      const ph = Math.max(180, Math.ceil(rect?.height || 320));
      const vw = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 1280);
      const vh = Math.max(240, window.innerHeight || document.documentElement.clientHeight || 720);
      const left = Math.min(Math.max(8, vw - pw - 8), Math.max(8, Math.floor(finiteNumber(pos?.left, 8))));
      const top = Math.min(Math.max(8, vh - ph - 8), Math.max(8, Math.floor(finiteNumber(pos?.top, 8))));
      panel.style.left = `${left}px`;
      panel.style.top = `${top}px`;
      panel.style.right = "auto";
      if (persist) {
        try {
          localStorage.setItem(ROOM_LOG_POSITION_STORAGE_KEY, JSON.stringify({ left, top }));
        } catch (_e) {
        }
      }
    }
    function ensureRoomLogFloatingPanel() {
      let root = document.getElementById(ROOM_LOG_FLOAT_ID);
      if (root) return root;
      const clearBtn = el("button", {
        type: "button",
        className: "mwi-lab-room-log-floating__clear",
        textContent: t("roomLogClear"),
        onClick: (ev) => {
          stopEvent(ev);
          roomLogSessions = [];
          activeRoomLogSession = null;
          persistRoomLogStorage();
          refreshRoomLogPanelIfVisible();
        }
      });
      const closeBtn = el("button", {
        type: "button",
        className: "mwi-lab-room-log-floating__close",
        title: t("roomLogClose"),
        textContent: "×",
        onClick: (ev) => {
          stopEvent(ev);
          root.setAttribute("hidden", "hidden");
        }
      });
      const header = el(
        "div",
        { className: "mwi-lab-room-log-floating__header" },
        el("div", { className: "mwi-lab-room-log-floating__title", textContent: t("roomLogTitleFmt", { count: ROOM_LOG_MAX_SESSIONS }) }),
        el("div", { className: "mwi-lab-room-log-floating__actions" }, clearBtn, closeBtn)
      );
      root = el(
        "div",
        { id: ROOM_LOG_FLOAT_ID, className: LOG_CLS, hidden: "hidden" },
        header,
        el("div", { className: "mwi-lab-clear-rate-control__log-panel" }, el("div", { className: "mwi-lab-clear-rate-control__log-list" }))
      );
      document.body.appendChild(root);
      applyRoomLogPanelPosition(root, loadRoomLogPanelPosition(), false);
      header.addEventListener("pointerdown", (ev) => {
        if (ev?.target?.closest?.(`.mwi-lab-room-log-floating__close`) || !(ev instanceof PointerEvent) || ev.button !== 0) return;
        ev.preventDefault();
        const init = root.getBoundingClientRect();
        const sx = ev.clientX, sy = ev.clientY;
        const onMove = (m) => applyRoomLogPanelPosition(root, { left: init.left + m.clientX - sx, top: init.top + m.clientY - sy }, false);
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          const r = root.getBoundingClientRect();
          applyRoomLogPanelPosition(root, { left: r.left, top: r.top }, true);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });
      if (!roomLogResizeHandler) {
        roomLogResizeHandler = () => {
          const panel = document.getElementById(ROOM_LOG_FLOAT_ID);
          if (!panel || panel.hasAttribute("hidden")) return;
          const r = panel.getBoundingClientRect();
          applyRoomLogPanelPosition(panel, { left: r.left, top: r.top }, true);
        };
        window.addEventListener("resize", roomLogResizeHandler);
      }
      return root;
    }
    function setRoomLogPanelOpen(opening) {
      const panel = opening ? ensureRoomLogFloatingPanel() : document.getElementById(ROOM_LOG_FLOAT_ID);
      if (!panel) return;
      if (opening) {
        panel.removeAttribute("hidden");
        applyRoomLogPanelPosition(panel, loadRoomLogPanelPosition(), false);
        renderRoomLogPanel();
      } else {
        panel.setAttribute("hidden", "hidden");
      }
    }
    function renderRoomLogPanel() {
      const root = ensureRoomLogFloatingPanel();
      const title = root?.querySelector(`.mwi-lab-room-log-floating__title`);
      const list = root?.querySelector(`.mwi-lab-clear-rate-control__log-list`);
      if (!title || !list) return;
      title.textContent = t("roomLogTitleFmt", { count: ROOM_LOG_MAX_SESSIONS });
      const clearBtn = root.querySelector(`.mwi-lab-room-log-floating__clear`);
      if (clearBtn) {
        clearBtn.textContent = t("roomLogClear");
        clearBtn.title = t("roomLogClear");
      }
      const closeBtn = root.querySelector(`.mwi-lab-room-log-floating__close`);
      if (closeBtn) closeBtn.title = t("roomLogClose");
      list.textContent = "";
      if (!roomLogSessions.length) {
        list.appendChild(el("div", { className: "mwi-lab-clear-rate-control__log-meta", textContent: t("roomLogEmpty") }));
        return;
      }
      for (const s of roomLogSessions.slice(0, ROOM_LOG_MAX_SESSIONS)) {
        const lv = nonNegInt(s?.recommendedLevel);
        const rawName = String(s?.skillName || "").trim();
        const cleanName = rawName ? rawName.replace(/^(技能|skill|skilling|强化|enhancing)\s*[·.:：\-]?\s*/i, "").trim() || rawName : "--";
        const durText = nonNegInt(s?.startedAt) ? t("roomLogDurationFmt", { seconds: Math.max(0, Math.round(Math.max(0, (nonNegInt(s.endedAt) || Date.now()) - nonNegInt(s.startedAt)) / 1e3)) }) : "--";
        const timeText = s?.mode === "combat" ? durText : `${durText} | ${t("roomLogExpFmt", { value: formatTrimNumber(s?.totalExperience) })}`;
        const metaText = s?.mode === "combat" ? t("roomLogComingSoon") : [
          t("roomLogRateFmt", { success: formatRoomLogPercent(clamp01(finiteNumber(s?.successRate)) * 100), double: formatRoomLogPercent(clamp01(finiteNumber(s?.doubleChance)) * 100) }),
          ...s?.mode === "enhancing" ? [t("roomLogEnhFmt", { current: nonNegInt(s.currentEnhLevel), target: nonNegInt(s.targetLevel) })] : [t("roomLogWorkFmt", { value: getEffectiveSkillingProgressPerSuccess(s?.progressPerAction) }), t("roomLogProgressFmt", { current: formatRoomLogPercent(Math.max(0, finiteNumber(s?.currentProgressPct))), target: 100 })]
        ].join(" | ");
        const actionRow = el("div", { className: `mwi-lab-clear-rate-control__log-item__actions` });
        const actions = Array.isArray(s?.actions) ? s.actions : [];
        if (!actions.length) {
          actionRow.appendChild(el("span", { className: `mwi-lab-clear-rate-control__log-action mwi-lab-clear-rate-control__log-action--unknown`, textContent: "--" }));
        } else {
          actions.forEach((a, i) => {
            if (i > 0) actionRow.appendChild(el("span", { className: `mwi-lab-clear-rate-control__log-item__sep`, textContent: " - " }));
            const oc = ["double", "success", "fail"].includes(a?.outcome) ? a.outcome : "unknown";
            actionRow.appendChild(el("span", { className: `mwi-lab-clear-rate-control__log-action mwi-lab-clear-rate-control__log-action--${oc}`, textContent: String(a?.text || "?") }));
          });
        }
        const incReasons = Array.isArray(s?.incompleteReasons) ? s.incompleteReasons : [];
        const incBadge = s?.incomplete || !s?.completed ? el("span", { className: "mwi-lab-clear-rate-control__log-incomplete", textContent: incReasons.includes("action_gap") ? `${t("roomLogIncomplete")} · ${t("roomLogActionGap")}` : t("roomLogIncomplete") }) : null;
        list.appendChild(el(
          "div",
          { className: "mwi-lab-clear-rate-control__log-item" },
          el(
            "div",
            { className: `mwi-lab-clear-rate-control__log-item__header` },
            el("span", { textContent: lv > 0 ? `${cleanName} Lv.${lv}` : cleanName }),
            el("span", { className: `mwi-lab-clear-rate-control__log-item__time`, textContent: timeText }),
            incBadge
          ),
          el("div", { className: "mwi-lab-clear-rate-control__log-meta", textContent: metaText }),
          actionRow
        ));
      }
    }
    function bindControlPanelInteractions(root) {
      if (!root || root["__mwiLabControlBound"]) return;
      const onClick = (cls, fn) => {
        const btn = root.querySelector(`.${cls}`);
        if (btn) {
          btn.addEventListener("click", (ev) => {
            stopEvent(ev);
            fn();
          }, true);
        }
      };
      onClick(`${CTRL_CLS}__button`, () => runManualUpdate());
      onClick("mwi-lab-clear-rate-control__loan-toggle", () => {
        const panel = root.querySelector(`.mwi-lab-clear-rate-control__loan-panel`);
        if (!panel) return;
        if (panel.hasAttribute("hidden")) {
          setRoomLogPanelOpen(false);
          panel.removeAttribute("hidden");
          renderLoanSealPanel(root);
          window.setTimeout(() => {
            if (root.isConnected && isLoanSealPanelOpen(root)) renderLoanSealPanel(root);
          }, 180);
        } else {
          panel.setAttribute("hidden", "hidden");
        }
      });
      onClick("mwi-lab-clear-rate-control__log-toggle", () => {
        root.querySelector(`.mwi-lab-clear-rate-control__loan-panel`)?.setAttribute("hidden", "hidden");
        const p = document.getElementById(ROOM_LOG_FLOAT_ID);
        setRoomLogPanelOpen(!(Boolean(p) && !p.hasAttribute("hidden")));
      });
      onClick("mwi-lab-clear-rate-control__loan-calc", () => {
        const state = getGameState();
        const selected = Array.from(loanSealSelectionByItemHrid.entries()).filter(([, on]) => on).map(([k]) => String(k));
        const opts = buildLoanSimulationOptions(state, buildLoanSealEffectCatalog(state, getInitClientData()), selected);
        if (opts) runManualUpdate({ loanPersonalActionTypeBuffsDict: opts.loanPersonalActionTypeBuffsDict, selectedSealItemHrids: opts.selectedSealItemHrids });
      });
      bindNumberInput(root.querySelector(`.${CTRL_CLS}__settings-input`), {
        load: loadCombatSimTrialsSetting,
        save: saveCombatSimTrialsSetting,
        fallback: DEFAULT_COMBAT_SIM_TRIALS,
        intSync: true,
        capture: true
      });
      root["__mwiLabControlBound"] = true;
    }
    function createControlPanel() {
      let root = document.getElementById(CONTROL_ID);
      if (root && root.getAttribute("data-mwi-lab-clear-schema") !== "6") {
        root.remove();
        root = null;
      }
      if (root) {
        const lbl = root.querySelector(`.${CTRL_CLS}__settings-label`);
        if (lbl) lbl.textContent = t("combatTrials");
        const logBtn = root.querySelector(`.mwi-lab-clear-rate-control__log-toggle`);
        if (logBtn) logBtn.textContent = t("roomLog");
        const txt = root.querySelector(`.${CTRL_CLS}__text`);
        if (txt && !String(txt.textContent || "").trim()) txt.textContent = t("pending");
      } else {
        root = el("div", { id: CONTROL_ID, className: CTRL_CLS, "data-mwi-lab-clear-schema": "6" });
        root.innerHTML = `
<button type="button" class="${CTRL_CLS}__button">${t("calcMaze")}</button>
<div class="${CTRL_CLS}__settings">
  <span class="${CTRL_CLS}__settings-label">${t("combatTrials")}</span>
  <input type="number" class="${CTRL_CLS}__settings-input" min="${MIN_COMBAT_SIM_TRIALS}" max="${MAX_COMBAT_SIM_TRIALS}" step="1" value="${DEFAULT_COMBAT_SIM_TRIALS}" inputmode="numeric" />
</div>
<button type="button" class="mwi-lab-clear-rate-control__log-toggle">${t("roomLog")}</button>
<div class="${CTRL_CLS}__progress">
  <div class="${CTRL_CLS}__track"><div class="${CTRL_CLS}__bar"></div></div>
  <div class="${CTRL_CLS}__text">${t("pending")}</div>
</div>`;
      }
      bindControlPanelInteractions(root);
      refreshRoomLogPanelIfVisible();
      return root;
    }
    function findLongestPathControlHost(gridParent) {
      if (!gridParent) return null;
      const searchRoot = gridParent.closest('div[class*="LabyrinthPanel_activeRun"]') || gridParent.parentElement || gridParent;
      let marker = null;
      for (const xp of [
        ".//*[contains(normalize-space(text()), '最长路径')]",
        ".//*[contains(translate(normalize-space(text()), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), 'longest path')]"
      ]) {
        const snap = document.evaluate(xp, searchRoot, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        for (let i = 0; i < snap.snapshotLength; i++) {
          const node = snap.snapshotItem(i);
          const txt = String(node?.textContent || "").trim();
          if (txt && txt.length <= 96) {
            marker = node;
            break;
          }
        }
        if (marker) break;
      }
      if (!marker) {
        marker = Array.from(searchRoot.querySelectorAll("div, span, p, strong")).find((n) => {
          if (n.childElementCount > 0) return false;
          const txt = String(n.textContent || "").replace(/\s+/g, "").toLowerCase();
          return txt.includes("最长路径") || txt.includes("longestpath");
        });
      }
      if (!marker) return null;
      for (let d = 0, host = marker.parentElement; d < 4 && host; d++, host = host.parentElement) {
        if (getComputedStyle(host).display.includes("flex")) return host;
      }
      return marker.parentElement;
    }
    function ensureControlPanel(gridParent) {
      if (!gridParent) return document.getElementById(CONTROL_ID);
      const root = createControlPanel();
      const inlineHost = findLongestPathControlHost(gridParent);
      if (inlineHost) {
        root.classList.add(`${CTRL_CLS}--inline`);
        root.classList.remove(`${CTRL_CLS}--block`);
        if (root.parentElement !== inlineHost) inlineHost.appendChild(root);
      } else {
        const gridContainer = gridParent.parentElement || gridParent;
        const host = gridContainer.parentElement || gridContainer;
        if (!host) return document.getElementById(CONTROL_ID);
        root.classList.add(`${CTRL_CLS}--block`);
        root.classList.remove(`${CTRL_CLS}--inline`);
        if (root.parentElement !== host || root.nextElementSibling !== gridContainer) host.insertBefore(root, gridContainer);
      }
      if (isLoanSealPanelOpen(root)) positionLoanSealPanel(root);
      return root;
    }
    function setControlStatus(status) {
      const root = document.getElementById(CONTROL_ID);
      if (!root) return;
      const btn = root.querySelector(`.${CTRL_CLS}__button`);
      if (btn && Object.hasOwn(status, "running")) {
        const running = Boolean(status.running);
        btn.disabled = running;
        btn.textContent = running ? t("calculating") : t("calcMaze");
        for (const cls of ["mwi-lab-clear-rate-control__loan-toggle", "mwi-lab-clear-rate-control__log-toggle", `${CTRL_CLS}__settings-input`]) {
          const node = root.querySelector(`.${cls}`);
          if (node) node.disabled = running;
        }
        const loanCalc = root.querySelector(`.mwi-lab-clear-rate-control__loan-calc`);
        if (loanCalc) {
          if (running) loanCalc.disabled = true;
          else updateLoanCalcButtonState(root);
        }
      }
      const bar = root.querySelector(`.${CTRL_CLS}__bar`);
      if (bar && Object.hasOwn(status, "ratio")) {
        bar.style.width = `${(clamp01(finiteNumber(status.ratio)) * 100).toFixed(1)}%`;
      }
      const text = root.querySelector(`.${CTRL_CLS}__text`);
      if (text && typeof status.message === "string") text.textContent = status.message;
    }
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));
    function createProgressTracker(totalUnits) {
      const safeTotal = Math.max(1, Math.floor(finiteNumber(totalUnits, 1)));
      let completed = 0;
      const update = (msg) => {
        const ratio = clamp01(completed / safeTotal);
        setControlStatus({ running: true, ratio, message: msg || t("progressFmt", { percent: Math.round(ratio * 100) }) });
      };
      update(t("preparing"));
      return {
        add(units = 1, msg) {
          completed = Math.min(safeTotal, completed + nonNegInt(units));
          update(msg);
        },
        finish(msg) {
          completed = safeTotal;
          update(msg || t("calcDone"));
        }
      };
    }
    async function fetchCombatWorkerChunkText(url) {
      const res = await fetch(url, { cache: "force-cache", credentials: "omit" });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return res.text();
    }
    function buildCombatSimulatorWorkerSource(vendorChunkSource, workerChunkSource) {
      const prelude = `"use strict";
var __webpack_modules__ = {}, __webpack_module_cache__ = {};
function __webpack_require__(id) {
  if (__webpack_module_cache__[id] !== undefined) return __webpack_module_cache__[id].exports;
  var mod = (__webpack_module_cache__[id] = { exports: {} });
  if (!__webpack_modules__[id]) throw new Error("Missing webpack module: " + id);
  __webpack_modules__[id](mod, mod.exports, __webpack_require__);
  return mod.exports;
}
__webpack_require__.o = function (o, p) { return Object.hasOwn(o, p); };
__webpack_require__.d = function (e, def) {
  for (var k in def) if (__webpack_require__.o(def, k) && !__webpack_require__.o(e, k)) Object.defineProperty(e, k, { enumerable: true, get: def[k] });
};
__webpack_require__.r = function (e) {
  if (typeof Symbol !== "undefined" && Symbol.toStringTag) Object.defineProperty(e, Symbol.toStringTag, { value: "Module" });
  Object.defineProperty(e, "__esModule", { value: true });
};
var __webpack_chunk_array__ = [];
__webpack_chunk_array__.push = function (data) {
  var mods = data[1] || {}, rt = data[2];
  for (var id in mods) if (__webpack_require__.o(mods, id)) __webpack_modules__[id] = mods[id];
  if (rt) rt(__webpack_require__);
};
self["webpackChunkmwicombatsimulator"] = __webpack_chunk_array__;`;
      const suffix = `
(function () {
  var Player = __webpack_require__("./src/combatsimulator/player.js").default;
  var CombatSimulator = __webpack_require__("./src/combatsimulator/combatSimulator.js").default;
  var Labyrinth = __webpack_require__("./src/combatsimulator/labyrinth.js").default;
  var ONE_SEC_NS = 1e9, ONE_HOUR_NS = 3600 * ONE_SEC_NS;
  var PERSONAL_SEAL_DETAILS = {
    "/items/seal_of_combat_drop": { typeHrid: "/buff_types/combat_drop_quantity", flatBoost: 0.15, ratioBoost: 0 },
    "/items/seal_of_attack_speed": { typeHrid: "/buff_types/attack_speed", flatBoost: 0, ratioBoost: 0.15 },
    "/items/seal_of_cast_speed": { typeHrid: "/buff_types/cast_speed", flatBoost: 0.15, ratioBoost: 0 },
    "/items/seal_of_damage": { typeHrid: "/buff_types/damage", flatBoost: 0, ratioBoost: 0.08 },
    "/items/seal_of_critical_rate": { typeHrid: "/buff_types/critical_rate", flatBoost: 0.1, ratioBoost: 0 },
    "/items/seal_of_wisdom": { typeHrid: "/buff_types/wisdom", flatBoost: 0.2, ratioBoost: 0 },
    "/items/seal_of_rare_find": { typeHrid: "/buff_types/rare_find", flatBoost: 0.6, ratioBoost: 0 }
  };

  function clone(v) {
    if (v === null || v === undefined) return v;
    return typeof structuredClone === "function" ? structuredClone(v) : JSON.parse(JSON.stringify(v));
  }
  function finite(v, fb) { var n = Number(v); return Number.isFinite(n) ? n : fb; }
  function uniqueStrings(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null), out = [];
    for (var i = 0; i < raw.length; i++) {
      var s = String(raw[i] || "");
      if (s && !seen[s]) { seen[s] = true; out.push(s); }
    }
    return out;
  }
  function normalizeBuffs(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = Object.create(null), out = [];
    for (var i = 0; i < raw.length; i++) {
      var b = raw[i], typeHrid = String((b && b.typeHrid) || "");
      if (!typeHrid) continue;
      var norm = {
        uniqueHrid: String((b && b.uniqueHrid) || ""),
        typeHrid: typeHrid,
        ratioBoost: finite(b && b.ratioBoost, 0),
        ratioBoostLevelBonus: finite(b && b.ratioBoostLevelBonus, 0),
        flatBoost: finite(b && b.flatBoost, 0),
        flatBoostLevelBonus: finite(b && b.flatBoostLevelBonus, 0),
        startTime: String((b && b.startTime) || "0001-01-01T00:00:00Z"),
        duration: Math.max(0, finite(b && b.duration, 0))
      };
      var key = [norm.typeHrid, norm.ratioBoost, norm.ratioBoostLevelBonus, norm.flatBoost, norm.flatBoostLevelBonus, norm.duration].join("|");
      if (!seen[key]) { seen[key] = true; out.push(norm); }
    }
    return out;
  }
  function buildPersonalBuffs(raw) {
    var items = uniqueStrings(raw), buffs = [];
    for (var i = 0; i < items.length; i++) {
      var hrid = items[i], d = PERSONAL_SEAL_DETAILS[hrid];
      if (!d) continue;
      buffs.push({
        uniqueHrid: "/buff_uniques/personal_" + hrid.split("/").pop(),
        typeHrid: d.typeHrid,
        ratioBoost: d.ratioBoost,
        ratioBoostLevelBonus: 0,
        flatBoost: d.flatBoost,
        flatBoostLevelBonus: 0,
        startTime: "0001-01-01T00:00:00Z",
        duration: 0
      });
    }
    return normalizeBuffs(buffs);
  }
  function patchEncounterRecorder() {
    var proto = CombatSimulator && CombatSimulator.prototype;
    if (!proto || proto.__mwiLabEncounterRecorderPatched) return;
    var origStart = proto.startNewEncounter, origEnd = proto.checkEncounterEnd;
    if (typeof origStart !== "function" || typeof origEnd !== "function") return;
    proto.startNewEncounter = function () {
      var res = origStart.apply(this, arguments);
      if (this && this.labyrinth) {
        if (!this.__mwiLabEncounterStats || !Array.isArray(this.__mwiLabEncounterStats.completed)) {
          this.__mwiLabEncounterStats = { completed: [], currentStartNs: null };
        }
        this.__mwiLabEncounterStats.currentStartNs = Math.max(0, finite(this.simulationTime, 0));
      }
      return res;
    };
    proto.checkEncounterEnd = function () {
      var before = Math.max(0, Math.floor(finite(this && this.simResult ? this.simResult.encounters : 0, 0)));
      var stats = this && this.__mwiLabEncounterStats;
      var startNs = stats ? finite(stats.currentStartNs, NaN) : NaN;
      var ended = origEnd.apply(this, arguments);
      if (ended && this && this.labyrinth) {
        if (!stats || !Array.isArray(stats.completed)) stats = this.__mwiLabEncounterStats = { completed: [], currentStartNs: null };
        var after = Math.max(0, Math.floor(finite(this && this.simResult ? this.simResult.encounters : 0, 0)));
        var reason = after > before ? "success" : (this.allPlayersDead === true ? "death" : "timeout");
        var endNs = Math.max(0, finite(this.simulationTime, 0));
        var beginNs = Number.isFinite(startNs) ? Math.max(0, startNs) : endNs;
        stats.completed.push({ reason: reason, startNs: beginNs, endNs: endNs, durationNs: Math.max(0, endNs - beginNs) });
        stats.currentStartNs = null;
      }
      return ended;
    };
    proto.__mwiLabEncounterRecorderPatched = true;
  }
  function getDeathCount(simResult, playerHrid) {
    var deaths = simResult && simResult.deaths;
    if (!deaths || typeof deaths !== "object") return 0;
    var direct = Math.floor(finite(deaths[playerHrid], 0));
    if (direct > 0) return direct;
    var total = 0;
    for (var k in deaths) {
      if (Object.hasOwn(deaths, k) && String(k).indexOf("player") === 0) {
        total += Math.max(0, Math.floor(finite(deaths[k], 0)));
      }
    }
    return total;
  }
  async function simulateSingleRoomBatch(params) {
    var roomSec = Math.max(1, Number(params.roomDurationSeconds) || 120);
    var trials = Math.max(1, Math.floor(Number(params.trials) || 1));
    var roomLevel = Math.max(1, Math.floor(Number(params.mazeDifficulty) || 100));
    var monsterHrid = String(params.monsterHrid || "");
    var playerDto = clone(params.playerDto);
    if (!playerDto || !monsterHrid) throw new Error("Missing playerDto or monsterHrid");

    var player;
    try {
      player = Player.createFromDTO(playerDto);
    } catch (beltErr) {
      if (playerDto && playerDto.equipment && playerDto.equipment["/equipment_types/belt"]) {
        var fallbackDto = clone(playerDto);
        delete fallbackDto.equipment["/equipment_types/belt"];
        player = Player.createFromDTO(fallbackDto);
      } else {
        throw beltErr;
      }
    }
    player.food = [null, null, null];
    player.drinks = [null, null, null];
    player.extraBuffs = normalizeBuffs(buildPersonalBuffs(params.playerPersonalBuffItemHrids).concat(params.labyrinthCombatBuffs || []));
    var labyrinth = new Labyrinth(monsterHrid, roomLevel, uniqueStrings(params.mazeCrateItemHrids));
    player.zoneBuffs = labyrinth && Array.isArray(labyrinth.buffs) ? labyrinth.buffs : [];

    patchEncounterRecorder();
    var simulator = new CombatSimulator([player], null, labyrinth, { enableHpMpVisualization: false });
    var limitNs = Math.max(1, Math.floor(roomSec * trials * ONE_SEC_NS));
    simulator.__mwiLabEncounterStats = { completed: [], currentStartNs: null };
    var simResult = await simulator.simulate(limitNs);

    var encounters = Math.max(0, Math.floor(finite(simResult && simResult.encounters, 0)));
    var deaths = clone((simResult && simResult.deaths) || {});
    var completedEnc = Array.isArray(simulator.__mwiLabEncounterStats && simulator.__mwiLabEncounterStats.completed)
      ? simulator.__mwiLabEncounterStats.completed.slice() : [];
    var failedByDeath = Math.max(0, getDeathCount(simResult, String(player.hrid || "player1")));
    var failedByTimeout = Math.max(0, completedEnc.length - encounters - failedByDeath);
    var completedTrials = Math.max(0, encounters + failedByDeath + failedByTimeout);
    var simulatedNs = Math.max(0, finite(simResult && simResult.simulatedTime, limitNs));
    var completedSpentNs = 0, minSec = Infinity, maxSec = 0;
    for (var i = 0; i < completedEnc.length; i++) {
      var durNs = Math.max(0, finite(completedEnc[i] && completedEnc[i].durationNs, 0));
      completedSpentNs += durNs;
      var sec = durNs / ONE_SEC_NS;
      if (sec < minSec) minSec = sec;
      if (sec > maxSec) maxSec = sec;
    }
    if (!Number.isFinite(minSec)) minSec = 0;
    var lastFinishNs = Math.max(0, finite(simResult && simResult.lastEncounterFinishTime, 0));
    var completedTimeNs = lastFinishNs > 0 ? lastFinishNs : completedSpentNs;
    return {
      successes: encounters,
      trials: completedTrials,
      totalSpentSeconds: Math.max(0, completedTimeNs / ONE_SEC_NS),
      minElapsedSeconds: minSec,
      maxElapsedSeconds: maxSec,
      failedByTimeout: failedByTimeout,
      failedByDeath: failedByDeath,
      debug: {
        encounters: encounters,
        simulatedTime: simulatedNs,
        deaths: deaths
      }
    };
  }
  self.onmessage = async function (event) {
    var data = event && event.data ? event.data : {};
    if (data.type !== "simulate_room") return;
    try {
      var trials = Math.max(1, Math.floor(Number(data.trials) || 1));
      var run = await simulateSingleRoomBatch({
        playerDto: data.playerDto,
        playerPersonalBuffItemHrids: data.playerPersonalBuffItemHrids,
        labyrinthCombatBuffs: data.labyrinthCombatBuffs,
        monsterHrid: data.monsterHrid,
        mazeDifficulty: data.mazeDifficulty,
        roomDurationSeconds: data.roomDurationSeconds,
        mazeCrateItemHrids: data.mazeCrateItemHrids,
        trials: trials
      });
      self.postMessage({ type: "room_progress", requestId: data.requestId, completed: trials, trials: trials });
      self.postMessage({
        type: "room_result",
        requestId: data.requestId,
        successes: Math.max(0, Math.floor(finite(run.successes, 0))),
        trials: Math.max(1, Math.floor(finite(run.trials, trials))),
        totalSpentSeconds: Math.max(0, finite(run.totalSpentSeconds, 0)),
        minElapsedSeconds: Math.max(0, finite(run.minElapsedSeconds, 0)),
        maxElapsedSeconds: Math.max(0, finite(run.maxElapsedSeconds, 0)),
        failedByTimeout: Math.max(0, Math.floor(finite(run.failedByTimeout, 0))),
        failedByDeath: Math.max(0, Math.floor(finite(run.failedByDeath, 0))),
        firstRunDebug: run.debug || null
      });
    } catch (err) {
      self.postMessage({ type: "room_error", requestId: data.requestId, error: err && err.message ? err.message : String(err) });
    }
  };
})();`;
      return [prelude, vendorChunkSource, workerChunkSource, suffix].join("\n\n");
    }
    function resetCombatSimulatorWorker(error) {
      if (combatSimulatorWorker) {
        try {
          combatSimulatorWorker.terminate();
        } catch (_e) {
        }
      }
      combatSimulatorWorker = null;
      if (combatSimulatorWorkerUrl) {
        URL.revokeObjectURL(combatSimulatorWorkerUrl);
        combatSimulatorWorkerUrl = "";
      }
      if (combatWorkerPendingRequests.size > 0) {
        const reason = error || new Error("Combat worker reset");
        for (const pending of combatWorkerPendingRequests.values()) pending.reject(reason);
        combatWorkerPendingRequests.clear();
      }
    }
    async function ensureCombatSimulatorWorker() {
      const simUrls = resolveCombatSimUrls(getInitClientData());
      if (combatSimulatorWorker && combatWorkerScriptChannel === simUrls.channel) return combatSimulatorWorker;
      if (combatSimulatorWorker && combatWorkerScriptChannel !== simUrls.channel) {
        resetCombatSimulatorWorker(new Error("Combat simulator channel switched"));
        combatWorkerScriptPromise = null;
      }
      if (!combatWorkerScriptPromise || combatWorkerScriptChannel !== simUrls.channel) {
        combatWorkerScriptChannel = simUrls.channel;
        combatWorkerScriptPromise = Promise.all([
          fetchCombatWorkerChunkText(simUrls.vendorUrl),
          fetchCombatWorkerChunkText(simUrls.workerUrl)
        ]).then(([vendor, worker2]) => buildCombatSimulatorWorkerSource(vendor, worker2));
      }
      const workerSource = await combatWorkerScriptPromise;
      combatSimulatorWorkerUrl = URL.createObjectURL(new Blob([workerSource], { type: "text/javascript" }));
      const worker = new Worker(combatSimulatorWorkerUrl);
      worker.addEventListener("message", (event) => {
        const msg = event?.data || {};
        const pending = combatWorkerPendingRequests.get(msg.requestId);
        if (!pending) return;
        if (msg.type === "room_progress") {
          const target = Math.min(pending.trials, Math.max(0, Math.floor(finiteNumber(msg.completed))));
          const delta = Math.max(0, target - pending.completed);
          pending.completed = target;
          if (delta > 0 && pending.progressTracker) pending.progressTracker.add(delta);
          return;
        }
        combatWorkerPendingRequests.delete(msg.requestId);
        if (msg.type === "room_result") {
          if (pending.progressTracker && pending.completed < pending.trials) pending.progressTracker.add(pending.trials - pending.completed);
          pending.resolve(msg);
        } else {
          pending.reject(new Error(String(msg.error || "Unknown combat worker error")));
        }
      });
      worker.addEventListener("error", (event) => {
        resetCombatSimulatorWorker(new Error(event?.message || "Combat simulator worker crashed"));
        combatWorkerScriptPromise = null;
      });
      combatSimulatorWorker = worker;
      return combatSimulatorWorker;
    }
    async function simulateCombatRoomWithWorker(params, progressTracker) {
      const worker = await ensureCombatSimulatorWorker();
      const requestId = ++combatWorkerRequestId;
      const trials = Math.max(1, Math.floor(finiteNumber(params?.trials, 1)));
      return new Promise((resolve, reject) => {
        combatWorkerPendingRequests.set(requestId, { resolve, reject, completed: 0, trials, progressTracker });
        try {
          worker.postMessage({
            type: "simulate_room",
            requestId,
            playerDto: deepCloneJson(params.playerDto),
            playerPersonalBuffItemHrids: deepCloneJson(params.playerPersonalBuffItemHrids),
            labyrinthCombatBuffs: deepCloneJson(params.labyrinthCombatBuffs),
            monsterHrid: params.monsterHrid,
            mazeDifficulty: params.mazeDifficulty,
            roomDurationSeconds: params.roomDurationSeconds,
            mazeCrateItemHrids: deepCloneJson(params.mazeCrateItemHrids),
            trials
          });
        } catch (err) {
          combatWorkerPendingRequests.delete(requestId);
          reject(err);
        }
      });
    }
    function getGridRoomCells(parent) {
      return Array.from(parent.children).filter((n) => String(n.className || "").includes("LabyrinthPanel_roomCell"));
    }
    function findRoomGridParent(totalCells) {
      if (cachedRoomGridParentEl && cachedRoomGridParentEl.isConnected && getGridRoomCells(cachedRoomGridParentEl).length === totalCells) {
        return cachedRoomGridParentEl;
      }
      const parentCount = /* @__PURE__ */ new Map();
      for (const cell of document.querySelectorAll('div[class*="LabyrinthPanel_roomCell"]')) {
        if (cell.parentElement) parentCount.set(cell.parentElement, (parentCount.get(cell.parentElement) || 0) + 1);
      }
      const candidates = Array.from(parentCount.entries()).filter(([, c]) => c === totalCells).map(([p]) => p);
      if (!candidates.length) return null;
      cachedRoomGridParentEl = candidates.find((p) => p.querySelector('svg[aria-label="Exit"], use[href$="#flag"], use[xlink\\:href$="#flag"]')) || candidates[0];
      return cachedRoomGridParentEl;
    }
    function findRoomGridCells(totalCells) {
      const p = findRoomGridParent(totalCells);
      return p ? getGridRoomCells(p) : [];
    }
    function parseRoomKey(roomKey) {
      if (!roomKey) return null;
      const [x, y] = String(roomKey).split(",").map(Number);
      return Number.isInteger(x) && Number.isInteger(y) ? { x, y } : null;
    }
    function getRoomKeyFromCell(cell) {
      if (!cell) return "";
      const x = Number(cell.getAttribute("data-room-x"));
      const y = Number(cell.getAttribute("data-room-y"));
      return Number.isInteger(x) && Number.isInteger(y) ? `${x},${y}` : "";
    }
    function parseLabyrinthPathData(pathData) {
      if (Array.isArray(pathData)) return pathData;
      if (typeof pathData === "string" && pathData) {
        try {
          const p = JSON.parse(pathData);
          return Array.isArray(p) ? p : [];
        } catch (_e) {
        }
      }
      return [];
    }
    function getCurrentPathRoomKey(state) {
      const pt = parseLabyrinthPathData(state?.characterLabyrinth?.pathData)[0];
      if (!pt) return "";
      const x = Number(pt.x), y = Number(pt.y);
      return Number.isInteger(x) && Number.isInteger(y) ? `${x},${y}` : "";
    }
    function clearLiveActionRateDisplay() {
      document.getElementById(LIVE_ACTION_RATE_ID)?.remove();
      lastLiveActionRateToken = "";
    }
    function refreshLiveActionRateDisplay(state, roomProgressOverride = null) {
      const rp = roomProgressOverride || (state && typeof state === "object" ? state.labyrinthRoomProgress || null : null);
      if (!rp || typeof rp !== "object") {
        clearLiveActionRateDisplay();
        return;
      }
      const isEnh = rp.targetLevel !== null && rp.targetLevel !== void 0;
      const sc = normalizeChance(rp.successRate);
      const dc = normalizeChance(rp.doubleProgressChance);
      const ac = nonNegInt(rp.actionCounter);
      const token = isEnh ? ["enh", ac, nonNegInt(rp.currentEnhLevel), nonNegInt(rp.targetLevel), Math.round(sc * 1e4), Math.round(dc * 1e4)].join("|") : [
        "skill",
        ac,
        Math.round(clamp01(finiteNumber(rp.currentProgress)) * 1e4),
        Math.round(finiteNumber(rp.currentWorkValue) * 1e3),
        Math.round(finiteNumber(rp.targetWorkValue) * 1e3),
        Math.round(finiteNumber(rp.progressPerAction) * 1e3),
        Math.round(sc * 1e4),
        Math.round(dc * 1e4)
      ].join("|");
      if (token === lastLiveActionRateToken && document.getElementById(LIVE_ACTION_RATE_ID)) return;
      const actionMs = Math.max(1, finiteNumber(rp.actionTimeMs, (isEnh ? BASE_ENHANCING_ACTION_SECONDS : BASE_ACTION_SECONDS) * 1e3));
      const totalAttempts = nonNegInt(ROOM_DURATION_SECONDS * 1e3 / actionMs, 0);
      const attemptsLeft = Math.max(0, totalAttempts - ac);
      let clearChance, text, extraTitle;
      if (isEnh) {
        const targetLevel = nonNegInt(rp.targetLevel);
        if (targetLevel <= 0) {
          clearLiveActionRateDisplay();
          return;
        }
        const curLevel = nonNegInt(rp.currentEnhLevel);
        clearChance = clamp01(finiteNumber(computeEnhancingClearStats({ attempts: attemptsLeft, successChance: sc, doubleChance: dc, targetLevel, startLevel: curLevel })?.clearChance, 0));
        text = t("liveEnhFmt", { chance: (clearChance * 100).toFixed(1), current: curLevel, target: targetLevel, left: attemptsLeft });
        extraTitle = t("liveEnhTitleFmt", { current: curLevel, target: targetLevel });
      } else {
        const targetWork = Math.max(0, finiteNumber(rp.targetWorkValue));
        if (targetWork <= 0) {
          clearLiveActionRateDisplay();
          return;
        }
        let curWork = Math.max(0, finiteNumber(rp.currentWorkValue));
        if (curWork <= 0) {
          const pr = clamp01(finiteNumber(rp.currentProgress));
          if (pr > 0) curWork = targetWork * pr;
        }
        const pps = getEffectiveSkillingProgressPerSuccess(Math.max(0, finiteNumber(rp.progressPerAction)));
        clearChance = clamp01(finiteNumber(computeNonEnhancingClearStats({ attempts: attemptsLeft, successChance: sc, doubleChance: dc, progressPerSuccess: pps, targetProgress: Math.max(0, targetWork - curWork) })?.clearChance, 0));
        text = t("liveBasicFmt", { chance: (clearChance * 100).toFixed(1), left: attemptsLeft });
        extraTitle = t("liveProgressFmt", { current: Math.round(curWork), target: Math.round(targetWork) });
      }
      const title = [
        t("liveSuccessFmt", { chance: (sc * 100).toFixed(1) }),
        t("liveDoubleFmt", { chance: (dc * 100).toFixed(1) }),
        t("liveActionsFmt", { current: ac, total: totalAttempts }),
        extraTitle
      ].join(" | ");
      const actionName = document.querySelector("div[class*='Header_actionName']");
      const host = actionName ? actionName.querySelector("div[class*='Header_displayName']") || actionName : null;
      if (!host) return;
      let node = document.getElementById(LIVE_ACTION_RATE_ID);
      if (!node || node.parentElement !== host) {
        node?.remove();
        node = host.appendChild(el("span", { id: LIVE_ACTION_RATE_ID, className: "mwi-lab-live-action-rate" }));
      }
      node.textContent = text;
      node.style.color = "#ffffff";
      node.style.fontSize = "0.875rem";
      node.title = title;
      lastLiveActionRateToken = token;
    }
    function handleLiveActionRateWsObject(msg) {
      if (!msg || msg.type !== "labyrinth_room_progress") return;
      refreshLiveActionRateDisplay(null, msg);
      handleRoomLogProgressMessage(msg);
    }
    function getRoomAtKey(state, roomKey) {
      const pt = parseRoomKey(roomKey);
      return pt ? state?.characterLabyrinth?.roomData?.[pt.y]?.[pt.x] || null : null;
    }
    function clearSingleRoomDisplay(state, roomKey) {
      const rows = state?.characterLabyrinth?.roomData;
      const pt = parseRoomKey(roomKey);
      if (!pt || !Array.isArray(rows) || !rows.length) return;
      const cols = Array.isArray(rows[0]) ? rows[0].length : 0;
      if (!cols || pt.x < 0 || pt.y < 0 || pt.x >= cols || pt.y >= rows.length) return;
      const cell = findRoomGridCells(rows.length * cols)[pt.y * cols + pt.x];
      if (!cell) return;
      cell.querySelector(`.${BADGE_CLASS2}`)?.remove();
      skillingPreviewByCell.delete(cell);
      combatPreviewByCell.delete(cell);
      activeEstimateRoomKeys.delete(roomKey);
    }
    function syncCompletedRoomCleanup(state) {
      if (!state?.characterLabyrinth) {
        lastProgressRoomKey = "";
        wasRoomChallengeRunning = false;
        lastObservedPathRoomKey = "";
        return;
      }
      const curKey = getCurrentPathRoomKey(state);
      const running = Boolean(state.labyrinthRoomProgress || Array.isArray(state.labyrinthBattleMonsters) && state.labyrinthBattleMonsters.length > 0);
      if (running) {
        if (!wasRoomChallengeRunning) lastProgressRoomKey = curKey || lastObservedPathRoomKey || lastProgressRoomKey;
        else if (!lastProgressRoomKey && curKey) lastProgressRoomKey = curKey;
        wasRoomChallengeRunning = true;
        if (curKey) lastObservedPathRoomKey = curKey;
        return;
      }
      const toCheck = wasRoomChallengeRunning && lastProgressRoomKey ? lastProgressRoomKey : !wasRoomChallengeRunning && lastObservedPathRoomKey && curKey && curKey !== lastObservedPathRoomKey ? lastObservedPathRoomKey : "";
      if (toCheck && !isCalculableRoom(getRoomAtKey(state, toCheck))) clearSingleRoomDisplay(state, toCheck);
      lastProgressRoomKey = "";
      wasRoomChallengeRunning = false;
      lastObservedPathRoomKey = curKey || "";
    }
    function getLabyrinthDisplaySignature(state) {
      const lab = state?.characterLabyrinth;
      return lab ? hashString(stableStringify({ startedAt: String(lab.startedAt || ""), currentFloor: nonNegInt(lab.currentFloor) })) : "";
    }
    function getCalculableRoomEntries(state) {
      const roomData = state?.characterLabyrinth?.roomData;
      if (!Array.isArray(roomData) || !roomData.length) return [];
      const parts = [];
      roomData.forEach((row, y) => {
        if (!Array.isArray(row)) return;
        row.forEach((room, x) => {
          const rt = String(room?.roomType || "");
          if (rt === LABYRINTH_COMBAT_ROOM_TYPE || rt === LABYRINTH_SKILLING_ROOM_TYPE) {
            parts.push(`${x},${y}|${rt}|${room.monsterHrid || ""}|${room.skillHrid || ""}|${nonNegInt(room.recommendedLevel)}`);
          }
        });
      });
      return parts.sort();
    }
    function resetAutoRecalcState() {
      autoRecalcArmed = false;
      autoRecalcLabyrinthSignature = "";
      lastCalculatedCalculableRoomEntries = /* @__PURE__ */ new Set();
      pendingAutoRecalcRoomKeys = /* @__PURE__ */ new Set();
      if (autoRecalcTimerId) {
        window.clearTimeout(autoRecalcTimerId);
        autoRecalcTimerId = 0;
      }
    }
    function getNewCalculableRoomKeys(state) {
      if (!autoRecalcArmed || manualUpdateRunning || !Array.isArray(state?.characterLabyrinth?.roomData)) return [];
      const sig = getLabyrinthDisplaySignature(state);
      if (!sig) return [];
      if (autoRecalcLabyrinthSignature && sig !== autoRecalcLabyrinthSignature) {
        resetAutoRecalcState();
        return [];
      }
      const added = /* @__PURE__ */ new Set();
      for (const entry of getCalculableRoomEntries(state)) {
        if (!lastCalculatedCalculableRoomEntries.has(entry)) {
          const k = entry.split("|")[0];
          if (k) added.add(k);
        }
      }
      return Array.from(added);
    }
    function scheduleAutoRecalcIfNeeded(state) {
      const keys = getNewCalculableRoomKeys(state);
      if (!keys.length) return;
      for (const k of keys) pendingAutoRecalcRoomKeys.add(k);
      if (autoRecalcTimerId) return;
      autoRecalcTimerId = window.setTimeout(() => {
        autoRecalcTimerId = 0;
        for (const k of getNewCalculableRoomKeys(getGameState())) pendingAutoRecalcRoomKeys.add(k);
        const list = Array.from(pendingAutoRecalcRoomKeys);
        pendingAutoRecalcRoomKeys.clear();
        if (list.length) runManualUpdate({ trigger: "auto-new-tiles", roomKeys: list });
      }, 600);
    }
    function markLabyrinthTransition(nextSignature = "", preserveTooltip = false) {
      if (!preserveTooltip) hidePreviewTooltip();
      skillingPreviewByCell = /* @__PURE__ */ new WeakMap();
      combatPreviewByCell = /* @__PURE__ */ new WeakMap();
      activeEstimateRoomKeys.clear();
      const cells = cachedRoomGridParentEl?.isConnected ? getGridRoomCells(cachedRoomGridParentEl) : Array.from(document.querySelectorAll('div[class*="LabyrinthPanel_roomCell"]'));
      for (const cell of cells) cell.querySelector(`.${BADGE_CLASS2}`)?.remove();
      lastProgressRoomKey = "";
      wasRoomChallengeRunning = false;
      lastObservedPathRoomKey = "";
      lastLabyrinthDisplaySignature = String(nextSignature || "");
      resetAutoRecalcState();
    }
    function formatEtaText(expectedSeconds, shownPercent) {
      if (shownPercent === 0 || expectedSeconds === Infinity) return ETA_INFINITE_TEXT;
      if (!Number.isFinite(expectedSeconds)) return "--";
      const s = Math.max(0, Math.ceil(expectedSeconds));
      return s > 999 ? "999+" : `${s}s`;
    }
    function upsertBadge(cell, probability, expectedSeconds, details) {
      let badge = cell.querySelector(`.${BADGE_CLASS2}`);
      if (!badge) {
        cell.style.position = "relative";
        badge = cell.appendChild(el(
          "div",
          { className: BADGE_CLASS2 },
          el("div", { className: `${BADGE_CLASS2}__chance` }),
          el("div", { className: `${BADGE_CLASS2}__eta` })
        ));
      }
      const chanceNode = badge.querySelector(`.${BADGE_CLASS2}__chance`) || badge.appendChild(el("div", { className: `${BADGE_CLASS2}__chance` }));
      const etaNode = badge.querySelector(`.${BADGE_CLASS2}__eta`) || badge.appendChild(el("div", { className: `${BADGE_CLASS2}__eta` }));
      const shownPercent = Math.round(probability * 100);
      chanceNode.textContent = `${shownPercent}%`;
      etaNode.textContent = formatEtaText(expectedSeconds, shownPercent);
      badge.style.backgroundColor = getBadgeColor(probability);
      badge.title = details;
    }
    function computeRoomClearChance(state, initClientData, room, maxEnhancementByItem, options = {}) {
      if (!room || room.roomType !== LABYRINTH_SKILLING_ROOM_TYPE || !room.skillHrid) return null;
      const skillId = skillHridToSkillId(room.skillHrid);
      if (!skillId) return null;
      const actionTypeHrid = skillIdToActionTypeHrid(skillId);
      const isEnh = skillId === "enhancing";
      const crateSel = getLabyrinthCrateSelection(state);
      const upgLevels = resolveLabyrinthUpgradeLevels(options);
      const upgMetrics = buildLabyrinthUpgradeSkillingMetrics(upgLevels);
      const labExpBonus = getLabyrinthUpgradeExperienceBonus(upgLevels);
      const { equipmentMetrics, talismanMetrics, globalMetrics } = getSkillingGlobalMetrics(state, skillId, actionTypeHrid, { includePersonalBuffs: false });
      const fallbackLoadoutMetrics = addSkillingMetrics(cloneSkillingMetrics(equipmentMetrics), talismanMetrics);
      const roomLoadout = getSkillingRoomLoadoutMetrics(state, initClientData, room, skillId, actionTypeHrid, maxEnhancementByItem, fallbackLoadoutMetrics);
      const crateMetrics = getSkillingBuffMetrics(skillId, getCrateBuffs(initClientData, String(crateSel?.teaCrateItemHrid || "")));
      const combined = createEmptySkillingMetrics();
      for (const part of [globalMetrics, roomLoadout.metrics, crateMetrics, upgMetrics]) {
        addSkillingMetrics(combined, part);
      }
      const baseSkillLevel = getSkillLevel(state.characterSkillMap, room.skillHrid);
      const { skillLevelBonus, efficiencyBonus, actionSpeedBonus, successBonus, crateDoubleProgressBonus, gatheringBonus } = combined;
      const expDetail = computeSkillingExperienceBonusForRoom(
        state,
        skillId,
        actionTypeHrid,
        [roomLoadout.metrics, crateMetrics],
        false,
        labExpBonus,
        globalMetrics
      );
      const experienceBonus = finiteNumber(expDetail?.totalBonus);
      const effLevel = baseSkillLevel + skillLevelBonus;
      const roomLevel = Number(room.recommendedLevel || 0);
      const levelBonusOf = (lv) => {
        const d = lv - roomLevel;
        return d >= 0 ? d * 5e-3 : d * 0.01;
      };
      const levelBonus = levelBonusOf(effLevel);
      const successChance = computeSkillingSuccessChance(effLevel, roomLevel, successBonus, BASE_SKILLING_SUCCESS_RATE);
      const doubleChance = clamp01(crateDoubleProgressBonus + gatheringBonus);
      const baseSec = isEnh ? BASE_ENHANCING_ACTION_SECONDS : BASE_ACTION_SECONDS;
      const actionSeconds = baseSec / Math.max(0.05, 1 + actionSpeedBonus);
      const attempts = Math.max(1, Math.floor(ROOM_DURATION_SECONDS / actionSeconds));
      const experiencePerRoom = Math.max(0, Math.max(0, roomLevel * 50) * Math.max(0, finiteNumber(expDetail?.multiplier, 1)));
      const speedDelta = computeActionSpeedDeltaForOneMoreAttempt(baseSec, actionSpeedBonus, attempts);
      const targetEnhLevel = isEnh ? 5 : null;
      const workPower = isEnh ? null : Math.max(0, effLevel * (1 + efficiencyBonus));
      const progressPerSuccess = isEnh ? null : nonNegInt(workPower);
      const targetProgress = isEnh ? null : roomLevel * 10;
      const neededUnits = !isEnh && progressPerSuccess > 0 ? Math.ceil(targetProgress / progressPerSuccess - 1e-9) : 0;
      const effDelta = isEnh ? null : computeEfficiencyDeltaForOneLessProgressUnit(targetProgress, effLevel, efficiencyBonus, neededUnits);
      const runStats = (att, sc, dc, pps = progressPerSuccess) => isEnh ? computeEnhancingClearStats({ attempts: att, successChance: sc, doubleChance: dc, targetLevel: targetEnhLevel, startLevel: 0 }) : computeNonEnhancingClearStats({ attempts: att, successChance: sc, doubleChance: dc, progressPerSuccess: pps, targetProgress });
      const clearStats = runStats(attempts, successChance, doubleChance);
      const chanceOf = (st) => clamp01(finiteNumber(st?.clearChance));
      const nextLvlSucc = computeSkillingSuccessChance(effLevel + 1, roomLevel, successBonus, BASE_SKILLING_SUCCESS_RATE);
      const nextLvlPps = isEnh ? null : nonNegInt((effLevel + 1) * (1 + efficiencyBonus), 0);
      const nextUpgSucc = computeSkillingSuccessChance(effLevel, roomLevel, successBonus + 5e-3, BASE_SKILLING_SUCCESS_RATE);
      const nextUpgDbl = clamp01(doubleChance + 0.01);
      const succUpgLv = getLabyrinthUpgradeLevel(upgLevels, "/labyrinth_upgrades/skilling_success");
      const dblUpgLv = getLabyrinthUpgradeLevel(upgLevels, "/labyrinth_upgrades/skilling_double_progress");
      const clearChance = clearStats.clearChance;
      const expSecSuccess = Number.isFinite(clearStats.expectedAttemptsOnClear) ? clearStats.expectedAttemptsOnClear * actionSeconds : null;
      const expectedSecondsPerClear = clearChance > 0 && Number.isFinite(expSecSuccess) ? (clearChance * expSecSuccess + (1 - clearChance) * ROOM_DURATION_SECONDS) / clearChance : Infinity;
      const expSecWithEntry = clearChance > 0 && Number.isFinite(expSecSuccess) ? (clearChance * (expSecSuccess + ROOM_ENTRY_SECONDS) + (1 - clearChance) * (ROOM_DURATION_SECONDS + ROOM_ENTRY_SECONDS)) / clearChance : Infinity;
      const experiencePerHour = Number.isFinite(expSecWithEntry) && expSecWithEntry > 0 ? Math.max(0, experiencePerRoom * (3600 / expSecWithEntry)) : 0;
      const preview = {
        type: isEnh ? "enhancing" : "skilling",
        ...isEnh ? { targetLevel: targetEnhLevel } : {
          workPower,
          effectiveProgressPerSuccess: progressPerSuccess,
          efficiencyDeltaForOneLessProgressUnit: effDelta,
          efficiencyTierClearChance: effDelta === null ? null : chanceOf(runStats(attempts, successChance, doubleChance, nonNegInt(effLevel * (1 + efficiencyBonus + effDelta), 0)))
        },
        successChance,
        doubleChance,
        attempts,
        actionSeconds,
        speedDeltaForOneMoreAttempt: speedDelta,
        speedTierClearChance: Number.isFinite(speedDelta) ? chanceOf(runStats(attempts + 1, successChance, doubleChance)) : null,
        nextLevelClearChance: chanceOf(runStats(attempts, nextLvlSucc, doubleChance, nextLvlPps)),
        nextSkillingSuccessClearChance: succUpgLv < 12 ? chanceOf(runStats(attempts, nextUpgSucc, doubleChance)) : null,
        nextSkillingDoubleProgressClearChance: dblUpgLv < 12 ? chanceOf(runStats(attempts, successChance, nextUpgDbl)) : null,
        experiencePerRoom,
        experiencePerHour,
        rewardPreview: createRoomRewardPreview(state, room)
      };
      const pct1 = (v) => `${(v * 100).toFixed(1)}%`;
      return {
        clearChance,
        expectedSecondsPerClear,
        skillingPreview: preview,
        debug: [
          `skill=${skillId}`,
          `loadout=${roomLoadout.loadoutInfo.loadout?.name || roomLoadout.loadoutInfo.loadoutId || "current"}`,
          `mode=${roomLoadout.mode}`,
          `base=${baseSkillLevel.toFixed(2)}`,
          `skill+${skillLevelBonus.toFixed(2)}`,
          `globalSkill+${globalMetrics.skillLevelBonus.toFixed(2)}`,
          `lvlBonus=${pct1(levelBonus)}`,
          `eff+${pct1(efficiencyBonus)}`,
          `globalEff+${pct1(globalMetrics.efficiencyBonus)}`,
          upgMetrics.actionSpeedBonus > 0 ? `labAct+${pct1(upgMetrics.actionSpeedBonus)}` : "",
          upgMetrics.efficiencyBonus > 0 ? `labEff+${pct1(upgMetrics.efficiencyBonus)}` : "",
          upgMetrics.successBonus > 0 ? `labSuccess+${pct1(upgMetrics.successBonus)}` : "",
          upgMetrics.crateDoubleProgressBonus > 0 ? `labDouble+${pct1(upgMetrics.crateDoubleProgressBonus)}` : "",
          `exp+${pct1(experienceBonus)}`,
          `exp(wisdom)=${pct1(finiteNumber(expDetail?.genericBonus))}`,
          `exp(skilling)=${pct1(finiteNumber(expDetail?.skillingBonus))}`,
          `exp(skill)=${pct1(finiteNumber(expDetail?.skillBonus))}`,
          labExpBonus > 0 ? `labExp+${pct1(labExpBonus)}` : "",
          `success=${pct1(successChance)}`,
          `globalSuccess+${pct1(globalMetrics.successBonus)}`,
          `double=${pct1(doubleChance)}`,
          isEnh ? `target=+${targetEnhLevel}` : `target=${Math.round(targetProgress)}`,
          isEnh ? "" : `work=${workPower.toFixed(2)}${Math.abs(workPower - progressPerSuccess) > 1e-9 ? `->${progressPerSuccess}` : ""}`,
          `attempts=${attempts}`,
          `eta=${formatEtaText(expectedSecondsPerClear, Math.round(clearChance * 100))}`
        ].filter(Boolean).join(" | ")
      };
    }
    function toPascalCase(text) {
      return String(text || "").split("_").filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join("");
    }
    function getLabyrinthRoomLoadoutSettingKey(room) {
      const raw = room?.roomType === LABYRINTH_SKILLING_ROOM_TYPE ? skillHridToSkillId(room.skillHrid) : room?.roomType === LABYRINTH_COMBAT_ROOM_TYPE ? String(room.monsterHrid || "").split("/").pop() || "" : "";
      const suffix = toPascalCase(raw);
      return suffix ? `labyrinthLoadout${suffix}` : "";
    }
    function getLoadoutById(dict, id) {
      const num = Number(id);
      if (!dict || !Number.isFinite(num)) return null;
      return dict[num] || dict[String(num)] || Object.values(dict).find((v) => Number(v?.id) === num) || null;
    }
    function getLabyrinthRoomLoadout(state, room) {
      const settingKey = getLabyrinthRoomLoadoutSettingKey(room);
      const loadoutId = Number(state?.characterSetting?.[settingKey] || 0);
      return { settingKey, loadoutId, loadout: getLoadoutById(state?.characterLoadoutDict, loadoutId) };
    }
    const isCombatLoadout = (l) => Boolean(l && l.actionTypeHrid === "/action_types/combat");
    function resolveCombatRoomLoadout(state, room) {
      const direct = getLabyrinthRoomLoadout(state, room);
      const selectedLoadoutId = Number(direct.loadoutId || 0);
      if (isCombatLoadout(direct.loadout) && selectedLoadoutId > 0) return { ...direct, source: "room", selectedLoadoutId };
      const counts = /* @__PURE__ */ new Map();
      for (const row of Array.isArray(state?.characterLabyrinth?.roomData) ? state.characterLabyrinth.roomData : []) {
        for (const r of Array.isArray(row) ? row : []) {
          if (r?.roomType !== LABYRINTH_COMBAT_ROOM_TYPE) continue;
          const id = Number(state?.characterSetting?.[getLabyrinthRoomLoadoutSettingKey(r)] || 0);
          if (id > 0 && isCombatLoadout(getLoadoutById(state?.characterLoadoutDict, id))) counts.set(id, (counts.get(id) || 0) + 1);
        }
      }
      let bestId = 0, bestCount = 0;
      for (const [id, c] of counts) {
        if (c > bestCount || c === bestCount && id < bestId) {
          bestId = id;
          bestCount = c;
        }
      }
      if (bestId > 0) {
        const fb = getLoadoutById(state?.characterLoadoutDict, bestId);
        if (isCombatLoadout(fb)) return { ...direct, loadoutId: bestId, loadout: fb, source: "fallback-floor", selectedLoadoutId };
      }
      const anyCombat = Object.values(state?.characterLoadoutDict || {}).filter(isCombatLoadout).sort((a, b) => Number(a?.id || 0) - Number(b?.id || 0))[0];
      if (anyCombat) return { ...direct, loadoutId: Number(anyCombat.id || 0), loadout: anyCombat, source: "fallback-any", selectedLoadoutId };
      return { ...direct, loadout: null, source: "missing", selectedLoadoutId };
    }
    const getItemDetailByHrid = (state, init, hrid) => hrid ? state?.itemDetailDict?.[hrid] || init?.itemDetailMap?.[hrid] || null : null;
    const getAbilityDetailByHrid = (state, init, hrid) => hrid ? getContainerValue(state?.abilityDetailDict, hrid) || getContainerValue(init?.abilityDetailMap, hrid) || null : null;
    const getAbilityLevelFromState = (state, hrid) => hrid ? positiveNumber(getContainerValue(state?.characterAbilityMap, hrid)?.level, 1) : 1;
    function buildHouseRoomLevelMap(state) {
      const res = {};
      for (const [hrid, room] of getContainerEntries(state?.characterHouseRoomDict)) if (hrid) res[hrid] = nonNegInt(room?.level);
      return res;
    }
    function buildAchievementCompletionMap(state) {
      const res = {};
      for (const [hrid, info] of getContainerEntries(state?.characterAchievementMap)) {
        if (hrid && (info === true || info?.isCompleted === true)) res[hrid] = true;
      }
      return res;
    }
    function shouldIncludeCombatEquipment(itemHrid, equipmentType) {
      const eq = String(equipmentType || "");
      return Boolean(eq) && SIMULATOR_SUPPORTED_EQUIPMENT_TYPES.has(eq) && !(String(itemHrid || "").split("/").pop() || "").includes("task_badge");
    }
    function buildCombatPlayerDtoForRoom(state, initClientData, room, maxEnhancementByItem) {
      const loadoutInfo = resolveCombatRoomLoadout(state, room);
      const loadout = loadoutInfo.loadout;
      if (!isCombatLoadout(loadout)) return { playerDto: null, loadoutInfo };
      const levels = getCombatSkillLevelsFromState(state);
      const intel = positiveNumber(levels.intelligence, 1);
      const equipment = {};
      for (const rawRef of Object.values(loadout.wearableMap || {})) {
        const entry = parseWearableReference(rawRef);
        if (!entry?.itemHrid) continue;
        const eqType = getItemDetailByHrid(state, initClientData, entry.itemHrid)?.equipmentDetail?.type;
        if (shouldIncludeCombatEquipment(entry.itemHrid, eqType)) {
          equipment[eqType] = { hrid: entry.itemHrid, enhancementLevel: nonNegInt(resolveWearableEnhancement(entry, loadout, maxEnhancementByItem), 0) };
        }
      }
      const reqList = Array.isArray(state?.abilitySlotsLevelRequirementList) ? state.abilitySlotsLevelRequirementList : [0, 1, 1, 20, 50, 90];
      const abMap = loadout.abilityMap || {};
      const lTrig = loadout.abilityCombatTriggersMap;
      const hasLTrig = lTrig instanceof Map ? lTrig.size > 0 : Boolean(lTrig && typeof lTrig === "object" && Object.keys(lTrig).length > 0);
      const abilities = [];
      for (let slot = 1; slot <= COMBAT_SLOT_COUNT; slot++) {
        const hrid = String(abMap[slot] || abMap[String(slot)] || "");
        if (!hrid || intel < nonNegInt(reqList[slot])) {
          abilities.push(null);
          continue;
        }
        let triggers;
        if (hasLTrig) {
          const hasKey = lTrig instanceof Map ? lTrig.has(hrid) : Object.hasOwn(lTrig, hrid);
          const val = hasKey ? getContainerValue(lTrig, hrid) : null;
          triggers = Array.isArray(val) ? normalizeTriggerList(val) : [];
        } else {
          const gVal = getContainerValue(state?.abilityCombatTriggersDict, hrid);
          triggers = Array.isArray(gVal) ? normalizeTriggerList(gVal) : normalizeTriggerList(getAbilityDetailByHrid(state, initClientData, hrid)?.defaultCombatTriggers);
        }
        abilities.push({ hrid, level: getAbilityLevelFromState(state, hrid), triggers });
      }
      const slottedTalismans = resolveLoadoutSlottedTalismans(loadout, state, initClientData, maxEnhancementByItem);
      return {
        playerDto: {
          hrid: "player1",
          staminaLevel: positiveNumber(levels.stamina, 1),
          intelligenceLevel: intel,
          attackLevel: positiveNumber(levels.attack, 1),
          meleeLevel: positiveNumber(levels.melee, 1),
          defenseLevel: positiveNumber(levels.defense, 1),
          rangedLevel: positiveNumber(levels.ranged, 1),
          magicLevel: positiveNumber(levels.magic, 1),
          equipment,
          food: [],
          drinks: [],
          abilities,
          slottedTalismans,
          houseRooms: buildHouseRoomLevelMap(state),
          achievements: buildAchievementCompletionMap(state),
          debuffOnLevelGap: 0
        },
        loadoutInfo
      };
    }
    function buildCombatZoneCandidatesByMonster(initClientData, monsterHrid) {
      const target = String(monsterHrid || "");
      const actionMap = initClientData?.actionDetailMap;
      if (!target || !actionMap) return [];
      const candidateMap = /* @__PURE__ */ new Map();
      const collect = (actionHrid, detail, spawns, source, wave = 0) => {
        for (const sp of Array.isArray(spawns) ? spawns : []) {
          if (!sp || String(sp.combatMonsterHrid || "") !== target) continue;
          const tier = Math.max(0, Math.floor(finiteNumber(sp.difficultyTier)));
          const waveHint = Math.max(0, Math.floor(finiteNumber(wave)));
          const key = `${actionHrid}|${tier}`;
          const cur = candidateMap.get(key);
          if (!cur) {
            candidateMap.set(key, {
              actionHrid: String(actionHrid),
              difficultyTier: tier,
              source,
              sortIndex: finiteNumber(detail?.sortIndex, Number.MAX_SAFE_INTEGER),
              isDungeon: detail?.combatZoneInfo?.isDungeon === true,
              startWave: waveHint > 0 && source.startsWith("dungeon-") ? waveHint : 0
            });
          } else if (waveHint > 0) {
            cur.startWave = cur.startWave > 0 ? Math.min(cur.startWave, waveHint) : waveHint;
          }
        }
      };
      for (const [hrid, detail] of getContainerEntries(actionMap)) {
        if (detail?.type !== "/action_types/combat" || !detail.combatZoneInfo) continue;
        const fi = detail.combatZoneInfo.fightInfo || {};
        collect(hrid, detail, fi.bossSpawns, "boss");
        collect(hrid, detail, fi.randomSpawnInfo?.spawns, "random");
        const di = detail.combatZoneInfo.dungeonInfo || {};
        for (const [w, list] of Object.entries(di.fixedSpawnsMap || {})) collect(hrid, detail, list, "dungeon-fixed", Number(w));
        for (const [w, info] of Object.entries(di.randomSpawnInfoMap || {})) collect(hrid, detail, info?.spawns, "dungeon-random", Number(w));
      }
      return Array.from(candidateMap.values()).sort(
        (a, b) => (a.isDungeon !== b.isDungeon ? a.isDungeon ? -1 : 1 : 0) || a.sortIndex - b.sortIndex || a.difficultyTier - b.difficultyTier || a.actionHrid.localeCompare(b.actionHrid)
      );
    }
    function buildSimulatorImportSetFromPlayerDto(state, playerDto, defaultZoneHrid, simulationTime = "24") {
      const emptyConsumables = () => Array.from({ length: 3 }, () => ({ itemHrid: "" }));
      const equipment = Object.entries(playerDto?.equipment || {}).filter(([type, e]) => e?.hrid && String(type).startsWith("/equipment_types/")).map(([type, e]) => ({
        itemLocationHrid: String(type).replace("/equipment_types/", "/item_locations/"),
        itemHrid: String(e.hrid),
        enhancementLevel: Math.max(0, Math.floor(finiteNumber(e.enhancementLevel)))
      })).sort((a, b) => a.itemLocationHrid.localeCompare(b.itemLocationHrid));
      const abilities = Array.from({ length: 5 }, (_, i) => {
        const ab = Array.isArray(playerDto?.abilities) ? playerDto.abilities[i] : null;
        return { abilityHrid: String(ab?.hrid || ab?.abilityHrid || ""), level: String(Math.max(1, Math.floor(finiteNumber(ab?.level, 1)))) };
      });
      const triggerMap = {};
      for (const entry of Array.isArray(playerDto?.abilities) ? playerDto.abilities : []) {
        const hrid = String(entry?.hrid || "");
        if (hrid.startsWith("/abilities/")) {
          triggerMap[hrid] = deepCloneJson(normalizeTriggerList(entry.triggers));
        }
      }
      return {
        player: {
          attackLevel: positiveNumber(playerDto?.attackLevel, 1),
          magicLevel: positiveNumber(playerDto?.magicLevel, 1),
          meleeLevel: positiveNumber(playerDto?.meleeLevel, 1),
          rangedLevel: positiveNumber(playerDto?.rangedLevel, 1),
          defenseLevel: positiveNumber(playerDto?.defenseLevel, 1),
          staminaLevel: positiveNumber(playerDto?.staminaLevel, 1),
          intelligenceLevel: positiveNumber(playerDto?.intelligenceLevel, 1),
          equipment
        },
        food: { "/action_types/combat": emptyConsumables() },
        drinks: { "/action_types/combat": emptyConsumables() },
        abilities,
        triggerMap,
        zone: String(defaultZoneHrid || "/actions/combat/fly"),
        simulationTime: String(simulationTime || "24"),
        houseRooms: buildHouseRoomLevelMap(state),
        achievements: buildAchievementCompletionMap(state)
      };
    }
    function buildCombatRoomSimulatorBridgePayload(state, initClientData, room, maxEnhancementByItem) {
      if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) return null;
      const roomLevel = Math.max(1, Math.floor(positiveNumber(room.recommendedLevel, 1)));
      const zoneCandidates = buildCombatZoneCandidatesByMonster(initClientData, room.monsterHrid);
      const firstZone = zoneCandidates[0] || null;
      const suggestedZoneHrid = String(firstZone?.actionHrid || "/actions/combat/fly");
      const loadoutInfo = resolveCombatRoomLoadout(state, room);
      const crate = getCombatCrateBuffs(state, initClientData);
      const crateHrids = Array.isArray(crate?.combatCrateItemHrids) ? crate.combatCrateItemHrids : [];
      const playerData = buildCombatPlayerDtoForRoom(state, initClientData, room, maxEnhancementByItem);
      const levels = getCombatSkillLevelsFromState(state);
      const dto = playerData?.playerDto || {
        attackLevel: levels.attack,
        magicLevel: levels.magic,
        meleeLevel: levels.melee,
        rangedLevel: levels.ranged,
        defenseLevel: levels.defense,
        staminaLevel: levels.stamina,
        intelligenceLevel: levels.intelligence,
        equipment: {},
        food: [],
        drinks: [],
        abilities: []
      };
      return {
        source: "mwi-lab-clear-rate-overlay",
        version: 1,
        generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
        uiLanguage: getUiLanguage(),
        monsterHrid: String(room.monsterHrid),
        roomLevel,
        mazeDifficulty: roomLevel,
        suggestedZoneHrid,
        suggestedDifficultyTier: Math.max(0, Math.floor(finiteNumber(firstZone?.difficultyTier))),
        suggestedIsDungeon: firstZone?.isDungeon === true,
        suggestedStartWave: Math.max(0, Math.floor(finiteNumber(firstZone?.startWave))),
        zoneCandidates: zoneCandidates.slice(0, 32).map((c) => ({
          zoneHrid: String(c.actionHrid || ""),
          difficultyTier: Math.max(0, Math.floor(finiteNumber(c.difficultyTier))),
          isDungeon: c.isDungeon === true,
          startWave: Math.max(0, Math.floor(finiteNumber(c.startWave)))
        })),
        loadoutSource: String(loadoutInfo?.source || "unknown"),
        loadoutId: Number(loadoutInfo?.loadoutId || 0),
        selectedLoadoutId: Number(loadoutInfo?.selectedLoadoutId || loadoutInfo?.loadoutId || 0),
        teaCrateItemHrid: String(crate?.teaCrateItemHrid || ""),
        coffeeCrateItemHrid: String(crate?.coffeeCrateItemHrid || crateHrids.find((h) => String(h).includes("coffee_crate")) || ""),
        foodCrateItemHrid: String(crate?.foodCrateItemHrid || crateHrids.find((h) => String(h).includes("food_crate")) || ""),
        importSet: buildSimulatorImportSetFromPlayerDto(state, dto, suggestedZoneHrid, "24"),
        simulatorPersonalBuffItemHrids: []
      };
    }
    function launchCombatSimulatorForRoom(state, initClientData, room) {
      if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) {
        window.alert(t("exportableCombatRoomNotFound"));
        return;
      }
      const payload = buildCombatRoomSimulatorBridgePayload(state, initClientData, room, buildMaxEnhancementByItem(state));
      if (!payload?.importSet) {
        window.alert(t("simulatorExportNoLoadout"));
        return;
      }
      window.open(buildSimulatorBridgeLaunchUrl(payload), "_blank", "noopener,noreferrer");
    }
    function openCombatRoomSimulatorFromCell(cell) {
      const state = getGameState();
      const initClientData = getInitClientData();
      if (!state || !initClientData) {
        window.alert(t("readGameDataFailed"));
        return;
      }
      const pt = parseRoomKey(getRoomKeyFromCell(cell));
      const room = pt ? state?.characterLabyrinth?.roomData?.[pt.y]?.[pt.x] || null : null;
      launchCombatSimulatorForRoom(state, initClientData, room);
    }
    function openCombatRoomSimulatorFromAutomationCell(cell) {
      const state = getGameState();
      const initClientData = getInitClientData();
      if (!state || !initClientData) {
        window.alert(t("readGameDataFailed"));
        return;
      }
      const key = String(cell?.getAttribute("data-mwi-auto-room-key") || "");
      const panel = getLabyrinthPanelInstance();
      const entry = key ? getAutomationRoomTypeEntryByKey(key, panel) : null;
      if (!entry?.isCombat || !entry.monsterHrid) {
        window.alert(t("exportableCombatRoomNotFound"));
        return;
      }
      const rec = getAutomationRecommendFromCell(cell);
      const est = getAutomationEstimateFromCell(cell);
      let roomLevel = rec?.status === "ready" && rec.isCombat ? Math.floor(finiteNumber(rec.roomLevel, NaN)) : est?.status === "ready" && est.isCombat ? Math.floor(finiteNumber(est.roomLevel, NaN)) : NaN;
      if (!Number.isFinite(roomLevel)) {
        const overrides = buildAutomationSkipThresholdOverrideMap(getAutomationRoomTypeEntries(panel));
        const skip = resolveAutomationSkipThreshold(panel, entry.key, state, overrides);
        const eff = resolveAutomationEffectiveLevel(panel, entry, state, initClientData, { includePersonalBuffs: false });
        roomLevel = computeAutomationTargetRoomLevel(eff, skip);
      }
      if (!Number.isFinite(roomLevel) || roomLevel < 1) {
        window.alert(t("skippedCannotExport"));
        return;
      }
      launchCombatSimulatorForRoom(state, initClientData, createAutomationRoomFromEntry(entry, roomLevel));
    }
    function parseWearableReference(rawValue) {
      if (!rawValue) return null;
      const parts = String(rawValue).split("::");
      return parts.length >= 4 ? { itemHrid: parts[2] || "", enhancementLevel: finiteNumber(Number(parts[3]), 0) } : null;
    }
    function buildMaxEnhancementByItem(state) {
      const maxByItem = /* @__PURE__ */ new Map();
      const map = state?.characterItemMap;
      const values = map instanceof Map ? map.values() : map && typeof map === "object" ? Object.values(map) : [];
      for (const item of values) {
        if (!item?.itemHrid || !(Number(item.count) > 0)) continue;
        const enh = Math.max(0, finiteNumber(item.enhancementLevel));
        if (!(enh <= maxByItem.get(item.itemHrid))) maxByItem.set(item.itemHrid, enh);
      }
      return maxByItem;
    }
    function resolveWearableEnhancement(entry, loadout, maxEnhByItem) {
      if (!entry) return 0;
      if (entry.fromCurrentEquipment || loadout?.useExactEnhancement) return Math.max(0, finiteNumber(entry.enhancementLevel));
      const highest = maxEnhByItem.get(entry.itemHrid);
      return Number.isFinite(highest) ? Math.max(0, highest) : Math.max(0, finiteNumber(entry.enhancementLevel));
    }
    function getSkillingRoomLoadoutMetrics(state, initClientData, room, skillId, actionTypeHrid, maxEnhByItem, fallbackMetrics) {
      const loadoutInfo = getLabyrinthRoomLoadout(state, room);
      const loadout = loadoutInfo.loadout;
      if (!loadout) return { metrics: cloneSkillingMetrics(fallbackMetrics), loadoutInfo, mode: "current" };
      const reqTool = actionTypeHrid.startsWith("/action_types/") && !["combat", "special", "labyrinth"].includes(skillId) ? `/item_locations/${skillId}_tool` : "";
      const getCurTool = () => {
        const item = reqTool ? getContainerValue(state?.characterItemByLocationMap, reqTool) : null;
        if (!item?.itemHrid || Number.isFinite(Number(item.count)) && Number(item.count) <= 0) return null;
        return { itemHrid: String(item.itemHrid), enhancementLevel: Math.max(0, finiteNumber(item.enhancementLevel)), fromCurrentEquipment: true };
      };
      const totals = {};
      const addEntry = (entry) => {
        const eq = entry?.itemHrid ? getItemDetailByHrid(state, initClientData, entry.itemHrid)?.equipmentDetail : null;
        if (!eq || eq.type === "/equipment_types/talisman") return;
        const lv = nonNegInt(resolveWearableEnhancement(entry, loadout, maxEnhByItem), 0);
        const tbl = initClientData?.enhancementLevelTotalBonusMultiplierTable;
        const mult = tbl && Object.hasOwn(tbl, lv) && Number.isFinite(Number(tbl[lv])) ? Number(tbl[lv]) : lv;
        for (const [k, v] of Object.entries(eq.noncombatStats || {})) if (Number.isFinite(Number(v))) totals[k] = finiteNumber(totals[k]) + Number(v);
        for (const [k, v] of Object.entries(eq.noncombatEnhancementBonuses || {})) if (Number.isFinite(Number(v))) totals[k] = finiteNumber(totals[k]) + Number(v) * mult;
      };
      let sawTool = false;
      for (const [slotKey, rawRef] of Object.entries(loadout.wearableMap || {})) {
        if (!slotKey || slotKey.endsWith("_tool") && slotKey !== reqTool) continue;
        if (reqTool && slotKey === reqTool) sawTool = true;
        addEntry(parseWearableReference(rawRef) || (reqTool && slotKey === reqTool ? getCurTool() : null));
      }
      if (reqTool && !sawTool) addEntry(getCurTool());
      applyLoadoutTalismanBonuses(totals, loadout, state, initClientData, maxEnhByItem);
      const buffs = buildSkillingLoadoutBuffs(totals, skillId);
      return {
        metrics: getSkillingBuffMetrics(skillId, buffs),
        loadoutInfo,
        mode: loadout.actionTypeHrid === actionTypeHrid ? loadout.useExactEnhancement ? "exact" : "highest" : "configured"
      };
    }
    function computeSkillingExperienceBonusForRoom(state, skillId, actionTypeHrid, sources, includePersonal, labExpBonus = 0, precomputedGlobal = null) {
      const globalNoPersonal = precomputedGlobal || getSkillingGlobalMetrics(state, skillId, actionTypeHrid, { includePersonalBuffs: false }).globalMetrics;
      let genericBonus = finiteNumber(labExpBonus);
      let skillingBonus = 0;
      let skillBonus = 0;
      const allSources = [globalNoPersonal, ...sources];
      if (includePersonal) {
        allSources.push(getSkillingActionMetricsFromState(state, skillId, actionTypeHrid, "personalActionTypeBuffsDict"));
      }
      for (const m of allSources) {
        genericBonus += finiteNumber(m?.genericExperienceBonus);
        skillingBonus += finiteNumber(m?.skillingExperienceBonus);
        skillBonus += finiteNumber(m?.skillExperienceBonus);
      }
      const multiplier = Math.max(0, 1 + genericBonus) * Math.max(0, 1 + skillingBonus) * Math.max(0, 1 + skillBonus);
      return { genericBonus, skillingBonus, skillBonus, multiplier, totalBonus: multiplier - 1 };
    }
    function getCombatSkillLevelsFromState(state) {
      const levels = {};
      const cd = !state?.characterSkillMap ? state?.combatUnit?.combatDetails : null;
      for (const key of COMBAT_SKILL_KEYS) {
        const base = positiveNumber(getSkillLevel(state?.characterSkillMap, `/skills/${key}`), 1);
        levels[key] = cd ? positiveNumber(cd[`${key}Level`], base) : base;
      }
      return levels;
    }
    const STYLE_STAT_KEY = {
      "/combat_styles/stab": "stab",
      "/combat_styles/slash": "slash",
      "/combat_styles/smash": "smash",
      "/combat_styles/ranged": "ranged",
      "/combat_styles/magic": "magic"
    };
    const RESISTANCE_KEYS = {
      "/damage_types/water": ["totalWaterResistance", "waterResistance"],
      "/damage_types/nature": ["totalNatureResistance", "natureResistance"],
      "/damage_types/fire": ["totalFireResistance", "fireResistance"],
      "/damage_types/physical": ["totalArmor", "armor"]
    };
    function getCombatStyleHrid(combatStats) {
      if (!combatStats) return "/combat_styles/smash";
      if (Array.isArray(combatStats.combatStyleHrids) && combatStats.combatStyleHrids.length > 0) {
        return combatStats.combatStyleHrids[0] || "/combat_styles/smash";
      }
      return combatStats.combatStyleHrid || "/combat_styles/smash";
    }
    function getDamageTypeHrid(combatStats) {
      return combatStats?.damageType || "/damage_types/physical";
    }
    function buildCombatCacheKey(initClientData, room, playerData, crate, labBuffs, trials, includePersonal) {
      const monHash = hashString(stableStringify(initClientData?.combatMonsterDetailMap?.[room.monsterHrid] || null));
      const playerHash = hashString(stableStringify(playerData.playerDto));
      const crateSig = String(crate.combatCrateSignature || crate.teaCrateItemHrid || "");
      const crateHash = hashString(stableStringify(crate.combatBuffs || []));
      const labHash = hashString(stableStringify(labBuffs));
      const roomLevel = positiveNumber(room.recommendedLevel, 1);
      return [
        COMBAT_MODEL_SIGNATURE,
        room.monsterHrid,
        roomLevel,
        trials,
        monHash,
        playerData.loadoutInfo.loadoutId,
        playerHash,
        crateSig,
        crateHash,
        labHash,
        includePersonal ? 1 : 0
      ].join("|");
    }
    async function computeCombatRoomClearChance(state, initClientData, room, maxEnhancementByItem, progressTracker, combatTrials, _roomKey = "", options = {}) {
      if (!room || room.roomType !== LABYRINTH_COMBAT_ROOM_TYPE || !room.monsterHrid) return null;
      const playerData = buildCombatPlayerDtoForRoom(state, initClientData, room, maxEnhancementByItem);
      if (!playerData.playerDto) return null;
      const roomLevel = positiveNumber(room.recommendedLevel, 1);
      const trials = normalizeCombatSimTrials(combatTrials);
      const crate = getCombatCrateBuffs(state, initClientData);
      const upgLevels = resolveLabyrinthUpgradeLevels(options);
      const labBuffs = buildLabyrinthCombatBuffs(upgLevels);
      const cacheKey = buildCombatCacheKey(initClientData, room, playerData, crate, labBuffs, trials, options?.includePersonalBuffs !== false);
      if (!options?.disableCache) {
        const cached = combatEstimateCache.get(cacheKey);
        if (cached) {
          if (progressTracker) progressTracker.add(trials);
          return cached;
        }
      }
      let wr;
      try {
        wr = await simulateCombatRoomWithWorker({
          playerDto: playerData.playerDto,
          playerPersonalBuffItemHrids: [],
          labyrinthCombatBuffs: labBuffs,
          monsterHrid: room.monsterHrid,
          mazeDifficulty: roomLevel,
          roomDurationSeconds: ROOM_DURATION_SECONDS,
          mazeCrateItemHrids: crate.combatCrateItemHrids.slice(),
          trials
        }, progressTracker);
      } catch (error) {
        const fatal = error instanceof Error ? error : new Error(String(error));
        console.error("[Lab Clear Rate] full combat simulation failed:", fatal);
        resetCombatSimulatorWorker(fatal);
        combatWorkerScriptPromise = null;
        if (typeof window !== "undefined" && typeof window.alert === "function") {
          window.alert(t("combatFlowFailedFmt", { message: fatal.message || String(fatal) }));
        }
        throw fatal;
      }
      const executedTrials = nonNegInt(wr?.trials, trials);
      const successes = nonNegInt(wr?.successes);
      const totalSpentSeconds = Math.max(0, finiteNumber(wr?.totalSpentSeconds));
      const minSec = Math.max(0, finiteNumber(wr?.minElapsedSeconds));
      const maxSec = Math.max(minSec, finiteNumber(wr?.maxElapsedSeconds, minSec));
      const rawT = nonNegInt(wr?.failedByTimeout);
      const rawD = nonNegInt(wr?.failedByDeath);
      const dbg = wr?.firstRunDebug || null;
      const clearChance = executedTrials > 0 ? clamp01(successes / executedTrials) : 0;
      const expectedSecondsPerClear = successes > 0 ? totalSpentSeconds / successes : Infinity;
      const totalFailures = Math.max(0, executedTrials - successes);
      const failedByTimeout = rawT + rawD >= totalFailures ? rawT : rawT + (totalFailures - rawT - rawD);
      const failureReason = clearChance < 1 ? deriveCombatFailureReasonFromCounts(totalFailures, failedByTimeout, rawD) : "";
      const li = playerData.loadoutInfo;
      const crateSig = String(crate.combatCrateSignature || crate.teaCrateItemHrid || "");
      const upgTag = (key, tag) => {
        const lv = getLabyrinthUpgradeLevel(upgLevels, key);
        return lv > 0 ? `${tag}+${(lv * 1).toFixed(1)}%` : "";
      };
      const result = {
        clearChance,
        expectedSecondsPerClear,
        combatMeta: { failureReason },
        debug: [
          "combat-full",
          `monster=${room.monsterHrid.split("/").pop() || room.monsterHrid}`,
          `loadout=${li.loadout?.name || li.loadoutId || "current"}`,
          `source=${li.source || "room"}`,
          li.selectedLoadoutId && li.selectedLoadoutId !== li.loadoutId ? `selected=${li.selectedLoadoutId}` : "",
          `mode=${li.loadout?.useExactEnhancement ? "exact" : "highest"}`,
          `crate=${crateSig || "none"}`,
          upgTag("/labyrinth_upgrades/combat_damage", "labDmg"),
          upgTag("/labyrinth_upgrades/attack_speed", "labAtkSpd"),
          upgTag("/labyrinth_upgrades/cast_speed", "labCastSpd"),
          upgTag("/labyrinth_upgrades/critical_rate", "labCrit"),
          "",
          `roomLv=${roomLevel}`,
          `trials=${executedTrials}`,
          `wins=${successes}`,
          `t=${minSec.toFixed(2)}-${maxSec.toFixed(2)}s`,
          dbg && Number.isFinite(Number(dbg.encounters)) ? `enc=${nonNegInt(dbg.encounters)}` : "",
          dbg && Number.isFinite(Number(dbg.simulatedTime)) ? `simT=${(finiteNumber(dbg.simulatedTime) / COMBAT_ONE_SECOND_NS).toFixed(2)}s` : "",
          dbg?.deaths && typeof dbg.deaths === "object" ? `deaths=${Object.values(dbg.deaths).reduce((s, v) => s + nonNegInt(v), 0)}` : "",
          totalFailures > 0 ? `failT=${failedByTimeout}` : "",
          totalFailures > 0 ? `failD=${rawD}` : "",
          failureReason ? `why=${failureReason}` : "",
          `eta=${formatEtaText(expectedSecondsPerClear, Math.round(clearChance * 100))}`
        ].join(" | ")
      };
      if (!options?.disableCache) {
        combatEstimateCache.set(cacheKey, result);
        if (combatEstimateCache.size > COMBAT_SIM_CACHE_LIMIT) {
          const oldestKey = combatEstimateCache.keys().next().value;
          if (oldestKey) combatEstimateCache.delete(oldestKey);
        }
      }
      return result;
    }
    const isCalculableRoom = (room) => room?.roomType === LABYRINTH_COMBAT_ROOM_TYPE || room?.roomType === LABYRINTH_SKILLING_ROOM_TYPE;
    function getProgressUnits(rooms, indexes, combatTrials) {
      const trials = normalizeCombatSimTrials(combatTrials);
      let total = 0;
      for (const idx of indexes) {
        const rt = rooms[idx]?.roomType;
        if (rt === LABYRINTH_COMBAT_ROOM_TYPE) total += trials;
        else if (rt === LABYRINTH_SKILLING_ROOM_TYPE) total += 1;
      }
      return total;
    }
    function getTargetRoomIndexes(flatRooms, colCount, roomKeys) {
      const total = Array.isArray(flatRooms) ? flatRooms.length : 0;
      if (!total) return [];
      if (!Array.isArray(roomKeys) || !roomKeys.length) return Array.from({ length: total }, (_, i) => i);
      const indexes = /* @__PURE__ */ new Set();
      for (const key of roomKeys) {
        const pt = parseRoomKey(key);
        if (!pt || !(colCount > 0) || pt.x < 0 || pt.y < 0 || pt.x >= colCount) continue;
        const idx = pt.y * colCount + pt.x;
        if (idx >= 0 && idx < total && isCalculableRoom(flatRooms[idx])) indexes.add(idx);
      }
      return Array.from(indexes).sort((a, b) => a - b);
    }
    function refreshControlPanelPlacement() {
      getLabyrinthUpgradeLevels();
      const state = getGameState();
      refreshLiveActionRateDisplay(state);
      syncRoomLogSessionState(state);
      if (!state?.characterLabyrinth) {
        markLabyrinthTransition("");
        clearAutomationWideLayout();
        automationEstimateByRoomTypeKey.clear();
        automationEstimateSignatureByRoomTypeKey.clear();
        automationRecommendByRoomTypeKey.clear();
        automationRecommendSignatureByRoomTypeKey.clear();
        automationEstimateStatusText = t("pending");
        automationEstimateRunning = false;
        automationEstimateRunningMode = "";
        automationEstimateColumnEnabled = false;
        automationRecommendColumnEnabled = false;
        const autoTable = getAutomationEstimateTable();
        removeTableColumns(autoTable, AUTO_TABLE_CLASSES);
        if (!manualUpdateRunning) document.getElementById(CONTROL_ID)?.remove();
        return null;
      }
      refreshAutomationEstimatePanel(state);
      const flatRooms = (Array.isArray(state.characterLabyrinth.roomData) ? state.characterLabyrinth.roomData : []).flat();
      const autoVisible = Boolean(getAutomationEstimateTable());
      if (!flatRooms.length) {
        markLabyrinthTransition("", autoVisible);
        return null;
      }
      const sig = getLabyrinthDisplaySignature(state);
      if (sig && sig !== lastLabyrinthDisplaySignature) {
        markLabyrinthTransition(sig);
        setControlStatus({ running: false, ratio: 0, message: t("pending") });
      }
      syncCompletedRoomCleanup(state);
      for (const k of Array.from(activeEstimateRoomKeys.keys())) {
        if (!isCalculableRoom(getRoomAtKey(state, k))) clearSingleRoomDisplay(state, k);
      }
      const gridParent = findRoomGridParent(flatRooms.length);
      if (!gridParent) {
        if (!autoVisible) hidePreviewTooltip();
        return null;
      }
      const panel = ensureControlPanel(gridParent);
      scheduleAutoRecalcIfNeeded(state);
      return panel;
    }
    async function updateRoomBadges(options = {}) {
      ensureStyle();
      hidePreviewTooltip();
      const state = getGameState();
      const abort = (msgKey, transition = false) => {
        if (transition) markLabyrinthTransition("");
        setControlStatus({ running: false, ratio: 0, message: t(msgKey) });
        return false;
      };
      if (!Array.isArray(state?.characterLabyrinth?.roomData)) return abort("notInLabyrinth", true);
      const roomRows = state.characterLabyrinth.roomData;
      const flatRooms = roomRows.flat();
      const colCount = Array.isArray(roomRows[0]) ? roomRows[0].length : 0;
      if (!flatRooms.length) return abort("noLabyrinthData", true);
      const runSig = getLabyrinthDisplaySignature(state);
      lastLabyrinthDisplaySignature = runSig;
      const isStale = () => {
        const latest = getLabyrinthDisplaySignature(getGameState());
        return Boolean(runSig && latest && latest !== runSig);
      };
      const roomCells = findRoomGridCells(flatRooms.length);
      if (roomCells.length !== flatRooms.length) return abort("cellsNotFound");
      ensureControlPanel(roomCells[0]?.parentElement || null);
      const combatTrials = saveCombatSimTrialsSetting(getSelectedCombatSimTrials());
      const filterKeys = Array.isArray(options?.roomKeys) ? options.roomKeys : [];
      const hasFilter = filterKeys.length > 0;
      const targetIndexes = getTargetRoomIndexes(flatRooms, colCount, filterKeys);
      if (hasFilter && !targetIndexes.length) {
        setControlStatus({ running: false, ratio: 1, message: t("noNewTiles") });
        return true;
      }
      const tracker = createProgressTracker(getProgressUnits(flatRooms, targetIndexes, combatTrials));
      const initClientData = getInitClientData();
      const maxEnh = buildMaxEnhancementByItem(state);
      const upgLevels = getLabyrinthUpgradeLevels();
      const loanBuffs = options?.loanPersonalActionTypeBuffsDict && typeof options.loanPersonalActionTypeBuffsDict === "object" ? options.loanPersonalActionTypeBuffsDict : null;
      const selectedSeals = Array.isArray(options?.selectedSealItemHrids) ? options.selectedSealItemHrids : [];
      for (let pos = 0; pos < targetIndexes.length; pos++) {
        if (isStale()) {
          markLabyrinthTransition(getLabyrinthDisplaySignature(getGameState()));
          return abort("pending");
        }
        const idx = targetIndexes[pos];
        const room = flatRooms[idx];
        const cell = roomCells[idx];
        if (!cell) continue;
        const roomKey = colCount > 0 ? `${idx % colCount},${Math.floor(idx / colCount)}` : "";
        const progVars = hasFilter ? { current: pos + 1, total: targetIndexes.length } : { current: idx + 1, total: flatRooms.length };
        let result = null;
        if (room?.roomType === LABYRINTH_SKILLING_ROOM_TYPE) {
          result = computeRoomClearChance(state, initClientData, room, maxEnh, { loanPersonalActionTypeBuffsDict: loanBuffs, labyrinthUpgradeLevels: upgLevels });
          tracker.add(1, t("roomFmt", progVars));
        } else if (room?.roomType === LABYRINTH_COMBAT_ROOM_TYPE) {
          setControlStatus({ running: true, message: t("combatFmt", progVars) });
          result = await computeCombatRoomClearChance(state, initClientData, room, maxEnh, tracker, combatTrials, roomKey, {
            selectedSealItemHrids: selectedSeals,
            labyrinthUpgradeLevels: upgLevels
          });
        }
        if (isStale()) {
          markLabyrinthTransition(getLabyrinthDisplaySignature(getGameState()));
          return abort("pending");
        }
        if (!result) {
          cell.querySelector(`.${BADGE_CLASS2}`)?.remove();
          skillingPreviewByCell.delete(cell);
          combatPreviewByCell.delete(cell);
          if (isCalculableRoom(room)) {
            activeEstimateRoomKeys.delete(roomKey);
          } else {
            const rp = buildRewardOnlyPreview(state, room);
            if (rp) setCellSkillingPreview(cell, rp);
          }
        } else {
          upsertBadge(cell, result.clearChance, result.expectedSecondsPerClear, result.debug);
          if (isCalculableRoom(room) && roomKey) activeEstimateRoomKeys.add(roomKey);
          if (result.skillingPreview) setCellSkillingPreview(cell, result.skillingPreview);
          else skillingPreviewByCell.delete(cell);
          const cp = buildCombatPreview(state, room, initClientData, result);
          if (cp) setCellCombatPreview(cell, cp);
          else combatPreviewByCell.delete(cell);
        }
        if ((pos + 1) % 2 === 0) await nextFrame();
      }
      tracker.finish(t("calcDone"));
      return true;
    }
    async function runManualUpdate(options = {}) {
      if (manualUpdateRunning) return;
      if (autoRecalcTimerId) {
        window.clearTimeout(autoRecalcTimerId);
        autoRecalcTimerId = 0;
      }
      pendingAutoRecalcRoomKeys.clear();
      const trigger = String(options?.trigger || "manual");
      manualUpdateRunning = true;
      setControlStatus({ running: true, ratio: 0, message: trigger === "auto-new-tiles" ? t("autoNewTiles") : t("preparing") });
      const refreshBaseline = () => {
        const s = getGameState();
        if (!s?.characterLabyrinth) return;
        autoRecalcArmed = true;
        autoRecalcLabyrinthSignature = getLabyrinthDisplaySignature(s);
        lastCalculatedCalculableRoomEntries = new Set(getCalculableRoomEntries(s));
      };
      try {
        const ok = await updateRoomBadges(options);
        if (ok) {
          refreshBaseline();
          setControlStatus({ running: false, ratio: 1, message: t("calcDone") });
        }
      } catch (err) {
        console.error("[Lab Clear Rate] manual update failed:", err);
        if (trigger === "auto-new-tiles") refreshBaseline();
        setControlStatus({ running: false, message: t("calcFailed") });
      } finally {
        manualUpdateRunning = false;
      }
    }
    let started = false;
    return {
      start() {
        if (started) return;
        started = true;
        initializeRoomLogState();
        ensureStyle();
        refreshControlPanelPlacement();
      },
      refresh() {
        if (!started) return;
        ensureStyle();
        refreshControlPanelPlacement();
      },
      onWsMessage(msg) {
        if (!started) return;
        handleLiveActionRateWsObject(msg);
      },
      isWorkerActive() {
        return Boolean(combatSimulatorWorker);
      },
      terminateWorker(reason = "Labyrinth idle timeout") {
        if (combatSimulatorWorker) resetCombatSimulatorWorker(new Error(reason));
      },
      dispose() {
        started = false;
        if (autoRecalcTimerId) {
          window.clearTimeout(autoRecalcTimerId);
          autoRecalcTimerId = 0;
        }
        if (roomLogResizeHandler) {
          window.removeEventListener("resize", roomLogResizeHandler);
          roomLogResizeHandler = null;
        }
        if (combatSimulatorWorker) resetCombatSimulatorWorker(new Error("Labyrinth module disposed"));
        clearAutomationWideLayout();
        cachedGamePageEl = null;
        cachedLabPanelEl = null;
        cachedAutoTableEl = null;
        cachedRoomGridParentEl = null;
        for (const id of [STYLE_ID3, CONTROL_ID, AUTOMATION_ESTIMATE_CONTROL_ID, PREVIEW_TOOLTIP_ID, ROOM_LOG_FLOAT_ID, LIVE_ACTION_RATE_ID]) {
          document.getElementById(id)?.remove();
        }
        document.querySelectorAll([BADGE_CLASS2, ...AUTO_TABLE_CLASSES].map((c) => `.${c}`).join(",")).forEach((n) => n.remove());
      }
    };
  }

  // src/features/combat/labyrinth-rate.ts
  var IDLE_TERMINATE_MS = 6e4;
  var activeEngine = null;
  var isLabyrinthWorkerActive = () => activeEngine?.isWorkerActive() ?? false;
  function createLabyrinthRateModule() {
    let ctx = null;
    let idleTimer = null;
    const clearIdle = () => {
      if (idleTimer !== null) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
    };
    const activate = () => {
      clearIdle();
      activeEngine?.start();
      activeEngine?.refresh();
    };
    return {
      id: "combat-labyrinth-rate",
      nameZh: "迷宫胜率与耗时模拟（按需 Worker）",
      nameEn: "Labyrinth Monte-Carlo Rate (Lazy Worker)",
      descriptionZh: "保留真实蒙特卡洛战斗模拟与生活房清房计算；仅进迷宫后按需启动 1 个 Worker，离开 60 秒自动销毁",
      descriptionEn: "Authentic Monte-Carlo combat & skilling clear rate; spawns 1 LazyWorker only inside Labyrinth and terminates 60s after leaving",
      category: "combat",
      defaultEnabled: true,
      routes: ["labyrinth"],
      init(context) {
        ctx = context;
        activeEngine = createLabyrinthEngine({
          decompressFromUTF16,
          getClientData: () => ctx?.gameData.getClientData() ?? null
        });
        const onUnload = () => activeEngine?.terminateWorker("Page unload");
        window.addEventListener("beforeunload", onUnload);
        const unsubs = [
          ctx.wsBus.on("labyrinth_room_progress", (msg) => activeEngine?.onWsMessage(msg)),
          ctx.domScheduler.onRouteChange((nextRoute) => {
            if (nextRoute === "labyrinth") activate();
            else if (idleTimer === null && activeEngine?.isWorkerActive()) {
              idleTimer = window.setTimeout(() => {
                idleTimer = null;
                activeEngine?.terminateWorker("Left Labyrinth for 60s");
              }, IDLE_TERMINATE_MS);
            }
          })
        ];
        if (ctx.domScheduler.getActiveRoute() === "labyrinth") activeEngine.start();
        return () => {
          clearIdle();
          unsubs.forEach((u) => u());
          window.removeEventListener("beforeunload", onUnload);
          activeEngine?.dispose();
          activeEngine = null;
          ctx = null;
        };
      },
      onDom(_doc, route) {
        if (route === "labyrinth" && activeEngine) activate();
      }
    };
  }

  // src/features/combat/sim-export.ts
  var SIM_IMPORT_STORAGE_KEY = "mwi_hugunn_sim_import_v1";
  var SIM_IMPORT_MAX_AGE_MS = 6e4;
  var SIM_TEST_URL = "https://shykai.github.io/MWICombatSimulatorTest/Test/";
  var SIM_IMPORT_HASH = "#mwiHugunnImport=1";
  var SIM_EXPORT_BAR_CLASS = "mwi-lite-sim-export-bar";
  var SIM_EXPORT_SETTINGS_ROW_ID = "mwi-lite-sim-export-settings-row";
  var SIM_TOAST_ID = "mwi-hugunn-sim-import-toast";
  var SUPPORTED_EQUIPMENT_LOCATIONS = /* @__PURE__ */ new Set([
    "/item_locations/head",
    "/item_locations/body",
    "/item_locations/legs",
    "/item_locations/feet",
    "/item_locations/hands",
    "/item_locations/main_hand",
    "/item_locations/two_hand",
    "/item_locations/off_hand",
    "/item_locations/pouch",
    "/item_locations/neck",
    "/item_locations/earrings",
    "/item_locations/ring",
    "/item_locations/back",
    "/item_locations/belt",
    "/item_locations/charm"
  ]);
  var COMBAT_SKILL_HRIDS = [
    ["/skills/stamina", "staminaLevel"],
    ["/skills/intelligence", "intelligenceLevel"],
    ["/skills/attack", "attackLevel"],
    ["/skills/melee", "meleeLevel"],
    ["/skills/defense", "defenseLevel"],
    ["/skills/ranged", "rangedLevel"],
    ["/skills/magic", "magicLevel"]
  ];
  var LABYRINTH_EXPORT_KEYS = [
    "labyrinthAttackSpeedLevel",
    "labyrinthCastSpeedLevel",
    "labyrinthCombatDamageLevel",
    "labyrinthCriticalRateLevel",
    "labyrinthExperienceLevel"
  ];
  function toPosInt(val, fallback = 1) {
    const n = Number(val);
    return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
  }
  function toNonNegInt(val, fallback = 0) {
    const n = Number(val);
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
  }
  function toEntries(container) {
    if (!container) return [];
    if (container instanceof Map) return Array.from(container.entries()).map(([k, v]) => [String(k), v]);
    if (typeof container === "object") return Object.entries(container);
    return [];
  }
  function getContainerVal(container, key) {
    if (!container || !key) return void 0;
    if (container instanceof Map) return container.get(key);
    if (typeof container === "object") return container[key];
    return void 0;
  }
  function normalizeTriggers(raw) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const t of raw) {
      if (!t || typeof t !== "object") continue;
      const dep = String(t.dependencyHrid || "");
      const cond = String(t.conditionHrid || "");
      const comp = String(t.comparatorHrid || "");
      if (!dep || !cond || !comp) continue;
      const val = Number(t.value);
      out.push({
        dependencyHrid: dep,
        conditionHrid: cond,
        comparatorHrid: comp,
        value: Number.isFinite(val) ? val : 0
      });
    }
    return out;
  }
  function parseWearableRef(raw) {
    if (!raw) return null;
    if (typeof raw === "string") {
      const parts = raw.split("::");
      if (parts.length >= 3) {
        const itemHrid = parts[2] || "";
        if (!itemHrid.startsWith("/items/")) return null;
        return { itemHrid, enhancementLevel: toNonNegInt(parts[3], 0) };
      }
      if (raw.startsWith("/items/")) return { itemHrid: raw, enhancementLevel: 0 };
      return null;
    }
    if (typeof raw === "object") {
      const obj = raw;
      const itemHrid = String(obj.itemHrid || obj.hrid || "");
      if (!itemHrid.startsWith("/items/")) return null;
      return { itemHrid, enhancementLevel: toNonNegInt(obj.enhancementLevel, 0) };
    }
    return null;
  }
  function isTaskBadge(itemHrid) {
    return (itemHrid.split("/").pop() || "").includes("task_badge");
  }
  function resolveEquipmentLocation(itemLocationHrid, itemHrid, clientData) {
    let loc = itemLocationHrid || "";
    if (!loc || loc === "/item_locations/inventory") {
      const eqType = clientData?.itemDetailMap?.[itemHrid]?.equipmentDetail?.type;
      if (typeof eqType === "string" && eqType.startsWith("/equipment_types/")) {
        loc = eqType.replace("/equipment_types/", "/item_locations/");
      }
    }
    if (!SUPPORTED_EQUIPMENT_LOCATIONS.has(loc)) return null;
    if (isTaskBadge(itemHrid)) return null;
    return loc;
  }
  function normalizeTalismanForExport(t, forcedSlotIndex) {
    if (!t || typeof t !== "object") return null;
    const rawSlot = forcedSlotIndex ?? t.slotIndex ?? t.talismanSlotIndex;
    const slotIndex = toPosInt(rawSlot, 0);
    if (slotIndex <= 0) return null;
    const rawMods = Array.isArray(t.modifiers) ? t.modifiers : Array.isArray(t.talismanModifiers) ? t.talismanModifiers : [];
    const modifiers = [];
    for (const mod of rawMods) {
      if (!mod || typeof mod !== "object") continue;
      const hrid = String(
        mod.hrid || mod.talismanModifierHrid || mod.modifierHrid || mod.typeHrid || mod.statHrid || ""
      );
      if (!hrid) continue;
      modifiers.push({ hrid, grade: toPosInt(mod.grade, 1) });
    }
    return {
      talismanTypeHrid: String(t.talismanTypeHrid || "/talisman_types/combat"),
      modifiers,
      slotIndex
    };
  }
  function buildShykaiSimulatorImportJson(params) {
    const clientData = params.clientData || null;
    const loadout = params.loadout && typeof params.loadout === "object" ? params.loadout : null;
    const skillLevelMap = /* @__PURE__ */ new Map();
    for (const sk of Array.isArray(params.characterSkills) ? params.characterSkills : []) {
      if (sk?.skillHrid) skillLevelMap.set(String(sk.skillHrid), toPosInt(sk.level, 1));
    }
    const levels = {};
    for (const [hrid, key] of COMBAT_SKILL_HRIDS) {
      levels[key] = skillLevelMap.get(hrid) ?? 1;
    }
    const maxEnhByItem = /* @__PURE__ */ new Map();
    for (const item of Array.isArray(params.characterItems) ? params.characterItems : []) {
      if (!item?.itemHrid || item.count !== void 0 && item.count <= 0) continue;
      const enh = toNonNegInt(item.enhancementLevel, 0);
      const prev = maxEnhByItem.get(item.itemHrid) ?? -1;
      if (enh > prev) maxEnhByItem.set(item.itemHrid, enh);
    }
    const equipByLoc = /* @__PURE__ */ new Map();
    if (loadout?.wearableMap && typeof loadout.wearableMap === "object") {
      const useExact = loadout.useExactEnhancement !== false;
      for (const [rawLoc, rawRef] of toEntries(loadout.wearableMap)) {
        const parsed = parseWearableRef(rawRef);
        if (!parsed) continue;
        const loc = resolveEquipmentLocation(rawLoc, parsed.itemHrid, clientData);
        if (!loc) continue;
        const enh = useExact ? parsed.enhancementLevel : maxEnhByItem.get(parsed.itemHrid) ?? parsed.enhancementLevel;
        equipByLoc.set(loc, { itemLocationHrid: loc, itemHrid: parsed.itemHrid, enhancementLevel: enh });
      }
    } else {
      for (const item of Array.isArray(params.characterItems) ? params.characterItems : []) {
        if (!item?.itemHrid || item.count !== void 0 && item.count <= 0) continue;
        if (!item.itemLocationHrid || item.itemLocationHrid === "/item_locations/inventory") continue;
        const loc = resolveEquipmentLocation(String(item.itemLocationHrid), String(item.itemHrid), clientData);
        if (!loc) continue;
        equipByLoc.set(loc, {
          itemLocationHrid: loc,
          itemHrid: String(item.itemHrid),
          enhancementLevel: toNonNegInt(item.enhancementLevel, 0)
        });
      }
    }
    const equipment = Array.from(equipByLoc.values()).sort(
      (a, b) => a.itemLocationHrid.localeCompare(b.itemLocationHrid)
    );
    const beltEq = equipByLoc.get("/item_locations/belt");
    const beltInfo = beltEq ? computeActiveBeltInfo(
      [{ itemHrid: beltEq.itemHrid, itemLocationHrid: "/item_locations/belt", enhancementLevel: beltEq.enhancementLevel, count: 1 }],
      clientData
    ) : computeActiveBeltInfo([], clientData);
    const maxTalismanSlots = beltInfo.talismanSlots;
    const slottedTalismans = [];
    if (maxTalismanSlots > 0 && Array.isArray(params.characterTalismans) && params.characterTalismans.length > 0) {
      if (loadout?.talismanIdMap && typeof loadout.talismanIdMap === "object") {
        const byId = /* @__PURE__ */ new Map();
        for (const t of params.characterTalismans) {
          if (t && t.id != null) byId.set(String(t.id), t);
        }
        const seenSlots = /* @__PURE__ */ new Set();
        for (const [slotKey, rawId] of toEntries(loadout.talismanIdMap)) {
          const slotNum = toPosInt(slotKey, 0);
          if (slotNum <= 0 || slotNum > maxTalismanSlots || seenSlots.has(slotNum)) continue;
          const idNum = Number(rawId);
          if (!Number.isFinite(idNum) || idNum <= 0) continue;
          const found = byId.get(String(Math.trunc(idNum))) ?? byId.get(String(rawId));
          if (!found) continue;
          seenSlots.add(slotNum);
          const norm = normalizeTalismanForExport(found, slotNum);
          if (norm) slottedTalismans.push(norm);
        }
        if (!slottedTalismans.length) {
          const resolved = resolveLoadoutTalismansById(loadout, params.characterTalismans, maxTalismanSlots);
          resolved.forEach((t, idx) => {
            const norm = normalizeTalismanForExport(t, idx + 1);
            if (norm) slottedTalismans.push(norm);
          });
        }
      } else {
        const seenSlots = /* @__PURE__ */ new Set();
        for (const t of params.characterTalismans) {
          if (!isTalismanEquipped(t)) continue;
          const slotNum = toPosInt(t.slotIndex ?? t.talismanSlotIndex, 0);
          if (slotNum <= 0 || slotNum > maxTalismanSlots || seenSlots.has(slotNum)) continue;
          seenSlots.add(slotNum);
          const norm = normalizeTalismanForExport(t, slotNum);
          if (norm) slottedTalismans.push(norm);
        }
      }
      slottedTalismans.sort((a, b) => a.slotIndex - b.slotIndex);
    }
    const extractConsumableSlots = (rawSlots) => {
      const out = [];
      for (let i = 0; i < 3; i++) {
        const entry = Array.isArray(rawSlots) ? rawSlots[i] : null;
        const itemHrid = typeof entry === "string" ? entry : entry && typeof entry === "object" ? String(entry.itemHrid || "") : "";
        out.push({ itemHrid });
      }
      return out;
    };
    const foodCombat = extractConsumableSlots(
      Array.isArray(loadout?.foodItemHrids) ? loadout.foodItemHrids : params.foodSlots
    );
    const drinksCombat = extractConsumableSlots(
      Array.isArray(loadout?.drinkItemHrids) ? loadout.drinkItemHrids : params.drinkSlots
    );
    const abilityLevelByHrid = /* @__PURE__ */ new Map();
    const equippedAbilityBySlot = /* @__PURE__ */ new Map();
    for (const ab of Array.isArray(params.characterAbilities) ? params.characterAbilities : []) {
      if (!ab?.abilityHrid) continue;
      const hrid = String(ab.abilityHrid);
      abilityLevelByHrid.set(hrid, toPosInt(ab.level, 1));
      const slotNum = Number(ab.slotNumber);
      if (Number.isFinite(slotNum) && slotNum >= 1 && slotNum <= 5) {
        equippedAbilityBySlot.set(Math.floor(slotNum), hrid);
      }
    }
    const abilities = [];
    for (let slot = 1; slot <= 5; slot++) {
      let hrid = "";
      if (loadout?.abilityMap && typeof loadout.abilityMap === "object") {
        hrid = String(loadout.abilityMap[slot] || loadout.abilityMap[String(slot)] || "");
      } else {
        hrid = equippedAbilityBySlot.get(slot) || "";
      }
      const level = hrid ? abilityLevelByHrid.get(hrid) ?? 1 : 1;
      abilities.push({ abilityHrid: hrid, level: String(level) });
    }
    const triggerMap = {};
    const abilityTrigSource = loadout?.abilityCombatTriggersMap && toEntries(loadout.abilityCombatTriggersMap).length > 0 ? loadout.abilityCombatTriggersMap : params.abilityCombatTriggers;
    for (const ab of abilities) {
      if (!ab.abilityHrid) continue;
      const raw = getContainerVal(abilityTrigSource, ab.abilityHrid);
      const list = Array.isArray(raw) ? normalizeTriggers(raw) : normalizeTriggers(clientData?.abilityDetailMap?.[ab.abilityHrid]?.defaultCombatTriggers);
      triggerMap[ab.abilityHrid] = list;
    }
    const consumableTrigSource = loadout?.consumableCombatTriggersMap && toEntries(loadout.consumableCombatTriggersMap).length > 0 ? loadout.consumableCombatTriggersMap : params.consumableCombatTriggers;
    for (const slot of [...foodCombat, ...drinksCombat]) {
      if (!slot.itemHrid) continue;
      const raw = getContainerVal(consumableTrigSource, slot.itemHrid);
      const list = Array.isArray(raw) ? normalizeTriggers(raw) : normalizeTriggers(clientData?.itemDetailMap?.[slot.itemHrid]?.consumableDetail?.defaultCombatTriggers);
      if (list.length > 0 || Array.isArray(raw)) {
        triggerMap[slot.itemHrid] = list;
      }
    }
    const houseRooms = {};
    for (const [hrid, val] of toEntries(params.houseRooms)) {
      if (!hrid.startsWith("/house_rooms/")) continue;
      const lv = typeof val === "number" ? toNonNegInt(val, 0) : toNonNegInt(val?.level, 0);
      houseRooms[hrid] = lv;
    }
    const labyrinth = {};
    if (params.labyrinthInfo && typeof params.labyrinthInfo === "object") {
      for (const key of LABYRINTH_EXPORT_KEYS) {
        const lv = toNonNegInt(params.labyrinthInfo[key], 0);
        if (lv > 0) labyrinth[key] = lv;
      }
    }
    const guildBuffs = {};
    for (const [hrid, val] of toEntries(params.guildBuffs)) {
      if (!hrid.startsWith("/guild_buffs/")) continue;
      const lv = typeof val === "number" ? toNonNegInt(val, 0) : toNonNegInt(val?.level, 0);
      if (lv > 0) guildBuffs[hrid] = lv;
    }
    const achievements = {};
    if (Array.isArray(params.achievements)) {
      for (const entry of params.achievements) {
        if (entry?.achievementHrid && entry.isCompleted === true) {
          achievements[String(entry.achievementHrid)] = true;
        }
      }
    } else {
      for (const [hrid, val] of toEntries(params.achievements)) {
        if (!hrid.startsWith("/achievements/")) continue;
        if (val === true || val?.isCompleted === true) {
          achievements[hrid] = true;
        }
      }
    }
    return {
      player: {
        attackLevel: levels.attackLevel,
        magicLevel: levels.magicLevel,
        meleeLevel: levels.meleeLevel,
        rangedLevel: levels.rangedLevel,
        defenseLevel: levels.defenseLevel,
        staminaLevel: levels.staminaLevel,
        intelligenceLevel: levels.intelligenceLevel,
        equipment
      },
      food: { "/action_types/combat": foodCombat },
      drinks: { "/action_types/combat": drinksCombat },
      abilities,
      triggerMap,
      zone: String(params.zone || "/actions/combat/fly"),
      simulationTime: String(params.simulationTime ?? "24"),
      houseRooms,
      labyrinth,
      guildBuffs,
      achievements,
      slottedTalismans
    };
  }
  function readFoodSlotsFromState(charData, reactState) {
    const fromChar = charData?.actionTypeFoodSlotsMap?.["/action_types/combat"];
    if (Array.isArray(fromChar)) return fromChar;
    if (reactState?.actionTypeFoodSlotsMap instanceof Map) {
      const v = reactState.actionTypeFoodSlotsMap.get("/action_types/combat");
      if (Array.isArray(v)) return v;
    }
    const fromDict = reactState?.actionTypeFoodSlotsDict?.["/action_types/combat"];
    return Array.isArray(fromDict) ? fromDict : [];
  }
  function readConsumableTriggersFromState(charData, reactState) {
    if (charData?.consumableCombatTriggersMap && typeof charData.consumableCombatTriggersMap === "object") {
      return charData.consumableCombatTriggersMap;
    }
    if (reactState?.consumableCombatTriggersDict && typeof reactState.consumableCombatTriggersDict === "object") {
      return reactState.consumableCombatTriggersDict;
    }
    if (reactState?.consumableCombatTriggersMap instanceof Map) {
      return reactState.consumableCombatTriggersMap;
    }
    return null;
  }
  function readAchievementsFromState(charData, reactState) {
    if (Array.isArray(charData?.characterAchievements) && charData.characterAchievements.length) {
      return charData.characterAchievements;
    }
    if (reactState?.characterAchievementMap) return reactState.characterAchievementMap;
    if (charData?.characterAchievementMap) return charData.characterAchievementMap;
    return null;
  }
  function readGuildBuffsFromState(charData, reactState) {
    const candidates = [
      charData?.guild?.guildBuffMap,
      reactState?.guild?.guildBuffMap,
      charData?.guildBuffMap,
      reactState?.guildBuffMap,
      charData?.characterGuildBuffMap,
      reactState?.characterGuildBuffMap
    ];
    for (const c of candidates) {
      if (c && toEntries(c).length > 0) return c;
    }
    return null;
  }
  function readActiveCombatZone(gameData2) {
    const actions = gameData2.getCharacterActions();
    const combatAct = actions.find((a) => !a?.isDone && typeof a?.actionHrid === "string" && a.actionHrid.startsWith("/actions/combat/"));
    if (combatAct?.actionHrid) return String(combatAct.actionHrid);
    const partyZone = gameData2.getCharacterData()?.partyInfo?.party?.actionHrid;
    if (typeof partyZone === "string" && partyZone.startsWith("/actions/combat/")) return partyZone;
    return "/actions/combat/fly";
  }
  function collectSimExportInputFromGameData(gameData2, loadoutId) {
    const charData = gameData2.getCharacterData();
    const reactState = gameData2.getReactGameCore()?.state || null;
    const loadouts = gameData2.getCharacterLoadouts() || {};
    const loadout = loadoutId && loadouts[loadoutId] ? loadouts[loadoutId] : null;
    const drinkSlots = gameData2.getActionTypeDrinkSlots().get("/action_types/combat") || [];
    return {
      characterSkills: gameData2.getCharacterSkills(),
      characterItems: gameData2.getCharacterItems(),
      characterAbilities: gameData2.getCharacterAbilities(),
      abilityCombatTriggers: gameData2.getAbilityCombatTriggers(),
      foodSlots: readFoodSlotsFromState(charData, reactState),
      drinkSlots,
      consumableCombatTriggers: readConsumableTriggersFromState(charData, reactState),
      houseRooms: gameData2.getHouseRooms(),
      achievements: readAchievementsFromState(charData, reactState),
      characterTalismans: gameData2.getCharacterTalismans(),
      guildBuffs: readGuildBuffsFromState(charData, reactState),
      labyrinthInfo: charData?.characterInfo || reactState?.characterInfo || null,
      clientData: gameData2.getClientData(),
      loadout,
      zone: readActiveCombatZone(gameData2),
      simulationTime: "24"
    };
  }
  async function copyTextToClipboard(text) {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "1");
      ta.style.cssText = "position:fixed;left:-9999px;top:-9999px;opacity:0;";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
  var PANEL_SELECTORS = [
    '[class*="BattlePanel_battlePanel"]',
    '[class*="CombatPanel_combatPanel"]',
    '[class*="DungeonPanel_dungeonPanel"]',
    '[class*="BattlePanel_"]',
    '[class*="CombatPanel_"]',
    '[class*="DungeonPanel_"]',
    '[class*="LoadoutsPanel_loadoutsPanel"]',
    '[class*="LoadoutsPanel_"]'
  ];
  function createCombatSimExportModule() {
    let ctx = null;
    let unregStyle = null;
    let selectedLoadoutId = "";
    let menuRegistered = false;
    const getCombatLoadouts = () => {
      if (!ctx) return [];
      const map = ctx.gameData.getCharacterLoadouts() || {};
      const out = [];
      for (const [id, l] of Object.entries(map)) {
        if (!l || typeof l !== "object") continue;
        if (l.actionTypeHrid && l.actionTypeHrid !== "/action_types/combat") continue;
        out.push({ id: String(l.id ?? id), name: String(l.name || `#${id}`) });
      }
      return out;
    };
    const buildCurrentJson = (loadoutId) => {
      if (!ctx) return null;
      const input = collectSimExportInputFromGameData(ctx.gameData, loadoutId || selectedLoadoutId || null);
      const payload = buildShykaiSimulatorImportJson(input);
      const characterName = ctx.gameData.getCharacterName() || "Player";
      return { json: JSON.stringify(payload), characterName };
    };
    const handleOpenSimulator = async (btn) => {
      const built = buildCurrentJson();
      if (!built || !ctx) return;
      const pending = {
        json: built.json,
        characterName: built.characterName,
        ts: Date.now()
      };
      ctx.storage.set(SIM_IMPORT_STORAGE_KEY, pending);
      void copyTextToClipboard(built.json);
      window.open(`${SIM_TEST_URL}${SIM_IMPORT_HASH}`, "_blank", "noopener");
      if (btn) {
        const orig = btn.textContent || "";
        btn.textContent = ctx.i18n.t("已发送 ✓", "Sent ✓");
        setTimeout(() => {
          if (btn.isConnected) btn.textContent = orig;
        }, 1800);
      }
    };
    const handleCopyJson = async (btn) => {
      const built = buildCurrentJson();
      if (!built || !ctx) return;
      const ok = await copyTextToClipboard(built.json);
      if (btn) {
        const orig = btn.textContent || "";
        btn.textContent = ok ? ctx.i18n.t("已复制 ✓", "Copied ✓") : ctx.i18n.t("复制失败", "Failed");
        setTimeout(() => {
          if (btn.isConnected) btn.textContent = orig;
        }, 1800);
      }
    };
    const createActionBar = (compact) => {
      const bar = createEl("div", {
        className: `${SIM_EXPORT_BAR_CLASS}${compact ? " compact" : ""}`,
        "data-mwi-lite": "1"
      });
      const loadouts = getCombatLoadouts();
      if (loadouts.length > 0) {
        const sel = createEl("select", {
          className: "mwi-px-input mwi-lite-sim-select",
          title: ctx.i18n.t("选择要导出的配装（默认当前装备）", "Select loadout to export (default: currently equipped)")
        });
        sel.appendChild(createEl("option", { value: "", textContent: ctx.i18n.t("当前装备", "Equipped") }));
        for (const l of loadouts) {
          sel.appendChild(createEl("option", { value: l.id, textContent: l.name }));
        }
        sel.value = selectedLoadoutId;
        sel.addEventListener("change", () => {
          selectedLoadoutId = sel.value;
        });
        bar.appendChild(sel);
      }
      const importBtn = createEl("button", {
        type: "button",
        className: "mwi-px-btn mwi-px-btn-green",
        title: ctx.i18n.t(
          "导出当前角色（含腰带与护符）并在新标签页自动导入 shykai 新版战斗模拟器",
          "Export character (with Belt & Talismans) and auto-import into shykai Combat Simulator"
        ),
        textContent: ctx.i18n.t("⚔ 导入新版模拟器", "⚔ Import to Sim"),
        onClick: () => {
          void handleOpenSimulator(importBtn);
        }
      });
      const copyBtn = createEl("button", {
        type: "button",
        className: "mwi-px-btn",
        title: ctx.i18n.t("仅复制 shykai 战斗模拟器导入 JSON 到剪贴板", "Copy shykai Combat Simulator Import JSON to clipboard"),
        textContent: ctx.i18n.t("复制模拟 JSON", "Copy Sim JSON"),
        onClick: () => {
          void handleCopyJson(copyBtn);
        }
      });
      bar.appendChild(importBtn);
      bar.appendChild(copyBtn);
      return bar;
    };
    const findVisiblePanel = (doc) => {
      for (const sel of PANEL_SELECTORS) {
        const matches = doc.querySelectorAll(sel);
        for (let i = 0; i < matches.length; i++) {
          if (isFastVisible(matches[i])) return matches[i];
        }
      }
      return null;
    };
    const findTopAnchor = (panel) => {
      const isLoadoutsRoot = typeof panel.className === "string" && panel.className.includes("LoadoutsPanel_");
      const children = Array.from(panel.children || []);
      const directTabs = children.find(
        (ch) => typeof ch.className === "string" && ch.className.includes("TabsComponent_tabsContainer")
      );
      if (directTabs) return directTabs;
      const directHeader = children.find(
        (ch) => typeof ch.className === "string" && ch.className.includes("Header")
      );
      if (directHeader) return directHeader;
      const nestedTabs = panel.querySelector('[class*="TabsComponent_tabsContainer"]');
      if (nestedTabs && (isLoadoutsRoot || !nestedTabs.closest('[class*="LoadoutsPanel_"]'))) {
        return nestedTabs;
      }
      const nestedHeader = panel.querySelector('[class*="Header"]');
      if (nestedHeader && (isLoadoutsRoot || !nestedHeader.closest('[class*="LoadoutsPanel_"]'))) {
        return nestedHeader;
      }
      return panel.firstElementChild;
    };
    const injectIntoPanel = (doc, panel) => {
      if (!panel || !isFastVisible(panel)) return;
      const existingPanelBars = Array.from(doc.querySelectorAll(`.${SIM_EXPORT_BAR_CLASS}`)).filter(
        (el) => !el.closest(`#${SIM_EXPORT_SETTINGS_ROW_ID}`) && !el.closest("#mwi-lite-settings-modal")
      );
      const visibleBars = existingPanelBars.filter((el) => isFastVisible(el));
      if (visibleBars.length > 0) {
        for (const bar of existingPanelBars) {
          if (bar !== visibleBars[0]) bar.remove();
        }
        return;
      }
      for (const bar of existingPanelBars) {
        bar.remove();
      }
      if (panel.querySelector(`.${SIM_EXPORT_BAR_CLASS}`)) return;
      const anchor = findTopAnchor(panel);
      if (anchor?.parentElement) {
        anchor.parentElement.insertBefore(createActionBar(true), anchor.nextSibling);
      } else {
        panel.insertBefore(createActionBar(true), panel.firstChild);
      }
    };
    const injectIntoSettingsModal = (doc) => {
      const body = doc.querySelector("#mwi-lite-settings-modal .mwi-lite-body");
      if (!body || doc.getElementById(SIM_EXPORT_SETTINGS_ROW_ID)) return;
      const row = createEl("div", {
        id: SIM_EXPORT_SETTINGS_ROW_ID,
        className: "mwi-lite-sim-settings-box",
        "data-mwi-lite": "1"
      });
      row.appendChild(
        createEl("span", {
          className: "mwi-lite-sim-settings-label",
          textContent: ctx.i18n.t("快捷操作 · 战斗模拟器", "Quick Action · Combat Simulator")
        })
      );
      row.appendChild(createActionBar(false));
      body.insertBefore(row, body.firstChild);
    };
    return {
      id: "combat-sim-export",
      nameZh: "一键导入战斗模拟器",
      nameEn: "1-Click Combat Sim Export",
      descriptionZh: "一键导出当前角色或战斗配装（含腰带、护符、技能触发、房屋、迷宫升级、公会增益与成就）并自动导入 shykai 新版战斗模拟器",
      descriptionEn: "1-click export character or combat loadout (with Belt, Talismans, triggers, house, labyrinth, guild buffs & achievements) and auto-import to shykai Combat Simulator",
      category: "combat",
      defaultEnabled: false,
      routes: ["combat", "labyrinth", "production", "tasks", "other"],
      domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          "combat-sim-export",
          `
        .${SIM_EXPORT_BAR_CLASS} { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 5px; margin: 2px 0; }
        .${SIM_EXPORT_BAR_CLASS}.compact { display: inline-flex; flex-wrap: nowrap; align-items: center; align-self: flex-start; width: fit-content; max-width: 100%; gap: 4px; margin: 2px 0; padding: 2px 5px; min-height: 0; line-height: 1.1; background: rgba(14, 22, 52, 0.85); border: 1px solid var(--mwi-px-border-inner, #4f6fc4); border-radius: 0; }
        .${SIM_EXPORT_BAR_CLASS}.compact .mwi-px-btn { padding: 1px 6px; font-size: 11px; line-height: 1.2; min-height: 20px; }
        .${SIM_EXPORT_BAR_CLASS} .mwi-lite-sim-select { max-width: 120px; font-size: 11px; padding: 1px 4px; height: 20px; line-height: 1.1; }
        .mwi-lite-sim-settings-box { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 10px; background: #0e1736; border: 1px solid var(--mwi-px-border-inner, #4f6fc4); }
        .mwi-lite-sim-settings-label { font-size: 12px; font-weight: 700; color: var(--mwi-px-gold, #fde047); }
        `
        );
        if (!menuRegistered && typeof GM_registerMenuCommand === "function") {
          menuRegistered = true;
          try {
            GM_registerMenuCommand("⚔ 导入新版战斗模拟器 / Import to Combat Sim", () => {
              void handleOpenSimulator();
            });
          } catch {
          }
        }
        return () => {
          unregStyle?.();
          unregStyle = null;
          if (typeof document !== "undefined") {
            document.querySelectorAll(`.${SIM_EXPORT_BAR_CLASS}, #${SIM_EXPORT_SETTINGS_ROW_ID}`).forEach((el) => el.remove());
          }
          ctx = null;
        };
      },
      onDom(doc) {
        if (!ctx) return;
        const targetPanel = findVisiblePanel(doc);
        injectIntoPanel(doc, targetPanel);
        injectIntoSettingsModal(doc);
      }
    };
  }
  function showShykaiImportToast(doc, message, durationMs = 3e3) {
    const host = doc.body || doc.documentElement;
    if (!host) return;
    doc.getElementById(SIM_TOAST_ID)?.remove();
    const toast = doc.createElement("div");
    toast.id = SIM_TOAST_ID;
    toast.textContent = message;
    toast.style.cssText = [
      "position:fixed",
      "top:16px",
      "right:16px",
      "z-index:999999",
      "padding:10px 16px",
      "background:#0f172a",
      "color:#4ade80",
      "border:2px solid #9dbbff",
      "box-shadow:0 6px 20px rgba(0,0,0,0.55)",
      "font:700 13px/1.4 system-ui,-apple-system,Segoe UI,sans-serif",
      "letter-spacing:0.2px",
      "transition:opacity 0.25s ease"
    ].join(";");
    host.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 260);
    }, durationMs);
  }
  function runShykaiSimulatorAutoImport(opts) {
    const doc = opts?.doc ?? document;
    const win = opts?.win ?? window;
    const store = opts?.storageApi ?? storage;
    const pollIntervalMs = opts?.pollIntervalMs ?? 120;
    const timeoutMs = opts?.timeoutMs ?? 15e3;
    const nowFn = opts?.nowFn ?? (() => Date.now());
    const hashRequested = (win.location?.hash || "").includes("mwiHugunnImport=1");
    const pending = store.get(SIM_IMPORT_STORAGE_KEY, null);
    if (!pending || typeof pending.json !== "string" || !pending.json.trim()) {
      return () => {
      };
    }
    const age = nowFn() - Number(pending.ts || 0);
    if (!hashRequested && (!Number.isFinite(age) || age < 0 || age > SIM_IMPORT_MAX_AGE_MS)) {
      return () => {
      };
    }
    if (Number.isFinite(age) && age > SIM_IMPORT_MAX_AGE_MS * 10) {
      store.del(SIM_IMPORT_STORAGE_KEY);
      return () => {
      };
    }
    let finished = false;
    const startedAt = nowFn();
    const tryApply = () => {
      if (finished) return true;
      const inputEl = doc.getElementById("inputSetSolo");
      const importBtn = doc.getElementById("buttonImportSet");
      const soloTab = doc.getElementById("solo-tab");
      const weaponSelect = doc.getElementById("selectEquipment_weapon");
      if (!inputEl || !importBtn || !soloTab) return false;
      if (weaponSelect && weaponSelect.options && weaponSelect.options.length <= 1) return false;
      let finalJson = pending.json;
      try {
        const parsed = JSON.parse(pending.json);
        if (parsed?.houseRooms && typeof parsed.houseRooms === "object") {
          const filtered = {};
          for (const [roomHrid, lv] of Object.entries(parsed.houseRooms)) {
            if (doc.querySelector(`[data-house-hrid="${roomHrid}"]`)) {
              filtered[roomHrid] = Number(lv) || 0;
            }
          }
          parsed.houseRooms = filtered;
          finalJson = JSON.stringify(parsed);
        }
      } catch {
      }
      const groupTab = doc.getElementById("group-combat-tab");
      if (!soloTab.classList.contains("active")) {
        soloTab.click();
        if (!soloTab.classList.contains("active")) {
          groupTab?.classList.remove("active");
          soloTab.classList.add("active");
        }
      }
      inputEl.value = finalJson;
      inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      importBtn.click();
      finished = true;
      store.del(SIM_IMPORT_STORAGE_KEY);
      if (hashRequested && win.history?.replaceState) {
        try {
          const cleanUrl = (win.location.pathname || "/") + (win.location.search || "");
          win.history.replaceState(null, "", cleanUrl);
        } catch {
        }
      }
      const name = pending.characterName || "Player";
      showShykaiImportToast(doc, `MWI · Hugunn: 已自动导入角色 ${name}`, 3e3);
      return true;
    };
    if (tryApply()) return () => {
    };
    const timer = setInterval(() => {
      if (tryApply() || nowFn() - startedAt >= timeoutMs) {
        clearInterval(timer);
      }
    }, pollIntervalMs);
    return () => {
      finished = true;
      clearInterval(timer);
    };
  }

  // src/features/combat/index.ts
  var combatModules = [
    createLabyrinthRateModule(),
    createLabyrinthHelperModule(),
    createCombatLightTrackerModule(),
    createChestLuckModule(),
    createLoadoutBadgeModule(),
    createCombatScoreModule(),
    createCombatSimExportModule()
  ];

  // src/features/market/market-dom.ts
  function findVisibleMarketPanel(ctx) {
    const active = ctx?.domScheduler.getActiveRouteElement();
    if (active?.matches('[class*="MarketplacePanel_marketplacePanel"]')) return active;
    for (const el of document.querySelectorAll('[class*="MarketplacePanel_marketplacePanel"]')) {
      if (isFastVisible(el)) return el;
    }
    return null;
  }
  var itemFrameCacheVis = /* @__PURE__ */ new Map();
  var itemFrameCacheAny = /* @__PURE__ */ new Map();
  var detailFrameCache = /* @__PURE__ */ new Map();
  var frameClearQueued = false;
  function scheduleFrameCacheClear() {
    if (frameClearQueued) return;
    frameClearQueued = true;
    queueMicrotask(() => {
      frameClearQueued = false;
      itemFrameCacheVis.clear();
      itemFrameCacheAny.clear();
      detailFrameCache.clear();
    });
  }
  function parseCurrentItemEl(cur) {
    if (!cur) return null;
    const itemHrid = extractItemHridFromUse(cur);
    if (!itemHrid) return null;
    const enhEl = cur.querySelector('[class*="Item_enhancementLevel"]');
    return { el: cur, itemHrid, level: enhEl ? Number((enhEl.textContent || "").replace(/\+/g, "").trim()) || 0 : 0 };
  }
  function findCurrentMarketItem(root, requireVisible = false) {
    const cache = requireVisible ? itemFrameCacheVis : itemFrameCacheAny;
    if (cache.has(root)) return cache.get(root) ?? null;
    let result = null;
    const first = root.querySelector('[class*="MarketplacePanel_currentItem"]');
    if (first) {
      if (!requireVisible || isFastVisible(first)) {
        result = parseCurrentItemEl(first);
      }
      if (!result) {
        for (const cur of root.querySelectorAll('[class*="MarketplacePanel_currentItem"]')) {
          if (cur === first || requireVisible && !isFastVisible(cur)) continue;
          result = parseCurrentItemEl(cur);
          if (result) break;
        }
      }
    }
    cache.set(root, result);
    scheduleFrameCacheClear();
    return result;
  }
  function findMarketplaceHost(panel) {
    return walkReactFiber(
      panel,
      (f) => {
        const h = f.stateNode;
        return h && typeof h === "object" && typeof h.handleViewOrderBook === "function" && typeof h.handleViewItemSummary === "function" ? h : null;
      },
      64
    );
  }
  var canEnhanceItem = (ctx, itemHrid) => Boolean(ctx?.gameData.getClientData()?.itemDetailMap?.[itemHrid]?.enhancementCosts?.length);
  function readMarketDetailView(panel) {
    const cached = detailFrameCache.get(panel);
    if (cached) return cached;
    const isSummary = isFastVisible(panel.querySelector('[class*="MarketplacePanel_itemSummaryTable"]'));
    const isOrderBook = isFastVisible(panel.querySelector('[class*="MarketplacePanel_orderBooksContainer"]'));
    const res = { isSummary, curItem: isSummary || isOrderBook ? findCurrentMarketItem(panel, true) : null };
    detailFrameCache.set(panel, res);
    scheduleFrameCacheClear();
    return res;
  }
  function formatMarketItemLabel(ctx, itemHrid, level) {
    const name = ctx?.i18n.getItemName(itemHrid) || itemHrid.replace("/items/", "");
    if (level === null) return `${name} · ${ctx?.i18n.t("全", "All") ?? "All"}`;
    return canEnhanceItem(ctx, itemHrid) ? `${name} +${level}` : name;
  }
  var renderSpriteIcon = (spriteUrl, itemHrid, size, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} width="${size}" height="${size}" aria-hidden="true"><use href="${escapeHtml(spriteUrl)}#${escapeHtml(itemHrid.replace("/items/", ""))}"></use></svg>`;
  function removeByIds(...ids) {
    for (const id of ids) document.getElementById(id)?.remove();
  }
  function runCleanups(list) {
    for (const fn of list) fn();
    list.length = 0;
  }
  function makeClickBtn(className, textContent, onClick, extra) {
    const btn = createEl("button", { type: "button", className, textContent, ...extra });
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      onClick(btn, ev);
    });
    return btn;
  }
  function createOutsideDismiss(isInside, onClose, listenEsc = false) {
    let active = false;
    const onPointerDown = (e) => {
      const t = e.target;
      if (!t || !isInside(t)) onClose(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(true);
      }
    };
    return {
      attach() {
        if (active) return;
        document.addEventListener("pointerdown", onPointerDown, true);
        if (listenEsc) document.addEventListener("keydown", onKeyDown);
        active = true;
      },
      detach() {
        if (!active) return;
        document.removeEventListener("pointerdown", onPointerDown, true);
        if (listenEsc) document.removeEventListener("keydown", onKeyDown);
        active = false;
      }
    };
  }

  // src/features/market/enhancement-math.ts
  var BASE_SUCCESS_RATES = [50, 45, 45, 40, 40, 40, 35, 35, 35, 35, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
  var ENHANCEMENT_BONUSES = {
    1: 0.02,
    2: 0.042,
    3: 0.066,
    4: 0.092,
    5: 0.12,
    6: 0.15,
    7: 0.182,
    8: 0.216,
    9: 0.252,
    10: 0.29,
    11: 0.334,
    12: 0.384,
    13: 0.44,
    14: 0.502,
    15: 0.57,
    16: 0.644,
    17: 0.724,
    18: 0.81,
    19: 0.902,
    20: 1
  };
  var ENHANCEMENT_MULTIPLIERS = {
    "/equipment_types/neck": 5,
    "/equipment_types/ring": 5,
    "/equipment_types/earring": 5,
    "/equipment_types/back": 5,
    "/equipment_types/trinket": 5,
    "/equipment_types/charm": 5
  };
  var MIN_ENHANCING_ACTION_TIME = 3;
  var BASE_ENHANCING_ACTION_TIME = 12;
  var TEA_TIERS = {
    "/items/enhancing_tea": 1,
    "/items/super_enhancing_tea": 2,
    "/items/ultra_enhancing_tea": 3
  };
  function getEnhancementStatMultiplier(itemDetails, enhancementLevel) {
    if (!enhancementLevel || enhancementLevel <= 0) return 1;
    return 1 + (ENHANCEMENT_BONUSES[enhancementLevel] || 0) * (ENHANCEMENT_MULTIPLIERS[itemDetails?.equipmentDetail?.type] || 1);
  }
  function buildRecipeIndex(clientData) {
    if (!clientData?.actionDetailMap) return null;
    const index = /* @__PURE__ */ new Map();
    for (const act of Object.values(clientData.actionDetailMap)) {
      const outHrid = act?.outputItems?.[0]?.itemHrid;
      if (outHrid && !index.has(outHrid)) index.set(outHrid, act);
    }
    return index;
  }
  function invertMatrix(matrix) {
    const n = matrix.length;
    const aug = Array.from({ length: n }, (_, i) => {
      const row = new Array(2 * n).fill(0);
      for (let j = 0; j < n; j++) row[j] = matrix[i][j];
      row[n + i] = 1;
      return row;
    });
    for (let col = 0; col < n; col++) {
      let pivotRow = col;
      let maxAbs = Math.abs(aug[col][col]);
      for (let r = col + 1; r < n; r++) {
        const abs = Math.abs(aug[r][col]);
        if (abs > maxAbs) {
          maxAbs = abs;
          pivotRow = r;
        }
      }
      if (maxAbs < 1e-12) return null;
      if (pivotRow !== col) [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
      const pivot = aug[col][col];
      for (let j = col; j < 2 * n; j++) aug[col][j] /= pivot;
      for (let r = 0; r < n; r++) {
        const factor = r === col ? 0 : aug[r][col];
        if (factor !== 0) {
          for (let j = col; j < 2 * n; j++) aug[r][j] -= factor * aug[col][j];
        }
      }
    }
    return aug.map((row) => row.slice(n));
  }
  var MARKOV_CACHE_LIMIT = 4096;
  var markovCache = /* @__PURE__ */ new Map();
  function solveEnhancementMarkov(enhancingLevel, toolBonus, itemLevel, targetLevel, protectFrom, blessedTea, guzzlingBonus) {
    const cacheKey = `${enhancingLevel}|${toolBonus}|${itemLevel}|${targetLevel}|${protectFrom}|${blessedTea ? 1 : 0}|${guzzlingBonus}`;
    if (markovCache.has(cacheKey)) return markovCache.get(cacheKey);
    const totalBonus = enhancingLevel >= itemLevel ? 1 + (toolBonus + 0.05 * (enhancingLevel - itemLevel)) / 100 : 1 - 0.5 * (1 - enhancingLevel / itemLevel) + toolBonus / 100;
    const iMinusQ = Array.from({ length: targetLevel }, (_, i) => {
      const row = new Array(targetLevel).fill(0);
      row[i] = 1;
      return row;
    });
    const skipRatio = blessedTea ? Math.max(0, Math.min(1, 0.01 * guzzlingBonus)) : 0;
    for (let i = 0; i < targetLevel; i++) {
      const pSuccess = Math.max(0, Math.min(1, (BASE_SUCCESS_RATES[i] ?? 30) / 100 * totalBonus));
      const failDest = protectFrom > 0 && i >= protectFrom ? i - 1 : 0;
      if (blessedTea) {
        const pSkip = pSuccess * skipRatio;
        if (i + 1 < targetLevel) iMinusQ[i][i + 1] -= pSuccess - pSkip;
        if (i + 2 < targetLevel) iMinusQ[i][i + 2] -= pSkip;
      } else if (i + 1 < targetLevel) {
        iMinusQ[i][i + 1] -= pSuccess;
      }
      if (failDest < targetLevel) iMinusQ[i][failDest] -= 1 - pSuccess;
    }
    const M = invertMatrix(iMinusQ);
    if (markovCache.size >= MARKOV_CACHE_LIMIT) markovCache.clear();
    if (!M) {
      markovCache.set(cacheKey, null);
      return null;
    }
    let attempts = 0;
    let protectionCount = 0;
    for (let i = 0; i < targetLevel; i++) attempts += M[0][i];
    if (protectFrom > 0 && protectFrom < targetLevel) {
      for (let i = protectFrom; i < targetLevel; i++) protectionCount += M[0][i] * -iMinusQ[i][i - 1];
    }
    const res = { attempts, protectionCount };
    markovCache.set(cacheKey, res);
    return res;
  }
  function calculateEnhancingActionTime(enhancingLevel, itemLevel, speedBonus) {
    const speedMult = enhancingLevel > itemLevel ? 1 + (enhancingLevel - itemLevel + speedBonus) / 100 : 1 + speedBonus / 100;
    return Math.max(MIN_ENHANCING_ACTION_TIME, BASE_ENHANCING_ACTION_TIME / Math.max(0.1, speedMult));
  }
  function detectCharacterEnhancingSetup(gameData2) {
    const itemMap = gameData2.getClientData()?.itemDetailMap || {};
    const baseEnhancingLevel = gameData2.getCharacterSkills().find((s) => s?.skillHrid === "/skills/enhancing")?.level || 1;
    const houseLevel = gameData2.getHouseRooms().get("/house_rooms/observatory")?.level || 0;
    let equipSuccessBonus = 0;
    let equipSpeedBonus = 0;
    let drinkConcentration = 0;
    const equippedLabels = [];
    for (const eq of gameData2.getCharacterItems()) {
      if (!eq || eq.itemLocationHrid === "/item_locations/inventory") continue;
      const details = itemMap[eq.itemHrid];
      const stats = details?.equipmentDetail?.noncombatStats;
      if (!stats) continue;
      const enhLv = eq.enhancementLevel || 0;
      const mult = getEnhancementStatMultiplier(details, enhLv);
      const succ = (stats.enhancingSuccess || 0) * 100 * mult;
      const spd = ((stats.enhancingSpeed || 0) + (stats.skillingSpeed || 0)) * 100 * mult;
      const conc = (stats.drinkConcentration || 0) * 100 * mult;
      if (succ > 0 || spd > 0 || conc > 0) {
        equipSuccessBonus += succ;
        equipSpeedBonus += spd;
        if (conc > drinkConcentration) drinkConcentration = conc;
        const baseName = details?.name || eq.itemHrid.replace("/items/", "");
        equippedLabels.push(enhLv > 0 ? `${baseName} +${enhLv}` : baseName);
      }
    }
    const guzzlingBonus = 1 + drinkConcentration / 100;
    const activeTeaHrids = [];
    let teaTier = 0;
    let blessedTea = false;
    for (const slot of gameData2.getActionTypeDrinkSlots().get("/action_types/enhancing") || []) {
      const hrid = slot?.itemHrid;
      if (!hrid) continue;
      activeTeaHrids.push(hrid);
      if (TEA_TIERS[hrid]) teaTier = Math.max(teaTier, TEA_TIERS[hrid]);
      else if (hrid === "/items/blessed_tea") blessedTea = true;
    }
    const charData = gameData2.getCharacterData();
    const commLv = charData?.communityBuffsMap?.["/community_buff_types/enhancing_speed"]?.level ?? charData?.communityBuffs?.find?.((b) => b.typeHrid === "/community_buff_types/enhancing_speed")?.level ?? 0;
    return {
      baseEnhancingLevel,
      effectiveEnhancingLevel: baseEnhancingLevel + [0, 3, 6, 8][teaTier] * guzzlingBonus,
      houseLevel,
      toolBonus: equipSuccessBonus + houseLevel * 0.05,
      speedBonus: equipSpeedBonus + houseLevel + [0, 2, 4, 6][teaTier] * guzzlingBonus + (commLv > 0 ? 20 + (commLv - 1) * 0.5 : 0),
      drinkConcentration,
      guzzlingBonus,
      blessedTea,
      activeTeaHrids,
      equippedLabels
    };
  }
  function findCheapestProtection(itemHrid, itemDetails, getBasePrice) {
    let price = Infinity;
    let hrid = null;
    for (const opt of [itemHrid, "/items/mirror_of_protection", ...itemDetails?.protectionItemHrids || []]) {
      const p = getBasePrice(opt);
      if (p > 0 && p < price) {
        price = p;
        hrid = opt;
      }
    }
    return { price: price === Infinity ? 0 : price, hrid };
  }
  function computeEnhancementPlan(itemHrid, targetLevel, setup, clientData, marketStore2, getBasePrice, getMaterialAsk) {
    const itemDetails = clientData?.itemDetailMap?.[itemHrid];
    if (!itemDetails?.enhancementCosts?.length || targetLevel < 1 || targetLevel > 20) return null;
    const itemLevel = itemDetails.itemLevel || 1;
    const basePrice = getBasePrice(itemHrid);
    let perActionMaterialCost = 0;
    for (const mat of itemDetails.enhancementCosts) perActionMaterialCost += getMaterialAsk(mat.itemHrid) * (mat.count || 0);
    const { price: protectUnitPrice, hrid: protectItemHrid } = findCheapestProtection(itemHrid, itemDetails, getBasePrice);
    let teaCostPerDrink = 0;
    for (const teaHrid of setup.activeTeaHrids) {
      const tp = marketStore2.getPrice(teaHrid, 0);
      teaCostPerDrink += tp?.ask && tp.ask > 0 ? tp.ask : tp?.bid && tp.bid > 0 ? tp.bid : 0;
    }
    const teaCostPerHour = teaCostPerDrink * 12;
    const perActionTimeSec = calculateEnhancingActionTime(setup.effectiveEnhancingLevel, itemLevel, setup.speedBonus);
    const makePlan = (patch) => ({
      basePrice,
      baseCount: 1,
      perActionMaterialCost,
      attempts: 0,
      perActionTimeSec,
      totalTimeHours: 0,
      materialCost: 0,
      protectionCount: 0,
      protectionCost: 0,
      protectFrom: 0,
      protectItemHrid,
      mirrorCount: 0,
      mirrorCost: 0,
      mirrorStartLevel: null,
      teaCostPerHour,
      teaCost: 0,
      ...patch
    });
    const dp = new Array(targetLevel + 1);
    dp[0] = makePlan({ targetLevel: 0, totalCost: basePrice });
    for (let lvl = 1; lvl <= targetLevel; lvl++) {
      let best = null;
      for (let protectFrom = 0; protectFrom <= lvl; protectFrom++) {
        if (protectFrom === 1) continue;
        const res = solveEnhancementMarkov(setup.effectiveEnhancingLevel, setup.toolBonus, itemLevel, lvl, protectFrom, setup.blessedTea, setup.guzzlingBonus);
        if (!res) continue;
        const totalTimeHours = res.attempts * perActionTimeSec / 3600;
        const materialCost = perActionMaterialCost * res.attempts;
        const protectionCost = protectFrom > 0 && res.protectionCount > 0 ? protectUnitPrice * res.protectionCount : 0;
        const teaCost = teaCostPerHour * totalTimeHours;
        const totalCost = basePrice + materialCost + protectionCost + teaCost;
        if (!best || totalCost < best.totalCost) {
          best = makePlan({
            targetLevel: lvl,
            attempts: res.attempts,
            totalTimeHours,
            materialCost,
            protectionCount: res.protectionCount,
            protectionCost,
            protectFrom,
            teaCost,
            totalCost
          });
        }
      }
      dp[lvl] = best ?? { ...dp[0], targetLevel: lvl };
    }
    const mirrorPrice = getBasePrice("/items/philosophers_mirror");
    if (mirrorPrice > 0) {
      let firstMirrorLevel = null;
      for (let lvl = 3; lvl <= targetLevel; lvl++) {
        const low = dp[lvl - 2];
        const high = dp[lvl - 1];
        const combinedCost = low.totalCost + high.totalCost + mirrorPrice;
        if (combinedCost < dp[lvl].totalCost) {
          if (firstMirrorLevel === null) firstMirrorLevel = lvl;
          dp[lvl] = makePlan({
            targetLevel: lvl,
            baseCount: low.baseCount + high.baseCount,
            attempts: low.attempts + high.attempts,
            totalTimeHours: low.totalTimeHours + high.totalTimeHours,
            materialCost: low.materialCost + high.materialCost,
            protectionCount: low.protectionCount + high.protectionCount,
            protectionCost: low.protectionCost + high.protectionCost,
            protectFrom: high.protectFrom || low.protectFrom,
            mirrorCount: low.mirrorCount + high.mirrorCount + 1,
            mirrorCost: low.mirrorCost + high.mirrorCost + mirrorPrice,
            mirrorStartLevel: firstMirrorLevel,
            teaCost: low.teaCost + high.teaCost,
            totalCost: combinedCost
          });
        }
      }
    }
    return dp[targetLevel] ?? null;
  }
  function createRealisticPriceResolvers(clientData, marketStore2, fallbackBidInProd = true) {
    const prodCostCache = /* @__PURE__ */ new Map();
    let recipeIndex = null;
    const readMarket = (hrid) => {
      const p = marketStore2.getPrice(hrid, 0);
      return [p?.ask && p.ask > 0 ? p.ask : 0, p?.bid && p.bid > 0 ? p.bid : 0];
    };
    const readInput = (hrid) => {
      const [ask, bid] = readMarket(hrid);
      return ask || (fallbackBidInProd ? bid : 0);
    };
    const getProductionCost = (itemHrid, visiting = /* @__PURE__ */ new Set()) => {
      if (prodCostCache.has(itemHrid)) return prodCostCache.get(itemHrid);
      if (visiting.has(itemHrid)) return 0;
      if (!recipeIndex) recipeIndex = buildRecipeIndex(clientData);
      const action = recipeIndex?.get(itemHrid);
      if (!action) {
        prodCostCache.set(itemHrid, 0);
        return 0;
      }
      visiting.add(itemHrid);
      let total = 0;
      for (const inp of action.inputItems || []) {
        total += (readInput(inp.itemHrid) || getProductionCost(inp.itemHrid, visiting)) * (inp.count || 0);
      }
      total *= 0.9;
      if (action.upgradeItemHrid) total += readInput(action.upgradeItemHrid) || getProductionCost(action.upgradeItemHrid, visiting);
      const outCount = action.outputItems?.[0]?.count || 1;
      const perUnit = outCount > 0 ? total / outCount : 0;
      visiting.delete(itemHrid);
      prodCostCache.set(itemHrid, perUnit);
      return perUnit;
    };
    const getBasePrice = (hrid) => {
      if (hrid === "/items/coin") return 1;
      if (hrid.startsWith("/items/trainee_")) return 25e4;
      const [ask, bid] = readMarket(hrid);
      const prod = getProductionCost(hrid);
      if (ask > 0 && bid > 0) return ask / bid > 1.3 ? Math.max(bid, prod) : ask;
      if (ask > 0) return prod > 0 && ask / prod > 1.3 ? prod : Math.max(ask, prod);
      return bid > 0 ? Math.max(bid, prod) : prod;
    };
    const getMaterialAsk = (hrid) => {
      if (hrid === "/items/coin") return 1;
      if (hrid.startsWith("/items/trainee_")) return 25e4;
      const [ask, bid] = readMarket(hrid);
      if (ask > 0 && bid > 0) return ask / bid > 1.3 ? bid : ask;
      return ask || bid || getProductionCost(hrid) || clientData?.itemDetailMap?.[hrid]?.sellPrice || 0;
    };
    return { getBasePrice, getMaterialAsk, getProductionCost, clearProdCache: () => prodCostCache.clear() };
  }

  // src/features/market/networth-valuation.ts
  var MARKET_TAX = 0.02;
  var COWBELL_BAG_TAX = 0.18;
  var HIGH_ENH_MIN_LEVEL = 13;
  var STARTER_ABILITIES = ["poke", "scratch", "smack", "quick_shot", "water_strike", "fireball", "entangle", "minor_heal"];
  var FALLBACK_DUNGEON_PREFIXES = ["chimerical", "sinister", "enchanted", "pirate", "constellation"];
  var DUNGEON_TOKENS = new Set(FALLBACK_DUNGEON_PREFIXES.map((p) => `/items/${p}_token`));
  var TASK_SHOP_ITEMS = ["/items/large_meteorite_cache", "/items/large_artisans_crate", "/items/large_treasure_chest"];
  var CHEST_PREFIX_RE = /^\/items\/([a-z0-9_]+?)_(?:refinement_)?chest$/;
  var ENTRY_KEY_PREFIX_RE = /^\/items\/([a-z0-9_]+?)_entry_key$/;
  var TOKEN_PREFIX_RE = /^\/items\/([a-z0-9_]+?)_token$/;
  var COMBAT_ACTION_PREFIX_RE = /^\/actions\/combat\/([a-z0-9]+)_/;
  var dungeonCatalogCache = /* @__PURE__ */ new WeakMap();
  function buildFallbackDungeonCatalog() {
    const prefixes = new Set(FALLBACK_DUNGEON_PREFIXES);
    const tokenHrids = new Set(DUNGEON_TOKENS);
    const chestToKeyMap = /* @__PURE__ */ new Map();
    for (const p of FALLBACK_DUNGEON_PREFIXES) {
      chestToKeyMap.set(`/items/${p}_chest`, `/items/${p}_chest_key`);
      chestToKeyMap.set(`/items/${p}_refinement_chest`, `/items/${p}_chest_key`);
    }
    return { prefixes, tokenHrids, chestToKeyMap };
  }
  var FALLBACK_DUNGEON_CATALOG = buildFallbackDungeonCatalog();
  function getDungeonCatalog(clientData) {
    if (!clientData || typeof clientData !== "object") return FALLBACK_DUNGEON_CATALOG;
    const cached = dungeonCatalogCache.get(clientData);
    if (cached) return cached;
    const prefixes = /* @__PURE__ */ new Set();
    const tokenHrids = /* @__PURE__ */ new Set();
    const chestToKeyMap = /* @__PURE__ */ new Map();
    const itemDetailMap = clientData.itemDetailMap || {};
    const actionDetailMap = clientData.actionDetailMap || {};
    const openableLootDropMap = clientData.openableLootDropMap || {};
    const shopItemDetailMap = clientData.shopItemDetailMap || {};
    for (const [hrid, act] of Object.entries(actionDetailMap)) {
      if (!act?.combatZoneInfo?.isDungeon) continue;
      const actionHrid = typeof act.hrid === "string" ? act.hrid : hrid;
      const keyItemHrid = act.combatZoneInfo?.dungeonInfo?.keyItemHrid ?? act.dungeonInfo?.keyItemHrid;
      const keyMatch = typeof keyItemHrid === "string" ? keyItemHrid.match(ENTRY_KEY_PREFIX_RE) : null;
      if (keyMatch) prefixes.add(keyMatch[1]);
      else {
        const actMatch = actionHrid.match(COMBAT_ACTION_PREFIX_RE);
        if (actMatch) prefixes.add(actMatch[1]);
      }
      const rewardTables = [
        act.combatZoneInfo?.dungeonInfo?.rewardDropTable,
        act.combatZoneInfo?.rewardDropTable,
        act.dropTable
      ];
      for (const table of rewardTables) {
        if (!Array.isArray(table)) continue;
        for (const drop of table) {
          const tm = typeof drop?.itemHrid === "string" ? drop.itemHrid.match(TOKEN_PREFIX_RE) : null;
          if (tm && drop.itemHrid !== "/items/task_token") {
            prefixes.add(tm[1]);
            tokenHrids.add(drop.itemHrid);
          }
        }
      }
    }
    for (const shopItem of Object.values(shopItemDetailMap)) {
      if (!Array.isArray(shopItem?.costs)) continue;
      for (const cost of shopItem.costs) {
        const tm = typeof cost?.itemHrid === "string" ? cost.itemHrid.match(TOKEN_PREFIX_RE) : null;
        if (tm && cost.itemHrid !== "/items/task_token") {
          prefixes.add(tm[1]);
          tokenHrids.add(cost.itemHrid);
        }
      }
    }
    for (const containerHrid of Object.keys(openableLootDropMap)) {
      const explicitKey = itemDetailMap[containerHrid]?.openableDetail?.keyItemHrid;
      if (typeof explicitKey === "string" && explicitKey) {
        chestToKeyMap.set(containerHrid, explicitKey);
        continue;
      }
      const cm = containerHrid.match(CHEST_PREFIX_RE);
      if (!cm) continue;
      const candidateKey = `/items/${cm[1]}_chest_key`;
      if (itemDetailMap[candidateKey] || prefixes.has(cm[1])) {
        prefixes.add(cm[1]);
        chestToKeyMap.set(containerHrid, candidateKey);
      }
    }
    if (prefixes.size === 0) {
      for (const p of FALLBACK_DUNGEON_PREFIXES) prefixes.add(p);
    }
    for (const p of prefixes) {
      tokenHrids.add(`/items/${p}_token`);
      const keyHrid = `/items/${p}_chest_key`;
      if (!chestToKeyMap.has(`/items/${p}_chest`)) chestToKeyMap.set(`/items/${p}_chest`, keyHrid);
      if (!chestToKeyMap.has(`/items/${p}_refinement_chest`)) chestToKeyMap.set(`/items/${p}_refinement_chest`, keyHrid);
    }
    const catalog = { prefixes, tokenHrids, chestToKeyMap };
    dungeonCatalogCache.set(clientData, catalog);
    return catalog;
  }
  function getDungeonTokenHrids(clientData) {
    return getDungeonCatalog(clientData).tokenHrids;
  }
  function getDungeonKeyHrid(chestHrid, clientData) {
    return getDungeonCatalog(clientData).chestToKeyMap.get(chestHrid) ?? null;
  }
  function isUntradableTalisman(itemHrid, clientData) {
    const detail = clientData?.itemDetailMap?.[itemHrid];
    if (!detail || detail.isTradable !== false) return false;
    return detail.categoryHrid === "/item_categories/talisman" || Boolean(detail.talismanDetail) || Boolean(clientData?.talismanDetailMap?.[itemHrid]);
  }
  function resolveMarketPriceForMode(itemHrid, clientData, marketStore2, mode) {
    const detail = clientData?.itemDetailMap?.[itemHrid];
    if (detail?.isTradable === false) return 0;
    const p = marketStore2.getPrice(itemHrid, 0);
    if (!p) return 0;
    if (mode === "tooltip") {
      const v = p.bid ?? p.ask ?? 0;
      return Number.isFinite(v) && v > 0 ? v : 0;
    }
    const mv = p[mode] && p[mode] > 0 ? p[mode] : p.ask ?? p.bid ?? 0;
    return Number.isFinite(mv) && mv > 0 ? mv : 0;
  }
  function computeAlchemyDecomposeValue(itemHrid, clientData, marketStore2, mode) {
    const decomposeItems = clientData?.itemDetailMap?.[itemHrid]?.alchemyDetail?.decomposeItems;
    if (!Array.isArray(decomposeItems) || !decomposeItems.length) return 0;
    let total = 0;
    for (const out of decomposeItems) {
      const cnt = Number(out?.count) || 0;
      if (!out?.itemHrid || cnt <= 0) continue;
      if (out.itemHrid === "/items/coin") {
        total += cnt;
        continue;
      }
      const raw = resolveMarketPriceForMode(out.itemHrid, clientData, marketStore2, mode);
      if (raw <= 0) continue;
      const outDetail = clientData?.itemDetailMap?.[out.itemHrid];
      const unitVal = outDetail && outDetail.isTradable !== false ? raw * (1 - MARKET_TAX) : raw;
      total += cnt * unitVal;
    }
    return Number.isFinite(total) && total > 0 ? total : 0;
  }
  function computeOpenableNetEv(itemHrid, clientData, marketStore2, evMap, mode) {
    const grossEv = evMap.get(itemHrid) || 0;
    if (!(grossEv > 0) || !Number.isFinite(grossEv)) return null;
    const keyHrid = getDungeonKeyHrid(itemHrid, clientData);
    let keyCost = 0;
    if (keyHrid) {
      const kp = marketStore2.getPrice(keyHrid, 0);
      const rawKey = mode === "tooltip" ? kp?.ask ?? kp?.bid ?? 0 : kp?.[mode] ?? kp?.ask ?? kp?.bid ?? 0;
      if (Number.isFinite(rawKey) && rawKey > 0) keyCost = rawKey;
    }
    return { grossEv, keyHrid, keyCost, netEv: grossEv - keyCost };
  }
  function computeOpenableEvMap(clientData, marketStore2, mode) {
    const evMap = /* @__PURE__ */ new Map();
    const dropMap = clientData?.openableLootDropMap;
    if (!dropMap) return evMap;
    for (let pass = 0; pass < 3; pass++) {
      for (const [containerHrid, table] of Object.entries(dropMap)) {
        if (!Array.isArray(table)) continue;
        let ev = 0;
        for (const drop of table) {
          const rate = drop.dropRate || 0;
          const avgCnt = ((drop.minCount || 0) + (drop.maxCount || 0)) / 2;
          if (rate <= 0 || avgCnt <= 0) continue;
          let unitVal = 1;
          if (drop.itemHrid !== "/items/coin") {
            const detail = clientData?.itemDetailMap?.[drop.itemHrid];
            const marketRaw = resolveMarketPriceForMode(drop.itemHrid, clientData, marketStore2, mode);
            if (marketRaw > 0) {
              unitVal = detail && detail.isTradable !== false ? marketRaw * (1 - MARKET_TAX) : marketRaw;
            } else {
              const nestedEv = evMap.get(drop.itemHrid) ?? 0;
              unitVal = nestedEv > 0 ? nestedEv : computeAlchemyDecomposeValue(drop.itemHrid, clientData, marketStore2, mode);
            }
          }
          if (Number.isFinite(unitVal) && unitVal > 0) ev += rate * avgCnt * unitVal;
        }
        evMap.set(containerHrid, Number.isFinite(ev) ? ev : 0);
      }
    }
    return evMap;
  }
  var ToolashaNetworthEvaluator = class {
    containerEvCache = /* @__PURE__ */ new Map();
    enhancementCostCache = /* @__PURE__ */ new Map();
    shopCostCache = null;
    resolverRef = null;
    setupRef = null;
    cachePricingMode = "ask";
    invalidate() {
      this.containerEvCache.clear();
      this.enhancementCostCache.clear();
      this.resolverRef?.api.clearProdCache();
    }
    resolvers(clientData, marketStore2) {
      if (!this.resolverRef || this.resolverRef.client !== clientData || this.resolverRef.market !== marketStore2) {
        this.resolverRef = { client: clientData, market: marketStore2, api: createRealisticPriceResolvers(clientData, marketStore2, false) };
      }
      return this.resolverRef.api;
    }
    getWeightedMidPrice(marketStore2, itemHrid) {
      const p = marketStore2.getPrice(itemHrid, 0);
      if (!p) return 0;
      let ask = p.ask ?? -1;
      let bid = p.bid ?? -1;
      if (ask > 0 && bid <= 0) bid = ask;
      if (bid > 0 && ask <= 0) ask = bid;
      return ask <= 0 && bid <= 0 ? 0 : (ask + bid) / 2;
    }
    getShopCoinCost(itemHrid, clientData) {
      if (!this.shopCostCache) {
        this.shopCostCache = /* @__PURE__ */ new Map();
        for (const shopItem of Object.values(clientData?.shopItemDetailMap || {})) {
          if (!shopItem?.itemHrid || !Array.isArray(shopItem.costs) || this.shopCostCache.has(shopItem.itemHrid)) continue;
          const coinCost = shopItem.costs.find((c) => c.itemHrid === "/items/coin");
          if (coinCost?.count > 0) this.shopCostCache.set(shopItem.itemHrid, coinCost.count);
        }
      }
      return this.shopCostCache.get(itemHrid) || 0;
    }
    ensureContainerEvs(clientData, marketStore2, mode) {
      if (this.containerEvCache.size > 0 && this.cachePricingMode === mode) return;
      this.cachePricingMode = mode;
      this.containerEvCache = computeOpenableEvMap(clientData, marketStore2, mode);
    }
    getCurrencyValue(itemHrid, clientData, marketStore2, mode) {
      if (itemHrid === "/items/coin") return 1;
      if (itemHrid === "/items/task_token") {
        this.ensureContainerEvs(clientData, marketStore2, mode);
        let best = 0;
        for (const hrid of TASK_SHOP_ITEMS) best = Math.max(best, this.containerEvCache.get(hrid) || 0);
        return best > 0 ? best / 30 : 3e4;
      }
      if (getDungeonTokenHrids(clientData).has(itemHrid)) {
        this.ensureContainerEvs(clientData, marketStore2, mode);
        let bestGpt = 0;
        for (const shopItem of Object.values(clientData?.shopItemDetailMap || {})) {
          const tokCost = Array.isArray(shopItem?.costs) ? shopItem.costs.find((c) => c.itemHrid === itemHrid) : null;
          if (!tokCost?.count) continue;
          const p = marketStore2.getPrice(shopItem.itemHrid, 0);
          const raw = (p?.[mode] && p[mode] > 0 ? p[mode] : p?.ask ?? p?.bid ?? 0) * (1 - MARKET_TAX);
          bestGpt = Math.max(bestGpt, (raw > 0 ? raw : this.containerEvCache.get(shopItem.itemHrid) ?? 0) / tokCost.count);
        }
        return bestGpt;
      }
      return null;
    }
    getDefaultEnhancingSetup(clientData) {
      if (this.setupRef && this.setupRef.client === clientData) return this.setupRef.setup;
      const itemMap = clientData?.itemDetailMap || {};
      const enh = itemMap["/items/celestial_enhancer"];
      const enhancerSuccess = enh ? (enh.equipmentDetail?.noncombatStats?.enhancingSuccess || 0) * 100 * getEnhancementStatMultiplier(enh, 13) : 14.4;
      const guzz = itemMap["/items/guzzling_pouch"];
      const guzzlingBonus = 1 + (guzz ? (guzz.equipmentDetail?.noncombatStats?.drinkConcentration || 0) * getEnhancementStatMultiplier(guzz, 10) : 0.129);
      const setup = { enhancingLevel: 140 + 8 * guzzlingBonus, toolBonus: enhancerSuccess + 0.4, guzzlingBonus };
      this.setupRef = { client: clientData, setup };
      return setup;
    }
    getEnhancementCost(itemHrid, targetLevel, clientData, marketStore2) {
      const cacheKey = `${itemHrid}:${targetLevel}`;
      if (this.enhancementCostCache.has(cacheKey)) return this.enhancementCostCache.get(cacheKey);
      const itemDetails = clientData?.itemDetailMap?.[itemHrid];
      if (!marketStore2.isPricesLoaded() || !itemDetails?.enhancementCosts?.length || targetLevel < 1 || targetLevel > 20) return null;
      const resApi = this.resolvers(clientData, marketStore2);
      const itemLevel = itemDetails.itemLevel || 1;
      const setup = this.getDefaultEnhancingSetup(clientData);
      let perActionCost = 0;
      for (const mat of itemDetails.enhancementCosts) {
        let unitPrice = 0;
        if (mat.itemHrid === "/items/coin") unitPrice = 1;
        else if (mat.itemHrid.startsWith("/items/trainee_")) unitPrice = 25e4;
        else {
          const mp = marketStore2.getPrice(mat.itemHrid, 0);
          const rawAsk = mp?.ask ?? -1;
          const ask = rawAsk > 0 ? rawAsk : mp?.bid && mp.bid > 0 && rawAsk < 0 ? mp.bid : 0;
          unitPrice = ask || resApi.getProductionCost(mat.itemHrid) || clientData?.itemDetailMap?.[mat.itemHrid]?.sellPrice || 0;
        }
        perActionCost += unitPrice * (mat.count || 0);
      }
      const { price: protectPrice } = findCheapestProtection(itemHrid, itemDetails, resApi.getBasePrice);
      const targetCosts = new Array(targetLevel + 1).fill(0);
      targetCosts[0] = resApi.getBasePrice(itemHrid);
      for (let lvl = 1; lvl <= targetLevel; lvl++) {
        let bestCost = Infinity;
        const maxProt = protectPrice > 0 ? lvl : 0;
        for (let protectFrom = 0; protectFrom <= maxProt; protectFrom++) {
          if (protectFrom === 1) continue;
          const res = solveEnhancementMarkov(setup.enhancingLevel, setup.toolBonus, itemLevel, lvl, protectFrom, true, setup.guzzlingBonus);
          if (!res) continue;
          const total = targetCosts[0] + perActionCost * res.attempts + (protectFrom > 0 && res.protectionCount > 0 ? protectPrice * res.protectionCount : 0);
          if (total < bestCost) bestCost = total;
        }
        targetCosts[lvl] = bestCost === Infinity ? targetCosts[0] : bestCost;
      }
      const mirrorPrice = resApi.getBasePrice("/items/philosophers_mirror");
      if (mirrorPrice > 0) {
        for (let lvl = 3; lvl <= targetLevel; lvl++) {
          const mirrorCost = targetCosts[lvl - 2] + targetCosts[lvl - 1] + mirrorPrice;
          if (mirrorCost < targetCosts[lvl]) targetCosts[lvl] = mirrorCost;
        }
      }
      for (let lvl = 1; lvl <= targetLevel; lvl++) this.enhancementCostCache.set(`${itemHrid}:${lvl}`, targetCosts[lvl]);
      return targetCosts[targetLevel];
    }
    getUnitValue(itemHrid, enhancementLevel, clientData, marketStore2, mode) {
      if (!itemHrid) return 0;
      if (isUntradableTalisman(itemHrid, clientData)) return 0;
      const currencyVal = this.getCurrencyValue(itemHrid, clientData, marketStore2, mode);
      if (currencyVal !== null) return Number.isFinite(currencyVal) && currencyVal > 0 ? currencyVal : 0;
      const itemDetail = clientData?.itemDetailMap?.[itemHrid];
      const isTradable = itemDetail?.isTradable !== false;
      if (enhancementLevel >= 1) {
        if (isTradable && enhancementLevel < HIGH_ENH_MIN_LEVEL) {
          const direct = marketStore2.getPrice(itemHrid, enhancementLevel)?.[mode];
          if (direct && Number.isFinite(direct) && direct > 0) return direct;
        }
        const enhCost = this.getEnhancementCost(itemHrid, enhancementLevel, clientData, marketStore2);
        return enhCost && Number.isFinite(enhCost) && enhCost > 0 ? enhCost : this.getUnitValue(itemHrid, 0, clientData, marketStore2, mode);
      }
      if (isTradable) {
        const direct = marketStore2.getPrice(itemHrid, 0)?.[mode];
        if (direct && Number.isFinite(direct) && direct > 0) return direct;
      }
      if (itemDetail?.isOpenable) {
        this.ensureContainerEvs(clientData, marketStore2, mode);
        const netInfo = computeOpenableNetEv(itemHrid, clientData, marketStore2, this.containerEvCache, mode);
        if (netInfo && netInfo.netEv > 0) return netInfo.netEv;
      }
      const decomposeVal = computeAlchemyDecomposeValue(itemHrid, clientData, marketStore2, mode);
      if (decomposeVal > 0) return decomposeVal;
      const fallback = this.resolvers(clientData, marketStore2).getProductionCost(itemHrid) || this.getShopCoinCost(itemHrid, clientData);
      return Number.isFinite(fallback) && fallback > 0 ? fallback : 0;
    }
    compute(gameData2, marketStore2, mode) {
      const clientData = gameData2.getClientData();
      const itemDetailMap = clientData?.itemDetailMap || {};
      let coins = 0;
      let inventory = 0;
      let equipped = 0;
      let abilityBooks = 0;
      let listingsVal = 0;
      let houses = 0;
      let abilities = 0;
      for (const item of gameData2.getCharacterItems()) {
        if (!item?.count || item.count <= 0) continue;
        if (item.itemHrid === "/items/coin") {
          coins += item.count;
          continue;
        }
        const rawVal = this.getUnitValue(item.itemHrid, item.enhancementLevel || 0, clientData, marketStore2, mode) * item.count;
        const val = Number.isFinite(rawVal) && rawVal > 0 ? rawVal : 0;
        if (item.itemLocationHrid === "/item_locations/inventory") {
          if (itemDetailMap[item.itemHrid]?.categoryHrid === "/item_categories/ability_book") abilityBooks += val;
          else inventory += val;
        } else equipped += val;
      }
      for (const l of gameData2.getMarketListings()) {
        if (!l) continue;
        const remaining = Math.max(0, (l.orderQuantity || 0) - (l.filledQuantity || 0));
        if (l.isSell) {
          const fee = l.itemHrid === "/items/bag_of_10_cowbells" ? COWBELL_BAG_TAX : MARKET_TAX;
          listingsVal += remaining * this.getUnitValue(l.itemHrid, l.enhancementLevel || 0, clientData, marketStore2, mode) * (1 - fee) + (l.unclaimedCoinCount || 0);
        } else {
          listingsVal += remaining * (l.price || 0) + (l.unclaimedItemCount || 0) * this.getUnitValue(l.itemHrid, l.enhancementLevel || 0, clientData, marketStore2, mode);
        }
      }
      const houseDetailMap = clientData?.houseRoomDetailMap;
      if (houseDetailMap) {
        for (const [roomHrid, data] of gameData2.getHouseRooms().entries()) {
          const level = data?.level || 0;
          const costMap = level > 0 ? houseDetailMap[roomHrid]?.upgradeCostsMap : null;
          if (!costMap) continue;
          for (let lv = 1; lv <= level; lv++) {
            for (const req of costMap[lv] || []) {
              houses += (req.count || 0) * (req.itemHrid === "/items/coin" ? 1 : this.getWeightedMidPrice(marketStore2, req.itemHrid));
            }
          }
        }
      }
      const xpTable = clientData?.levelExperienceTable;
      if (xpTable) {
        for (const ab of gameData2.getCharacterAbilities() || []) {
          if (!ab?.abilityHrid || !ab.level || ab.level <= 0) continue;
          const xpPerBook = STARTER_ABILITIES.some((s) => ab.abilityHrid.includes(s)) ? 50 : 500;
          abilities += ((xpTable[ab.level] || 0) / xpPerBook + 1) * this.getWeightedMidPrice(marketStore2, ab.abilityHrid.replace("/abilities/", "/items/"));
        }
      }
      const currentAssets = coins + inventory + equipped + listingsVal;
      const fixedAssets = houses + abilities + abilityBooks;
      return {
        pricingMode: mode,
        coins,
        inventory,
        equipped,
        listings: listingsVal,
        currentAssets,
        houses,
        abilities,
        abilityBooks,
        fixedAssets,
        total: currentAssets + fixedAssets
      };
    }
  };

  // src/features/market/economy-overlay.ts
  var MARKET_TAX2 = 0.02;
  var NW_BADGE_ID = "mwi-lite-networth-badge";
  var NW_POPOVER_ID = "mwi-lite-networth-popover";
  var TASK_TOKEN = "/items/task_token";
  var EMPTY_BREAKDOWN = {
    pricingMode: "ask",
    coins: 0,
    inventory: 0,
    equipped: 0,
    listings: 0,
    currentAssets: 0,
    houses: 0,
    abilities: 0,
    abilityBooks: 0,
    fixedAssets: 0,
    total: 0
  };
  function createTooltipEvModule() {
    let ctx = null;
    let unregStyle = null;
    let unregPrice = null;
    let evCache = /* @__PURE__ */ new Map();
    let evCacheTs = 0;
    let lastHoveredCount = 1;
    let lastHoveredEnh = 0;
    const ensureEvCache = () => {
      if (!ctx || !ctx.marketStore.isPricesLoaded()) return;
      const now = Date.now();
      if (evCache.size > 0 && now - evCacheTs < 12e4) return;
      evCache = computeOpenableEvMap(ctx.gameData.getClientData(), ctx.marketStore, "tooltip");
      evCacheTs = now;
    };
    const getTokenBestValue = (tokenHrid) => {
      const clientData = ctx?.gameData.getClientData();
      const shopMap = tokenHrid === TASK_TOKEN ? clientData?.taskShopItemDetailMap : clientData?.shopItemDetailMap;
      if (!ctx || !shopMap) return null;
      let best = null;
      for (const shopItem of Object.values(shopMap)) {
        const tokCost = Array.isArray(shopItem?.costs) ? shopItem.costs.find((c) => c.itemHrid === tokenHrid) : null;
        if (!tokCost?.count) continue;
        const p = ctx.marketStore.getPrice(shopItem.itemHrid, 0);
        const val = p?.bid || p?.ask ? (p.bid ?? p.ask ?? 0) * (1 - MARKET_TAX2) : evCache.get(shopItem.itemHrid) ?? 0;
        if (val <= 0) continue;
        const gpt = val / tokCost.count;
        if (!best || gpt > best.goldPerToken) best = { bestName: ctx.i18n.getItemName(shopItem.itemHrid), goldPerToken: gpt };
      }
      return best;
    };
    const onPointerOver = (ev) => {
      const itemBox = ev.target?.closest?.('[class*="Item_itemContainer"], [class*="Item_item"]');
      if (!itemBox) {
        lastHoveredCount = 1;
        lastHoveredEnh = 0;
        return;
      }
      const parsed = parseCompactNumber(itemBox.querySelector('[class*="Item_count"]')?.textContent?.trim() || "");
      lastHoveredCount = parsed > 0 ? Math.max(1, Math.round(parsed)) : 1;
      lastHoveredEnh = Number((itemBox.querySelector('[class*="Item_enhancementLevel"]')?.textContent || "").replace(/\+/g, "").trim()) || 0;
    };
    const decorateTooltip = (tooltip) => {
      if (!ctx || tooltip.querySelector(".mwi-lite-tooltip-box")) return;
      const nameEl = tooltip.querySelector('[class*="ItemTooltipText_name"]') || tooltip.querySelector('[class*="Collection_name"]');
      if (!nameEl) return;
      const rawName = (nameEl.textContent || "").trim();
      const enhMatch = rawName.match(/\s+\+(\d+)$/);
      const enh = enhMatch ? Number(enhMatch[1]) : lastHoveredEnh;
      const itemHrid = ctx.i18n.getItemHridByName(enhMatch ? rawName.slice(0, enhMatch.index).trim() : rawName);
      if (!itemHrid) return;
      ensureEvCache();
      const clientData = ctx.gameData.getClientData();
      const itemDetail = clientData?.itemDetailMap?.[itemHrid];
      const isTradable = itemDetail?.isTradable !== false;
      const price = isTradable ? ctx.marketStore.getPrice(itemHrid, enh) : null;
      const ev = enh === 0 ? evCache.get(itemHrid) : void 0;
      const netInfo = ev && ev > 0 ? computeOpenableNetEv(itemHrid, clientData, ctx.marketStore, evCache, "tooltip") : null;
      const tokenBest = getDungeonTokenHrids(clientData).has(itemHrid) || itemHrid === TASK_TOKEN ? getTokenBestValue(itemHrid) : null;
      const decomposeVal = enh === 0 && !ev && (!price || !isTradable) ? computeAlchemyDecomposeValue(itemHrid, clientData, ctx.marketStore, "tooltip") : 0;
      if (!price && !ev && !tokenBest && !(decomposeVal > 0)) return;
      const lines = [];
      if (price && (price.ask !== null || price.bid !== null)) {
        lines.push(`<div>Ask: <b>${formatCompactCoins(price.ask, "-")}</b> · Bid: <b>${formatCompactCoins(price.bid, "-")}</b></div>`);
        const unit = lastHoveredCount > 1 ? price.bid ?? price.ask ?? 0 : 0;
        if (unit > 0) lines.push(`<div class="sub">${ctx.i18n.t("堆叠估值", "Stack")} (×${lastHoveredCount.toLocaleString()}): <b>${formatCompactCoins(unit * lastHoveredCount)}</b></div>`);
      }
      if (ev && ev > 0) {
        lines.push(`<div class="ev">${ctx.i18n.t("期望开箱价值 (税后)", "Expected Value (after tax)")}: <b>${formatCompactCoins(ev)}</b></div>`);
        if (netInfo && netInfo.keyHrid && netInfo.keyCost > 0) {
          const netCls = netInfo.netEv >= 0 ? "ev" : "net-neg";
          lines.push(`<div class="${netCls}">${ctx.i18n.t("扣钥匙净收益", "Net Profit (after key)")}: <b>${formatCompactCoins(netInfo.netEv)}</b></div>`);
        }
      }
      if (decomposeVal > 0) {
        lines.push(`<div class="ev">${ctx.i18n.t("炼金分解价值 (税后)", "Decompose Value (after tax)")}: <b>${formatCompactCoins(decomposeVal)}</b></div>`);
      }
      if (tokenBest) lines.push(`<div class="token">${ctx.i18n.t("最优兑换", "Best Exchange")}: ${escapeHtml(tokenBest.bestName)} (<b>${formatCompactCoins(tokenBest.goldPerToken)}</b>/币)</div>`);
      const host = tooltip.querySelector('[class*="ItemTooltipText_itemTooltipText"]') || tooltip.querySelector('[class*="Collection_tooltipContent"]') || nameEl.parentElement;
      host?.appendChild(createEl("div", { className: "mwi-lite-tooltip-box", "data-mwi-lite": "1", innerHTML: lines.join("") }));
    };
    return {
      id: "economy-tooltip-ev",
      nameZh: "悬浮窗估价与开箱 EV",
      nameEn: "Tooltip Market Prices & EV",
      descriptionZh: "鼠标悬停物品时显示 Ask/Bid 价格、堆叠估值、宝箱期望收益及代币兑换性价比",
      descriptionEn: "Show Ask/Bid prices, stack total, openable EV, and token exchange value on tooltips",
      category: "market",
      defaultEnabled: true,
      domScope: DOM_SCOPE.TOOLTIP,
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          "economy-tooltip-ev",
          `.mwi-lite-tooltip-box{margin-top:6px;padding:5px 6px;border-top:2px solid var(--mwi-px-border-inner,#4f6fc4);background:rgba(12,18,40,.72);font-size:11.5px;font-family:var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;line-height:1.45;color:var(--mwi-px-text,#e2e8f0)}
.mwi-lite-tooltip-box b{color:var(--mwi-px-gold,#fde047)}.mwi-lite-tooltip-box .ev b{color:var(--mwi-px-green,#4ade80)}.mwi-lite-tooltip-box .net-neg b{color:var(--mwi-px-red,#f87171)}.mwi-lite-tooltip-box .token b{color:var(--mwi-px-accent,#93c5fd)}`
        );
        document.addEventListener("pointerover", onPointerOver, { passive: true, capture: true });
        unregPrice = ctx.marketStore.onPriceUpdate(() => {
          evCacheTs = 0;
        });
        return () => {
          document.removeEventListener("pointerover", onPointerOver, true);
          unregPrice?.();
          unregPrice = null;
          unregStyle?.();
          unregStyle = null;
          evCache.clear();
          evCacheTs = 0;
          document.querySelectorAll(".mwi-lite-tooltip-box").forEach((el) => el.remove());
          ctx = null;
        };
      },
      onDom(doc) {
        doc.querySelectorAll(".MuiTooltip-popper").forEach(decorateTooltip);
      }
    };
  }
  function createNetworthModule() {
    let ctx = null;
    let unregStyle = null;
    const unsubs = [];
    let throttleTimer = null;
    let lastComputeTs = 0;
    let evaluator = new ToolashaNetworthEvaluator();
    let pricingMode = "ask";
    let lastBreakdown = EMPTY_BREAKDOWN;
    let popoverOpen = false;
    const dismiss = createOutsideDismiss(
      (t) => Boolean(document.getElementById(NW_POPOVER_ID)?.contains(t) || document.getElementById(NW_BADGE_ID)?.contains(t)),
      () => setPopoverOpen(false),
      true
    );
    const setPopoverOpen = (next) => {
      popoverOpen = next;
      if (popoverOpen) dismiss.attach();
      else dismiss.detach();
      renderPopover();
    };
    const computeNetWorth = () => {
      if (!ctx) return lastBreakdown;
      lastBreakdown = evaluator.compute(ctx.gameData, ctx.marketStore, pricingMode);
      lastComputeTs = Date.now();
      renderBadge();
      return lastBreakdown;
    };
    const scheduleCompute = () => {
      if (throttleTimer !== null) clearTimeout(throttleTimer);
      const elapsed = Date.now() - lastComputeTs;
      throttleTimer = window.setTimeout(() => {
        throttleTimer = null;
        computeNetWorth();
      }, elapsed >= 2e3 ? 420 : Math.max(420, 2e3 - elapsed));
    };
    const renderBadge = () => {
      if (!ctx || !document.body) return;
      const headerLevel = document.querySelector('[class*="Header_totalLevel"]');
      if (!headerLevel?.parentElement) return;
      let badge = document.getElementById(NW_BADGE_ID);
      if (!badge) {
        badge = createEl("span", {
          id: NW_BADGE_ID,
          className: "mwi-px-card",
          "data-mwi-lite": "1",
          onClick: (e) => {
            e.stopPropagation();
            setPopoverOpen(!popoverOpen);
          }
        });
        headerLevel.parentElement.insertBefore(badge, headerLevel.nextSibling);
      }
      const loaded = ctx.marketStore.isPricesLoaded();
      badge.textContent = `💰 ${formatCompactCoins(lastBreakdown.total)}${loaded ? "" : " (!)"}`;
      badge.title = loaded ? ctx.i18n.t("点击查看/收起净资产明细", "Click to toggle Net Worth breakdown") : ctx.i18n.t("市场行情尚未加载完成或失败，估值仅含基础金币；点击查看并重试", "Market data not loaded yet; click to view details or retry");
      if (popoverOpen) renderPopover();
    };
    const renderPopover = () => {
      if (!ctx) return;
      let pop = document.getElementById(NW_POPOVER_ID);
      if (!popoverOpen) {
        pop?.remove();
        return;
      }
      if (!pop) {
        pop = createEl("div", { id: NW_POPOVER_ID, className: "mwi-px-panel", "data-mwi-lite": "1" });
        pop.addEventListener("click", (e) => {
          const el = e.target?.closest(".mwi-lite-nw-close, .mwi-lite-nw-mode, .mwi-lite-nw-retry");
          if (!el || !ctx) return;
          e.stopPropagation();
          if (el.classList.contains("mwi-lite-nw-close")) return setPopoverOpen(false);
          if (el.classList.contains("mwi-lite-nw-mode")) {
            pricingMode = pricingMode === "ask" ? "bid" : "ask";
            ctx.storage.set("networth_pricing_mode", pricingMode);
            evaluator.invalidate();
            return void computeNetWorth();
          }
          el.disabled = true;
          el.textContent = ctx.i18n.t("加载中...", "Loading...");
          void ctx.marketStore.ensurePricesLoaded(true).finally(() => {
            evaluator.invalidate();
            computeNetWorth();
          });
        });
        document.body.appendChild(pop);
      }
      const badge = document.getElementById(NW_BADGE_ID);
      if (badge) {
        const r = badge.getBoundingClientRect();
        pop.style.top = `${Math.max(8, Math.min(window.innerHeight - 280, Math.round(r.bottom + 8)))}px`;
        pop.style.right = `${Math.max(12, Math.round(window.innerWidth - r.right))}px`;
      }
      const b = lastBreakdown;
      const t = ctx.i18n.t;
      const row = (zh, en, val, cls = "mwi-lite-nw-row") => `<div class="${cls}"><span>${t(zh, en)}</span><b>${formatCompactCoins(val)}</b></div>`;
      const sections = [
        ["流动资产 (Current Assets)", "Current Assets", [["现金金币", "Coins", b.coins], ["仓库库存", "Inventory", b.inventory], ["身上装备", "Equipped", b.equipped], ["市场挂单", "Market Orders", b.listings]], ["流动资产小计", "Current Subtotal", b.currentAssets]],
        ["固定资产 (Fixed Assets)", "Fixed Assets", [["房屋建造", "Houses", b.houses], ["已学技能", "Learned Abilities", b.abilities], ["背包技能书", "Ability Books", b.abilityBooks]], ["固定资产小计", "Fixed Subtotal", b.fixedAssets]]
      ];
      const warn = ctx.marketStore.isPricesLoaded() ? "" : `<div class="mwi-lite-nw-warn"><span>${t("⚠ 行情数据未加载（可能因网络或跨域阻塞）", "⚠ Market prices not loaded")}</span><button type="button" class="mwi-px-btn mwi-px-btn-gold mwi-lite-nw-retry">${t("重试", "Retry")}</button></div>`;
      pop.innerHTML = `<div class="mwi-lite-nw-header"><span class="mwi-lite-nw-title">${t("净资产估算 (Toolasha 对齐)", "Net Worth Breakdown")}</span><div class="mwi-lite-nw-actions"><button type="button" class="mwi-px-btn mwi-lite-nw-mode" title="${t("切换 Ask/Bid 计价模式", "Switch Ask/Bid pricing")}">${b.pricingMode === "ask" ? t("卖一价 Ask", "Ask") : t("买一价 Bid", "Bid")}</button><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-nw-close" aria-label="Close">✕</button></div></div>${warn}${sections.map(([sZh, sEn, items, sub]) => `<div class="mwi-lite-nw-section">${t(sZh, sEn)}</div>${items.map(([z, e, v]) => row(z, e, v)).join("")}${row(sub[0], sub[1], sub[2], "mwi-lite-nw-subtotal")}`).join("")}${row("净资产总计", "Total Net Worth", b.total, "mwi-lite-nw-total")}`;
    };
    return {
      id: "economy-networth",
      nameZh: "实时净资产统计",
      nameEn: "Net Worth Tracker",
      descriptionZh: "对齐 Toolasha 算法汇总流动与固定资产（房屋、技能、强化期望成本、2秒节流更新）",
      descriptionEn: "Toolasha-aligned live Net Worth across current & fixed assets",
      category: "market",
      defaultEnabled: true,
      domScope: DOM_SCOPE.HEADER,
      init(context) {
        ctx = context;
        pricingMode = ctx.storage.get("networth_pricing_mode", "ask");
        evaluator = new ToolashaNetworthEvaluator();
        unregStyle = ctx.addStyle(
          "economy-networth",
          `#${NW_BADGE_ID}{display:inline-flex;align-items:center;margin-left:8px;padding:2px 8px;border-color:var(--mwi-px-gold,#fde047);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #7c580c;color:var(--mwi-px-gold,#fde047);font-size:12px;font-weight:800;cursor:pointer;user-select:none}
#${NW_POPOVER_ID}{position:fixed;top:48px;right:20px;z-index:9600;min-width:280px;padding:10px 12px;font-size:12px}
#${NW_POPOVER_ID} .mwi-lite-nw-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:6px;border-bottom:2px solid var(--mwi-px-border-inner,#4f6fc4);margin-bottom:8px}
#${NW_POPOVER_ID} .mwi-lite-nw-title{font-weight:800;color:var(--mwi-px-gold,#fde047);text-shadow:1px 1px 0 #070b16}#${NW_POPOVER_ID} .mwi-lite-nw-actions{display:inline-flex;align-items:center;gap:6px}
#${NW_POPOVER_ID} .mwi-lite-nw-mode,#${NW_POPOVER_ID} .mwi-lite-nw-close{padding:2px 7px;font-size:11px;line-height:1.1}#${NW_POPOVER_ID} .mwi-lite-nw-section{margin:6px 0 2px;font-size:11px;font-weight:800;color:var(--mwi-px-sub,#9dbbff)}
#${NW_POPOVER_ID} .mwi-lite-nw-warn{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;padding:5px 7px;background:#3d2a06;border:1px solid var(--mwi-px-gold,#fde047);color:var(--mwi-px-gold,#fde047);font-size:11px}
#${NW_POPOVER_ID} .mwi-lite-nw-retry{font-size:10.5px;padding:1px 6px;flex-shrink:0}#${NW_POPOVER_ID} .mwi-lite-nw-row,#${NW_POPOVER_ID} .mwi-lite-nw-subtotal,#${NW_POPOVER_ID} .mwi-lite-nw-total{display:flex;justify-content:space-between;padding:2px 0}
#${NW_POPOVER_ID} .mwi-lite-nw-subtotal{margin-top:2px;padding-top:3px;border-top:1px dashed #2b3f7d;color:#cbd5e1}
#${NW_POPOVER_ID} .mwi-lite-nw-total{margin-top:6px;padding-top:6px;border-top:2px solid var(--mwi-px-border-inner,#4f6fc4);color:var(--mwi-px-gold,#fde047);font-weight:800;font-size:13px}`
        );
        unsubs.push(
          ...["character_initialized", "items_updated", "market_listings_updated", "house_rooms_updated", "abilities_updated"].map((ev) => ctx.gameData.on(ev, scheduleCompute)),
          ctx.marketStore.onPriceUpdate(() => {
            evaluator.invalidate();
            scheduleCompute();
          })
        );
        scheduleCompute();
        return () => {
          runCleanups(unsubs);
          unregStyle?.();
          unregStyle = null;
          if (throttleTimer !== null) {
            clearTimeout(throttleTimer);
            throttleTimer = null;
          }
          setPopoverOpen(false);
          removeByIds(NW_BADGE_ID, NW_POPOVER_ID);
          ctx = null;
        };
      },
      onDom() {
        if (!document.getElementById(NW_BADGE_ID)) renderBadge();
      }
    };
  }

  // src/features/market/guild-credit-math.ts
  var CREDIT_SPECS = [
    ["green_guild_credit", "绿", "Green", "#4ade80"],
    ["brown_guild_credit", "棕", "Brown", "#d97706"],
    ["white_guild_credit", "白", "White", "#e2e8f0"],
    ["blue_guild_credit", "蓝", "Blue", "#60a5fa"],
    ["purple_guild_credit", "紫", "Purple", "#c084fc"],
    ["red_guild_credit", "红", "Red", "#f87171"],
    ["silver_guild_credit", "银", "Silver", "#cbd5e1"],
    ["gold_guild_credit", "金", "Gold", "#facc15"]
  ];
  var GUILD_CREDIT_ORDER = CREDIT_SPECS.map(([iconId, shortZh, shortEn, color]) => ({
    hrid: `/items/${iconId}`,
    iconId,
    shortZh,
    shortEn,
    color
  }));
  var GUILD_CREDIT_META_MAP = new Map(GUILD_CREDIT_ORDER.map((m) => [m.hrid, m]));
  var catalogCache = /* @__PURE__ */ new WeakMap();
  function parseCompactNumber2(raw) {
    return raw ? Math.round(parseCompactNumber(raw.replace(/-/g, ""))) : 0;
  }
  function formatCompactCoins2(val) {
    if (val === null || val === void 0 || !Number.isFinite(val) || val <= 0) return "-";
    if (val >= 1e9) return `${(val / 1e9).toFixed(val >= 1e11 ? 0 : 2)}B`;
    if (val >= 1e6) return `${(val / 1e6).toFixed(val >= 1e8 ? 0 : 1)}M`;
    if (val >= 1e3) return `${(val / 1e3).toFixed(val >= 1e5 ? 0 : 1)}K`;
    if (val >= 100) return `${Math.round(val)}`;
    return val >= 10 ? val.toFixed(1) : val.toFixed(2);
  }
  function buildGuildCreditCatalog(clientData) {
    if (!clientData || typeof clientData !== "object") return /* @__PURE__ */ new Map();
    const cached = catalogCache.get(clientData);
    if (cached) return cached;
    const catalog = new Map(GUILD_CREDIT_ORDER.map((m) => [m.hrid, []]));
    for (const [itemHrid, detail] of Object.entries(clientData.itemDetailMap || {})) {
      const conversions = detail?.guildCreditConversions;
      if (!Array.isArray(conversions) || !conversions.length) continue;
      for (const conv of conversions) {
        const creditItemHrid = conv?.creditItemHrid;
        const itemCount = Number(conv?.itemCount);
        const creditCount = Number(conv?.creditCount);
        if (typeof creditItemHrid !== "string" || !creditItemHrid || !(itemCount > 0) || !(creditCount > 0)) continue;
        let bucket = catalog.get(creditItemHrid);
        if (!bucket) catalog.set(creditItemHrid, bucket = []);
        bucket.push({
          creditItemHrid,
          itemHrid,
          itemCount,
          creditCount,
          creditsPerItem: creditCount / itemCount,
          isTradable: detail?.isTradable !== false,
          fallbackName: typeof detail?.name === "string" ? detail.name : itemHrid,
          sortIndex: typeof detail?.sortIndex === "number" ? detail.sortIndex : 999999
        });
      }
    }
    catalogCache.set(clientData, catalog);
    return catalog;
  }
  function buildInventoryCountMap(characterItems) {
    const counts = /* @__PURE__ */ new Map();
    if (!Array.isArray(characterItems)) return counts;
    for (let i = 0; i < characterItems.length; i++) {
      const it = characterItems[i];
      if (it && it.count > 0 && it.itemLocationHrid === "/item_locations/inventory") {
        counts.set(it.itemHrid, (counts.get(it.itemHrid) || 0) + Number(it.count));
      }
    }
    return counts;
  }
  function rankGuildCreditItems(catalog, marketStore2, inventoryCounts, query) {
    const specs = catalog.get(query.creditItemHrid);
    if (!specs?.length) return [];
    const q = query.searchText?.trim().toLowerCase() || "";
    const tradableOnly = query.tradableOnly ?? true;
    const ownedOnly = query.ownedOnly ?? false;
    const out = [];
    for (const spec of specs) {
      if (tradableOnly && !spec.isTradable) continue;
      const owned = inventoryCounts.get(spec.itemHrid) || 0;
      if (ownedOnly && owned <= 0) continue;
      if (q) {
        const name = (query.resolveName ? query.resolveName(spec.itemHrid) : spec.fallbackName).toLowerCase();
        if (!name.includes(q) && !spec.itemHrid.toLowerCase().includes(q)) continue;
      }
      const price = marketStore2.getPrice(spec.itemHrid, 0);
      const askPrice = price?.ask && price.ask > 0 ? price.ask : null;
      const bidPrice = price?.bid && price.bid > 0 ? price.bid : null;
      out.push({
        ...spec,
        askPrice,
        bidPrice,
        owned,
        askPerCredit: askPrice !== null ? askPrice * spec.itemCount / spec.creditCount : null,
        bidPerCredit: bidPrice !== null ? bidPrice * spec.itemCount / spec.creditCount : null
      });
    }
    const metricKey = query.sortBy === "rate" ? "creditsPerItem" : query.sortBy;
    const secKey = query.sortBy === "bidPerCredit" ? "askPerCredit" : "bidPerCredit";
    const dir = query.sortDir === "desc" ? -1 : 1;
    out.sort((a, b) => {
      const va = a[metricKey], vb = b[metricKey];
      if (va === null && vb === null) return a.sortIndex - b.sortIndex;
      if (va === null) return 1;
      if (vb === null) return -1;
      if (va !== vb) return (va - vb) * dir;
      const secA = a[secKey], secB = b[secKey];
      if (secA !== null && secB !== null && secA !== secB) return secA - secB;
      return a.sortIndex - b.sortIndex;
    });
    return query.limit && query.limit > 0 && out.length > query.limit ? out.slice(0, query.limit) : out;
  }
  function evaluateGuildBuffUpgrade(needs, catalog, marketStore2, inventoryCounts, sortMode = "ask", topN = 3) {
    const sortBy = sortMode === "bid" ? "bidPerCredit" : "askPerCredit";
    const rows = [];
    let totalAsk = 0, totalBid = 0;
    for (const need of needs) {
      const deficit = Math.max(0, need.required - need.owned);
      const ranked = rankGuildCreditItems(catalog, marketStore2, inventoryCounts, {
        creditItemHrid: need.creditItemHrid,
        sortBy,
        sortDir: "asc",
        tradableOnly: true,
        limit: topN
      });
      const topOptions = ranked.map((r) => {
        const neededItems = deficit > 0 ? Math.ceil(deficit / r.creditCount) * r.itemCount : 0;
        return {
          ...r,
          neededItems,
          askCost: r.askPrice !== null && neededItems > 0 ? neededItems * r.askPrice : null,
          bidCost: r.bidPrice !== null && neededItems > 0 ? neededItems * r.bidPrice : null
        };
      });
      const bestAskCost = topOptions[0]?.askCost ?? null;
      const bestBidCost = topOptions[0]?.bidCost ?? null;
      if (bestAskCost && bestAskCost > 0) totalAsk += bestAskCost;
      if (bestBidCost && bestBidCost > 0) totalBid += bestBidCost;
      rows.push({ ...need, deficit, bestAskCost, bestBidCost, topOptions });
    }
    return { rows, totalAsk, totalBid };
  }

  // src/features/market/guild-shop-rank.ts
  var STYLE_ID2 = "market-guild-credit-rank";
  var PREF_KEY = "guild_credit_rank_pref_v1";
  var MAIN_PANEL_ID = "mwi-lite-guild-credit-rank";
  var EXCHANGE_HINT_ID = "mwi-lite-guild-exchange-hint";
  var BUFF_COST_ID = "mwi-lite-guild-buff-cost";
  var SORT_COLS = [
    ["owned", "库存", "Own"],
    ["rate", "兑换比", "Rate"],
    ["askPrice", "Ask", "Ask"],
    ["bidPrice", "Bid", "Bid"],
    ["askPerCredit", "Ask/点", "Ask/pt"],
    ["bidPerCredit", "Bid/点", "Bid/pt"]
  ];
  var iconSvg = (spriteUrl, hrid, size = 15) => renderSpriteIcon(spriteUrl, hrid, size, "mwi-lite-gcr-ico");
  var fmtZero = (v) => v > 0 ? formatCompactCoins2(v) : "0";
  function createGuildShopRankModule() {
    let ctx = null;
    let unregStyle = null;
    const unsubs = [];
    const expandedBuffCredits = /* @__PURE__ */ new Set();
    const pref = { activeTab: "all", sortBy: "askPerCredit", sortDir: "asc", ownedOnly: false, collapsed: false, buffSortMode: "ask" };
    const st = { priceEpoch: 0, itemsEpoch: 0, invEpoch: -1, inv: /* @__PURE__ */ new Map(), ensurePending: false, showAll: false, query: "" };
    let copyNoticeTimer = null;
    const sigs = { main: "", exchange: "", buff: "" };
    const savePref = () => ctx?.storage.set(PREF_KEY, pref);
    const tr = (zh, en) => escapeHtml(ctx.i18n.t(zh, en));
    const nameOf = (hrid) => escapeHtml(ctx.i18n.getItemName(hrid));
    const getInv = () => {
      if (!ctx) return /* @__PURE__ */ new Map();
      if (st.invEpoch !== st.itemsEpoch) {
        st.inv = buildInventoryCountMap(ctx.gameData.getCharacterItems());
        st.invEpoch = st.itemsEpoch;
      }
      return st.inv;
    };
    const queryRanked = (creditItemHrid, overrides = {}) => ctx ? rankGuildCreditItems(buildGuildCreditCatalog(ctx.gameData.getClientData()), ctx.marketStore, getInv(), {
      creditItemHrid,
      sortBy: pref.sortBy === "bidPerCredit" ? "bidPerCredit" : "askPerCredit",
      sortDir: "asc",
      tradableOnly: true,
      resolveName: (h) => ctx.i18n.getItemName(h),
      ...overrides
    }) : [];
    const ensureMarketPrices = (force = false) => {
      if (!ctx || st.ensurePending || !force && ctx.marketStore.isPricesLoaded()) return;
      st.ensurePending = true;
      void ctx.marketStore.ensurePricesLoaded(force).then((ok) => {
        if (ok) st.priceEpoch++;
      }).finally(() => {
        st.ensurePending = false;
        ctx?.domScheduler.scheduleRun(false);
      });
    };
    const copyItemName = (itemHrid) => {
      if (!ctx) return;
      const name = ctx.i18n.getItemName(itemHrid);
      try {
        void navigator.clipboard?.writeText(name);
      } catch {
      }
      const statusEl = document.querySelector(`#${MAIN_PANEL_ID} .mwi-lite-gcr-status`);
      if (!statusEl) return;
      statusEl.textContent = ctx.i18n.t(`已复制: ${name}`, `Copied: ${name}`);
      if (copyNoticeTimer !== null) clearTimeout(copyNoticeTimer);
      copyNoticeTimer = window.setTimeout(() => {
        copyNoticeTimer = null;
        if (statusEl.isConnected) statusEl.textContent = "";
      }, 1800);
    };
    const requireVisibleHost = (root, sel, targetId, sigKey) => {
      const el = root.querySelector(sel);
      if (!el || el.offsetParent === null) {
        removeByIds(targetId);
        sigs[sigKey] = "";
        return null;
      }
      return el;
    };
    const renderMainPanel = () => {
      if (!ctx) return;
      const shopTab = requireVisibleHost(ctx.domScheduler.getActiveRouteElement() || document, '[class*="GuildPanel_shopTab__"]', MAIN_PANEL_ID, "main");
      if (!shopTab) return;
      ensureMarketPrices(false);
      const clientData = ctx.gameData.getClientData();
      const inv = getInv();
      const spriteUrl = resolveSpriteBase();
      const pricesLoaded = ctx.marketStore.isPricesLoaded();
      const t = ctx.i18n.t;
      let panel = document.getElementById(MAIN_PANEL_ID);
      if (!panel) {
        panel = createEl("div", {
          id: MAIN_PANEL_ID,
          className: "mwi-px-panel",
          "data-mwi-lite": "1",
          innerHTML: `<div class="mwi-px-head mwi-lite-gcr-head"><div class="mwi-lite-gcr-title-wrap"><span class="mwi-lite-gcr-title">${tr("信用点兑换性价比排序", "Guild Credit Exchange Ranking")}</span><span class="mwi-lite-gcr-sub">${tr("每点信用成本越低越划算", "Lower gold / credit = better value")}</span><span class="mwi-lite-gcr-status"></span></div><div class="mwi-lite-gcr-actions"><label class="mwi-lite-gcr-chk"><input type="checkbox" data-gcr-act="owned-only"${pref.ownedOnly ? " checked" : ""} /> <span>${tr("仅看库存", "Owned")}</span></label><input type="text" class="mwi-px-input mwi-lite-gcr-search" placeholder="${tr("搜索物品...", "Search item...")}" /><button type="button" class="mwi-px-btn mwi-px-btn-green mwi-lite-gcr-btn" data-gcr-act="sort-mode"></button><button type="button" class="mwi-px-btn mwi-lite-gcr-btn" data-gcr-act="refresh">${tr("刷新行情", "Refresh")}</button><button type="button" class="mwi-px-btn mwi-lite-gcr-btn" data-gcr-act="collapse"></button></div></div><div class="mwi-lite-gcr-tabs"></div><div class="mwi-lite-gcr-body"></div>`
        });
        const firstGrid = shopTab.querySelector('[class*="GuildPanel_tileGrid__"]');
        if (firstGrid?.parentElement) firstGrid.parentElement.insertBefore(panel, firstGrid.nextSibling);
        else shopTab.appendChild(panel);
        panel.addEventListener("input", (e) => {
          const inp = e.target;
          if (!inp.classList.contains("mwi-lite-gcr-search")) return;
          st.query = inp.value;
          st.showAll = false;
          renderMainPanel();
        });
        panel.addEventListener("change", (e) => {
          const chk = e.target;
          if (chk.getAttribute("data-gcr-act") !== "owned-only") return;
          pref.ownedOnly = chk.checked;
          st.showAll = false;
          savePref();
          renderMainPanel();
        });
        panel.addEventListener("click", (e) => {
          const el = e.target;
          const copyHrid = el?.closest("[data-gcr-copy]")?.getAttribute("data-gcr-copy");
          if (copyHrid) return copyItemName(copyHrid);
          const tab = el?.closest("[data-gcr-tab]")?.getAttribute("data-gcr-tab");
          if (tab) {
            pref.activeTab = tab;
            st.showAll = false;
            savePref();
            return renderMainPanel();
          }
          const sortKey = el?.closest("[data-gcr-sort]")?.getAttribute("data-gcr-sort");
          if (sortKey) {
            pref.sortDir = pref.sortBy === sortKey ? pref.sortDir === "asc" ? "desc" : "asc" : sortKey === "owned" || sortKey === "rate" ? "desc" : "asc";
            pref.sortBy = sortKey;
            savePref();
            return renderMainPanel();
          }
          const act = el?.closest("[data-gcr-act]")?.getAttribute("data-gcr-act");
          if (act === "refresh") return ensureMarketPrices(true);
          if (act === "show-all") {
            st.showAll = !st.showAll;
            return renderMainPanel();
          }
          if (act === "collapse") pref.collapsed = !pref.collapsed;
          else if (act === "sort-mode") {
            pref.sortBy = pref.sortBy === "bidPerCredit" ? "askPerCredit" : "bidPerCredit";
            pref.sortDir = "asc";
          } else return;
          savePref();
          renderMainPanel();
        });
        sigs.main = "";
      }
      const sig = `${st.priceEpoch}|${st.itemsEpoch}|${pricesLoaded ? 1 : 0}|${buildGuildCreditCatalog(clientData).size}|${pref.activeTab}|${pref.sortBy}|${pref.sortDir}|${pref.ownedOnly ? 1 : 0}|${pref.collapsed ? 1 : 0}|${st.showAll ? 1 : 0}|${st.query}`;
      if (sig === sigs.main) return;
      sigs.main = sig;
      const collapseBtn = panel.querySelector('button[data-gcr-act="collapse"]');
      if (collapseBtn) collapseBtn.textContent = pref.collapsed ? t("展开", "Expand") : t("收起", "Hide");
      const sortModeBtn = panel.querySelector('button[data-gcr-act="sort-mode"]');
      if (sortModeBtn) sortModeBtn.textContent = pref.sortBy === "bidPerCredit" ? t("基准: Bid", "Sort: Bid") : t("基准: Ask", "Sort: Ask");
      const tabsEl = panel.querySelector(".mwi-lite-gcr-tabs");
      const bodyEl = panel.querySelector(".mwi-lite-gcr-body");
      if (!tabsEl || !bodyEl) return;
      tabsEl.style.display = pref.collapsed ? "none" : "";
      bodyEl.style.display = pref.collapsed ? "none" : "";
      if (pref.collapsed) return;
      tabsEl.innerHTML = `<button type="button" class="mwi-lite-gcr-tab ${pref.activeTab === "all" ? "active" : ""}" data-gcr-tab="all">${tr("全部概览 (Top 3)", "All Top 3")}</button>` + GUILD_CREDIT_ORDER.map((m) => `<button type="button" class="mwi-lite-gcr-tab ${pref.activeTab === m.hrid ? "active" : ""}" data-gcr-tab="${escapeHtml(m.hrid)}" style="--gcr-accent:${m.color}">${iconSvg(spriteUrl, m.hrid, 13)}<span>${escapeHtml(ctx.i18n.isZh() ? m.shortZh : m.shortEn)}</span><span class="mwi-lite-gcr-tab-cnt">${fmtZero(inv.get(m.hrid) || 0)}</span></button>`).join("");
      if (!clientData) {
        bodyEl.innerHTML = `<div class="mwi-lite-gcr-empty">${tr("正在等待游戏基础数据加载...", "Waiting for game item data...")}</div>`;
        return;
      }
      const primarySort = pref.sortBy === "bidPerCredit" ? "bidPerCredit" : "askPerCredit";
      if (pref.activeTab === "all") {
        const emptyMsg = pricesLoaded ? tr("无匹配可兑换物品", "No matching items") : tr("行情加载中...", "Loading market prices...");
        bodyEl.innerHTML = `<div class="mwi-lite-gcr-grid">${GUILD_CREDIT_ORDER.map((meta) => {
          const top3 = queryRanked(meta.hrid, { ownedOnly: pref.ownedOnly, searchText: st.query, limit: 3 });
          const rowsHtml = top3.length ? top3.map((r, idx) => {
            const ownTag = r.owned > 0 ? `<span class="mwi-lite-gcr-own" title="${tr("背包库存", "Inventory")}">${formatCompactCoins2(r.owned)}</span>` : "";
            return `<div class="mwi-lite-gcr-card-row ${r.owned > 0 ? "has-own" : ""}"><span class="mwi-lite-gcr-rank">#${idx + 1}</span><span class="mwi-lite-gcr-item" data-gcr-copy="${escapeHtml(r.itemHrid)}" title="${tr("点击复制物品名", "Click to copy item name")}">${iconSvg(spriteUrl, r.itemHrid, 14)}<span class="mwi-lite-gcr-name">${nameOf(r.itemHrid)}</span>${ownTag}</span><span class="mwi-lite-gcr-rate">${r.itemCount}→${r.creditCount}</span><span class="mwi-lite-gcr-cost ${primarySort === "askPerCredit" ? "hi" : ""}">${formatCompactCoins2(r.askPerCredit)}</span><span class="mwi-lite-gcr-cost ${primarySort === "bidPerCredit" ? "hi" : ""}">${formatCompactCoins2(r.bidPerCredit)}</span></div>`;
          }).join("") : `<div class="mwi-lite-gcr-card-empty">${emptyMsg}</div>`;
          return `<div class="mwi-px-card mwi-lite-gcr-card" style="--gcr-accent:${meta.color}"><div class="mwi-lite-gcr-card-hd" data-gcr-tab="${escapeHtml(meta.hrid)}" title="${tr("点击查看完整排序", "Click to view full ranking")}"><span class="mwi-lite-gcr-card-title">${iconSvg(spriteUrl, meta.hrid, 15)} ${nameOf(meta.hrid)}</span><span class="mwi-lite-gcr-card-own">${tr("持有", "Own")} ${fmtZero(inv.get(meta.hrid) || 0)} ▸</span></div><div class="mwi-lite-gcr-card-cols"><span>#</span><span>${tr("物品", "Item")}</span><span>${tr("比例", "Rate")}</span><span>Ask/pt</span><span>Bid/pt</span></div>${rowsHtml}</div>`;
        }).join("")}</div>`;
        return;
      }
      const ranked = queryRanked(pref.activeTab, { sortBy: pref.sortBy, sortDir: pref.sortDir, ownedOnly: pref.ownedOnly, searchText: st.query });
      if (!ranked.length) {
        bodyEl.innerHTML = `<div class="mwi-lite-gcr-empty">${pricesLoaded ? tr("当前过滤条件下没有可兑换物品", "No matching convertible items") : tr("正在获取市场行情...", "Loading market prices...")}</div>`;
        return;
      }
      const MAX_PREVIEW = 40;
      const displayRows = st.showAll ? ranked : ranked.slice(0, MAX_PREVIEW);
      const ths = SORT_COLS.map(
        ([k, zh, en]) => `<th class="sortable${pref.sortBy === k ? " active" : ""}" data-gcr-sort="${k}">${escapeHtml(t(zh, en) + (pref.sortBy === k ? pref.sortDir === "asc" ? " ▲" : " ▼" : ""))}</th>`
      ).join("");
      const trs = displayRows.map((r, i) => `<tr class="${r.owned > 0 ? "has-own" : ""}"><td>${i + 1}</td><td class="item-cell" data-gcr-copy="${escapeHtml(r.itemHrid)}">${iconSvg(spriteUrl, r.itemHrid, 15)}<span>${nameOf(r.itemHrid)}</span></td><td class="num ${r.owned > 0 ? "own-hi" : ""}">${r.owned > 0 ? formatCompactCoins2(r.owned) : "-"}</td><td class="num">${r.itemCount} → ${r.creditCount}</td><td class="num">${formatCompactCoins2(r.askPrice)}</td><td class="num">${formatCompactCoins2(r.bidPrice)}</td><td class="num ${pref.sortBy === "askPerCredit" ? "cost-hi" : ""}">${formatCompactCoins2(r.askPerCredit)}</td><td class="num ${pref.sortBy === "bidPerCredit" ? "cost-hi" : ""}">${formatCompactCoins2(r.bidPerCredit)}</td></tr>`).join("");
      const moreHtml = ranked.length > MAX_PREVIEW ? `<div class="mwi-lite-gcr-more"><button type="button" class="mwi-px-btn mwi-lite-gcr-btn" data-gcr-act="show-all">${st.showAll ? tr(`收起至前 ${MAX_PREVIEW} 项`, `Show top ${MAX_PREVIEW}`) : tr(`展开全部 ${ranked.length} 项`, `Show all ${ranked.length} items`)}</button></div>` : "";
      bodyEl.innerHTML = `<div class="mwi-lite-gcr-table-wrap"><table class="mwi-lite-gcr-table"><thead><tr><th>#</th><th>${tr("物品 (点击复制)", "Item (click copy)")}</th>${ths}</tr></thead><tbody>${trs}</tbody></table></div>${moreHtml}`;
    };
    const renderExchangeModalHint = () => {
      if (!ctx) return;
      const modal = requireVisibleHost(document, '[class*="GuildPanel_exchangeModalContent__"]', EXCHANGE_HINT_ID, "exchange");
      if (!modal) return;
      let creditHrid = "";
      for (const u of modal.querySelectorAll("use")) {
        const candidate = `/items/${(u.getAttribute("href") || u.getAttribute("xlink:href") || "").split("#")[1] || ""}`;
        if (GUILD_CREDIT_META_MAP.has(candidate)) {
          creditHrid = candidate;
          break;
        }
      }
      if (!creditHrid) return;
      const sig = `${creditHrid}|${st.priceEpoch}|${st.itemsEpoch}|${pref.sortBy}`;
      let hintEl = document.getElementById(EXCHANGE_HINT_ID);
      if (hintEl && sig === sigs.exchange) return;
      sigs.exchange = sig;
      if (!hintEl) modal.appendChild(hintEl = createEl("div", { id: EXCHANGE_HINT_ID, className: "mwi-px-panel", "data-mwi-lite": "1" }));
      const spriteUrl = resolveSpriteBase();
      const isBid = pref.sortBy === "bidPerCredit";
      const ownedBest = queryRanked(creditHrid, { tradableOnly: false, ownedOnly: true, limit: 5 });
      const marketBest = queryRanked(creditHrid, { limit: 5 });
      const miniRows = (list, showOwn) => list.map((r, i) => `<div class="mwi-lite-gcr-mini-row"><span>#${i + 1}</span><span class="name">${iconSvg(spriteUrl, r.itemHrid, 13)} ${nameOf(r.itemHrid)}</span><span class="rate">${r.itemCount}→${r.creditCount}</span>${showOwn ? `<span class="own">x${formatCompactCoins2(r.owned)}</span>` : ""}<span class="cost">${formatCompactCoins2(isBid ? r.bidPerCredit : r.askPerCredit)}/pt</span></div>`).join("");
      hintEl.innerHTML = `<div class="mwi-lite-gcr-mini-hd">${tr("性价比参考", "Value Reference")} (${isBid ? "Bid" : "Ask"})</div>${ownedBest.length ? `<div class="mwi-lite-gcr-mini-sec">${tr("背包已有最划算", "Best Owned in Inventory")}</div>${miniRows(ownedBest, true)}` : ""}<div class="mwi-lite-gcr-mini-sec">${tr("全市场最低单点成本", "Cheapest on Market")}</div>${marketBest.length ? miniRows(marketBest, false) : `<div class="mwi-lite-gcr-card-empty">-</div>`}`;
    };
    const renderBuffModalBreakdown = () => {
      if (!ctx) return;
      const clearBuff = () => {
        removeByIds(BUFF_COST_ID);
        sigs.buff = "";
      };
      const modal = requireVisibleHost(document, '[class*="GuildPanel_guildModalContent__"]', BUFF_COST_ID, "buff");
      const reqRoot = modal?.querySelector('[class*="GuildPanel_costs__"] [class*="GuildPanel_itemRequirements__"]');
      if (!modal || !reqRoot) return clearBuff();
      const needs = [];
      for (let i = 0; i < reqRoot.children.length; i++) {
        const hrid = extractItemHridFromUse(reqRoot.children[i]);
        if (hrid && GUILD_CREDIT_META_MAP.has(hrid)) {
          needs.push({
            creditItemHrid: hrid,
            owned: parseCompactNumber2(i >= 2 ? reqRoot.children[i - 2].textContent : "0"),
            required: parseCompactNumber2(i >= 1 ? reqRoot.children[i - 1].textContent : "0")
          });
        }
      }
      if (!needs.length) return clearBuff();
      const sig = `${needs.map((n) => `${n.creditItemHrid}:${n.owned}:${n.required}`).join(",")}|${st.priceEpoch}|${st.itemsEpoch}|${pref.buffSortMode}|${Array.from(expandedBuffCredits).sort().join(",")}`;
      let box = document.getElementById(BUFF_COST_ID);
      if (box && sig === sigs.buff) return;
      sigs.buff = sig;
      if (!box) {
        box = createEl("div", { id: BUFF_COST_ID, className: "mwi-px-panel", "data-mwi-lite": "1" });
        modal.appendChild(box);
        box.addEventListener("click", (e) => {
          const el = e.target;
          const mode = el?.closest("[data-gbuff-sort]")?.getAttribute("data-gbuff-sort");
          if (mode) {
            pref.buffSortMode = mode;
            savePref();
            return renderBuffModalBreakdown();
          }
          const cid = el?.closest("[data-gbuff-credit]")?.getAttribute("data-gbuff-credit");
          if (cid) {
            if (expandedBuffCredits.has(cid)) expandedBuffCredits.delete(cid);
            else expandedBuffCredits.add(cid);
            renderBuffModalBreakdown();
          }
        });
      }
      const evalRes = evaluateGuildBuffUpgrade(needs, buildGuildCreditCatalog(ctx.gameData.getClientData()), ctx.marketStore, getInv(), pref.buffSortMode, 3);
      const spriteUrl = resolveSpriteBase();
      const bodyHtml = evalRes.rows.map((row) => {
        const best = row.topOptions[0];
        const summary = `<tr class="credit-summary" data-gbuff-credit="${escapeHtml(row.creditItemHrid)}"><td>${iconSvg(spriteUrl, row.creditItemHrid, 14)} <b>${nameOf(row.creditItemHrid)}</b></td><td class="num">${fmtZero(row.deficit)} <span class="muted">(own ${fmtZero(row.owned)})</span></td><td class="num">${formatCompactCoins2(best?.askPerCredit)}</td><td class="num">${formatCompactCoins2(best?.bidPerCredit)}</td><td class="num ${pref.buffSortMode === "ask" ? "cost-hi" : ""}">${formatCompactCoins2(row.bestAskCost)}</td><td class="num ${pref.buffSortMode === "bid" ? "cost-hi" : ""}">${formatCompactCoins2(row.bestBidCost)}</td></tr>`;
        const opts = row.deficit > 0 || expandedBuffCredits.has(row.creditItemHrid) ? row.topOptions.map((opt, idx) => `<tr class="credit-opt ${idx === 0 ? "best" : ""}"><td class="sub">↳ #${idx + 1} ${iconSvg(spriteUrl, opt.itemHrid, 13)} ${nameOf(opt.itemHrid)}</td><td class="num">${opt.neededItems > 0 ? opt.neededItems.toLocaleString() : "-"}</td><td class="num">${formatCompactCoins2(opt.askPrice)}</td><td class="num">${formatCompactCoins2(opt.bidPrice)}</td><td class="num">${formatCompactCoins2(opt.askCost)}</td><td class="num">${formatCompactCoins2(opt.bidCost)}</td></tr>`).join("") : "";
        return summary + opts;
      }).join("");
      box.innerHTML = `<div class="mwi-lite-gcr-buff-hd">${tr("升级缺口兑换参考 — 点击列头切换排序", "Credit Deficit Cost — click Ask/Bid to sort")}</div><table class="mwi-lite-gcr-buff-tbl"><thead><tr><th>${tr("信用点 / Top 3 方案", "Credit / Top 3")}</th><th class="num">${tr("缺口/需购", "Qty")}</th><th class="num">Ask/pt</th><th class="num">Bid/pt</th><th class="num sortable ${pref.buffSortMode === "ask" ? "active" : ""}" data-gbuff-sort="ask">Ask cost${pref.buffSortMode === "ask" ? " ▲" : ""}</th><th class="num sortable ${pref.buffSortMode === "bid" ? "active" : ""}" data-gbuff-sort="bid">Bid cost${pref.buffSortMode === "bid" ? " ▲" : ""}</th></tr></thead><tbody>${bodyHtml}</tbody><tfoot><tr><td colspan="4"><b>${tr("缺口合计估值", "Total Deficit Est.")}</b></td><td class="num cost-hi"><b>${formatCompactCoins2(evalRes.totalAsk)}</b></td><td class="num ${pref.buffSortMode === "bid" ? "cost-hi" : ""}"><b>${formatCompactCoins2(evalRes.totalBid)}</b></td></tr></tfoot></table>`;
    };
    return {
      id: "market-guild-credit-rank",
      nameZh: "公会信用点兑换性价比排序",
      nameEn: "Guild Credit Exchange Ranking",
      descriptionZh: "在公会商店展示 8 种信用点兑换性价比排序（Ask/Bid 单点成本、库存匹配及增益升级缺口估算）",
      descriptionEn: "Rank Guild Credit conversion efficiency (Ask/Bid per credit) inside Guild Shop & upgrade modals",
      category: "market",
      defaultEnabled: true,
      routes: ["guild"],
      init(context) {
        ctx = context;
        const saved = ctx.storage.get(PREF_KEY, null);
        if (saved) Object.assign(pref, saved);
        unregStyle = ctx.addStyle(
          STYLE_ID2,
          `#${MAIN_PANEL_ID}{margin:12px 2px 16px;font-size:12px}
.mwi-lite-gcr-head{flex-wrap:wrap;padding:9px 12px}
.mwi-lite-gcr-title-wrap,.mwi-lite-gcr-actions,.mwi-lite-gcr-chk,.mwi-lite-gcr-tab,.mwi-lite-gcr-card-title,.mwi-lite-gcr-item{display:inline-flex;align-items:center;gap:5px}
.mwi-lite-gcr-title-wrap,.mwi-lite-gcr-actions,.mwi-lite-gcr-tabs{flex-wrap:wrap;gap:6px}
.mwi-lite-gcr-title{font-size:13.5px;font-weight:800;color:#fff;text-shadow:2px 2px 0 #070b16;letter-spacing:.3px}
.mwi-lite-gcr-sub,.mwi-lite-gcr-empty,.mwi-lite-gcr-card-empty,.mwi-lite-gcr-mini-sec{color:var(--mwi-px-sub,#9dbbff)}
.mwi-lite-gcr-sub,.mwi-lite-gcr-status,.mwi-lite-gcr-chk,.mwi-lite-gcr-search,.mwi-lite-gcr-btn,.mwi-lite-gcr-card-own,.mwi-lite-gcr-card-cols,.mwi-lite-gcr-card-row{font-size:11px}
.mwi-lite-gcr-status,.mwi-lite-gcr-cost.hi,#${MAIN_PANEL_ID} .cost-hi,#${BUFF_COST_ID} .cost-hi,.mwi-lite-gcr-mini-row .cost{color:var(--mwi-px-green,#4ade80);font-weight:800}
.mwi-lite-gcr-chk{color:#dbeafe;cursor:pointer;user-select:none}.mwi-lite-gcr-chk input{accent-color:#4ade80;margin:0}
.mwi-lite-gcr-search{width:120px;outline:none}.mwi-lite-gcr-search:focus{border-color:var(--mwi-px-border-bright,#d5e5ff)}
.mwi-lite-gcr-tabs{display:flex;padding:8px 12px;background:#0e1634;border-bottom:1px solid #263970}
.mwi-lite-gcr-tab{padding:3px 8px;border:1px solid #354c8c;background:#141f46;box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #263970;color:#b4c6ef;font:700 11px inherit;cursor:pointer}
.mwi-lite-gcr-tab.active{border-color:var(--gcr-accent,#d5e5ff);background:var(--mwi-px-btn-bg);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #7ca1ff,inset 0 -2px 0 var(--gcr-accent,#facc15);color:#fff}
.mwi-lite-gcr-tab-cnt{color:#8fa6dc;font-size:10px}.mwi-lite-gcr-ico{vertical-align:middle;flex-shrink:0}
.mwi-lite-gcr-body{padding:10px 12px 12px}.mwi-lite-gcr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(295px,1fr));gap:10px}
.mwi-lite-gcr-card{border-color:#5c7cd4;padding:7px 9px;box-shadow:0 0 0 2px #070b16,inset 0 0 0 1px #24376d,inset 0 2px 0 0 var(--gcr-accent,#9dbbff)}
.mwi-lite-gcr-card-hd{display:flex;justify-content:space-between;align-items:center;padding-bottom:4px;margin-bottom:4px;border-bottom:1px solid #2b3f7d;cursor:pointer;font-weight:800;color:var(--gcr-accent,#93c5fd);text-shadow:1px 1px 0 #070b16}
.mwi-lite-gcr-card-hd:hover{text-decoration:underline}.mwi-lite-gcr-card-own{font-weight:600;color:#b4c6ef}
.mwi-lite-gcr-card-cols,.mwi-lite-gcr-card-row{display:grid;grid-template-columns:24px 1fr 48px 52px 52px;gap:4px;align-items:center;padding:2px 3px}
.mwi-lite-gcr-card-cols{color:var(--mwi-px-muted,#7f95cc);border-bottom:1px dashed #293d78;margin-bottom:2px}
.mwi-lite-gcr-card-cols span:nth-child(n+3),.mwi-lite-gcr-rate,.mwi-lite-gcr-cost,#${MAIN_PANEL_ID} .num,#${BUFF_COST_ID} .num{text-align:right}
.mwi-lite-gcr-card-row.has-own{background:rgba(74,222,128,.11);border-left:2px solid #4ade80}.mwi-lite-gcr-rank{color:var(--mwi-px-gold,#fde047);font-weight:800}
.mwi-lite-gcr-item{min-width:0;cursor:pointer}.mwi-lite-gcr-name,.mwi-lite-gcr-mini-row .name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwi-lite-gcr-name{font-weight:600}.mwi-lite-gcr-item:hover .mwi-lite-gcr-name,.mwi-lite-gcr-table td.item-cell:hover{color:var(--mwi-px-accent,#93c5fd)}
.mwi-lite-gcr-own{padding:0 4px;background:#14492c;border:1px solid #4ade80;color:#bbf7d0;font-size:10px;font-weight:700;flex-shrink:0}.mwi-lite-gcr-rate{color:#94a3b8}
.mwi-lite-gcr-table-wrap{max-height:360px;overflow-y:auto;border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#0e1634}
.mwi-lite-gcr-table,.mwi-lite-gcr-buff-tbl{width:100%;border-collapse:collapse;font-size:11.5px}
.mwi-lite-gcr-table th,.mwi-lite-gcr-table td,.mwi-lite-gcr-buff-tbl th,.mwi-lite-gcr-buff-tbl td{padding:4px 7px;border-bottom:1px solid #1f2f60;text-align:left}
.mwi-lite-gcr-table th{position:sticky;top:0;background:#141f46;border-bottom:2px solid var(--mwi-px-border-inner,#4f6fc4);color:var(--mwi-px-sub,#9dbbff);font-weight:700;z-index:1}
#${MAIN_PANEL_ID} .sortable,#${BUFF_COST_ID} .sortable{cursor:pointer;user-select:none}
#${MAIN_PANEL_ID} .sortable.active,#${BUFF_COST_ID} .sortable.active{color:var(--mwi-px-gold,#fde047);text-decoration:underline}
.mwi-lite-gcr-table td.item-cell{display:flex;align-items:center;gap:5px;cursor:pointer}.mwi-lite-gcr-table tr.has-own{background:rgba(74,222,128,.09)}
#${MAIN_PANEL_ID} .own-hi,.mwi-lite-gcr-mini-row .own,#${BUFF_COST_ID} .credit-opt.best td.sub{color:var(--mwi-px-green-soft,#86efac);font-weight:700}
.mwi-lite-gcr-more{margin-top:8px;text-align:center}.mwi-lite-gcr-empty,.mwi-lite-gcr-card-empty{padding:10px;text-align:center}
#${EXCHANGE_HINT_ID},#${BUFF_COST_ID}{margin-top:10px;padding:8px 10px;border-color:var(--mwi-px-border,#9dbbff);box-shadow:var(--mwi-px-shadow-card);font-size:11px}
.mwi-lite-gcr-mini-hd,.mwi-lite-gcr-buff-hd{font-weight:800;color:var(--mwi-px-gold,#fde047);text-shadow:1px 1px 0 #070b16;padding-bottom:4px;border-bottom:1px solid var(--mwi-px-border-inner,#4f6fc4);margin-bottom:5px}
.mwi-lite-gcr-mini-sec{margin:5px 0 2px;font-size:10.5px;font-weight:700}.mwi-lite-gcr-mini-row{display:flex;align-items:center;gap:6px;padding:2px 0}
.mwi-lite-gcr-mini-row .name{flex:1;display:inline-flex;align-items:center;gap:4px;min-width:0}
#${BUFF_COST_ID} .credit-summary{cursor:pointer;background:#141f46}#${BUFF_COST_ID} td.sub{padding-left:16px}
#${BUFF_COST_ID} .muted{color:var(--mwi-px-muted,#7f95cc);font-size:10.5px}#${BUFF_COST_ID} tfoot td{border-top:2px solid var(--mwi-px-border-inner,#4f6fc4);color:var(--mwi-px-gold,#fde047)}`
        );
        const bumpGuild = (isPrice) => () => {
          if (isPrice) st.priceEpoch++;
          else st.itemsEpoch++;
          if (ctx?.domScheduler.getActiveRoute() === "guild") ctx.domScheduler.scheduleRun(false);
        };
        unsubs.push(
          ctx.marketStore.onPriceUpdate(bumpGuild(true)),
          ctx.gameData.on("items_updated", bumpGuild(false)),
          ctx.gameData.on("character_initialized", bumpGuild(false)),
          ctx.domScheduler.onRouteChange((route) => {
            if (route === "guild") ensureMarketPrices(false);
          })
        );
        return () => {
          runCleanups(unsubs);
          unregStyle?.();
          unregStyle = null;
          if (copyNoticeTimer !== null) clearTimeout(copyNoticeTimer);
          copyNoticeTimer = null;
          removeByIds(MAIN_PANEL_ID, EXCHANGE_HINT_ID, BUFF_COST_ID);
          expandedBuffCredits.clear();
          sigs.main = sigs.exchange = sigs.buff = "";
          Object.assign(st, { invEpoch: -1, inv: /* @__PURE__ */ new Map(), ensurePending: false, showAll: false, query: "" });
          ctx = null;
        };
      },
      onDom() {
        renderMainPanel();
        renderExchangeModalHint();
        renderBuffModalBreakdown();
      }
    };
  }

  // src/features/market/magic-sort.ts
  var SORT_STATE_KEY = "magic_sort_state_v1";
  var PANEL_SEL = '[class*="MarketplacePanel_myListings__"]:not([class*="myListingsTable"])';
  var TBODY_SEL = '[class*="MarketplacePanel_myListingsTable__"] tbody';
  var BTN_CONT_SEL = '[class*="MarketplacePanel_buttonContainer__"]';
  var MODAL_SEL2 = '[class*="MarketplacePanel_modalContent__"]';
  var CLAIM_BTN_RE = /收集|收取|领取|Claim|Collect/i;
  var SORT_MODES = [
    ["time-asc", "时间↑", "Time↑"],
    ["time-desc", "时间↓", "Time↓"],
    ["name-asc", "名称↑", "Name↑"],
    ["name-desc", "名称↓", "Name↓"],
    ["price-asc", "价格↑", "Price↑"],
    ["price-desc", "价格↓", "Price↓"]
  ];
  function compareListingSortEntries(a, b, field, direction, pinCollectable, collator) {
    if (pinCollectable && a.collectable !== b.collectable) return a.collectable ? -1 : 1;
    const cmp = field === "name" ? collator.compare(a.name, b.name) : field === "price" ? a.price - b.price : a.timestamp - b.timestamp;
    return cmp !== 0 ? cmp * direction : a.index - b.index;
  }
  var isListingUnclaimed = (l) => (l?.unclaimedCoinCount || 0) > 0 || (l?.unclaimedItemCount || 0) > 0;
  function hasUnclaimedListingsAfterDelta(currentListings, deltaListings) {
    const updatedIds = /* @__PURE__ */ new Set();
    for (const l of deltaListings) {
      if (!l) continue;
      if (l.id != null) updatedIds.add(l.id);
      if (isListingUnclaimed(l)) return true;
    }
    for (const l of currentListings) {
      if (!l || l.id != null && updatedIds.has(l.id)) continue;
      if (isListingUnclaimed(l)) return true;
    }
    return false;
  }
  function computeLisKeepIndices(order) {
    const n = order.length;
    const keep = /* @__PURE__ */ new Set();
    if (n === 0) return keep;
    const tails = [];
    const prev = new Int32Array(n).fill(-1);
    for (let i = 0; i < n; i++) {
      let lo = 0;
      let hi = tails.length;
      while (lo < hi) {
        const mid = lo + hi >>> 1;
        if (order[tails[mid]] < order[i]) lo = mid + 1;
        else hi = mid;
      }
      if (lo > 0) prev[i] = tails[lo - 1];
      tails[lo] = i;
    }
    for (let k = tails[tails.length - 1]; k !== -1; k = prev[k]) keep.add(k);
    return keep;
  }
  function computeNextClaimFreezeWindow(state, now, hasMoreClaimables) {
    if (!hasMoreClaimables) return { claimBurstUntil: 0, freezeCapUntil: 0, batchFreezeUntil: now + 50, delayMs: 60 };
    const inBurst = now < state.claimBurstUntil;
    const cap = state.freezeCapUntil > now ? state.freezeCapUntil : now + (inBurst ? 500 : 450);
    const batchFreezeUntil = Math.min(cap, now + (inBurst ? 220 : 120));
    return {
      claimBurstUntil: inBurst ? state.claimBurstUntil : 0,
      freezeCapUntil: cap,
      batchFreezeUntil,
      delayMs: Math.max(60, batchFreezeUntil - now + 10)
    };
  }
  function isRowCollectable(row) {
    const container = (row.cells.length >= 7 ? row.cells[4]?.firstElementChild : null) || row.querySelector('[class*="MarketplacePanel_claimsContainer__"]');
    const claims = container?.firstElementChild;
    if (!container || !claims || claims.childElementCount === 0) return false;
    const last = container.lastElementChild;
    const btn = last?.tagName === "BUTTON" ? last : container.querySelector('[class*="Button_button__"]');
    return Boolean(btn?.textContent && CLAIM_BTN_RE.test(btn.textContent));
  }
  function getTableRows(tbody) {
    if (!tbody) return [];
    const out = [];
    for (let i = 0; i < tbody.children.length; i++) {
      const row = tbody.children[i];
      if (row.tagName === "TR" && row.cells.length > 0) out.push(row);
    }
    return out;
  }
  var sameSnap = (a, b) => Boolean(a && a.count === b.count && a.first === b.first && a.last === b.last && a.claimAllSig === b.claimAllSig && a.modeKey === b.modeKey && a.pin === b.pin);
  var freshRuntime = () => ({
    panel: null,
    tbody: null,
    sortBar: null,
    claimAllBtn: null,
    stateSig: "",
    fastSnap: null,
    wsDirty: true,
    isSorting: false,
    lastPointerDownTs: 0,
    debounceTimer: null,
    freeze: { claimBurstUntil: 0, batchFreezeUntil: 0, freezeCapUntil: 0 }
  });
  function createMagicSortModule() {
    let ctx = null;
    let unregStyle = null;
    let unregWs = null;
    let sortIndex = 0;
    let pinCollectable = true;
    let rowTimestamps = /* @__PURE__ */ new WeakMap();
    const rowMetaCache = /* @__PURE__ */ new WeakMap();
    let rt = freshRuntime();
    const zhCollator = new Intl.Collator("zh-CN");
    const modeKey = () => SORT_MODES[sortIndex]?.[0] || "time-asc";
    const savePref = () => ctx?.storage.set(SORT_STATE_KEY, { sortKey: modeKey(), pinCollectable });
    const getRowMeta = (row) => {
      let cached = rowMetaCache.get(row);
      if (!cached) {
        const svg = row.querySelector("svg[aria-label]");
        const name = svg ? svg.getAttribute("aria-label") || "" : (row.querySelector('[class*="Item_item__"]')?.textContent || "").trim();
        cached = { name, price: parseCompactNumber(row.querySelector('[class*="MarketplacePanel_price__"] span')?.textContent?.trim() || "0") };
        rowMetaCache.set(row, cached);
      }
      return cached;
    };
    const buildSig = (flags) => `${flags.length}|${modeKey()}|${pinCollectable ? 1 : 0}|${flags.map((c) => c ? "C" : "N").join("|")}`;
    const snapshotPanel = (panel, tbody) => {
      if (!rt.claimAllBtn?.isConnected || !panel.contains(rt.claimAllBtn)) {
        rt.claimAllBtn = null;
        for (const btn of panel.querySelector(BTN_CONT_SEL)?.querySelectorAll("button") || []) {
          if (!btn.closest("[data-mwi-lite]") && CLAIM_BTN_RE.test(btn.textContent || "")) {
            rt.claimAllBtn = btn;
            break;
          }
        }
      }
      return {
        count: tbody.childElementCount,
        first: tbody.firstElementChild,
        last: tbody.lastElementChild,
        claimAllSig: rt.claimAllBtn ? `${rt.claimAllBtn.textContent || ""}:${rt.claimAllBtn.disabled ? 1 : 0}` : "",
        modeKey: modeKey(),
        pin: pinCollectable
      };
    };
    const scheduleSortDebounced = (ms) => {
      if (rt.debounceTimer !== null) clearTimeout(rt.debounceTimer);
      rt.debounceTimer = window.setTimeout(() => {
        rt.debounceTimer = null;
        const now = Date.now();
        if (now < rt.freeze.batchFreezeUntil) return scheduleSortDebounced(Math.max(40, rt.freeze.batchFreezeUntil - now + 15));
        rt.freeze.batchFreezeUntil = 0;
        rt.freeze.freezeCapUntil = 0;
        sortRows(false);
      }, ms);
    };
    const assignRowTimestamps = (tbody, reset = false) => {
      if (reset) rowTimestamps = /* @__PURE__ */ new WeakMap();
      const rows = getTableRows(tbody);
      const now = Date.now();
      for (let i = 0; i < rows.length; i++) {
        if (reset || !rowTimestamps.has(rows[i])) rowTimestamps.set(rows[i], now - (rows.length - i) * 1e3);
      }
    };
    const onPanelClick = (ev) => {
      const btn = ev.target?.closest?.("button");
      if (!btn || !CLAIM_BTN_RE.test(btn.textContent || "")) return;
      rt.wsDirty = true;
      const now = Date.now();
      const isAll = /全部|All/i.test(btn.textContent || "");
      if (isAll) rt.freeze.claimBurstUntil = Math.max(rt.freeze.claimBurstUntil, now + 900);
      rt.freeze.freezeCapUntil = Math.max(rt.freeze.freezeCapUntil, now + (isAll ? 600 : 400));
      rt.freeze.batchFreezeUntil = Math.min(isAll ? now + 900 : rt.freeze.freezeCapUntil, Math.max(rt.freeze.batchFreezeUntil, isAll ? rt.freeze.claimBurstUntil : now + 240));
      scheduleSortDebounced(Math.max(60, rt.freeze.batchFreezeUntil - now + 20));
    };
    const onTbodyPointerDown = () => {
      rt.lastPointerDownTs = Date.now();
    };
    const sortRows = (force = false) => {
      if (!ctx || rt.isSorting) return;
      const now = Date.now();
      if (!force) {
        if (now < rt.freeze.batchFreezeUntil) return scheduleSortDebounced(Math.max(40, rt.freeze.batchFreezeUntil - now + 15));
        if (now - rt.lastPointerDownTs < 250) return scheduleSortDebounced(260);
      }
      const tbody = rt.tbody?.isConnected ? rt.tbody : document.querySelector(TBODY_SEL);
      const rows = getTableRows(tbody);
      if (!tbody || !rows.length) return;
      assignRowTimestamps(tbody, false);
      rt.isSorting = true;
      try {
        const mode = modeKey();
        const direction = mode.endsWith("-desc") ? -1 : 1;
        const field = mode.replace(/-asc$|-desc$/, "");
        const data = rows.map((row, index) => ({
          row,
          ...getRowMeta(row),
          timestamp: rowTimestamps.get(row) || now,
          collectable: isRowCollectable(row),
          index
        }));
        data.sort((a, b) => compareListingSortEntries(a, b, field, direction, pinCollectable, zhCollator));
        let alreadyOrdered = true;
        for (let i = 0; i < data.length; i++) {
          const wantBg = data[i].collectable ? "rgba(76,175,80,0.16)" : "";
          if (data[i].row.style.backgroundColor !== wantBg) data[i].row.style.backgroundColor = wantBg;
          if (data[i].row !== rows[i]) alreadyOrdered = false;
        }
        if (!alreadyOrdered) {
          const keep = computeLisKeepIndices(data.map((d) => d.index));
          for (let i = data.length - 1; i >= 0; i--) {
            if (keep.has(i)) continue;
            const nextSibling = i + 1 < data.length ? data[i + 1].row : null;
            if (data[i].row.nextSibling !== nextSibling) tbody.insertBefore(data[i].row, nextSibling);
          }
        }
        rt.stateSig = buildSig(data.map((d) => d.collectable));
        if (rt.panel?.isConnected) rt.fastSnap = snapshotPanel(rt.panel, tbody);
        rt.wsDirty = false;
      } finally {
        rt.isSorting = false;
      }
    };
    const injectControls = (panel) => {
      if (!ctx) return;
      if (rt.sortBar?.isConnected && panel.contains(rt.sortBar)) return;
      const container = panel.querySelector(BTN_CONT_SEL);
      if (!container || container.closest(MODAL_SEL2)) return;
      const existing = container.querySelector(".mwi-lite-magic-sort-bar");
      if (existing) {
        rt.sortBar = existing;
        return;
      }
      const base = "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-lite-ms-btn";
      const sortLabel = () => {
        const m = SORT_MODES[sortIndex] || SORT_MODES[0];
        return `${ctx.i18n.t("排序", "Sort")} (${ctx.i18n.t(m[1], m[2])})`;
      };
      const bar = createEl(
        "div",
        { className: "mwi-lite-magic-sort-bar", "data-mwi-lite": "1" },
        makeClickBtn(`${base} mwi-px-btn-green mwi-lite-ms-refresh`, ctx.i18n.t("刷新", "Refresh"), () => {
          rt.wsDirty = true;
          const tbody = rt.tbody?.isConnected ? rt.tbody : document.querySelector(TBODY_SEL);
          if (tbody) assignRowTimestamps(tbody, true);
          sortRows(true);
        }, { title: ctx.i18n.t("重置时间戳并重新排序", "Reset timestamps and re-sort") }),
        makeClickBtn(`${base}${pinCollectable ? " mwi-px-btn-green" : ""}`, ctx.i18n.t("可收取置顶", "Pin Claim"), (btn) => {
          pinCollectable = !pinCollectable;
          rt.wsDirty = true;
          btn.dataset.active = pinCollectable ? "1" : "0";
          btn.classList.toggle("mwi-px-btn-green", pinCollectable);
          savePref();
          sortRows(true);
        }, { dataset: { active: pinCollectable ? "1" : "0" } }),
        makeClickBtn(`${base} mwi-lite-ms-sort`, sortLabel(), (btn) => {
          sortIndex = (sortIndex + 1) % SORT_MODES.length;
          rt.wsDirty = true;
          btn.textContent = sortLabel();
          savePref();
          sortRows(true);
        })
      );
      container.insertBefore(bar, container.firstChild);
      rt.sortBar = bar;
    };
    const handlePanel = () => {
      const root = ctx?.domScheduler.getActiveRouteElement() || document;
      const panel = rt.panel?.isConnected ? rt.panel : root.querySelector(PANEL_SEL);
      const tbody = rt.tbody?.isConnected ? rt.tbody : root.querySelector(TBODY_SEL);
      if (!panel || !tbody) return;
      injectControls(panel);
      if (rt.panel !== panel) {
        rt.panel?.removeEventListener("click", onPanelClick, true);
        rt.panel = panel;
        rt.claimAllBtn = null;
        rt.fastSnap = null;
        panel.addEventListener("click", onPanelClick, true);
      }
      if (Date.now() < rt.freeze.batchFreezeUntil) return;
      if (rt.tbody !== tbody) {
        rt.tbody?.removeEventListener("pointerdown", onTbodyPointerDown, true);
        rt.tbody = tbody;
        rt.stateSig = "";
        rt.fastSnap = null;
        assignRowTimestamps(tbody, true);
        tbody.addEventListener("pointerdown", onTbodyPointerDown, true);
        return sortRows(false);
      }
      const snap = snapshotPanel(panel, tbody);
      if (!rt.wsDirty && sameSnap(rt.fastSnap, snap)) return;
      const rows = getTableRows(tbody);
      if (rows.some((r) => !rowTimestamps.has(r)) || buildSig(rows.map(isRowCollectable)) !== rt.stateSig) {
        sortRows(false);
      } else {
        rt.fastSnap = snap;
        rt.wsDirty = false;
      }
    };
    return {
      id: "market-magic-sort",
      nameZh: "我的挂单魔法排序",
      nameEn: "My Listings Magic Sort",
      descriptionZh: "按时间/名称/价格排序我的挂单，支持可收取订单强制置顶",
      descriptionEn: "Sort My Listings by time/name/price and pin claimable orders to top",
      category: "market",
      defaultEnabled: true,
      routes: ["market"],
      init(context) {
        ctx = context;
        const saved = ctx.storage.get(SORT_STATE_KEY, null);
        if (saved) {
          const idx = SORT_MODES.findIndex((m) => m[0] === saved.sortKey);
          if (idx >= 0) sortIndex = idx;
          if (typeof saved.pinCollectable === "boolean") pinCollectable = saved.pinCollectable;
        }
        unregStyle = ctx.addStyle(
          "market-magic-sort",
          `${PANEL_SEL} ${BTN_CONT_SEL}{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:wrap!important}
${PANEL_SEL} [class*="MarketplacePanel_listingCount__"]{margin-right:auto!important}
.mwi-lite-magic-sort-bar{order:-1;display:inline-flex;gap:6px;align-items:center}
.mwi-lite-ms-btn{border-radius:0!important;line-height:1.25!important}.mwi-lite-ms-sort{min-width:96px}`
        );
        unregWs = ctx.wsBus.on("market_listings_updated", (data) => {
          if (!ctx || ctx.domScheduler.getActiveRoute() !== "market") return;
          const delta = Array.isArray(data?.endMarketListings) ? data.endMarketListings : [];
          if (!delta.length) return;
          rt.wsDirty = true;
          const next = computeNextClaimFreezeWindow(rt.freeze, Date.now(), hasUnclaimedListingsAfterDelta(ctx.gameData.getMarketListings(), delta));
          rt.freeze = { claimBurstUntil: next.claimBurstUntil, batchFreezeUntil: next.batchFreezeUntil, freezeCapUntil: next.freezeCapUntil };
          scheduleSortDebounced(next.delayMs);
        });
        return () => {
          unregWs?.();
          unregWs = null;
          unregStyle?.();
          unregStyle = null;
          if (rt.debounceTimer !== null) clearTimeout(rt.debounceTimer);
          rt.panel?.removeEventListener("click", onPanelClick, true);
          rt.tbody?.removeEventListener("pointerdown", onTbodyPointerDown, true);
          rt = freshRuntime();
          document.querySelectorAll(".mwi-lite-magic-sort-bar").forEach((el) => el.remove());
          const tbody = document.querySelector(TBODY_SEL);
          if (tbody) getTableRows(tbody).forEach((r) => r.style.backgroundColor = "");
          ctx = null;
        };
      },
      onDom() {
        handlePanel();
      }
    };
  }

  // src/features/market/market-list-nav-engine.ts
  var ITEM_HRID_RE = /^\/items\/[a-z0-9_]+$/;
  function normalizeMarketList(hrids) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (let i = 0; i < hrids.length; i++) {
      const raw = hrids[i];
      if (typeof raw !== "string") continue;
      const hrid = raw.trim();
      if (!ITEM_HRID_RE.test(hrid) || seen.has(hrid)) continue;
      seen.add(hrid);
      out.push(hrid);
    }
    return out;
  }
  function resolveTargetLevel(targetItemHrid, currentLevel, isEnhanceable) {
    if (!isEnhanceable(targetItemHrid)) return 0;
    if (currentLevel === null) return null;
    return Number.isFinite(currentLevel) ? Math.max(0, Math.min(20, Math.trunc(currentLevel))) : 0;
  }
  function resolveMarketListNavState(list, currentItemHrid, currentLevel, isEnhanceable) {
    const index = list.indexOf(currentItemHrid);
    if (index < 0) return { visible: false, index: -1, total: list.length, prev: null, next: null };
    const mk = (hrid) => hrid ? { itemHrid: hrid, level: resolveTargetLevel(hrid, currentLevel, isEnhanceable) } : null;
    return {
      visible: true,
      index,
      total: list.length,
      prev: mk(index > 0 ? list[index - 1] : null),
      next: mk(index < list.length - 1 ? list[index + 1] : null)
    };
  }

  // src/features/market/market-list-nav.ts
  var MARKET_LIST_NAV_MODULE_ID = "market-list-nav";
  var NAV_BAR_ID = "mwi-lite-market-list-nav";
  function findActiveMarketItemsContainer(itemSelection) {
    for (let i = 0; i < itemSelection.children.length; i++) {
      const child = itemSelection.children[i];
      if (!child.hasAttribute("data-mwi-lite") && child.matches('[class*="MarketplacePanel_marketItems"]')) return child;
    }
    const tabs = itemSelection.querySelector('[class*="MarketplacePanel_itemSelectionTabsContainer"]:not([class*="MarketplacePanel_hide"])');
    if (!tabs) return null;
    for (const c of tabs.querySelectorAll('[class*="MarketplacePanel_marketItems"]')) {
      if (c.closest("[data-mwi-lite]") || c.hidden || c.style.display === "none") continue;
      const hid = c.closest('[class*="TabPanel_hidden"], [class*="MarketplacePanel_hide"], [hidden]');
      if (!hid || !tabs.contains(hid)) return c;
    }
    return null;
  }
  function readActiveMarketList(panel) {
    const itemSelection = panel.querySelector('[class*="MarketplacePanel_itemSelection"]');
    const container = itemSelection ? findActiveMarketItemsContainer(itemSelection) : null;
    if (!container) return [];
    const raw = [];
    for (const node of container.querySelectorAll('[class*="Item_itemContainer"]')) {
      if (node.closest("[data-mwi-lite]")) continue;
      let cur = node;
      while (cur && cur !== container && !cur.hidden && cur.style.display !== "none") cur = cur.parentElement;
      if (cur === container) {
        const hrid = extractItemHridFromUse(node);
        if (hrid) raw.push(hrid);
      }
    }
    return normalizeMarketList(raw);
  }
  function createMarketListNavModule() {
    let ctx = null;
    let unregStyle = null;
    let unregOrderBooks = null;
    let capturedList = [];
    let lastRenderSig = "";
    let prevTarget = null;
    let nextTarget = null;
    let pendingSyncTimer = null;
    const scheduleSync = (delayMs) => {
      if (pendingSyncTimer !== null) window.clearTimeout(pendingSyncTimer);
      pendingSyncTimer = window.setTimeout(() => {
        pendingSyncTimer = null;
        ctx?.domScheduler.scheduleRun(false);
      }, delayMs);
    };
    const removeNavBar = () => {
      removeByIds(NAV_BAR_ID);
      prevTarget = null;
      nextTarget = null;
      lastRenderSig = "";
    };
    const navigateToTarget = (target) => {
      const panel = findVisibleMarketPanel(ctx);
      const host = panel ? findMarketplaceHost(panel) : null;
      if (host) {
        if (target.level === null) host.handleViewItemSummary(target.itemHrid);
        else host.handleViewOrderBook(target.itemHrid, target.level);
        return true;
      }
      const core = ctx?.gameData.getReactGameCore();
      if (typeof core?.handleGoToMarketplace === "function") {
        core.handleGoToMarketplace(target.itemHrid, target.level ?? 0);
        return true;
      }
      return false;
    };
    const handleNavClick = (dir, btn) => {
      const target = dir === "prev" ? prevTarget : nextTarget;
      if (!target || btn.disabled) return;
      btn.disabled = true;
      try {
        if (navigateToTarget(target)) scheduleSync(60);
      } finally {
        btn.disabled = (dir === "prev" ? prevTarget : nextTarget) === null;
      }
    };
    const syncDom = () => {
      if (!ctx) return;
      const panel = findVisibleMarketPanel(ctx);
      if (!panel) return removeNavBar();
      const itemSel = panel.querySelector('[class*="MarketplacePanel_itemSelection"]');
      if (itemSel && !itemSel.closest('[class*="TabPanel_hidden"]')) {
        const selVisible = !itemSel.matches('[class*="MarketplacePanel_hidden"]') && isFastVisible(itemSel);
        if (selVisible || !capturedList.length) {
          const liveList = readActiveMarketList(panel);
          if (selVisible || liveList.length) capturedList = liveList;
        }
      }
      const { isSummary, curItem } = readMarketDetailView(panel);
      if (!curItem) return removeNavBar();
      const nav = resolveMarketListNavState(capturedList, curItem.itemHrid, isSummary ? null : curItem.level, (h) => canEnhanceItem(ctx, h));
      if (!nav.visible) return removeNavBar();
      if (!curItem.el.style.position) curItem.el.style.position = "relative";
      const navEl = document.getElementById(NAV_BAR_ID) || createEl(
        "div",
        { id: NAV_BAR_ID, "data-mwi-lite": "1", role: "group" },
        makeClickBtn("mwi-px-btn mwi-lite-mln-btn", "<", (b) => handleNavClick("prev", b), { dataset: { dir: "prev" } }),
        createEl("span", { className: "mwi-lite-mln-pos" }),
        makeClickBtn("mwi-px-btn mwi-lite-mln-btn", ">", (b) => handleNavClick("next", b), { dataset: { dir: "next" } })
      );
      if (navEl.parentElement !== curItem.el) curItem.el.appendChild(navEl);
      prevTarget = nav.prev;
      nextTarget = nav.next;
      const keyOf = (t) => t ? `${t.itemHrid}:${t.level ?? "all"}` : "";
      const sig = `${nav.index}/${nav.total}|${keyOf(nav.prev)}|${keyOf(nav.next)}|${ctx.i18n.getLang()}`;
      if (sig === lastRenderSig) return;
      lastRenderSig = sig;
      const posEl = navEl.querySelector(".mwi-lite-mln-pos");
      if (posEl) posEl.textContent = `${nav.index + 1}/${nav.total}`;
      const defs = [
        ["prev", nav.prev, "上一项", "Prev", "已是列表第一项", "First item in list"],
        ["next", nav.next, "下一项", "Next", "已是列表最后一项", "Last item in list"]
      ];
      for (const [dir, t, zhPre, enPre, zhEnd, enEnd] of defs) {
        const btn = navEl.querySelector(`button[data-dir="${dir}"]`);
        if (!btn) continue;
        btn.disabled = t === null;
        const lbl = t ? formatMarketItemLabel(ctx, t.itemHrid, t.level) : "";
        const title = t ? ctx.i18n.t(`${zhPre}: ${lbl}`, `${enPre}: ${lbl}`) : ctx.i18n.t(zhEnd, enEnd);
        btn.title = title;
        btn.setAttribute("aria-label", title);
      }
    };
    return {
      id: MARKET_LIST_NAV_MODULE_ID,
      nameZh: "市场列表快捷翻页 (< >)",
      nameEn: "Market List Quick Nav (< >)",
      descriptionZh: "在市场商品详情图标左右下侧添加 < / > 按钮并在图标左下角叠加进度，按当前搜索或分类列表顺序同强化等级切换相邻物品（默认关闭）",
      descriptionEn: "Adds < / > buttons on the lower sides of the marketplace item icon with a corner progress overlay to step through the active search or category list at the same enhancement level (disabled by default)",
      category: "market",
      defaultEnabled: false,
      routes: ["market"],
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          MARKET_LIST_NAV_MODULE_ID,
          `#${NAV_BAR_ID}{position:absolute;inset:0;pointer-events:none;z-index:8;font-family:var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums}
#${NAV_BAR_ID} .mwi-lite-mln-btn{position:absolute;bottom:0;width:28px;height:28px;min-width:28px;min-height:28px;padding:0;pointer-events:auto;font-size:13px;font-weight:800;line-height:1}
#${NAV_BAR_ID} .mwi-lite-mln-btn[data-dir="prev"]{right:calc(100% + 6px)}#${NAV_BAR_ID} .mwi-lite-mln-btn[data-dir="next"]{left:calc(100% + 4px)}
#${NAV_BAR_ID} .mwi-lite-mln-btn:disabled{opacity:.38}
#${NAV_BAR_ID} .mwi-lite-mln-pos{position:absolute;left:1px;bottom:1px;padding:0 3px;background:rgba(7,11,22,.84);border:1px solid rgba(142,177,255,.55);color:var(--mwi-px-border-bright,#d5e5ff);font-size:10px;font-weight:800;line-height:13px;letter-spacing:-.2px;text-shadow:1px 1px 0 #070b16;white-space:nowrap;pointer-events:none;user-select:none;z-index:9}
@media(max-width:760px){#${NAV_BAR_ID} .mwi-lite-mln-btn{width:22px;height:22px;min-width:22px;min-height:22px;font-size:11px}}`
        );
        unregOrderBooks = ctx.wsBus.on("market_item_order_books_updated", () => scheduleSync(40));
        return () => {
          if (pendingSyncTimer !== null) {
            window.clearTimeout(pendingSyncTimer);
            pendingSyncTimer = null;
          }
          unregOrderBooks?.();
          unregOrderBooks = null;
          unregStyle?.();
          unregStyle = null;
          removeNavBar();
          capturedList = [];
          ctx = null;
        };
      },
      onDom() {
        syncDom();
      }
    };
  }

  // src/features/market/market-quick-ops.ts
  var QUICK_MARK = "data-mwi-lite-qops";
  var MARKET_TAX3 = 0.02;
  var ENH_POPUP_ID = "mwi-lite-enh-profit-popup";
  function setReactInputValue(input, value) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, String(value));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
  var fmtSigned = (n) => Number.isFinite(n) ? `${n > 0 ? "+" : ""}${formatCompactCoins(n)}` : "0";
  function formatAgeDateTime(ts) {
    const d = new Date(ts);
    const p = (v) => String(v).padStart(2, "0");
    return `${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  }
  function formatElapsedDuration(ageMs, isZh) {
    const m = Math.max(0, Math.floor(ageMs / 6e4));
    const d = Math.floor(m / 1440);
    const h = Math.floor(m % 1440 / 60);
    return isZh ? `${d}天${h}时${m % 60}分` : `${d}d ${h}h ${m % 60}m`;
  }
  function getAgeGradientColor(ageMs) {
    const r = Math.min(1, Math.max(0, ageMs / 36e5) / 96);
    return `hsl(${Math.round(120 * (1 - r))}, ${Math.round(78 + 6 * r)}%, ${Math.round(50 + 4 * r)}%)`;
  }
  function calcQueueDepth(listings, estimateTs) {
    if (!listings.length) return { qty: 0, est: false };
    const topPrice = listings[0].price;
    let visible = 0;
    for (const l of listings) if (l.price === topPrice) visible += l.quantity || 0;
    if (listings.length >= 20 && listings[19]?.price === topPrice && listings[0]?.listingId && listings[19]?.listingId) {
      const tFirst = estimateTs(listings[0].listingId);
      const tLast = estimateTs(listings[19].listingId);
      const span = tLast - tFirst;
      const since = Date.now() - tLast;
      if (span > 0 && since > 0) return { qty: Math.round(visible * (1 + 19 / 20 * (since / span))), est: true };
    }
    return { qty: visible, est: false };
  }
  function setCell(el, text, color) {
    if (!el) return;
    if (el.textContent !== text) el.textContent = text;
    if (color !== void 0 && el.style.color !== color) el.style.color = color;
  }
  function createMarketQuickOpsModule() {
    let ctx = null;
    let unregStyle = null;
    const unsubs = [];
    const processedModals = /* @__PURE__ */ new WeakSet();
    const anchors = [];
    const timers = [];
    let planCacheKey = "";
    let planCache = null;
    const invalidateEnhPlan = () => {
      planCacheKey = "";
      planCache = null;
    };
    const closeEnhPopup = () => {
      removeByIds(ENH_POPUP_ID);
      dismiss.detach();
    };
    const dismiss = createOutsideDismiss(
      (t) => Boolean(document.getElementById(ENH_POPUP_ID)?.contains(t) || t.closest?.(".mwi-lite-ob-hourly-btn")),
      closeEnhPopup
    );
    const getCachedEnhPlan = (itemHrid, enhancementLevel) => {
      if (!ctx || enhancementLevel < 1) return null;
      const clientData = ctx.gameData.getClientData();
      if (!clientData?.itemDetailMap?.[itemHrid]?.enhancementCosts?.length) return null;
      const key = `${itemHrid}:${enhancementLevel}`;
      if (planCacheKey === key && planCache) return planCache;
      const setup = detectCharacterEnhancingSetup(ctx.gameData);
      const { getBasePrice, getMaterialAsk } = createRealisticPriceResolvers(clientData, ctx.marketStore);
      planCacheKey = key;
      planCache = { setup, plan: computeEnhancementPlan(itemHrid, enhancementLevel, setup, clientData, ctx.marketStore, getBasePrice, getMaterialAsk) };
      return planCache;
    };
    const openEnhDetailsPopup = (anchor, itemHrid, enhancementLevel, askPrice, setup, plan) => {
      if (!ctx) return;
      closeEnhPopup();
      const netSale = askPrice * (1 - MARKET_TAX3);
      const singleProfit = netSale - plan.totalCost;
      const hourlyProfit = plan.totalTimeHours > 0 ? singleProfit / plan.totalTimeHours : 0;
      const rect = anchor.getBoundingClientRect();
      const t = ctx.i18n.t;
      const teaNames = setup.activeTeaHrids.length ? setup.activeTeaHrids.map((h) => ctx.i18n.getItemName(h)).join(", ") : t("无茶水", "None");
      const equipNames = setup.equippedLabels.length ? setup.equippedLabels.join(", ") : t("未检测到强化装备", "No enhancing gear equipped");
      const protLabel = plan.protectFrom > 0 ? t(`+${plan.protectFrom} 起保护 (${plan.protectItemHrid ? ctx.i18n.getItemName(plan.protectItemHrid) : ""})`, `Protect >= +${plan.protectFrom}`) : t("全程不保护", "No protection");
      const mirrorStr = plan.mirrorStartLevel ? ` + ${t(`贤镜(+${plan.mirrorStartLevel})`, `Mirror(+${plan.mirrorStartLevel})`)}` : "";
      const lines = (pairs) => pairs.map(([k, v]) => `<div class="mwi-lite-enh-pop-line"><span>${escapeHtml(k)}</span><b>${v}</b></div>`).join("");
      const popup = createEl("div", {
        id: ENH_POPUP_ID,
        className: "mwi-px-panel",
        "data-mwi-lite": "1",
        style: `top:${Math.min(window.innerHeight - 310, Math.max(10, Math.round(rect.bottom + 6)))}px;left:${Math.min(window.innerWidth - 330, Math.max(10, Math.round(rect.left)))}px`,
        innerHTML: `<div class="mwi-lite-enh-pop-hdr"><span>${escapeHtml(ctx.i18n.getItemName(itemHrid))} +${enhancementLevel}</span><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-enh-pop-close">✕</button></div><div class="mwi-lite-enh-pop-sec">${t("角色实时配装", "Character Setup")}</div>${lines([
          [t("强化等级", "Enhancing Lv"), `${setup.baseEnhancingLevel} → ${setup.effectiveEnhancingLevel.toFixed(1)}`],
          [t("天文台房屋", "Observatory"), `Lv ${setup.houseLevel}`],
          [t("总成功/速度加成", "Success / Speed"), `+${setup.toolBonus.toFixed(2)}% / +${setup.speedBonus.toFixed(1)}%`],
          [t("喝茶 / 浓度", "Teas / Conc."), `${escapeHtml(teaNames)} (+${setup.drinkConcentration.toFixed(1)}%)`]
        ])}<div class="mwi-lite-enh-pop-gear" title="${escapeHtml(equipNames)}">${t("配装", "Gear")}: ${escapeHtml(equipNames)}</div><div class="mwi-lite-enh-pop-sec">${t("强化数学期望", "Markov Expectation")}</div>${lines([
          [t("最优策略", "Strategy"), escapeHtml(protLabel + mirrorStr)],
          [t("期望次数 / 单件耗时", "Attempts / Time"), `${plan.attempts.toFixed(1)} · ${plan.totalTimeHours.toFixed(2)}h`],
          [t(`坯子底价 (×${plan.baseCount})`, `Base (×${plan.baseCount})`), formatCompactCoins(plan.basePrice * plan.baseCount)],
          [t("材料 + 保护 + 贤镜 + 茶", "Mats + Prot + Mirror + Tea"), [plan.materialCost, plan.protectionCost, plan.mirrorCost, plan.teaCost].map((v) => formatCompactCoins(v)).join(" + ")],
          [t("总期望成本", "Total Cost"), formatCompactCoins(plan.totalCost)],
          [t("挂单价 (税后)", "Ask (After 2%)"), formatCompactCoins(netSale)]
        ])}<div class="mwi-lite-enh-pop-line mwi-lite-enh-pop-res"><span>${t("单次利润 / 工时费/h", "Profit / Hourly")}</span><b style="color:${singleProfit > 0 ? "#4ade80" : "#f87171"}">${fmtSigned(singleProfit)} / ${fmtSigned(hourlyProfit)}</b></div>`
      });
      popup.querySelector(".mwi-lite-enh-pop-close")?.addEventListener("click", (e) => {
        e.stopPropagation();
        closeEnhPopup();
      });
      document.body.appendChild(popup);
      dismiss.attach();
    };
    const recordAnchors = (listings) => {
      if (!Array.isArray(listings)) return;
      let changed = false;
      for (const l of listings) {
        if (!l || typeof l.id !== "number" || !l.createdTimestamp) continue;
        const ts = new Date(l.createdTimestamp).getTime();
        if (Number.isFinite(ts) && ts > 0 && !anchors.some((a) => a.id === l.id)) {
          anchors.push({ id: l.id, ts });
          changed = true;
        }
      }
      if (changed) {
        anchors.sort((a, b) => a.id - b.id);
        if (anchors.length > 250) anchors.splice(0, anchors.length - 250);
      }
    };
    const estimateTimestamp = (listingId) => {
      const now = Date.now();
      if (!anchors.length) return now - 36e5;
      if (anchors.length === 1) return Math.min(now, anchors[0].ts);
      const first = anchors[0];
      const last = anchors[anchors.length - 1];
      if (listingId >= first.id && listingId <= last.id) {
        for (let i = 0; i < anchors.length - 1; i++) {
          const a = anchors[i];
          const b = anchors[i + 1];
          if (listingId >= a.id && listingId <= b.id) {
            return b.id === a.id ? a.ts : Math.min(now, Math.round(a.ts + (listingId - a.id) / (b.id - a.id) * (b.ts - a.ts)));
          }
        }
      }
      let sx = 0, sy = 0, sxx = 0, sxy = 0;
      for (const pt of anchors) {
        sx += pt.id;
        sy += pt.ts;
        sxx += pt.id * pt.id;
        sxy += pt.id * pt.ts;
      }
      const denom = anchors.length * sxx - sx * sx;
      if (Math.abs(denom) < 1e-6) return Math.min(now, last.ts);
      const slope = Math.max(0, (anchors.length * sxy - sx * sy) / denom);
      return Math.min(now, Math.max(0, Math.round((sy - slope * sx) / anchors.length + slope * listingId)));
    };
    const handleOrderModal = (modal) => {
      if (!ctx || processedModals.has(modal)) return;
      const header = modal.querySelector('div[class*="MarketplacePanel_header"]');
      if (!header) return;
      processedModals.add(modal);
      const hdr = `${header.textContent || ""} ${header.getAttribute("script_translatedfrom") || ""}`.toLowerCase();
      const isBuy = hdr.includes("buy") || hdr.includes("购买");
      const isSell = hdr.includes("sell") || hdr.includes("出售");
      const defer = (ms, fn) => timers.push(window.setTimeout(() => {
        if (modal.isConnected && ctx) fn();
      }, ms));
      const bestPriceLabel = modal.querySelector('span[class*="MarketplacePanel_bestPrice"]');
      if (bestPriceLabel) {
        bestPriceLabel.click();
        defer(45, () => {
          const input = modal.querySelector('div[class*="MarketplacePanel_priceInputs"] input[type="number"]');
          const v = Number(input?.value);
          if (input && Number.isFinite(v) && v > 0 && (isBuy || isSell)) {
            setReactInputValue(input, ctx.marketStore.stepLegalPrice(v, isBuy ? 1 : -1));
          }
        });
      }
      if (isSell) {
        defer(55, () => {
          const maxBtn = Array.from(modal.querySelectorAll("button")).find((b) => /^(Max|All|最大|全部)$/.test((b.textContent || "").trim()));
          if (maxBtn && !maxBtn.disabled) maxBtn.click();
        });
      }
      defer(65, () => {
        if (modal.querySelector(`[${QUICK_MARK}]`)) return;
        const appendGroup = (rowSel, mark, specs) => {
          const row = modal.querySelector(rowSel);
          const input = row?.querySelector('input[type="number"]');
          if (!row || !input) return;
          const cls = `${row.querySelector("button")?.className || ""} mwi-px-btn mwi-lite-qops-btn`;
          row.appendChild(createEl("div", { [QUICK_MARK]: mark, "data-mwi-lite": "1", className: "mwi-lite-qops-group" }, ...specs.map(([text, run, title]) => makeClickBtn(cls, text, () => run(input), title ? { title } : void 0))));
        };
        const stepPrice = (inp, delta) => {
          const v = Number(inp.value) || 0;
          if (delta > 0 || v > 1) setReactInputValue(inp, ctx.marketStore.stepLegalPrice(v || 1, delta));
        };
        appendGroup('div[class*="MarketplacePanel_priceInputs"]', "price", [
          [ctx.i18n.t("N-1 压价", "Step -1"), (inp) => stepPrice(inp, -1), ctx.i18n.t("降低 1 个合法价格档位 (Ask-1)", "Decrease by 1 legal price tick")],
          [ctx.i18n.t("+1档", "Step +1"), (inp) => stepPrice(inp, 1), ctx.i18n.t("提高 1 个合法价格档位 (Bid+1)", "Increase by 1 legal price tick")]
        ]);
        appendGroup('div[class*="MarketplacePanel_quantityInputs"]', "qty", [
          ["÷2", (inp) => setReactInputValue(inp, Math.max(1, Math.floor((parseInt(inp.value, 10) || 1) / 2)))],
          ["×2", (inp) => setReactInputValue(inp, Math.max(1, (parseInt(inp.value, 10) || 1) * 2))]
        ]);
      });
    };
    const renderOrderBookInsights = () => {
      if (!ctx) return;
      const root = ctx.domScheduler.getActiveRouteElement();
      const current = root ? findCurrentMarketItem(root) : null;
      const ob = current ? ctx.marketStore.getOrderBook(current.itemHrid, current.level) : null;
      if (!root || !current || !ob) return;
      const btnContainer = root.querySelector('[class*="MarketplacePanel_newListingButtonsContainer"]');
      if (btnContainer) {
        let badgeWrap = btnContainer.nextElementSibling?.classList.contains("mwi-lite-queue-depth") ? btnContainer.nextElementSibling : null;
        if (!badgeWrap) {
          root.querySelectorAll(".mwi-lite-queue-depth").forEach((el) => el.remove());
          badgeWrap = createEl("div", { className: "mwi-lite-queue-depth", "data-mwi-lite": "1" });
          btnContainer.insertAdjacentElement("afterend", badgeWrap);
        }
        const askDepth = calcQueueDepth(ob.asks, estimateTimestamp);
        const bidDepth = calcQueueDepth(ob.bids, estimateTimestamp);
        badgeWrap.innerHTML = `<span class="ask">${ctx.i18n.t("卖1队列", "Ask Q")}: ${askDepth.est ? "~" : ""}${formatCompactCoins(askDepth.qty)}</span><span class="bid">${ctx.i18n.t("买1队列", "Bid Q")}: ${bidDepth.est ? "~" : ""}${formatCompactCoins(bidDepth.qty)}</span>`;
      }
      const obContainer = root.querySelector('[class*="MarketplacePanel_orderBooksContainer"]');
      if (!obContainer) return;
      const enhBundle = getCachedEnhPlan(current.itemHrid, current.level);
      const hasEnh = Boolean(current.level >= 1 && enhBundle?.plan);
      const knownIdToTs = /* @__PURE__ */ new Map();
      for (const l of ctx.gameData.getMarketListings()) {
        if (l?.id && l?.createdTimestamp) {
          const ts = new Date(l.createdTimestamp).getTime();
          if (Number.isFinite(ts) && ts > 0) knownIdToTs.set(l.id, ts);
        }
      }
      const nowMs = Date.now();
      const isZh = ctx.i18n.isZh();
      const t = ctx.i18n.t;
      obContainer.querySelectorAll("table").forEach((tbl, tblIdx) => {
        const listings = tblIdx === 0 ? ob.asks : tblIdx === 1 ? ob.bids : [];
        const showEnh = tblIdx === 0 && hasEnh;
        const theadRow = tbl.querySelector("thead tr");
        const tbody = tbl.querySelector("tbody");
        if (!theadRow || !tbody) return;
        tbl.querySelectorAll(".mwi-lite-age-tag").forEach((el) => el.remove());
        const mode = showEnh ? "enh-est-age" : "plain-est-age";
        if (theadRow.getAttribute("data-mwi-ob-mode") !== mode) {
          theadRow.querySelectorAll(".mwi-lite-ob-hdr").forEach((el) => el.remove());
          const cols = [
            ...showEnh ? [["mwi-lite-ob-enh", t("工时费/h", "Hourly")], ["mwi-lite-ob-enh", t("单次利润", "Profit")]] : [],
            ["mwi-lite-ob-est-hdr", t("估计创建时间", "Est. Age")],
            ["mwi-lite-ob-age", "~Age", t("挂单时间（基于挂单 ID 估算 / 己方为精确时间）", "Estimated listing timestamp")]
          ];
          theadRow.append(...cols.map(([c, text, title]) => createEl("th", { className: `mwi-lite-ob-hdr ${c}`, "data-mwi-lite": "1", textContent: text, title })));
          theadRow.setAttribute("data-mwi-ob-mode", mode);
        }
        const cellSpecs = showEnh ? ["mwi-lite-ob-hourly", "mwi-lite-ob-profit", "mwi-lite-ob-est-cell", "mwi-lite-ob-age-cell"] : ["mwi-lite-ob-est-cell", "mwi-lite-ob-age-cell"];
        let rowIdx = 0;
        for (let c = 0; c < tbody.children.length; c++) {
          const tr = tbody.children[c];
          if (tr.tagName !== "TR") continue;
          const listing = rowIdx < listings.length ? listings[rowIdx++] : null;
          if (tr.getAttribute("data-mwi-ob-row-mode") !== mode) {
            tr.querySelectorAll(".mwi-lite-ob-cell").forEach((el) => el.remove());
            tr.append(...cellSpecs.map((cls) => createEl("td", { className: `mwi-lite-ob-cell ${cls}`, "data-mwi-lite": "1" })));
            tr.setAttribute("data-mwi-ob-row-mode", mode);
          }
          const cells = tr.querySelectorAll(".mwi-lite-ob-cell");
          const tdHourly = showEnh ? cells[0] : null;
          const tdProfit = showEnh ? cells[1] : null;
          const tdEst = cells[showEnh ? 2 : 0] || null;
          const tdAge = cells[showEnh ? 3 : 1] || null;
          if (!listing?.listingId) {
            setCell(tdHourly, "");
            setCell(tdProfit, "");
            setCell(tdEst, "");
            setCell(tdAge, tr.textContent?.includes("...") || tr.textContent?.includes("·") ? "· · ·" : "", "#6b7280");
            continue;
          }
          if (showEnh && tdHourly && tdProfit && enhBundle?.plan) {
            const plan = enhBundle.plan;
            const askPrice = Number(listing.price) || 0;
            const singleProfit = askPrice * (1 - MARKET_TAX3) - plan.totalCost;
            const hourlyProfit = plan.totalTimeHours > 0 ? singleProfit / plan.totalTimeHours : 0;
            const color = singleProfit > 0 ? "#4ade80" : "#9ca3af";
            let btn = tdHourly.firstElementChild;
            if (!btn?.classList.contains("mwi-lite-ob-hourly-btn")) {
              tdHourly.appendChild(btn = createEl("button", { type: "button", className: "mwi-lite-ob-hourly-btn", "data-mwi-lite": "1" }));
            }
            setCell(btn, fmtSigned(hourlyProfit), color);
            btn.title = t("点击查看角色强化配装与期望成本明细", "Click for enhancing setup & cost details");
            btn.onclick = (e) => {
              e.stopPropagation();
              openEnhDetailsPopup(btn, current.itemHrid, current.level, askPrice, enhBundle.setup, plan);
            };
            setCell(tdProfit, fmtSigned(singleProfit), color);
          }
          const exactTs = knownIdToTs.get(listing.listingId);
          const ts = exactTs ?? (listing.createdTimestamp ? new Date(listing.createdTimestamp).getTime() : estimateTimestamp(listing.listingId));
          const ageMs = Math.max(0, nowMs - ts);
          setCell(tdEst, formatElapsedDuration(ageMs, isZh), getAgeGradientColor(ageMs));
          if (tdAge) {
            setCell(tdAge, formatAgeDateTime(ts), exactTs ? "#00ff00" : "#00e600");
            tdAge.style.fontWeight = exactTs ? "600" : "400";
            tdAge.title = exactTs ? t("你的挂单精确创建时间", "Your listing exact creation time") : t("~基于挂单 ID 推算的创建时间", "Estimated listing creation time");
          }
        }
      });
    };
    return {
      id: "market-quick-ops",
      nameZh: "市场快捷操作与排队估算",
      nameEn: "Market Quick Ops & Queue Depth",
      descriptionZh: "自动填竞争价、N-1 合法档位微调、Max/÷2/×2 快捷按钮、最优价队列深度与挂单账龄估算",
      descriptionEn: "Auto-fill best price, N-1 legal tick buttons, Max/÷2/×2 helpers, queue length & listing age",
      category: "market",
      defaultEnabled: true,
      routes: ["market"],
      domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          "market-quick-ops",
          `.mwi-lite-qops-group{display:inline-flex;gap:4px;margin-left:6px;align-items:center}
.mwi-lite-qops-btn{padding:2px 7px!important;font-size:11px!important;min-width:34px!important;border-radius:0!important}
.mwi-lite-queue-depth{display:flex;justify-content:space-between;gap:12px;font:11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;margin:3px 0 4px;padding:2px 6px;border:1px solid #2b3f7d;background:#0e1634;color:#cbd5e1}
.mwi-lite-queue-depth .ask{color:#fca5a5}.mwi-lite-queue-depth .bid{color:#86efac}
.mwi-estimated-age-header,.mwi-estimated-age-cell{display:none!important}
.mwi-lite-ob-hdr,.mwi-lite-ob-cell{white-space:nowrap;padding:4px 8px!important;text-align:center!important;font:11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums}
.mwi-lite-ob-hdr{color:var(--mwi-px-sub,#9dbbff)}.mwi-lite-ob-hourly-btn{background:none;border:none;padding:0;margin:0;font:inherit;text-decoration:underline;cursor:pointer}
#${ENH_POPUP_ID}{position:fixed;z-index:9800;width:318px;padding:10px 12px;font-size:11.5px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-hdr{display:flex;justify-content:space-between;align-items:center;font-weight:800;color:var(--mwi-px-gold,#fde047);text-shadow:1px 1px 0 #070b16;padding-bottom:5px;border-bottom:2px solid var(--mwi-px-border-inner,#4f6fc4);margin-bottom:6px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-close{padding:1px 6px;font-size:11.5px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-sec{margin:6px 0 2px;font-size:11px;font-weight:800;color:var(--mwi-px-sub,#9dbbff);border-top:1px dashed #2b3f7d;padding-top:4px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-line{display:flex;justify-content:space-between;gap:8px;padding:1.5px 0}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-gear{font-size:11px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
#${ENH_POPUP_ID} .mwi-lite-enh-pop-res{margin-top:4px;padding-top:4px;border-top:2px solid var(--mwi-px-border-inner,#4f6fc4)}`
        );
        recordAnchors(ctx.gameData.getMarketListings());
        let obRefreshTimer = null;
        const scheduleObRefresh = (invalidatePlan = true) => {
          if (invalidatePlan) invalidateEnhPlan();
          if (ctx?.domScheduler.getActiveRoute() !== "market" || obRefreshTimer !== null) return;
          obRefreshTimer = window.setTimeout(() => {
            obRefreshTimer = null;
            if (ctx?.domScheduler.getActiveRoute() !== "market") return;
            const obEl = ctx.domScheduler.getActiveRouteElement()?.querySelector('[class*="MarketplacePanel_orderBooksContainer"]');
            if (obEl && obEl.offsetParent !== null) ctx.domScheduler.scheduleRun(false);
          }, 80);
        };
        unsubs.push(
          ctx.gameData.on("character_initialized", () => {
            recordAnchors(ctx?.gameData.getMarketListings() || []);
            scheduleObRefresh(true);
          }),
          ctx.gameData.on("items_updated", (data) => {
            const hasEquip = Array.isArray(data?.endCharacterItems) ? data.endCharacterItems.some((it) => it?.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") : true;
            scheduleObRefresh(hasEquip);
          }),
          ...["skills_updated", "house_rooms_updated", "consumables_updated"].map((ev) => ctx.gameData.on(ev, () => scheduleObRefresh(true))),
          ctx.marketStore.onPriceUpdate(() => scheduleObRefresh(true)),
          ctx.wsBus.on("market_listings_updated", (data) => {
            recordAnchors(data?.endMarketListings || []);
            scheduleObRefresh(false);
          })
        );
        return () => {
          closeEnhPopup();
          unregStyle?.();
          unregStyle = null;
          runCleanups(unsubs);
          if (obRefreshTimer !== null) clearTimeout(obRefreshTimer);
          obRefreshTimer = null;
          timers.forEach((t) => clearTimeout(t));
          timers.length = 0;
          document.querySelectorAll(`[${QUICK_MARK}], .mwi-lite-queue-depth, .mwi-lite-age-tag, .mwi-lite-ob-hdr, .mwi-lite-ob-cell`).forEach((el) => el.remove());
          document.querySelectorAll("[data-mwi-ob-mode], [data-mwi-ob-row-mode]").forEach((el) => {
            el.removeAttribute("data-mwi-ob-mode");
            el.removeAttribute("data-mwi-ob-row-mode");
          });
          invalidateEnhPlan();
          ctx = null;
        };
      },
      onDom(doc, _route, dirty) {
        if (!dirty || dirty & DOM_SCOPE.MODAL) {
          const modals = doc.querySelectorAll('[class*="Modal_modalContainer"]');
          if (modals.length) modals.forEach(handleOrderModal);
        }
        if (!dirty || dirty & DOM_SCOPE.ROUTE) renderOrderBookInsights();
      }
    };
  }

  // src/features/market/market-shortcuts.ts
  var SHORTCUTS_STORAGE_KEY = "sunnyMwi_market_shortcuts_v1";
  var BAR_ID = "mwi-lite-market-shortcuts-bar";
  var JUMP_BAR_ID = "mwi-lite-enh-jump-bar";
  var PIN_BTN_ID = "mwi-lite-market-pin-btn";
  var SETTINGS_POPOVER_ID = "mwi-lite-market-shortcuts-popover";
  var ENH_LEVELS = [0, 5, 7, 8, 10, 12];
  var ITEM_HRID_RE2 = /^\/items\/[a-z0-9_]+$/;
  var itemKey = (item) => `${item.itemHrid}:${item.level === null ? "all" : item.level}`;
  function sanitizeList(raw, allowNullLevel) {
    if (!Array.isArray(raw)) return [];
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const entry of raw) {
      if (!entry || typeof entry !== "object") continue;
      const { itemHrid, level } = entry;
      if (typeof itemHrid !== "string" || !ITEM_HRID_RE2.test(itemHrid)) continue;
      if (level === null && !allowNullLevel) continue;
      if (level !== null && (typeof level !== "number" || !Number.isSafeInteger(level) || level < 0 || level > 20)) continue;
      const normalized = { itemHrid, level };
      const k = itemKey(normalized);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(normalized);
      }
    }
    return out;
  }
  function loadState() {
    try {
      const raw = window.localStorage.getItem(SHORTCUTS_STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw);
        const limit = typeof p?.limit === "number" && Number.isInteger(p.limit) && p.limit >= 1 && p.limit <= 50 ? p.limit : 10;
        return { limit, pinned: sanitizeList(p?.pinned, true), recent: sanitizeList(p?.recent, false).slice(0, 50) };
      }
    } catch {
    }
    return { limit: 10, pinned: [], recent: [] };
  }
  function saveState(state) {
    try {
      window.localStorage.setItem(SHORTCUTS_STORAGE_KEY, JSON.stringify(state));
    } catch {
    }
  }
  function createMarketShortcutsModule() {
    let ctx = null;
    let unregStyle = null;
    let state = loadState();
    let lastRenderSig = "";
    let settingsBtnRef = null;
    let popoverEl = null;
    const openItemAtLevel = (itemHrid, level) => {
      const core = ctx?.gameData.getReactGameCore() || ctx?.gameData.getReactGameCore(true);
      const fn = core?.handleGoToMarketplace || core?.goToMarketplace || core?.openMarketplace;
      if (typeof fn === "function") {
        fn.call(core, itemHrid, level);
        return true;
      }
      const panel = findVisibleMarketPanel(ctx);
      const host = panel ? findMarketplaceHost(panel) : null;
      if (host) {
        host.handleViewOrderBook(itemHrid, level);
        return true;
      }
      return false;
    };
    const openItemAllLevels = (itemHrid) => {
      const panel = findVisibleMarketPanel(ctx);
      const host = panel ? findMarketplaceHost(panel) : null;
      if (host) {
        host.handleViewItemSummary(itemHrid);
        return true;
      }
      return openItemAtLevel(itemHrid, 0);
    };
    const closeSettingsPopover = (refocus = false) => {
      popoverEl?.remove();
      popoverEl = null;
      if (settingsBtnRef) {
        settingsBtnRef.setAttribute("aria-expanded", "false");
        if (refocus) settingsBtnRef.focus();
      }
      dismiss.detach();
    };
    const dismiss = createOutsideDismiss(
      (t) => Boolean(popoverEl?.contains(t) || settingsBtnRef?.contains(t)),
      (fromEsc) => closeSettingsPopover(fromEsc),
      true
    );
    const openSettingsPopover = () => {
      if (!ctx) return;
      if (popoverEl) return closeSettingsPopover(true);
      const t = ctx.i18n.t;
      const limitInput = createEl("input", { type: "number", className: "mwi-px-input", min: "1", max: "50", step: "1", required: true, value: String(state.limit) });
      const form = createEl(
        "form",
        { id: SETTINGS_POPOVER_ID, className: "mwi-px-panel", "data-mwi-lite": "1", role: "dialog" },
        createEl("strong", { textContent: t("市场快捷栏设置", "Market Shortcut Settings") }),
        createEl("label", { className: "mwi-lite-ms-pop-row" }, createEl("span", { textContent: t("显示物品数量", "Items to display") }), limitInput),
        createEl("div", { className: "mwi-lite-ms-pop-hint", textContent: t("固定与最近共用此上限（1–50）。", "Pinned and recent share this limit (1–50).") }),
        createEl(
          "div",
          { className: "mwi-lite-ms-pop-actions" },
          makeClickBtn("mwi-px-btn", t("清空最近", "Clear Recent"), () => {
            state = { ...state, recent: [] };
            saveState(state);
            lastRenderSig = "";
            syncDom();
          }),
          makeClickBtn("mwi-px-btn", t("关闭", "Close"), () => closeSettingsPopover(true)),
          createEl("button", { type: "submit", className: "mwi-px-btn mwi-px-btn-green primary", textContent: t("应用", "Apply") })
        )
      );
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!limitInput.checkValidity()) return limitInput.reportValidity();
        state = { ...state, limit: Math.max(1, Math.min(50, Math.trunc(limitInput.valueAsNumber || 10))) };
        saveState(state);
        lastRenderSig = "";
        closeSettingsPopover(true);
        syncDom();
      });
      document.body.appendChild(form);
      popoverEl = form;
      settingsBtnRef?.setAttribute("aria-expanded", "true");
      dismiss.attach();
      if (settingsBtnRef) {
        const b = settingsBtnRef.getBoundingClientRect();
        const p = form.getBoundingClientRect();
        const vw = window.innerWidth || document.documentElement.clientWidth;
        const vh = window.innerHeight || document.documentElement.clientHeight;
        form.style.left = `${Math.max(8, Math.min(b.right - p.width, vw - p.width - 8))}px`;
        form.style.top = `${b.bottom + p.height + 8 <= vh - 8 ? b.bottom + 8 : Math.max(8, b.top - p.height - 8)}px`;
      }
      limitInput.focus();
    };
    const recordRecent = (item) => {
      if (item.level === null) return;
      const k = itemKey(item);
      if (state.recent[0] && itemKey(state.recent[0]) === k) return;
      state = { ...state, recent: [item, ...state.recent.filter((x) => itemKey(x) !== k)].slice(0, 50) };
      saveState(state);
    };
    const isPinned = (item) => state.pinned.some((x) => itemKey(x) === itemKey(item));
    const createShortcutButton = (item, kind, activeKey, spriteBase) => {
      const isActive = activeKey === itemKey(item);
      const title = `${kind === "pinned" ? ctx?.i18n.t("固定", "Pinned") : ctx?.i18n.t("最近查看", "Recently viewed")} · ${formatMarketItemLabel(ctx, item.itemHrid, item.level)}`;
      const badgeHtml = item.level === null || canEnhanceItem(ctx, item.itemHrid) ? `<span class="mwi-lite-ms-badge">${item.level === null ? ctx?.i18n.t("全", "All") || "All" : `+${item.level}`}</span>` : "";
      return makeClickBtn(
        `mwi-lite-ms-item ${kind === "pinned" ? "is-pinned" : "is-recent"}${isActive ? " is-active" : ""}`,
        "",
        (btn) => {
          if (btn.disabled) return;
          btn.disabled = true;
          closeSettingsPopover(false);
          try {
            if (item.level === null) openItemAllLevels(item.itemHrid);
            else openItemAtLevel(item.itemHrid, item.level);
          } finally {
            btn.disabled = false;
          }
        },
        { "aria-pressed": String(isActive), title, "aria-label": title, innerHTML: `${renderSpriteIcon(spriteBase, item.itemHrid, 24)}${badgeHtml}` }
      );
    };
    const syncDom = () => {
      if (!ctx) return;
      const panel = findVisibleMarketPanel(ctx);
      if (!panel) {
        closeSettingsPopover(false);
        removeByIds(BAR_ID, JUMP_BAR_ID, PIN_BTN_ID);
        lastRenderSig = "";
        return;
      }
      const { isSummary: isSummaryView, curItem } = readMarketDetailView(panel);
      const activeDesc = curItem ? { itemHrid: curItem.itemHrid, level: isSummaryView ? null : curItem.level } : null;
      const activeKey = activeDesc ? itemKey(activeDesc) : null;
      if (popoverEl && activeKey && !lastRenderSig.endsWith(`|${activeKey}`)) closeSettingsPopover(false);
      if (activeDesc && !isSummaryView) recordRecent(activeDesc);
      let bar = document.getElementById(BAR_ID);
      if (!bar) {
        settingsBtnRef = makeClickBtn("mwi-lite-ms-item mwi-lite-ms-gear", "⚙", openSettingsPopover, {
          title: ctx.i18n.t("市场快捷栏设置", "Market Shortcut Settings"),
          "aria-expanded": "false"
        });
        bar = createEl("div", { id: BAR_ID, "data-mwi-lite": "1", role: "toolbar" }, createEl("div", { className: "mwi-lite-ms-inner" }, createEl("div", { className: "mwi-lite-ms-scroll" }, createEl("div", { className: "mwi-lite-ms-items" })), settingsBtnRef));
      }
      if (!bar.isConnected || !panel.contains(bar)) {
        const titleEl = panel.querySelector('[class*="MarketplacePanel_title"]');
        const hostParent = titleEl?.parentElement || panel;
        hostParent.insertBefore(bar, titleEl?.nextElementSibling ?? hostParent.firstChild);
      }
      const pinnedShown = state.pinned.slice(0, state.limit);
      const pinnedSet = new Set(pinnedShown.map(itemKey));
      const recentShown = state.recent.filter((r) => !pinnedSet.has(itemKey(r))).slice(0, state.limit - pinnedShown.length);
      const sig = `${state.limit}|${pinnedShown.map(itemKey).join(",")}|${recentShown.map(itemKey).join(",")}|${activeKey || ""}`;
      if (sig !== lastRenderSig) {
        lastRenderSig = sig;
        const itemsHost = bar.querySelector(".mwi-lite-ms-items");
        if (itemsHost) {
          const spriteBase = resolveSpriteBase();
          const nodes = pinnedShown.map((p) => createShortcutButton(p, "pinned", activeKey, spriteBase));
          if (pinnedShown.length && recentShown.length) nodes.push(createEl("span", { className: "mwi-lite-ms-sep", role: "separator" }));
          for (const r of recentShown) nodes.push(createShortcutButton(r, "recent", activeKey, spriteBase));
          itemsHost.replaceChildren(...nodes);
        }
      }
      if (!curItem || !activeDesc) return removeByIds(JUMP_BAR_ID, PIN_BTN_ID);
      if (!curItem.el.style.position) curItem.el.style.position = "relative";
      curItem.el.classList.add("mwi-lite-current-item-host");
      let pinBtn = document.getElementById(PIN_BTN_ID);
      if (!pinBtn) pinBtn = createEl("button", { id: PIN_BTN_ID, type: "button", className: "mwi-px-btn", "data-mwi-lite": "1", textContent: "📌" });
      if (pinBtn.parentElement !== curItem.el) curItem.el.appendChild(pinBtn);
      const pinnedNow = isPinned(activeDesc);
      const descName = formatMarketItemLabel(ctx, activeDesc.itemHrid, activeDesc.level);
      pinBtn.classList.toggle("is-pinned", pinnedNow);
      pinBtn.classList.toggle("mwi-px-btn-gold", pinnedNow);
      pinBtn.setAttribute("aria-pressed", String(pinnedNow));
      pinBtn.title = pinnedNow ? ctx.i18n.t(`取消固定「${descName}」`, `Unpin ${descName}`) : ctx.i18n.t(`固定「${descName}」`, `Pin ${descName}`);
      pinBtn.onclick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const k = itemKey(activeDesc);
        state = { ...state, pinned: isPinned(activeDesc) ? state.pinned.filter((x) => itemKey(x) !== k) : [activeDesc, ...state.pinned] };
        saveState(state);
        lastRenderSig = "";
        syncDom();
      };
      if (!canEnhanceItem(ctx, curItem.itemHrid)) return removeByIds(JUMP_BAR_ID);
      let jumpBar = document.getElementById(JUMP_BAR_ID);
      if (!jumpBar) {
        jumpBar = createEl(
          "div",
          { id: JUMP_BAR_ID, "data-mwi-lite": "1" },
          ...ENH_LEVELS.map(
            (lv) => makeClickBtn("mwi-px-btn mwi-lite-enh-btn", String(lv), (btn) => {
              const hrid = jumpBar?.dataset.itemHrid;
              if (!hrid || btn.disabled) return;
              btn.disabled = true;
              try {
                openItemAtLevel(hrid, lv);
              } finally {
                btn.disabled = false;
              }
            }, { dataset: { level: String(lv) } })
          )
        );
      }
      if (jumpBar.parentElement !== curItem.el) curItem.el.appendChild(jumpBar);
      jumpBar.dataset.itemHrid = curItem.itemHrid;
      jumpBar.querySelectorAll(".mwi-lite-enh-btn").forEach((b) => {
        const lv = Number(b.dataset.level);
        const active = !isSummaryView && curItem.level === lv;
        b.classList.toggle("is-active", active);
        b.classList.toggle("mwi-px-btn-gold", active);
        b.title = ctx.i18n.t(`市场跳转到 +${lv}`, `Open market at +${lv}`);
      });
    };
    return {
      id: "market-shortcuts-nav",
      nameZh: "市场快捷导航与强化档位跳转",
      nameEn: "Market Shortcuts & Enhancement Jump Bar",
      descriptionZh: "市场顶部固定/最近物品快捷栏（兼容继承 Sunny 固定清单）及可强化装备 0/5/7/8/10/12 一键跳转",
      descriptionEn: "Top pinned/recent market shortcut bar (inherits Sunny pins) and 0/5/7/8/10/12 enhancement jump bar",
      category: "market",
      defaultEnabled: true,
      routes: ["market"],
      init(context) {
        ctx = context;
        state = loadState();
        unregStyle = ctx.addStyle(
          "market-shortcuts-nav",
          `#${BAR_ID}{display:flex;justify-content:center;align-items:center;width:100%;box-sizing:border-box;padding:8px;min-height:46px}
#${BAR_ID} .mwi-lite-ms-inner,#${BAR_ID} .mwi-lite-ms-items{display:flex;align-items:center;gap:8px}
#${BAR_ID} .mwi-lite-ms-inner{max-width:100%;min-width:0}#${BAR_ID} .mwi-lite-ms-scroll{overflow-x:auto;min-width:0;max-width:100%;scrollbar-width:thin;color-scheme:dark}
#${BAR_ID} .mwi-lite-ms-items{gap:5px;width:max-content;min-height:30px}#${BAR_ID} .mwi-lite-ms-sep{height:24px;width:1px;flex:0 0 1px;background:rgba(180,184,208,.4);margin:0 3px}
#${BAR_ID} .mwi-lite-ms-item{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex:0 0 30px;padding:2px;position:relative;border:1px solid var(--mwi-px-border,#9dbbff);background:var(--mwi-px-card-bg);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #293e7a;color:#f1f5f9;cursor:pointer;box-sizing:border-box}
#${BAR_ID} .mwi-lite-ms-item svg{display:block}#${BAR_ID} .mwi-lite-ms-item.is-pinned{border-color:var(--mwi-px-gold,#fde047);box-shadow:0 0 0 1px #070b16,inset 0 0 0 1px rgba(250,204,21,.45)}
#${BAR_ID} .mwi-lite-ms-item.is-active{background:var(--mwi-px-btn-bg);border-color:var(--mwi-px-border-bright,#d5e5ff)}
#${BAR_ID} .mwi-lite-ms-badge{position:absolute;top:0;left:1px;z-index:1;color:#fde047;font-size:11px;font-weight:800;line-height:13px;pointer-events:none;text-shadow:1px 1px 0 #070b16}
.mwi-lite-current-item-host{display:flex;align-items:center;justify-content:center;min-height:60px;position:relative}
#${JUMP_BAR_ID}{position:absolute;right:calc(100% + 6px);top:0;display:flex;align-items:center;gap:4px;z-index:8;white-space:nowrap}
#${JUMP_BAR_ID} .mwi-lite-enh-btn,#${PIN_BTN_ID}{width:28px;height:28px;min-width:28px;min-height:28px;padding:0;font-size:11.5px;font-weight:800}#${PIN_BTN_ID}{position:absolute;left:calc(100% + 4px);top:0;z-index:8}
#${SETTINGS_POPOVER_ID}{position:fixed;z-index:10002;width:240px;max-width:calc(100vw - 16px);display:flex;flex-direction:column;gap:10px;padding:12px;font-size:12px}
#${SETTINGS_POPOVER_ID} .mwi-lite-ms-pop-row{display:flex;align-items:center;justify-content:space-between;gap:8px}#${SETTINGS_POPOVER_ID} input[type="number"]{width:60px;padding:4px 5px}
#${SETTINGS_POPOVER_ID} .mwi-lite-ms-pop-hint{color:var(--mwi-px-sub,#9dbbff);line-height:1.45}#${SETTINGS_POPOVER_ID} .mwi-lite-ms-pop-actions{display:flex;justify-content:flex-end;gap:6px}
@media(max-width:760px){#${JUMP_BAR_ID}{gap:2px}#${JUMP_BAR_ID} .mwi-lite-enh-btn{width:22px;height:22px;min-width:22px;min-height:22px;font-size:11px}}`
        );
        return () => {
          closeSettingsPopover(false);
          unregStyle?.();
          unregStyle = null;
          lastRenderSig = "";
          settingsBtnRef = null;
          removeByIds(BAR_ID, JUMP_BAR_ID, PIN_BTN_ID);
          document.querySelectorAll(".mwi-lite-current-item-host").forEach((el) => el.classList.remove("mwi-lite-current-item-host"));
          ctx = null;
        };
      },
      onDom() {
        syncDom();
      }
    };
  }

  // src/features/market/volume-display.ts
  var PANEL_ID2 = "mwi-lite-volume-detail";
  var POS_KEY = "volume_panel_pos_v1";
  var COLS_KEY = "volume_panel_cols_v1";
  function fmtVolNum(num, digits) {
    if (!Number.isFinite(num) || num === 0) return "0";
    const abs = Math.abs(num);
    const f = (v) => {
      const k = Math.pow(10, digits);
      return (Math.round(v * k) / k).toFixed(digits).replace(/\.?0+$/, "");
    };
    if (abs < 1) return f(num);
    if (abs >= 1e9) return `${f(num / 1e9)}B`;
    if (abs >= 1e6) return `${f(num / 1e6)}M`;
    if (abs >= 1e3) return `${f(num / 1e3)}K`;
    return `${Math.floor(num)}`;
  }
  var showPrice = (n) => fmtVolNum(n, 3);
  var showNum = (n) => fmtVolNum(n, 2);
  var COLUMNS = [
    { id: "avgPrice", zh: "均价", en: "Avg", color: "#FFD700", val: (d) => showPrice(d.avgPrice) },
    { id: "medianPrice", zh: "中位", en: "Med", color: "#FFA500", val: (d) => showPrice(d.medianPrice) },
    { id: "volume", zh: "交易量", en: "Vol", color: "#87CEEB", val: (d) => showNum(d.volume) },
    { id: "buySell", zh: "买/卖", en: "B/S", color: "#90EE90", val: (d) => `${showNum(d.buyVolume)}/${showNum(d.sellVolume)}` },
    { id: "minMax", zh: "min/max", en: "min/max", color: "#FFFF00", val: (d) => `${showPrice(d.minPrice)}/${showPrice(d.maxPrice)}` }
  ];
  var DEFAULT_COLUMNS = ["volume", "buySell", "minMax"];
  function createVolumeDisplayModule() {
    let ctx = null;
    let unregStyle = null;
    let lastItemKey = "";
    let lastStats = null;
    let requestSerial = 0;
    let menuOpen = false;
    const closeMenu = () => {
      menuOpen = false;
      const menu = document.querySelector(`#${PANEL_ID2} .mwi-lite-vol-menu`);
      if (menu) menu.style.display = "none";
      dismiss.detach();
    };
    const dismiss = createOutsideDismiss(
      (t) => {
        const panel = document.getElementById(PANEL_ID2);
        return Boolean(panel?.querySelector(".mwi-lite-vol-menu")?.contains(t) || panel?.querySelector(".mwi-lite-vol-gear")?.contains(t));
      },
      closeMenu
    );
    const getVisibleCols = () => {
      const saved = ctx?.storage.get(COLS_KEY, DEFAULT_COLUMNS);
      const valid = new Set(Array.isArray(saved) && saved.length > 0 ? saved.filter((id) => COLUMNS.some((c) => c.id === id)) : DEFAULT_COLUMNS);
      const cols = COLUMNS.filter((c) => valid.has(c.id));
      return cols.length > 0 ? cols : COLUMNS.filter((c) => DEFAULT_COLUMNS.includes(c.id));
    };
    const renderMenu = (menu) => {
      if (!ctx) return;
      const selected = new Set(getVisibleCols().map((c) => c.id));
      menu.replaceChildren(
        ...COLUMNS.map((col) => {
          const cb = createEl("input", { type: "checkbox", value: col.id });
          cb.checked = selected.has(col.id);
          cb.addEventListener("change", (e) => {
            e.stopPropagation();
            const checked = Array.from(menu.querySelectorAll('input[type="checkbox"]:checked')).map((i) => i.value);
            if (!checked.length) {
              cb.checked = true;
              return;
            }
            ctx?.storage.set(COLS_KEY, checked);
            const panel = document.getElementById(PANEL_ID2);
            if (panel) renderStats(panel, lastStats);
          });
          return createEl("label", { className: "mwi-lite-vol-opt" }, cb, createEl("span", { textContent: ctx.i18n.t(col.zh, col.en) }));
        })
      );
    };
    const ensurePanel = (parent) => {
      let panel = document.getElementById(PANEL_ID2);
      if (!panel) {
        const stop = (e) => e.stopPropagation();
        const menu = createEl("div", { className: "mwi-px-card mwi-lite-vol-menu", "data-mwi-lite": "1", style: "display:none" });
        for (const evt of ["pointerdown", "mousedown", "click", "dblclick"]) menu.addEventListener(evt, stop);
        const gear = createEl("button", {
          type: "button",
          className: "mwi-lite-vol-gear",
          textContent: "⚙",
          title: ctx?.i18n.t("设置显示列", "Configure columns") || "Columns",
          onPointerdown: stop,
          onClick: (e) => {
            e.stopPropagation();
            if (menuOpen) return closeMenu();
            renderMenu(menu);
            menu.style.display = "block";
            menuOpen = true;
            dismiss.attach();
          }
        });
        panel = createEl("div", { id: PANEL_ID2, className: "mwi-px-panel", "data-mwi-lite": "1" }, createEl("div", { className: "mwi-lite-vol-content" }), gear, menu);
        const savedPos = ctx?.storage.get(POS_KEY, null);
        const drag = { on: false, sx: 0, sy: 0, bx: savedPos && Number.isFinite(savedPos.x) ? savedPos.x : 0, by: savedPos && Number.isFinite(savedPos.y) ? savedPos.y : 0 };
        if (drag.bx || drag.by) panel.style.transform = `translate(${drag.bx}px, ${drag.by}px)`;
        const resetPos = () => {
          drag.bx = 0;
          drag.by = 0;
          panel.style.transform = "";
          ctx?.storage.del(POS_KEY);
        };
        const isCtrl = (e) => Boolean(e.target?.closest("button, label, input, .mwi-lite-vol-menu"));
        panel.addEventListener("pointerdown", (e) => {
          if (isCtrl(e)) return;
          drag.on = true;
          drag.sx = e.clientX;
          drag.sy = e.clientY;
          panel.setPointerCapture?.(e.pointerId);
        });
        panel.addEventListener("pointermove", (e) => {
          if (drag.on) panel.style.transform = `translate(${drag.bx + e.clientX - drag.sx}px, ${drag.by + e.clientY - drag.sy}px)`;
        });
        panel.addEventListener("pointerup", (e) => {
          if (!drag.on) return;
          drag.on = false;
          drag.bx += e.clientX - drag.sx;
          drag.by += e.clientY - drag.sy;
          if (Math.abs(drag.bx) < 12 && Math.abs(drag.by) < 12) resetPos();
          else ctx?.storage.set(POS_KEY, { x: Math.round(drag.bx), y: Math.round(drag.by) });
        });
        panel.addEventListener("dblclick", (e) => {
          if (!isCtrl(e)) resetPos();
        });
      }
      if (panel.parentElement !== parent) {
        parent.style.position = "relative";
        parent.style.zIndex = "30";
        parent.appendChild(panel);
      }
      return panel;
    };
    const renderStats = (panel, stats) => {
      const content = panel.querySelector(".mwi-lite-vol-content");
      if (!ctx || !content) return;
      if (!stats || stats.d1.volume === 0 && stats.d3.volume === 0 && stats.d5.volume === 0) {
        content.innerHTML = `<span class="mwi-lite-vol-status">${ctx.i18n.t("无交易记录", "No trade data")}</span>`;
        return;
      }
      const cols = getVisibleCols();
      const head = cols.map((c) => `<th>${ctx.i18n.t(c.zh, c.en)}</th>`).join("");
      const windows = [["1d", "#FF6B6B", stats.d1], ["3d", "#4ECDC4", stats.d3], ["5d", "#95E1D3", stats.d5]];
      const body = windows.map(([lbl, color, d]) => `<tr><td class="mwi-lite-vol-day" style="color:${color}">${lbl}</td>${cols.map((c) => `<td style="color:${c.color}">${c.val(d)}</td>`).join("")}</tr>`).join("");
      content.innerHTML = `<table class="mwi-lite-vol-tbl"><thead><tr><th class="mwi-lite-vol-corner"></th>${head}</tr></thead><tbody>${body}</tbody></table>`;
    };
    const syncDom = () => {
      if (!ctx) return;
      const target = findCurrentMarketItem(ctx.domScheduler.getActiveRouteElement() || document);
      if (!target) {
        closeMenu();
        removeByIds(PANEL_ID2);
        lastItemKey = "";
        lastStats = null;
        return;
      }
      const itemKey2 = `${target.itemHrid}:${target.level}`;
      const existing = document.getElementById(PANEL_ID2);
      if (itemKey2 === lastItemKey && existing?.isConnected && existing.parentElement === target.el) return;
      lastItemKey = itemKey2;
      lastStats = null;
      closeMenu();
      const panel = ensurePanel(target.el);
      const content = panel.querySelector(".mwi-lite-vol-content");
      if (content) content.innerHTML = `<span class="mwi-lite-vol-status">${ctx.i18n.t("正在加载...", "Loading...")}</span>`;
      const serial = ++requestSerial;
      void ctx.marketStore.getVolumeStats(target.itemHrid, target.level).then((stats) => {
        if (serial !== requestSerial || !panel.isConnected) return;
        lastStats = stats;
        renderStats(panel, stats);
      });
    };
    return {
      id: "market-volume-display",
      nameZh: "市场交易量与均价",
      nameEn: "Market Volume & Avg Price",
      descriptionZh: "经典紧凑交易量面板：1d/3d/5d 交易量、买卖量、min/max 及可配置均价/中位列",
      descriptionEn: "Classic compact market volume widget with 1d/3d/5d volume, B/S, min/max, and column selector",
      category: "market",
      defaultEnabled: true,
      routes: ["market"],
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          "market-volume-display",
          `#${PANEL_ID2}{position:absolute;left:calc(100% + 42px);bottom:0;z-index:40;padding:6px 10px;border-color:var(--mwi-px-border,#9dbbff);box-shadow:var(--mwi-px-shadow-card);font-size:12.5px;line-height:1.35;cursor:grab;user-select:none;white-space:nowrap}
#${PANEL_ID2} .mwi-lite-vol-gear{position:absolute;top:4px;left:6px;background:none;border:none;color:var(--mwi-px-sub,#9dbbff);cursor:pointer;font-size:13px;padding:1px 2px;line-height:1}#${PANEL_ID2} .mwi-lite-vol-gear:hover{color:#fff}
#${PANEL_ID2} .mwi-lite-vol-status{display:block;color:var(--mwi-px-sub,#9dbbff);font-size:11px;padding:18px 8px 4px 18px}#${PANEL_ID2} .mwi-lite-vol-tbl{border-collapse:collapse;font-size:12.5px}
#${PANEL_ID2} .mwi-lite-vol-tbl th{color:var(--mwi-px-sub,#9dbbff);font-size:11px;font-weight:700;text-align:center;border-bottom:1px solid #293e7a;padding:0 6px 3px}#${PANEL_ID2} .mwi-lite-vol-tbl td{text-align:center;padding:1px 6px}
#${PANEL_ID2} .mwi-lite-vol-tbl th:nth-child(2),#${PANEL_ID2} .mwi-lite-vol-tbl td:nth-child(2){padding-left:0}#${PANEL_ID2} .mwi-lite-vol-tbl th:last-child,#${PANEL_ID2} .mwi-lite-vol-tbl td:last-child{padding-right:0}
#${PANEL_ID2} .mwi-lite-vol-corner{width:24px;min-width:24px;padding:0 0 3px!important}#${PANEL_ID2} .mwi-lite-vol-day{padding:1px 8px 1px 0!important;text-align:left!important;font-weight:800;color:var(--mwi-px-gold,#fde047)}
#${PANEL_ID2} .mwi-lite-vol-menu{position:absolute;top:26px;left:2px;z-index:10001;min-width:122px;padding:6px 8px;border-color:var(--mwi-px-border-bright,#d5e5ff);color:#f1f5f9;font-size:11.5px;line-height:1.35;text-align:left;cursor:default}
#${PANEL_ID2} .mwi-lite-vol-opt{display:flex;align-items:center;gap:6px;min-height:22px;white-space:nowrap;cursor:pointer}#${PANEL_ID2} .mwi-lite-vol-opt input{margin:0;accent-color:#4ade80}`
        );
        return () => {
          requestSerial++;
          closeMenu();
          unregStyle?.();
          unregStyle = null;
          removeByIds(PANEL_ID2);
          lastItemKey = "";
          lastStats = null;
          ctx = null;
        };
      },
      onDom() {
        syncDom();
      }
    };
  }

  // src/features/market/index.ts
  var marketModules = [
    createMarketShortcutsModule(),
    createMarketListNavModule(),
    createMagicSortModule(),
    createVolumeDisplayModule(),
    createMarketQuickOpsModule(),
    createTooltipEvModule(),
    createNetworthModule(),
    createGuildShopRankModule()
  ];

  // src/features/planner/material-limit.ts
  var COIN_HRID = "/items/coin";
  var UNLIMITED = Object.freeze({ isInfinite: true, max: Infinity, bottleneckHrid: "" });
  function parseItemHash(hash) {
    if (typeof hash !== "string" || !hash) return null;
    const parts = hash.split("::");
    const itemHrid = parts.find((p) => p.startsWith("/items/"));
    if (!itemHrid) return null;
    const enh = Number(parts[parts.length - 1]);
    return { itemHrid, enhancementLevel: Number.isFinite(enh) && enh >= 0 ? Math.floor(enh) : 0 };
  }
  function computeDrinkConcentrationScale(clientData, characterItems, loadout, characterTalismans) {
    const itemDetailMap = clientData?.itemDetailMap || {};
    const multTable = clientData?.enhancementLevelTotalBonusMultiplierTable || [];
    const beltPowerOf = (hrid, enh) => {
      const eq = itemDetailMap[hrid]?.equipmentDetail;
      if (!eq) return 0;
      const mult = multTable[enh] || 0;
      return (typeof eq.combatStats?.talismanPower === "number" ? eq.combatStats.talismanPower : 0) + (typeof eq.combatEnhancementBonuses?.talismanPower === "number" ? eq.combatEnhancementBonuses.talismanPower * mult : 0) + (typeof eq.noncombatStats?.talismanPower === "number" ? eq.noncombatStats.talismanPower : 0) + (typeof eq.noncombatEnhancementBonuses?.talismanPower === "number" ? eq.noncombatEnhancementBonuses.talismanPower * mult : 0);
    };
    const beltSlotsOf = (hrid) => {
      const eq = itemDetailMap[hrid]?.equipmentDetail;
      if (!eq) return null;
      const s = (typeof eq.talismanSlots === "number" && Number.isFinite(eq.talismanSlots) ? eq.talismanSlots : null) ?? (typeof eq.noncombatStats?.talismanSlots === "number" && Number.isFinite(eq.noncombatStats.talismanSlots) ? eq.noncombatStats.talismanSlots : null) ?? (typeof eq.combatStats?.talismanSlots === "number" && Number.isFinite(eq.combatStats.talismanSlots) ? eq.combatStats.talismanSlots : null);
      return s !== null && s > 0 ? Math.trunc(s) : null;
    };
    const statOf = (hrid, enh) => {
      const detail = itemDetailMap[hrid];
      const eq = detail?.equipmentDetail;
      const td = detail?.talismanDetail;
      const mult = multTable[enh] || 0;
      let dc = 0;
      if (eq?.noncombatStats || eq?.noncombatEnhancementBonuses) {
        dc += (eq.noncombatStats?.drinkConcentration || 0) + (eq.noncombatEnhancementBonuses?.drinkConcentration || 0) * mult;
      } else if (td?.noncombatStats || td?.noncombatEnhancementBonuses) {
        dc += (td.noncombatStats?.drinkConcentration || 0) + (td.noncombatEnhancementBonuses?.drinkConcentration || 0) * mult;
      }
      const buffs = Array.isArray(td?.buffs) ? td.buffs : Array.isArray(eq?.buffs) ? eq.buffs : null;
      if (buffs) {
        for (const b of buffs) {
          if (b?.typeHrid === "/buff_types/drink_concentration") dc += (Number(b.flatBoost) || 0) + (Number(b.ratioBoost) || 0);
        }
      }
      return dc;
    };
    const isTalismanItem = (hrid, loc) => itemDetailMap[hrid]?.equipmentDetail?.type === "/equipment_types/talisman" || Boolean(itemDetailMap[hrid]?.talismanDetail) || typeof loc === "string" && loc.includes("talisman");
    let conc = 0;
    let beltPower = 0;
    if (loadout && typeof loadout === "object" && (loadout.wearableMap && typeof loadout.wearableMap === "object" || loadout.talismanIdMap && typeof loadout.talismanIdMap === "object")) {
      let hasItem = false;
      let beltSlots = null;
      const wearableTalismans = [];
      if (loadout.wearableMap && typeof loadout.wearableMap === "object") {
        for (const raw of Object.values(loadout.wearableMap)) {
          const p = parseItemHash(raw);
          if (!p) continue;
          hasItem = true;
          beltPower += beltPowerOf(p.itemHrid, p.enhancementLevel);
          const s = beltSlotsOf(p.itemHrid);
          if (s !== null) beltSlots = (beltSlots ?? 0) + s;
          if (isTalismanItem(p.itemHrid)) wearableTalismans.push(p);
          else conc += statOf(p.itemHrid, p.enhancementLevel);
        }
      }
      const slottedTalismans = resolveLoadoutTalismansById(loadout, characterTalismans, beltSlots);
      if (slottedTalismans.length) {
        hasItem = true;
        const { stats } = resolveTalismanModifierStats(slottedTalismans, beltPower, clientData);
        conc += stats.drinkConcentration || 0;
      }
      const extraRaw = loadout.talismanMap && typeof loadout.talismanMap === "object" ? Object.values(loadout.talismanMap) : loadout.talismanItemHashMap && typeof loadout.talismanItemHashMap === "object" ? Object.values(loadout.talismanItemHashMap) : Array.isArray(loadout.talismans) ? loadout.talismans : Array.isArray(loadout.talismanItemHrids) ? loadout.talismanItemHrids : [];
      const talScale2 = 1 + Math.max(0, beltPower);
      for (const t of wearableTalismans) conc += statOf(t.itemHrid, t.enhancementLevel) * talScale2;
      for (const raw of extraRaw) {
        const p = typeof raw === "string" ? parseItemHash(raw) : raw && typeof raw === "object" && typeof raw.itemHash === "string" ? parseItemHash(raw.itemHash) : raw && typeof raw === "object" && typeof raw.itemHrid === "string" ? { itemHrid: raw.itemHrid, enhancementLevel: Math.max(0, Math.floor(Number(raw.enhancementLevel) || 0)) } : null;
        if (p) {
          hasItem = true;
          conc += statOf(p.itemHrid, p.enhancementLevel) * talScale2;
        }
      }
      if (hasItem) return 1 + Math.max(0, conc);
    }
    const equippedTalismans = [];
    for (const it of characterItems) {
      if (it?.itemHrid && it.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") {
        const enh = it.enhancementLevel || 0;
        beltPower += beltPowerOf(it.itemHrid, enh);
        if (isTalismanItem(it.itemHrid, it.itemLocationHrid)) equippedTalismans.push({ itemHrid: it.itemHrid, enhancementLevel: enh });
        else conc += statOf(it.itemHrid, enh);
      }
    }
    const liveEquipped = normalizeTalismanCollection(characterTalismans).filter(isTalismanEquipped);
    if (liveEquipped.length) {
      const activeBelt = computeActiveBeltInfo(characterItems, clientData);
      const maxSlots = activeBelt.talismanSlots > 0 ? activeBelt.talismanSlots : null;
      const activeLive = maxSlots !== null ? liveEquipped.filter((t) => typeof t.slotIndex !== "number" || t.slotIndex > 0 && t.slotIndex <= maxSlots).slice(0, maxSlots) : liveEquipped;
      const effectivePower = beltPower > 0 ? beltPower : activeBelt.talismanPower;
      const { stats } = resolveTalismanModifierStats(activeLive, effectivePower, clientData);
      conc += stats.drinkConcentration || 0;
    }
    const talScale = 1 + Math.max(0, beltPower);
    for (const t of equippedTalismans) conc += statOf(t.itemHrid, t.enhancementLevel) * talScale;
    return 1 + Math.max(0, conc);
  }
  function resolveActionDrinks(actionType, loadout, drinkSlotsMap) {
    if (loadout?.actionTypeHrid && Array.isArray(loadout.drinkItemHrids)) {
      return loadout.drinkItemHrids.filter((h) => typeof h === "string" && h.length > 0);
    }
    return (drinkSlotsMap.get(actionType) || []).map((d) => d?.itemHrid).filter(Boolean);
  }
  function sumArtisanBuffs(buffs) {
    if (!Array.isArray(buffs)) return 0;
    let total = 0;
    for (const b of buffs) if (b?.typeHrid === "/buff_types/artisan") total += (Number(b.flatBoost) || 0) + (Number(b.ratioBoost) || 0);
    return total;
  }
  function computeArtisanSaving(drinkHrids, clientData, characterItems, loadout, activeConsumableBuffs, characterTalismans) {
    const itemDetailMap = clientData?.itemDetailMap || {};
    let artisan = 0;
    for (const hrid of drinkHrids) artisan += sumArtisanBuffs(itemDetailMap[hrid]?.consumableDetail?.buffs);
    if (artisan > 0) return Math.min(0.99, artisan * computeDrinkConcentrationScale(clientData, characterItems, loadout, characterTalismans));
    if (!loadout?.actionTypeHrid) {
      const active = sumArtisanBuffs(activeConsumableBuffs);
      if (active > 0) return Math.min(0.99, active);
    }
    return 0;
  }
  function buildInventory(characterItems) {
    const byKey = /* @__PURE__ */ new Map(), byHash = /* @__PURE__ */ new Map();
    for (const it of characterItems) {
      if (!it?.itemHrid || !it.count || it.count <= 0) continue;
      if (it.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") continue;
      const enhancementLevel = it.enhancementLevel || 0;
      const key = `${it.itemHrid}::${enhancementLevel}`;
      byKey.set(key, (byKey.get(key) || 0) + it.count);
      if (typeof it.hash === "string" && it.hash) byHash.set(it.hash, { itemHrid: it.itemHrid, enhancementLevel, count: it.count, hash: it.hash });
    }
    return { byKey, byHash };
  }
  function resolveStack(inv, hash) {
    if (typeof hash !== "string" || !hash) return null;
    const direct = inv.byHash.get(hash);
    if (direct) return direct;
    const parsed = parseItemHash(hash);
    if (!parsed) return null;
    const count = inv.byKey.get(`${parsed.itemHrid}::${parsed.enhancementLevel}`) || 0;
    return count > 0 ? { ...parsed, count, hash } : null;
  }
  function getAlchemyCoinCost(actionHrid, itemLevel, sellPrice) {
    if (actionHrid === "/actions/alchemy/decompose" || actionHrid === "/actions/alchemy/unrefine") return Math.floor(5 * (10 + (itemLevel || 0)));
    if (actionHrid === "/actions/alchemy/transmute") {
      const fifth = (sellPrice || 0) / 5;
      return fifth > 50 ? Math.floor(fifth) : 50;
    }
    return 0;
  }
  function computeMaterialLimit(input) {
    const { actionDetail, clientData, characterItems, drinkSlotsMap, loadout, actionInstance, activeConsumableBuffs, characterTalismans } = input;
    if (!actionDetail) return UNLIMITED;
    const itemDetailMap = clientData?.itemDetailMap || {};
    const actionFunc = actionDetail.function || "";
    const isAlchemy = actionFunc === "/action_functions/alchemy";
    const isEnhancing = actionFunc === "/action_functions/enhancing";
    if ((isAlchemy || isEnhancing) && !actionInstance) return UNLIMITED;
    const inv = buildInventory(characterItems);
    let limit = Infinity, bottleneckHrid = "";
    const cap = (value, hrid) => {
      if (value < limit) {
        limit = value;
        bottleneckHrid = hrid;
      }
    };
    const upgradeHrid = typeof actionDetail.upgradeItemHrid === "string" ? actionDetail.upgradeItemHrid : "";
    if (upgradeHrid) {
      cap(actionInstance?.primaryItemHash ? resolveStack(inv, actionInstance.primaryItemHash)?.count || 0 : inv.byKey.get(`${upgradeHrid}::0`) || 0, upgradeHrid);
    }
    const costs = [];
    if (actionFunc === "/action_functions/production") {
      for (const inp of Array.isArray(actionDetail.inputItems) ? actionDetail.inputItems : []) {
        if (inp?.itemHrid) costs.push({ itemHrid: inp.itemHrid, enhancementLevel: 0, count: Number(inp.count) || 0 });
      }
    } else if (isAlchemy) {
      const item = resolveStack(inv, actionInstance.primaryItemHash);
      if (!item) return { isInfinite: false, max: 0, bottleneckHrid: parseItemHash(actionInstance.primaryItemHash)?.itemHrid || "" };
      const detail = itemDetailMap[item.itemHrid] || {};
      const bulk = Number(detail.alchemyDetail?.bulkMultiplier) || 1;
      cap(Math.floor(item.count / bulk) || 0, item.itemHrid);
      const cat = resolveStack(inv, actionInstance.secondaryItemHash);
      if (cat) cap(cat.hash === item.hash ? Math.floor(item.count / (bulk + 1)) : cat.count || 0, cat.hash === item.hash ? item.itemHrid : cat.itemHrid);
      costs.push({ itemHrid: item.itemHrid, enhancementLevel: item.enhancementLevel, count: bulk });
      const coin = getAlchemyCoinCost(actionDetail.hrid || "", Number(detail.itemLevel) || 0, Number(detail.sellPrice) || 0);
      if (coin) costs.push({ itemHrid: COIN_HRID, enhancementLevel: 0, count: coin * bulk });
    } else if (isEnhancing) {
      if ((Number(actionInstance.enhancingMaxLevel) || 0) > 0) return UNLIMITED;
      const item = resolveStack(inv, actionInstance.primaryItemHash);
      if (!item) return { isInfinite: false, max: 0, bottleneckHrid: parseItemHash(actionInstance.primaryItemHash)?.itemHrid || "" };
      for (const c of itemDetailMap[item.itemHrid]?.enhancementCosts || []) {
        if (c?.itemHrid) costs.push({ itemHrid: c.itemHrid, enhancementLevel: c.enhancementLevel || 0, count: Number(c.count) || 0 });
      }
    }
    if (costs.length) {
      const artisan = isAlchemy || isEnhancing ? 0 : computeArtisanSaving(resolveActionDrinks(actionDetail.type || "", loadout, drinkSlotsMap), clientData, characterItems, loadout, activeConsumableBuffs, characterTalismans);
      for (const c of costs) {
        const need = (1 - artisan) * c.count;
        if (need > 0) cap(Math.floor((inv.byKey.get(`${c.itemHrid}::${c.enhancementLevel}`) || 0) / need), c.itemHrid);
      }
    }
    return Number.isFinite(limit) ? { isInfinite: false, max: Math.max(0, limit), bottleneckHrid } : UNLIMITED;
  }
  function computeProductionMaterialRequirements(input, targetCount) {
    if (!Number.isInteger(targetCount) || targetCount <= 0) return { targetCount: 0, artisanSaving: 0, items: [] };
    const { actionDetail, clientData, characterItems, drinkSlotsMap, loadout, upgradeItemHash, activeConsumableBuffs, characterTalismans } = input;
    if (!actionDetail || actionDetail.function !== "/action_functions/production") return { targetCount, artisanSaving: 0, items: [] };
    const upgradeHrid = typeof actionDetail.upgradeItemHrid === "string" ? actionDetail.upgradeItemHrid : "";
    const inputItems = Array.isArray(actionDetail.inputItems) ? actionDetail.inputItems : [];
    if (!upgradeHrid && !inputItems.length) return { targetCount, artisanSaving: 0, items: [] };
    const inv = buildInventory(characterItems);
    const artisanSaving = computeArtisanSaving(resolveActionDrinks(actionDetail.type || "", loadout, drinkSlotsMap), clientData, characterItems, loadout, activeConsumableBuffs, characterTalismans);
    const items = [];
    if (upgradeHrid) {
      const selected = resolveStack(inv, upgradeItemHash);
      const enhancementLevel = selected?.enhancementLevel ?? parseItemHash(upgradeItemHash)?.enhancementLevel ?? 0;
      const available = upgradeItemHash ? selected?.count || 0 : inv.byKey.get(`${upgradeHrid}::0`) || 0;
      items.push({ itemHrid: upgradeHrid, enhancementLevel, isUpgradeItem: true, perAction: 1, required: targetCount, available, missing: Math.max(0, targetCount - available) });
    }
    for (const inp of inputItems) {
      const itemHrid = inp?.itemHrid, baseCount = Number(inp?.count) || 0;
      if (!itemHrid || !(baseCount > 0)) continue;
      const perAction = (1 - artisanSaving) * baseCount;
      const required = Math.max(0, Math.ceil(perAction * targetCount - 1e-9));
      const available = inv.byKey.get(`${itemHrid}::0`) || 0;
      items.push({ itemHrid, enhancementLevel: 0, isUpgradeItem: false, perAction, required, available, missing: Math.max(0, required - available) });
    }
    return { targetCount, artisanSaving, items };
  }

  // src/features/planner/action-time-math.ts
  var EFFICIENCY_FUNCS = /* @__PURE__ */ new Set(["/action_functions/gathering", "/action_functions/production", "/action_functions/alchemy"]);
  var ZERO_ESTIMATE = {
    perAttemptSec: 0,
    effectiveSecPerCount: 0,
    actionSpeed: 0,
    taskActionSpeed: 0,
    efficiency: 0,
    remainingActions: 0,
    totalSec: 0,
    isInfinite: false,
    materialLimited: false,
    baseExperience: 0,
    actionExperience: 0,
    experienceMultiplier: 1,
    xpPerAction: 0,
    xpPerHour: 0,
    processingChance: 0
  };
  function computeExperienceMultiplier(baseExperience, actionExperience) {
    const base = Number.isFinite(baseExperience) ? Math.max(0, baseExperience) : 0;
    const actionExp = Number.isFinite(actionExperience) ? Math.max(0, actionExperience) : 0;
    return (1 + base) * (1 + actionExp);
  }
  function readBuffValueFromItem(clientData, itemHrid, buffTypeHrid) {
    if (!clientData || !itemHrid || !buffTypeHrid) return 0;
    const detail = clientData?.itemDetailMap?.[itemHrid];
    if (!detail) return 0;
    const buffLists = [
      detail.consumableDetail?.buffs,
      detail.equipmentDetail?.buffs,
      detail.talismanDetail?.buffs,
      detail.buffs
    ];
    let total = 0;
    for (const list of buffLists) {
      if (!Array.isArray(list)) continue;
      for (let i = 0; i < list.length; i++) {
        const b = list[i];
        if (b?.typeHrid !== buffTypeHrid) continue;
        total += (typeof b.flatBoost === "number" ? b.flatBoost : 0) + (typeof b.ratioBoost === "number" ? b.ratioBoost : 0);
      }
    }
    return total;
  }
  function getItemLevelFromHash(itemHash, characterItems, itemDetailMap) {
    if (typeof itemHash !== "string" || !itemHash) return null;
    const hrid = characterItems.find((it) => it?.hash === itemHash && it.itemHrid)?.itemHrid || parseItemHash(itemHash)?.itemHrid;
    const lvl = hrid ? itemDetailMap[hrid]?.itemLevel : void 0;
    return typeof lvl === "number" ? lvl : null;
  }
  function accumulateBuffList(buffs, skillLevelBuffHrid, acc, scale = 1, skillExpBuffHrid = "", extraOut) {
    if (!Array.isArray(buffs)) return;
    for (let i = 0; i < buffs.length; i++) {
      const b = buffs[i];
      if (!b?.typeHrid) continue;
      const flat = (typeof b.flatBoost === "number" ? b.flatBoost : 0) * scale;
      const ratio = (typeof b.ratioBoost === "number" ? b.ratioBoost : 0) * scale;
      const amt = flat + ratio;
      if (b.typeHrid === "/buff_types/action_speed") acc.actionSpeed += amt;
      else if (b.typeHrid === "/buff_types/efficiency") acc.efficiency += amt;
      else if (b.typeHrid === "/buff_types/action_level") acc.actionLevelFlat += flat;
      else if (skillLevelBuffHrid && b.typeHrid === skillLevelBuffHrid) {
        acc.skillLevelFlat += flat;
        acc.skillLevelRatio += ratio;
      } else if (b.typeHrid === "/buff_types/action_experience") {
        acc.actionExperience += amt;
      } else if (b.typeHrid === "/buff_types/wisdom" || b.typeHrid === "/buff_types/experience" || b.typeHrid === "/buff_types/skilling_experience" || skillExpBuffHrid && b.typeHrid === skillExpBuffHrid) {
        acc.baseExperience += amt;
      } else if (b.typeHrid === "/buff_types/processing") {
        acc.processing += amt;
      } else if (extraOut && b.typeHrid === "/buff_types/drink_concentration") {
        extraOut.drinkConc += amt;
      } else if (extraOut && b.typeHrid === "/buff_types/task_action_speed") {
        extraOut.taskSpeed += amt;
      }
    }
  }
  function resolveTalismanEntry(raw) {
    if (typeof raw === "string") return parseItemHash(raw);
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    if (typeof obj.itemHash === "string") return parseItemHash(obj.itemHash);
    if (typeof obj.hash === "string") return parseItemHash(obj.hash);
    if (typeof obj.itemHrid === "string" && obj.itemHrid.startsWith("/items/")) {
      const enh = Number(obj.enhancementLevel);
      return { itemHrid: obj.itemHrid, enhancementLevel: Number.isFinite(enh) && enh >= 0 ? Math.floor(enh) : 0 };
    }
    return null;
  }
  function extractBeltTalismanPower(loadout, itemDetailMap, multTable) {
    if (!loadout?.wearableMap || typeof loadout.wearableMap !== "object") return 0;
    let power = 0;
    for (const raw of Object.values(loadout.wearableMap)) {
      const parsed = parseItemHash(raw);
      const eq = parsed ? itemDetailMap[parsed.itemHrid]?.equipmentDetail : null;
      if (!parsed || !eq) continue;
      const mult = multTable[parsed.enhancementLevel] || 0;
      const combatBase = typeof eq.combatStats?.talismanPower === "number" ? eq.combatStats.talismanPower : 0;
      const combatEnh = typeof eq.combatEnhancementBonuses?.talismanPower === "number" ? eq.combatEnhancementBonuses.talismanPower : 0;
      const noncombatBase = typeof eq.noncombatStats?.talismanPower === "number" ? eq.noncombatStats.talismanPower : 0;
      const noncombatEnh = typeof eq.noncombatEnhancementBonuses?.talismanPower === "number" ? eq.noncombatEnhancementBonuses.talismanPower : 0;
      power += combatBase + combatEnh * mult + noncombatBase + noncombatEnh * mult;
    }
    return Math.max(0, power);
  }
  function applyNoncombatStats(stats, enh, mult, skillPart, acc, extra, scale = 1) {
    const s = stats || {};
    const e = enh || {};
    const stat = (k) => ((typeof s[k] === "number" ? s[k] : 0) + (typeof e[k] === "number" ? e[k] * mult : 0)) * scale;
    acc.actionSpeed += stat(`${skillPart}Speed`) + stat("skillingSpeed");
    acc.efficiency += stat(`${skillPart}Efficiency`) + stat("skillingEfficiency");
    acc.skillLevelFlat += stat(`${skillPart}Level`) + stat("skillingLevel");
    acc.baseExperience += stat("wisdom") + stat("skillingExperience") + stat(`${skillPart}Experience`);
    acc.actionExperience += stat("actionExperience") + stat(`${skillPart}ActionExperience`);
    acc.processing += stat("processing");
    extra.taskSpeed += stat("taskSpeed");
    extra.drinkConc += stat("drinkConcentration");
  }
  function collectLoadoutTalismans(loadout) {
    const out = [];
    if (!loadout || typeof loadout !== "object") return out;
    const sources = [];
    if (loadout.talismanMap && typeof loadout.talismanMap === "object") {
      sources.push(...Object.values(loadout.talismanMap));
    } else if (loadout.talismanItemHashMap && typeof loadout.talismanItemHashMap === "object") {
      sources.push(...Object.values(loadout.talismanItemHashMap));
    } else if (Array.isArray(loadout.talismans)) {
      sources.push(...loadout.talismans);
    } else if (Array.isArray(loadout.talismanItemHrids)) {
      sources.push(...loadout.talismanItemHrids);
    }
    for (const raw of sources) {
      const parsed = resolveTalismanEntry(raw);
      if (parsed) out.push(parsed);
    }
    return out;
  }
  function extractBeltTalismanSlots(loadout, itemDetailMap) {
    if (!loadout?.wearableMap || typeof loadout.wearableMap !== "object") return null;
    let slots = null;
    for (const raw of Object.values(loadout.wearableMap)) {
      const parsed = parseItemHash(raw);
      const eq = parsed ? itemDetailMap[parsed.itemHrid]?.equipmentDetail : null;
      if (!parsed || !eq) continue;
      const s = (typeof eq.talismanSlots === "number" && Number.isFinite(eq.talismanSlots) ? eq.talismanSlots : null) ?? (typeof eq.noncombatStats?.talismanSlots === "number" && Number.isFinite(eq.noncombatStats.talismanSlots) ? eq.noncombatStats.talismanSlots : null) ?? (typeof eq.combatStats?.talismanSlots === "number" && Number.isFinite(eq.combatStats.talismanSlots) ? eq.combatStats.talismanSlots : null);
      if (s !== null && s > 0) slots = (slots ?? 0) + Math.trunc(s);
    }
    return slots;
  }
  function collectLoadoutBonuses(loadout, actionType, skillPart, skillLevelBuffHrid, clientData, drinkSlotsMap, acc, characterTalismans) {
    const itemDetailMap = clientData?.itemDetailMap || {};
    const multTable = clientData?.enhancementLevelTotalBonusMultiplierTable || [];
    const skillExpBuffHrid = skillPart ? `/buff_types/${skillPart}_experience` : "";
    const extra = { drinkConc: 0, taskSpeed: 0 };
    const wearableTalismans = [];
    if (loadout?.wearableMap && typeof loadout.wearableMap === "object") {
      for (const raw of Object.values(loadout.wearableMap)) {
        const parsed = parseItemHash(raw);
        const itemDetail = parsed ? itemDetailMap[parsed.itemHrid] : null;
        const eq = itemDetail?.equipmentDetail;
        if (!parsed || !eq) continue;
        if (eq.type === "/equipment_types/talisman") {
          wearableTalismans.push(parsed);
          continue;
        }
        const mult = multTable[parsed.enhancementLevel] || 0;
        applyNoncombatStats(eq.noncombatStats, eq.noncombatEnhancementBonuses, mult, skillPart, acc, extra, 1);
        if (Array.isArray(eq.buffs)) {
          accumulateBuffList(eq.buffs, skillLevelBuffHrid, acc, 1, skillExpBuffHrid, extra);
        }
      }
    }
    const beltTalismanPower = extractBeltTalismanPower(loadout, itemDetailMap, multTable);
    const beltSlots = extractBeltTalismanSlots(loadout, itemDetailMap);
    const slottedTalismans = resolveLoadoutTalismansById(loadout, characterTalismans, beltSlots);
    if (slottedTalismans.length) {
      const { stats } = resolveTalismanModifierStats(slottedTalismans, beltTalismanPower, clientData);
      applyNoncombatStats(stats, void 0, 0, skillPart, acc, extra, 1);
    }
    const talismanScale = 1 + beltTalismanPower;
    const talismans = [...wearableTalismans, ...collectLoadoutTalismans(loadout)];
    for (const tal of talismans) {
      const itemDetail = itemDetailMap[tal.itemHrid];
      if (!itemDetail) continue;
      const eq = itemDetail.equipmentDetail;
      const td = itemDetail.talismanDetail;
      const mult = multTable[tal.enhancementLevel] || 0;
      if (eq?.noncombatStats || eq?.noncombatEnhancementBonuses) {
        applyNoncombatStats(eq.noncombatStats, eq.noncombatEnhancementBonuses, mult, skillPart, acc, extra, talismanScale);
      } else if (td?.noncombatStats || td?.noncombatEnhancementBonuses) {
        applyNoncombatStats(td.noncombatStats, td.noncombatEnhancementBonuses, mult, skillPart, acc, extra, talismanScale);
      }
      if (Array.isArray(td?.actionTypeBuffsMap?.[actionType])) {
        accumulateBuffList(td.actionTypeBuffsMap[actionType], skillLevelBuffHrid, acc, talismanScale, skillExpBuffHrid, extra);
      }
      if (Array.isArray(td?.buffs)) {
        accumulateBuffList(td.buffs, skillLevelBuffHrid, acc, talismanScale, skillExpBuffHrid, extra);
      } else if (Array.isArray(eq?.buffs)) {
        accumulateBuffList(eq.buffs, skillLevelBuffHrid, acc, talismanScale, skillExpBuffHrid, extra);
      }
    }
    const teaScale = 1 + Math.max(0, extra.drinkConc);
    for (const hrid of resolveActionDrinks(actionType, loadout, drinkSlotsMap)) {
      accumulateBuffList(itemDetailMap[hrid]?.consumableDetail?.buffs, skillLevelBuffHrid, acc, teaScale, skillExpBuffHrid, extra);
    }
    return extra.taskSpeed;
  }
  function estimateActionTiming(input) {
    const { action, actionIndex, currentActionLoadoutId, clientData, buffSources, characterSkills, characterItems, characterQuests, characterLoadouts, drinkSlotsMap, characterTalismans, nowMs = Date.now(), materialLimit = null } = input;
    const detail = clientData?.actionDetailMap?.[action?.actionHrid];
    if (!detail) return ZERO_ESTIMATE;
    const rawBase = (detail.baseTimeCost || 0) / 1e9;
    const baseSec = rawBase > 0 ? rawBase : 3;
    const actionType = detail.type || "";
    const skillPart = actionType.split("/").pop() || "";
    const actionFunc = detail.function || "";
    let reqSkillHrid = detail.levelRequirement?.skillHrid || "";
    if (!reqSkillHrid && actionFunc === "/action_functions/alchemy") reqSkillHrid = "/skills/alchemy";
    else if (!reqSkillHrid && actionFunc === "/action_functions/enhancing") reqSkillHrid = "/skills/enhancing";
    const reqSkillPart = reqSkillHrid.split("/").pop() || skillPart;
    const skillLevelBuffHrid = reqSkillPart ? `/buff_types/${reqSkillPart}_level` : "";
    const skillExpBuffHrid = reqSkillPart ? `/buff_types/${reqSkillPart}_experience` : "";
    const acc = {
      actionSpeed: 0,
      efficiency: 0,
      actionLevelFlat: 0,
      skillLevelFlat: 0,
      skillLevelRatio: 0,
      baseExperience: 0,
      actionExperience: 0,
      processing: 0
    };
    for (const src of [buffSources.mooPass, buffSources.community, buffSources.house, buffSources.guild, buffSources.achievement, buffSources.personal]) {
      accumulateBuffList(src?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
    }
    const ldId = action?.characterLoadoutID;
    const switchedLoadout = actionIndex > 0 && typeof ldId === "number" && ldId > 0 && ldId !== currentActionLoadoutId ? characterLoadouts?.[ldId] || null : null;
    const onTask = Boolean(
      action.actionHrid && Array.isArray(characterQuests) && characterQuests.some((q) => q?.category === "/quest_category/random_task" && q.type === "/quest_type/action" && q.status === "/quest_status/in_progress" && q.actionHrid === action.actionHrid)
    );
    let taskActionSpeed = 0;
    if (switchedLoadout) {
      const ldTaskSpeed = collectLoadoutBonuses(switchedLoadout, actionType, skillPart, skillLevelBuffHrid, clientData, drinkSlotsMap, acc, characterTalismans);
      if (onTask) taskActionSpeed = ldTaskSpeed;
    } else {
      accumulateBuffList(buffSources.equipment?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
      accumulateBuffList(buffSources.consumable?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
      if (buffSources.talisman) {
        accumulateBuffList(buffSources.talisman?.[actionType], skillLevelBuffHrid, acc, 1, skillExpBuffHrid);
      }
      if (onTask && Array.isArray(buffSources.equipmentTaskActionBuffs)) {
        for (const b of buffSources.equipmentTaskActionBuffs) {
          if (b?.typeHrid === "/buff_types/task_action_speed") taskActionSpeed += (b.flatBoost || 0) + (b.ratioBoost || 0);
        }
      }
    }
    const baseSkillLevel = Number(characterSkills?.find((s) => s?.skillHrid === reqSkillHrid)?.level) || 0;
    const boostedSkillLevel = (1 + acc.skillLevelRatio) * baseSkillLevel + acc.skillLevelFlat;
    const itemDetailMap = clientData?.itemDetailMap || {};
    if (actionFunc === "/action_functions/gathering" || actionFunc === "/action_functions/production") {
      const adjReq = (detail.levelRequirement?.level || 0) + acc.actionLevelFlat;
      if (boostedSkillLevel >= adjReq) acc.efficiency += 0.01 * (boostedSkillLevel - adjReq);
    } else if (actionFunc === "/action_functions/alchemy" || actionFunc === "/action_functions/enhancing") {
      const itemLevel = getItemLevelFromHash(action?.primaryItemHash, characterItems, itemDetailMap);
      if (itemLevel !== null && boostedSkillLevel > itemLevel) {
        const diff = (boostedSkillLevel - itemLevel) / 100;
        if (actionFunc === "/action_functions/alchemy") acc.efficiency += diff;
        else acc.actionSpeed += diff;
      }
    }
    const perAttemptSec = Math.max(3, baseSec / Math.max(0.1, 1 + acc.actionSpeed) / Math.max(0.1, 1 + taskActionSpeed));
    const efficiency = EFFICIENCY_FUNCS.has(actionFunc) ? Math.max(0, acc.efficiency) : 0;
    const effectiveSecPerCount = perAttemptSec / (1 + efficiency);
    const hasMax = Boolean(action?.hasMaxCount && (action?.maxCount || 0) > 0);
    const matLimit = !hasMax && typeof materialLimit === "number" && Number.isFinite(materialLimit) ? Math.max(0, Math.floor(materialLimit)) : null;
    const bounded = hasMax || matLimit !== null;
    const remainingActions = hasMax ? Math.max(0, action.maxCount - (action.currentCount || 0)) : matLimit ?? 0;
    let elapsedFraction = 0;
    if (actionIndex === 0 && action?.startTime) {
      const startMs = new Date(action.startTime).getTime();
      if (Number.isFinite(startMs)) elapsedFraction = Math.min(perAttemptSec * 0.99, Math.max(0, (nowMs - startMs) / 1e3) % perAttemptSec);
    }
    const baseExperience = Math.max(0, acc.baseExperience);
    const actionExperience = Math.max(0, acc.actionExperience);
    const experienceMultiplier = computeExperienceMultiplier(baseExperience, actionExperience);
    const rawXp = Number(detail.experienceGain?.value) || 0;
    const xpPerAction = rawXp > 0 ? rawXp * experienceMultiplier : 0;
    const xpPerHour = effectiveSecPerCount > 0 && xpPerAction > 0 ? xpPerAction * 3600 / effectiveSecPerCount : 0;
    const processingChance = Math.max(0, Math.min(1, acc.processing));
    return {
      perAttemptSec,
      effectiveSecPerCount,
      actionSpeed: acc.actionSpeed,
      taskActionSpeed,
      efficiency,
      remainingActions,
      totalSec: bounded ? Math.max(0, remainingActions * effectiveSecPerCount - elapsedFraction) : 0,
      isInfinite: !bounded,
      materialLimited: matLimit !== null,
      baseExperience,
      actionExperience,
      experienceMultiplier,
      xpPerAction,
      xpPerHour,
      processingChance
    };
  }

  // src/features/planner/action-timer.ts
  var HEADER_TIMER_ID = "mwi-lite-action-timer";
  var QUEUE_TAG_CLASS = "mwi-lite-queue-time-tag";
  var QUEUE_MENU_SEL = '[class*="QueuedActions_queuedActionsEditMenu"]';
  var materialLimitCache = /* @__PURE__ */ new Map();
  function formatDuration(sec) {
    if (!Number.isFinite(sec) || sec <= 0) return "0s";
    const s = Math.ceil(sec), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), rem = s % 60;
    if (d > 0) return `${d}d ${h}h ${m}m`;
    if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
    if (m > 0) return `${m}m ${String(rem).padStart(2, "0")}s`;
    return `${rem}s`;
  }
  function formatFinishClock(secFromNow) {
    if (!Number.isFinite(secFromNow) || secFromNow <= 0) return "";
    const now = /* @__PURE__ */ new Date(), end = new Date(now.getTime() + secFromNow * 1e3);
    const hhmm = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
    return end.getDate() !== now.getDate() || end.getMonth() !== now.getMonth() ? `${end.getMonth() + 1}/${end.getDate()} ${hhmm}` : hhmm;
  }
  function formatTimingTooltip(ctx, est, limit) {
    const { t } = ctx.i18n;
    const parts = [`${t("单次", "Attempt")}: ${est.perAttemptSec.toFixed(2)}s`, `${t("加速", "Speed")}: +${(est.actionSpeed * 100).toFixed(1)}%`];
    if (est.taskActionSpeed > 0) parts.push(`${t("任务加速", "Task Spd")}: +${(est.taskActionSpeed * 100).toFixed(1)}%`);
    if (est.efficiency > 0) {
      parts.push(`${t("效率", "Efficiency")}: +${(est.efficiency * 100).toFixed(1)}%`, `${t("等效", "Eff")}: ${est.effectiveSecPerCount.toFixed(2)}s/${t("次", "act")}`);
    }
    if (est.xpPerHour > 0) {
      const xpFmt = est.xpPerHour >= 1e6 ? `${(est.xpPerHour / 1e6).toFixed(2)}M` : est.xpPerHour >= 1e3 ? `${(est.xpPerHour / 1e3).toFixed(1)}K` : String(Math.round(est.xpPerHour));
      parts.push(`${t("经验/时", "XP/h")}: ${xpFmt}`);
    }
    if (est.materialLimited && limit && !limit.isInfinite) {
      const name = limit.bottleneckHrid ? ctx.i18n.getItemName(limit.bottleneckHrid) : "";
      parts.push(`${t("材料可做", "Materials allow")}: ${est.remainingActions.toLocaleString()} ${t("次", "acts")}${name ? ` (${t("瓶颈", "bottleneck")}: ${name})` : ""}`);
    }
    return parts.join(" · ");
  }
  var durationText = (est, sec) => `${est.materialLimited ? "~" : ""}${formatDuration(sec)}`;
  var sortActions = (raw) => raw.length > 1 ? [...raw].sort((a, b) => (a.ordinal ?? 0) - (b.ordinal ?? 0)) : raw;
  function buildActionEstimator(ctx, actions) {
    const clientData = ctx.gameData.getClientData(), buffSources = ctx.gameData.getActionTypeBuffSources();
    const characterSkills = ctx.gameData.getCharacterSkills(), characterItems = ctx.gameData.getCharacterItems();
    const characterQuests = ctx.gameData.getCharacterQuests(), characterLoadouts = ctx.gameData.getCharacterLoadouts();
    const characterTalismans = ctx.gameData.getCharacterTalismans();
    const drinkSlotsMap = ctx.gameData.getActionTypeDrinkSlots(), currentActionLoadoutId = actions[0]?.characterLoadoutID ?? null;
    const nowMs = Date.now();
    const limitFor = (action, index) => {
      if (action?.hasMaxCount && (action?.maxCount || 0) > 0) return null;
      const detail = clientData?.actionDetailMap?.[action?.actionHrid];
      if (!detail) return null;
      const ldId = action?.characterLoadoutID;
      const loadout = index > 0 && typeof ldId === "number" && ldId > 0 && ldId !== currentActionLoadoutId ? characterLoadouts?.[ldId] || null : null;
      const key = `${action.actionHrid}|${loadout ? ldId : 0}|${action.primaryItemHash || ""}|${action.secondaryItemHash || ""}|${action.enhancingMaxLevel || 0}`;
      let res = materialLimitCache.get(key);
      if (!res) {
        res = computeMaterialLimit({ actionDetail: detail, clientData, characterItems, drinkSlotsMap, loadout, actionInstance: action, activeConsumableBuffs: buffSources.consumable?.[detail.type || ""], characterTalismans });
        materialLimitCache.set(key, res);
      }
      return res;
    };
    const estimate = (action, index) => {
      const limit = limitFor(action, index);
      return estimateActionTiming({
        action,
        actionIndex: index,
        materialLimit: limit && !limit.isInfinite ? limit.max : null,
        currentActionLoadoutId,
        clientData,
        buffSources,
        characterSkills,
        characterItems,
        characterQuests,
        characterLoadouts,
        drinkSlotsMap,
        characterTalismans,
        nowMs
      });
    };
    return { estimate, limitFor };
  }
  function createActionTimerModule() {
    let ctx = null;
    let unregStyle = null;
    let unsubs = [];
    let intervalId = null;
    let lastRenderSec = -1;
    let headerDirty = true;
    const updateHeaderBar = (fromDom = false) => {
      if (!ctx) return;
      const rawActions = ctx.gameData.getCharacterActions();
      let timerEl = document.getElementById(HEADER_TIMER_ID);
      if (!rawActions.length) {
        if (timerEl?.textContent) timerEl.textContent = "";
        headerDirty = false;
        return;
      }
      const nowSec = Math.floor(Date.now() / 1e3);
      if (fromDom && !headerDirty && timerEl?.isConnected && nowSec === lastRenderSec) return;
      const actionNameEl = document.querySelector('div[class*="Header_actionName"]');
      if (!actionNameEl?.parentElement) return;
      const actions = sortActions(rawActions), current = actions[0], nameText = actionNameEl.textContent || "";
      if (!current || nameText.includes("Doing nothing") || nameText.includes("无")) {
        if (timerEl?.textContent) timerEl.textContent = "";
        headerDirty = false;
        lastRenderSec = nowSec;
        return;
      }
      if (!timerEl) {
        timerEl = createEl("span", { id: HEADER_TIMER_ID, "data-mwi-lite": "1" });
        actionNameEl.parentElement.insertBefore(timerEl, actionNameEl.nextSibling);
      }
      const { estimate: estimateAt, limitFor } = buildActionEstimator(ctx, actions);
      const curEst = estimateAt(current, 0);
      if (curEst.perAttemptSec <= 0) {
        if (timerEl.textContent) timerEl.textContent = "";
        if (timerEl.title) timerEl.title = "";
        headerDirty = false;
        lastRenderSec = nowSec;
        return;
      }
      let queueTotal = curEst.totalSec, queueInf = curEst.isInfinite, queueMat = curEst.materialLimited;
      for (let i = 1; i < actions.length; i++) {
        const est = estimateAt(actions[i], i);
        if (est.isInfinite) queueInf = true;
        if (est.materialLimited) queueMat = true;
        queueTotal += est.totalSec;
      }
      const curClock = formatFinishClock(curEst.totalSec);
      const curPart = curEst.isInfinite ? `∞ (${curEst.perAttemptSec.toFixed(2)}s)` : `${durationText(curEst, curEst.totalSec)}${curClock ? ` → ${curClock}` : ""}`;
      const totalClock = formatFinishClock(queueTotal);
      const queuePart = actions.length > 1 ? queueInf ? ` | ${ctx.i18n.t("队列", "Q")}: ∞` : ` | ${ctx.i18n.t("总计", "Total")}: ${queueMat ? "~" : ""}${formatDuration(queueTotal)}${totalClock ? ` (${totalClock})` : ""}` : "";
      const nextText = `⏱ ${curPart}${queuePart}`;
      if (timerEl.textContent !== nextText) timerEl.textContent = nextText;
      const nextTitle = formatTimingTooltip(ctx, curEst, limitFor(current, 0));
      if (timerEl.title !== nextTitle) timerEl.title = nextTitle;
      headerDirty = false;
      lastRenderSec = nowSec;
    };
    const updateQueuePopups = () => {
      if (!ctx) return;
      const menu = document.querySelector(QUEUE_MENU_SEL);
      if (!menu) return;
      const rawActions = ctx.gameData.getCharacterActions();
      if (!rawActions.length) return;
      const actions = sortActions(rawActions);
      const actionIndexById = /* @__PURE__ */ new Map();
      actions.forEach((a, idx) => {
        if (typeof a.id === "number") actionIndexById.set(a.id, idx);
      });
      const { estimate: estimateAt, limitFor } = buildActionEstimator(ctx, actions);
      const firstEst = estimateAt(actions[0], 0);
      let accSec = firstEst.totalSec, hasInf = firstEst.isInfinite;
      for (const row of menu.querySelectorAll('[class*="QueuedActions_action__"][data-action-id]')) {
        const idx = actionIndexById.get(Number(row.getAttribute("data-action-id")));
        if (idx === void 0) continue;
        const est = estimateAt(actions[idx], idx);
        if (idx > 0) {
          accSec += est.totalSec;
          if (est.isInfinite) hasInf = true;
        }
        let tag = row.querySelector(`.${QUEUE_TAG_CLASS}`);
        if (!tag) row.appendChild(tag = createEl("span", { className: QUEUE_TAG_CLASS, "data-mwi-lite": "1" }));
        const rowClock = hasInf ? "" : formatFinishClock(idx === 0 ? firstEst.totalSec : accSec);
        const txt = est.isInfinite ? `∞ (${est.perAttemptSec.toFixed(2)}s)` : `${durationText(est, est.totalSec)}${rowClock ? ` (${rowClock})` : ""}`;
        if (tag.textContent !== txt) tag.textContent = txt;
        const tip = formatTimingTooltip(ctx, est, limitFor(actions[idx], idx));
        if (tag.title !== tip) tag.title = tip;
      }
    };
    const syncTimers = () => {
      headerDirty = true;
      if (document.hidden) {
        if (intervalId !== null) {
          clearInterval(intervalId);
          intervalId = null;
        }
        return;
      }
      updateHeaderBar();
      updateQueuePopups();
      if (intervalId === null) intervalId = window.setInterval(() => {
        if (!document.hidden) updateHeaderBar();
      }, 1e3);
    };
    const onMaterialsChanged = () => {
      materialLimitCache.clear();
      syncTimers();
    };
    const onActionCompleted = () => {
      materialLimitCache.clear();
      headerDirty = true;
      updateHeaderBar();
      updateQueuePopups();
    };
    return {
      id: "planner-action-timer",
      nameZh: "动作完成时间与倒计时",
      nameEn: "Action Completion Time & Countdown",
      descriptionZh: "在顶部状态栏与队列面板显示当前及队列动作的剩余耗时与精确完成时刻（切后台自动休眠）",
      descriptionEn: "Show remaining countdown and finish wall-clock time on action bar and queue menu",
      category: "planner",
      defaultEnabled: true,
      domScope: DOM_SCOPE.HEADER | DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        headerDirty = true;
        unregStyle = ctx.addStyle(
          "planner-action-timer",
          `#${HEADER_TIMER_ID}{display:inline-flex;align-items:center;margin-left:8px;padding:1px 7px;border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:var(--mwi-px-card-bg);box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 #293e7a;font:700 11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;color:var(--mwi-px-accent,#93c5fd);white-space:nowrap}
.${QUEUE_TAG_CLASS}{margin-left:6px;padding:0 4px;border:1px solid #354c8c;background:#101938;font:10.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;color:#bfdbfe;white-space:nowrap}`
        );
        unsubs = [
          ...["character_initialized", "actions_updated", "items_updated", "buffs_updated", "consumables_updated", "talismans_updated"].map((ev) => ctx.gameData.on(ev, onMaterialsChanged)),
          ctx.gameData.on("action_completed", onActionCompleted),
          ...["skills_updated", "house_rooms_updated", "personal_buffs_updated", "quests_updated"].map((ev) => ctx.gameData.on(ev, syncTimers))
        ];
        document.addEventListener("visibilitychange", syncTimers);
        syncTimers();
        return () => {
          document.removeEventListener("visibilitychange", syncTimers);
          unsubs.forEach((u) => u());
          unsubs = [];
          unregStyle?.();
          unregStyle = null;
          if (intervalId !== null) {
            clearInterval(intervalId);
            intervalId = null;
          }
          materialLimitCache.clear();
          document.getElementById(HEADER_TIMER_ID)?.remove();
          document.querySelectorAll(`.${QUEUE_TAG_CLASS}`).forEach((el) => el.remove());
          ctx = null;
        };
      },
      onDom(_doc, _route, dirty) {
        if (!dirty || dirty & DOM_SCOPE.HEADER) updateHeaderBar(true);
        if (!dirty || dirty & DOM_SCOPE.MODAL) updateQueuePopups();
      }
    };
  }

  // src/features/planner/planner-utils.ts
  var FREEZE_OVERLAY_ID = "mwi-lite-task-freeze-overlay";
  var TASK_LIST_SEL = '[class*="TasksPanel_taskList"]';
  var TASK_CARD_SEL = '[class*="RandomTask_randomTask"]';
  var TASK_INFO_SEL = '[class*="RandomTask_taskInfo"]';
  var TASK_ACTION_SEL = '[class*="RandomTask_action"]';
  var TASK_NAME_SEL = '[class*="RandomTask_name"]';
  var TASK_REWARDS_SEL = '[class*="RandomTask_rewards"]';
  var TASK_COMPLETED_BAR_SEL = '[class*="RandomTask_completed"]';
  var SLOT_COUNT_SEL = '[class*="TasksPanel_taskSlotCount"]';
  var TASK_PROGRESS_TEXT_RE = /(\d[\d,]*)\s*\/\s*(\d[\d,]*)/;
  function formatActionCount(n) {
    const v = Math.floor(n);
    if (v >= 1e9) return `${(v / 1e9).toFixed(1).replace(/\.0$/, "")}B`;
    if (v >= 1e6) return `${(v / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
    if (v >= 1e3) return `${(v / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
    return String(v);
  }
  function setReactInputValue2(input, value, focusInput = true) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, String(value));
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
    if (focusInput) input.focus();
  }
  function resolveActionOutputHrids(actionHrid, clientData) {
    const action = clientData?.actionDetailMap?.[actionHrid];
    if (!action || action.type === "/action_types/combat") return [];
    const itemMap = clientData?.itemDetailMap || {};
    const outputs = [];
    const push = (hrid) => {
      if (typeof hrid === "string" && itemMap[hrid] && !outputs.includes(hrid)) outputs.push(hrid);
    };
    for (const out of Array.isArray(action.outputItems) ? action.outputItems : []) push(out?.itemHrid);
    if (!outputs.length) for (const d of Array.isArray(action.dropTable) ? action.dropTable : []) push(d?.itemHrid);
    if (!outputs.length) {
      const key = actionHrid.split("/").pop() || "";
      if (key) push(`/items/${key}`);
    }
    return outputs;
  }
  function buildLocalizedNameLookup(context) {
    const actionNameToHrids = /* @__PURE__ */ new Map();
    const itemNameMap = /* @__PURE__ */ new Map();
    const clientData = context.gameData.getClientData();
    const addAlias = (raw, hrid) => {
      const key = typeof raw === "string" && hrid ? raw.trim().toLowerCase() : "";
      if (!key) return;
      let list = actionNameToHrids.get(key);
      if (!list) actionNameToHrids.set(key, list = []);
      if (!list.includes(hrid)) list.push(hrid);
    };
    for (const [hrid, d] of Object.entries(clientData?.actionDetailMap || {})) addAlias(d?.name, hrid);
    const i18nProps = context.gameData.getReactGameCore()?.props?.i18n;
    const activeLang = i18nProps?.language;
    for (const [lang, bundle] of Object.entries(i18nProps?.options?.resources || {})) {
      const trans = bundle?.translation;
      for (const [hrid, name] of Object.entries(trans?.actionNames || {})) addAlias(name, hrid);
      if (trans?.itemNames && (!activeLang || lang === activeLang)) {
        for (const [hrid, name] of Object.entries(trans.itemNames)) {
          if (typeof name === "string" && name.trim()) itemNameMap.set(hrid, name.trim());
        }
      }
    }
    return {
      actionNameToHrids,
      getItemName: (hrid) => itemNameMap.get(hrid) || clientData?.itemDetailMap?.[hrid]?.name || hrid
    };
  }
  var cachedLookupClient = null;
  var cachedLookupSig = "";
  var cachedLookupVal = null;
  function getLocalizedNameLookup(ctx) {
    const clientData = ctx.gameData.getClientData();
    if (!clientData) return null;
    const i18nProps = ctx.gameData.getReactGameCore()?.props?.i18n;
    const sig = `${i18nProps?.language || ""}|${i18nProps?.options?.resources ? 1 : 0}`;
    if (!cachedLookupVal || cachedLookupClient !== clientData || cachedLookupSig !== sig) {
      cachedLookupClient = clientData;
      cachedLookupSig = sig;
      cachedLookupVal = buildLocalizedNameLookup(ctx);
    }
    return cachedLookupVal;
  }
  function resolveDetailAction(detail, clientData, lookup) {
    const actionMap = clientData?.actionDetailMap || {};
    const nameEl = detail.querySelector('[class*="SkillActionDetail_name"]');
    let direct = "";
    if (nameEl) {
      for (const n of nameEl.childNodes) if (n.nodeType === Node.TEXT_NODE) direct += n.nodeValue || "";
    }
    const actionName = direct.trim() || (nameEl?.textContent || "").trim();
    if (!actionName) return null;
    const isInCombatPanel = Boolean(detail.closest('[class*="CombatPanel_combatPanel"]'));
    let typeHint = isInCombatPanel ? "/action_types/combat" : "";
    if (!typeHint) {
      for (const u of detail.querySelectorAll("use")) {
        if (u.closest("[data-mwi-lite]")) continue;
        const href = u.getAttribute("href") || u.getAttribute("xlink:href") || "";
        const hashIdx = href.indexOf("#");
        if (hashIdx >= 0 && href.includes("skills_sprite")) {
          const key = href.slice(hashIdx + 1).trim();
          if (key) {
            typeHint = `/action_types/${key}`;
            break;
          }
        }
      }
    }
    const candidates = lookup.actionNameToHrids.get(actionName.toLowerCase()) || [];
    const hit = (typeHint ? candidates.find((h) => actionMap[h]?.type === typeHint) : void 0) || candidates.find((h) => Boolean(actionMap[h]));
    if (!hit) return null;
    const action = actionMap[hit];
    return { actionHrid: hit, action, isCombat: action.type === "/action_types/combat" || isInCombatPanel };
  }
  function findSelectedLoadout(detail, actionType, characterLoadouts) {
    const dropdowns = detail.querySelectorAll('[class*="SkillActionDetail_loadoutDropdown"]');
    if (!dropdowns.length) return { loadoutId: null, loadout: null };
    let target = dropdowns[dropdowns.length - 1];
    for (const dd of dropdowns) {
      if (/配装|loadout/i.test(dd.querySelector('[class*="SkillActionDetail_label"]')?.textContent || "")) {
        target = dd;
        break;
      }
    }
    const selectedName = target.querySelector(".MuiSelect-select")?.textContent?.trim() || "";
    if (!selectedName) return { loadoutId: null, loadout: null };
    for (const [idStr, ld] of Object.entries(characterLoadouts || {})) {
      if (!ld || ld.name !== selectedName || actionType && ld.actionTypeHrid && ld.actionTypeHrid !== actionType) continue;
      const numId = Number(idStr || ld.id);
      if (Number.isFinite(numId) && numId > 0) return { loadoutId: numId, loadout: ld };
    }
    return { loadoutId: null, loadout: null };
  }
  function parsePositiveActionCount(input) {
    const raw = input.value.trim();
    if (!raw || raw === "∞" || raw.toLowerCase() === "infinity") return null;
    const n = Number(raw.replace(/[,\s]/g, ""));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
  }
  function findRealGameElement(root, selector) {
    for (const el of root.querySelectorAll(selector)) {
      if (!el.closest(`#${FREEZE_OVERLAY_ID}`) && !el.closest("[data-mwi-lite]")) return el;
    }
    return null;
  }
  function findTaskPanelElement(ctx, selector) {
    const active = ctx?.domScheduler.getActiveRouteElement();
    if (active?.matches('[class*="TasksPanel_"]')) {
      const scoped = findRealGameElement(active, selector);
      if (scoped) return scoped;
    }
    return findRealGameElement(document, selector);
  }
  function readQuestFromCardFiber(card) {
    const isQ = (v) => Boolean(v && typeof v === "object" && (typeof v.actionHrid === "string" || typeof v.monsterHrid === "string" || typeof v.category === "string"));
    const visited = /* @__PURE__ */ new Set();
    for (const el of [card, card.firstElementChild, card.querySelector(TASK_NAME_SEL), card.querySelector("button")]) {
      if (!el || visited.has(el)) continue;
      visited.add(el);
      const hit = walkReactFiber(el, (f) => isQ(f.memoizedProps?.characterQuest) ? f.memoizedProps.characterQuest : isQ(f.stateNode?.props?.characterQuest) ? f.stateNode.props.characterQuest : null, 16);
      if (hit) return hit;
    }
    return null;
  }
  function buildQuestByIdMap(ctx) {
    const map = /* @__PURE__ */ new Map();
    for (const q of ctx?.gameData.getCharacterQuests() || []) {
      if (q && typeof q === "object" && q.id != null) map.set(String(q.id), q);
    }
    return map;
  }
  function readCleanTaskNameText(nameEl) {
    let raw = "";
    for (const n of nameEl.childNodes) {
      if (n.nodeType === 3) raw += n.nodeValue || "";
      else if (n.nodeType === 1 && !n.hasAttribute?.("data-mwi-lite")) raw += n.textContent || "";
    }
    return (raw || nameEl.textContent || "").trim();
  }
  function isProgressTextNode(el) {
    return !(el.closest("[data-mwi-lite]") || el.closest(TASK_REWARDS_SEL) || el.closest(TASK_ACTION_SEL) || el.querySelector(TASK_REWARDS_SEL) || el.querySelector(TASK_ACTION_SEL));
  }
  function readDomCardProgress(card) {
    for (const el of (card.querySelector(TASK_INFO_SEL) || card).querySelectorAll("div, span")) {
      if (!isProgressTextNode(el)) continue;
      const m = (el.textContent || "").match(TASK_PROGRESS_TEXT_RE);
      if (!m) continue;
      const currentCount = Number(m[1].replace(/,/g, "")), goalCount = Number(m[2].replace(/,/g, ""));
      if (Number.isFinite(currentCount) && Number.isFinite(goalCount) && goalCount > 0) return { currentCount, goalCount };
    }
    const wm = (card.querySelector(TASK_COMPLETED_BAR_SEL)?.style.width || "").match(/([\d.]+)\s*%/);
    const progressPct = wm ? Number(wm[1]) : NaN;
    return Number.isFinite(progressPct) ? { progressPct } : null;
  }

  // src/features/planner/item-calculator.ts
  var STORAGE_KEY_TARGETS = "calc_targets_v1";
  var STORAGE_KEY_CATS = "calc_cats_v1";
  var TAB_BTN_ID = "mwi-lite-calculator-tab";
  var TAB_PANEL_ID = "mwi-lite-calculator-panel";
  var IMPORT_BTN_CLASS = "mwi-lite-import-tasks-btn";
  var ITEMS_SPRITE = "/static/media/items_sprite.9c39e2ec.svg";
  var SKILLS_SPRITE = "/static/media/skills_sprite.3bb4d936.svg";
  var ITEM_CATEGORIES = [
    "task",
    "house_rooms",
    "currency",
    "loot",
    "key",
    "labyrinth",
    "dungeon_key",
    "food",
    "tea",
    "coffee",
    "drink",
    "ability_book",
    "equipment",
    "materials",
    "resource"
  ].map((c) => `/item_categories/${c}`);
  var PROCESSABLE_OUTPUTS = new Set(
    [
      "cheese",
      "verdant_cheese",
      "azure_cheese",
      "burble_cheese",
      "crimson_cheese",
      "rainbow_cheese",
      "holy_cheese",
      "eternal_cheese",
      "lumber",
      "birch_lumber",
      "cedar_lumber",
      "purpleheart_lumber",
      "ginkgo_lumber",
      "redwood_lumber",
      "arcane_lumber",
      "ancient_lumber",
      "cotton_fabric",
      "linen_fabric",
      "bamboo_fabric",
      "silk_fabric",
      "radiant_fabric",
      "ethereal_fabric",
      "rough_leather",
      "reptile_leather",
      "gobo_leather",
      "beast_leather",
      "umbral_leather",
      "dragon_leather"
    ].map((s) => `/items/${s}`)
  );
  function formatNum(num) {
    if (!Number.isFinite(num)) return "0";
    const abs = Math.abs(num);
    if (abs <= 999) {
      const f = num.toFixed(1);
      return f.endsWith(".0") ? String(Math.round(num)) : f;
    }
    if (abs <= 99999) return String(Math.ceil(num));
    if (abs <= 9999999) return `${Math.floor(num / 1e3)}K`;
    if (abs <= 9999999999) return `${Math.floor(num / 1e6)}M`;
    return `${Math.floor(num / 1e9)}B`;
  }
  function spriteSvgHtml(prefix, fallback, symbolId) {
    const url = `${resolveSpriteBase(prefix, fallback)}#${escapeHtml(symbolId)}`;
    return `<svg width="18" height="18" style="display:block;flex-shrink:0"><use href="${url}" xlink:href="${url}"></use></svg>`;
  }
  function findMarketplaceComponent(el) {
    return walkReactFiber(el, (f) => f.stateNode?.state && "showPostListing" in f.stateNode.state && typeof f.stateNode.handleQuantityInputChanged === "function" ? f.stateNode : null, 30);
  }
  function createItemCalculatorModule() {
    let ctx = null;
    let unregStyle = null;
    let unsubs = [];
    let tabAbort = null;
    let targets = /* @__PURE__ */ new Map(), catEnabled = /* @__PURE__ */ new Map();
    let tabButton = null, tabPanel = null, listHost = null;
    let houseSelectEl = null, houseLvEl = null;
    let cachedRecipeClient = null, cachedRecipeByOutput = /* @__PURE__ */ new Map();
    let renderTimer = null, lastCharId = null;
    let pendingPrefill = null;
    const getCharScope = () => String(ctx?.gameData.getCharacterId() ?? "default");
    const loadSaved = () => {
      if (!ctx) return;
      const scope = lastCharId = getCharScope();
      const savedTargets = ctx.storage.get(`${STORAGE_KEY_TARGETS}_${scope}`, []);
      const savedCats = ctx.storage.get(`${STORAGE_KEY_CATS}_${scope}`, {});
      targets = new Map(savedTargets.filter((t) => t?.itemHrid).map((t) => [t.itemHrid, t]));
      catEnabled = new Map(ITEM_CATEGORIES.map((c) => [c, typeof savedCats[c] === "boolean" ? savedCats[c] : true]));
    };
    const saveAll = () => {
      if (!ctx) return;
      const scope = getCharScope();
      ctx.storage.set(`${STORAGE_KEY_TARGETS}_${scope}`, Array.from(targets.values()));
      ctx.storage.set(`${STORAGE_KEY_CATS}_${scope}`, Object.fromEntries(catEnabled.entries()));
    };
    const saveAndRender = () => {
      saveAll();
      renderCalculatorContent();
    };
    const getItemCategory = (hrid, override) => {
      if (override) return override;
      if (hrid.startsWith("/house_rooms/")) return "/item_categories/house_rooms";
      if (PROCESSABLE_OUTPUTS.has(hrid)) return "/item_categories/materials";
      if (hrid.endsWith("_tea")) return "/item_categories/tea";
      if (hrid.endsWith("_coffee")) return "/item_categories/coffee";
      return ctx?.gameData.getClientData()?.itemDetailMap?.[hrid]?.categoryHrid || "/item_categories/materials";
    };
    const getDrinkConcentration = () => {
      const cd = ctx?.gameData.getClientData();
      if (!cd) return 1;
      const items = ctx?.gameData.getCharacterItems() || [];
      const talismans = ctx?.gameData.getCharacterTalismans() || [];
      const equippedConc = computeDrinkConcentrationScale(cd, items, null, talismans);
      if (equippedConc > 1) return equippedConc;
      const gp = cd.itemDetailMap?.["/items/guzzling_pouch"]?.equipmentDetail;
      const mult = cd.enhancementLevelTotalBonusMultiplierTable || [];
      let bestEnh = -1;
      for (const item of items) {
        if (item?.itemHrid === "/items/guzzling_pouch") bestEnh = Math.max(bestEnh, item.enhancementLevel || 0);
      }
      return bestEnh < 0 || !gp ? 1 : 1 + (gp.noncombatStats?.drinkConcentration || 0) + (gp.noncombatEnhancementBonuses?.drinkConcentration || 0) * (mult[bestEnh] || 0);
    };
    const getProductionActionByOutput = (cd, itemHrid) => {
      if (cachedRecipeClient !== cd) {
        cachedRecipeClient = cd;
        cachedRecipeByOutput = /* @__PURE__ */ new Map();
        for (const act of Object.values(cd?.actionDetailMap || {})) {
          if (!act || act.function !== "/action_functions/production" || !Array.isArray(act.outputItems)) continue;
          const actType = typeof act.type === "string" ? act.type.split("/").pop() || "" : "";
          for (const out of act.outputItems) {
            if (typeof out?.itemHrid === "string" && out.itemHrid && !cachedRecipeByOutput.has(out.itemHrid)) {
              cachedRecipeByOutput.set(out.itemHrid, { actType, action: act });
            }
          }
        }
      }
      return cachedRecipeByOutput.get(itemHrid) || null;
    };
    const getHouseMaxLevel = (cd, roomHrid) => {
      const rooms = roomHrid ? [cd?.houseRoomDetailMap?.[roomHrid]] : Object.values(cd?.houseRoomDetailMap || {});
      let maxLv = 8;
      for (const r of rooms) {
        if (!r?.upgradeCostsMap || typeof r.upgradeCostsMap !== "object") continue;
        for (const k of Object.keys(r.upgradeCostsMap)) {
          const n = Number(k);
          if (Number.isFinite(n) && n > maxLv) maxLv = Math.floor(n);
        }
      }
      return maxLv;
    };
    const tryGetRecipe = (itemHrid) => {
      const cd = ctx?.gameData.getClientData();
      if (!ctx || !cd) return null;
      const slug = itemHrid.split("/").pop() || "";
      const shop = cd.shopItemDetailMap?.[`/shop_items/${slug}`];
      if (shop?.category === "/shop_categories/dungeon" && Array.isArray(shop.costs)) {
        return { inputs: shop.costs.map((c) => ({ itemHrid: c.itemHrid, count: c.count })), outputCount: 1 };
      }
      let matchedActType = "", act = null;
      for (const actType of ["cheesesmithing", "crafting", "tailoring", "cooking", "brewing"]) {
        const candidate = cd.actionDetailMap?.[`/actions/${actType}/${slug}`];
        if (candidate) {
          matchedActType = actType;
          act = candidate;
          break;
        }
      }
      if (!act) {
        const fallback = getProductionActionByOutput(cd, itemHrid);
        if (fallback) {
          matchedActType = fallback.actType;
          act = fallback.action;
        }
      }
      if (!act) return null;
      const drinkSlots = ctx.gameData.getActionTypeDrinkSlots(), conc = getDrinkConcentration();
      const drinks = drinkSlots.get(`/action_types/${matchedActType}`) || [];
      const artisanRate = readBuffValueFromItem(cd, "/items/artisan_tea", "/buff_types/artisan") || 0.1;
      const gourmetRate = readBuffValueFromItem(cd, "/items/gourmet_tea", "/buff_types/gourmet") || 0.12;
      const artisan = drinks.some((d) => d?.itemHrid === "/items/artisan_tea") ? artisanRate * conc : 0;
      const gourmet = drinks.some((d) => d?.itemHrid === "/items/gourmet_tea") && (matchedActType === "cooking" || matchedActType === "brewing") ? gourmetRate * conc : 0;
      const inputs = (act.inputItems || []).map((i) => ({ itemHrid: i.itemHrid, count: i.count * (1 - artisan) }));
      if (act.upgradeItemHrid) inputs.push({ itemHrid: act.upgradeItemHrid, count: 1 });
      const out = (act.outputItems || []).find((o) => o.itemHrid === itemHrid);
      return { inputs, outputCount: (out?.count || 1) * (1 + gourmet) };
    };
    const computeRequiredMap = (inventoryPool) => {
      const result = /* @__PURE__ */ new Map(), queue = /* @__PURE__ */ new Map();
      const cd = ctx?.gameData.getClientData(), houseRooms = ctx?.gameData.getHouseRooms() || /* @__PURE__ */ new Map();
      const enqueueRecipe = (hrid, amount) => {
        const recipe = tryGetRecipe(hrid);
        if (!recipe) return;
        const times = Math.ceil(amount / recipe.outputCount);
        for (const inp of recipe.inputs) queue.set(inp.itemHrid, (queue.get(inp.itemHrid) || 0) + inp.count * times);
      };
      for (const target of targets.values()) {
        if (!target.needCalc || catEnabled.get(getItemCategory(target.itemHrid, target.categoryOverride)) === false) continue;
        if (target.itemHrid.startsWith("/house_rooms/")) {
          const curLv = houseRooms.get(target.itemHrid)?.level || 0;
          const costsMap = cd?.houseRoomDetailMap?.[target.itemHrid]?.upgradeCostsMap;
          const maxLv = getHouseMaxLevel(cd, target.itemHrid);
          for (let lv = curLv + 1; costsMap && lv <= target.count && lv <= maxLv; lv++) {
            for (const c of Array.isArray(costsMap[lv]) ? costsMap[lv] : []) queue.set(c.itemHrid, (queue.get(c.itemHrid) || 0) + c.count);
          }
        } else if (target.count < 0) {
          inventoryPool.set(target.itemHrid, (inventoryPool.get(target.itemHrid) || 0) - target.count);
        } else if (target.categoryOverride === "/item_categories/task" && (target.taskRemaining || 0) > 0) {
          const crafted = Math.max(0, (inventoryPool.get(target.itemHrid) || 0) - (target.ownedAtImport || 0));
          if (crafted > (target.maxCrafted || 0)) target.maxCrafted = crafted;
          const remTask = Math.max(0, (target.taskRemaining || 0) - (target.maxCrafted || 0));
          if (remTask > 0) {
            result.set(target.itemHrid, (result.get(target.itemHrid) || 0) + remTask);
            inventoryPool.set(target.itemHrid, (inventoryPool.get(target.itemHrid) || 0) + remTask);
            enqueueRecipe(target.itemHrid, remTask);
          }
        } else {
          queue.set(target.itemHrid, (queue.get(target.itemHrid) || 0) + target.count);
        }
      }
      let guard = 0;
      while (queue.size > 0 && guard++ < 5e3) {
        const [hrid, need] = queue.entries().next().value;
        queue.delete(hrid);
        const have = inventoryPool.get(hrid) || 0, used = Math.min(have, need), remain = need - used;
        if (used > 0) inventoryPool.set(hrid, have - used);
        if (remain > 0) {
          result.set(hrid, (result.get(hrid) || 0) + remain);
          enqueueRecipe(hrid, remain);
        }
      }
      return result;
    };
    const tryApplyMarketPrefill = () => {
      if (!pendingPrefill) return;
      if (Date.now() > pendingPrefill.expiresAt && !pendingPrefill.seen) {
        pendingPrefill = null;
        return;
      }
      const matchingMarket = Array.from(document.querySelectorAll('[class*="MarketplacePanel_marketListings"]')).some((p) => {
        if (!isFastVisible(p)) return false;
        const comp = findMarketplaceComponent(p);
        return comp?.state?.itemHrid === pendingPrefill?.itemHrid && Number(comp?.state?.enhancementLevel || 0) === 0;
      });
      if (matchingMarket) pendingPrefill.seen = true;
      else if (pendingPrefill.seen) {
        pendingPrefill = null;
        return;
      }
      for (const input of document.querySelectorAll('[class*="MarketplacePanel_modalContent"] [class*="quantityInputs"] input')) {
        if (pendingPrefill.filledInputs.has(input) || input.disabled || input.readOnly || !isFastVisible(input)) continue;
        const comp = findMarketplaceComponent(input);
        if (!comp?.state?.showPostListing || comp.state.isSell !== false || comp.state.itemHrid !== pendingPrefill.itemHrid || Number(comp.state.enhancementLevelInput || 0) !== 0) continue;
        pendingPrefill.filledInputs.add(input);
        setReactInputValue2(input, pendingPrefill.quantity, false);
      }
    };
    const openMarketAndPrefill = (itemHrid, qty) => {
      const count = Math.ceil(qty), core = ctx?.gameData.getReactGameCore();
      if (!ctx || !itemHrid.startsWith("/items/") || !Number.isSafeInteger(count) || count <= 0 || typeof core?.handleGoToMarketplace !== "function") return;
      pendingPrefill = { itemHrid, quantity: count, seen: false, filledInputs: /* @__PURE__ */ new WeakSet(), expiresAt: Date.now() + 1e4 };
      try {
        core.handleGoToMarketplace(itemHrid, 0);
        tryApplyMarketPrefill();
      } catch {
        pendingPrefill = null;
      }
    };
    const importTasksToCalculator = () => {
      const actionDetailMap = ctx?.gameData.getClientData()?.actionDetailMap;
      if (!ctx || !actionDetailMap) return 0;
      const taskEls = (ctx.domScheduler.getActiveRouteElement() || document).querySelectorAll('[class*="RandomTask_randomTask"]');
      if (!taskEls.length) return 0;
      const inv = buildInventoryMap(ctx.gameData.getCharacterItems());
      const taskInfoMap = /* @__PURE__ */ new Map();
      for (const el of taskEls) {
        const actionHrid = walkReactFiber(el, (f) => f.memoizedProps?.task?.actionHrid || f.memoizedProps?.randomTask?.actionHrid || f.memoizedProps?.actionHrid || null, 20);
        const info = actionHrid ? el.querySelector('[class*="RandomTask_taskInfo"]') : null;
        if (!actionHrid || !info) continue;
        let done = 0, total = 0;
        for (const div of info.querySelectorAll("div")) {
          const m = (div.textContent || "").match(/(\d[\d,]*)\s*\/\s*(\d[\d,]*)/);
          if (m) {
            done = parseInt(m[1].replace(/,/g, ""), 10) || 0;
            total = parseInt(m[2].replace(/,/g, ""), 10) || 0;
            break;
          }
        }
        const rem = Math.max(0, total - done), act = actionDetailMap[actionHrid];
        const outHrid = rem > 0 && act?.inputItems?.length && act?.outputItems?.length ? act.outputItems[0]?.itemHrid : "";
        if (!outHrid) continue;
        const prev = taskInfoMap.get(outHrid) || { done: 0, total: 0, remaining: 0 };
        taskInfoMap.set(outHrid, { done: prev.done + done, total: prev.total + total, remaining: prev.remaining + rem });
      }
      if (!taskInfoMap.size) return 0;
      for (const [k, v] of targets) if (v.categoryOverride === "/item_categories/task") targets.delete(k);
      for (const [outHrid, stat] of taskInfoMap) {
        targets.set(outHrid, {
          itemHrid: outHrid,
          count: stat.total,
          needCalc: true,
          categoryOverride: "/item_categories/task",
          taskRemaining: stat.remaining,
          taskDone: stat.done,
          taskTotal: stat.total,
          ownedAtImport: inv.get(outHrid) || 0,
          maxCrafted: 0
        });
      }
      saveAll();
      scheduleRender();
      return taskInfoMap.size;
    };
    const itemIconHtml = (hrid, isHouse = false) => isHouse ? spriteSvgHtml("skills_sprite", SKILLS_SPRITE, (ctx?.gameData.getClientData()?.houseRoomDetailMap?.[hrid]?.skillHrid || "").split("/").pop() || "house") : spriteSvgHtml("items_sprite", ITEMS_SPRITE, hrid.split("/").pop() || "");
    const renderCalculatorContent = () => {
      if (!ctx || !listHost || !tabPanel || tabPanel.style.display === "none") return;
      const { t } = ctx.i18n, inv = buildInventoryMap(ctx.gameData.getCharacterItems()), houseRooms = ctx.gameData.getHouseRooms();
      const totalNeeds = computeRequiredMap(/* @__PURE__ */ new Map()), remainNeeds = computeRequiredMap(new Map(inv));
      const cd = ctx.gameData.getClientData(), sortIdx = (hrid) => cd?.itemDetailMap?.[hrid]?.sortIndex || 9999;
      const catRows = /* @__PURE__ */ new Map();
      for (const entry of targets.values()) {
        const cat = getItemCategory(entry.itemHrid, entry.categoryOverride);
        let arr = catRows.get(cat);
        if (!arr) catRows.set(cat, arr = []);
        arr.push(entry);
      }
      const leftEl = listHost.querySelector(".mwi-lite-calc-left");
      const rightEl = listHost.querySelector(".mwi-lite-calc-right");
      if (!leftEl || !rightEl) return;
      const buyTitle = escapeHtml(t("双击前往市场购买缺口", "Dbl-click to buy shortage in Market"));
      const orderedCats = [...ITEM_CATEGORIES, ...Array.from(catRows.keys()).filter((c) => !ITEM_CATEGORIES.includes(c))];
      const leftHtml = [];
      for (const cat of orderedCats) {
        const list = catRows.get(cat);
        if (!list?.length) continue;
        list.sort((a, b) => sortIdx(a.itemHrid) - sortIdx(b.itemHrid));
        const isCatOn = catEnabled.get(cat) !== false;
        const catTitle = cat === "/item_categories/task" ? t("任务", "Tasks") : cat === "/item_categories/house_rooms" ? t("房屋", "House") : ctx.i18n.getName(cat, "itemCategoryNames") || cat.split("/").pop() || "";
        const rowsHtml = list.map((item) => {
          const isHouse = item.itemHrid.startsWith("/house_rooms/"), isTask = item.categoryOverride === "/item_categories/task";
          const label = isHouse ? ctx.i18n.getHouseRoomName(item.itemHrid) : ctx.i18n.getItemName(item.itemHrid);
          const owned = isHouse ? houseRooms.get(item.itemHrid)?.level || 0 : isTask ? Math.min((item.taskDone || 0) + (item.maxCrafted || 0), item.taskTotal || item.count) : inv.get(item.itemHrid) || 0;
          const hEsc = escapeHtml(item.itemHrid);
          const buyAttrs = isHouse ? "" : ` title="${buyTitle}" data-buy-hrid="${hEsc}" data-buy-qty="${Math.max(1, item.count - (inv.get(item.itemHrid) || 0))}"`;
          return `<div class="mwi-lite-calc-row ${item.needCalc ? "" : "off"}"><input type="checkbox" data-act="item-toggle" data-hrid="${hEsc}"${item.needCalc ? " checked" : ""}/><div class="mwi-lite-calc-itemname"${buyAttrs}>${itemIconHtml(item.itemHrid, isHouse)}<span>${escapeHtml(label)}</span></div><div class="mwi-lite-calc-rightctrl"><span>${formatNum(owned)}</span>/<input type="text" class="mwi-px-input mwi-lite-calc-num" data-act="item-count" data-hrid="${hEsc}" value="${item.count}"${isTask ? " readonly" : ""}/><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-calc-del" data-act="item-del" data-hrid="${hEsc}">✕</button></div></div>`;
        }).join("");
        const cEsc = escapeHtml(cat);
        leftHtml.push(`<details class="mwi-px-card mwi-lite-calc-cat ${isCatOn ? "active" : "muted"}" open><summary><input type="checkbox" data-act="cat-toggle" data-cat="${cEsc}"${isCatOn ? " checked" : ""}/><span>${escapeHtml(catTitle)}</span><span class="mwi-lite-calc-x" data-act="cat-clear" data-cat="${cEsc}">✕</span></summary>${rowsHtml}</details>`);
      }
      leftEl.innerHTML = leftHtml.join("");
      let estTotalGold = 0;
      const shortageRows = [], reqRows = [];
      const shortTip = escapeHtml(t("双击前往市场自动填入缺口数量", "Dbl-click to open Market & prefill shortage"));
      for (const hrid of Array.from(totalNeeds.keys()).sort((a, b) => sortIdx(a) - sortIdx(b))) {
        const req = totalNeeds.get(hrid) || 0, short = remainNeeds.get(hrid) || 0, have = inv.get(hrid) || 0;
        const nameHtml = `<div class="mwi-lite-calc-itemname">${itemIconHtml(hrid)}<span>${escapeHtml(ctx.i18n.getItemName(hrid))}</span></div>`;
        const buyAttrs = short > 0 ? ` data-buy-hrid="${escapeHtml(hrid)}" data-buy-qty="${short}"` : "";
        if (short > 0) {
          const p = ctx.marketStore.getPrice(hrid, 0);
          estTotalGold += (p?.ask ?? p?.bid ?? 0) * short;
          shortageRows.push(`<div class="mwi-lite-calc-row" title="${shortTip}"${buyAttrs}>${nameHtml}<span class="mwi-lite-calc-short-badge">${formatNum(short)}</span></div>`);
        }
        reqRows.push(`<div class="mwi-lite-calc-row"${buyAttrs}>${nameHtml}<span style="color:${short > 0 ? "#f87171" : "#86efac"}">${formatNum(short > 0 ? -short : have)} / ${formatNum(req)}</span></div>`);
      }
      rightEl.innerHTML = `<details class="mwi-px-card mwi-lite-calc-shortages" open><summary>${escapeHtml(`${t("缺口", "Shortages")}${estTotalGold > 0 ? ` (≈ ${formatNum(estTotalGold)})` : ""}`)}</summary><div>${shortageRows.join("")}</div></details><details class="mwi-px-card mwi-lite-calc-required"><summary>${escapeHtml(t("详情 (净值/总需求)", "Details (Net/Required)"))}</summary><div>${reqRows.join("")}</div></details>`;
    };
    const scheduleRender = () => {
      if (!tabPanel || tabPanel.style.display === "none") return;
      if (renderTimer !== null) clearTimeout(renderTimer);
      renderTimer = window.setTimeout(() => {
        renderTimer = null;
        renderCalculatorContent();
      }, 180);
    };
    const syncHouseSelectOptions = () => {
      if (!ctx || !houseSelectEl) return;
      const cd = ctx.gameData.getClientData();
      const rooms = Object.values(cd?.houseRoomDetailMap || {}).sort((a, b) => (a.sortIndex ?? 99) - (b.sortIndex ?? 99));
      if (!rooms.length) return;
      const prevVal = houseSelectEl.value;
      const sig = `${ctx.i18n.getLang()}|${rooms.map((r) => r.hrid).join(",")}`;
      if (houseSelectEl.dataset.mwiHouseSig !== sig) {
        houseSelectEl.dataset.mwiHouseSig = sig;
        houseSelectEl.innerHTML = rooms.map((hr) => `<option value="${escapeHtml(hr.hrid)}">${escapeHtml(ctx.i18n.getHouseRoomName(hr.hrid))}</option>`).join("");
        if (prevVal && rooms.some((r) => r.hrid === prevVal)) houseSelectEl.value = prevVal;
      }
      if (houseLvEl) houseLvEl.max = String(getHouseMaxLevel(cd, houseSelectEl.value || void 0));
    };
    const buildCalculatorPanelDom = () => {
      const { t } = ctx.i18n;
      const cd = ctx.gameData.getClientData();
      const maxLv = getHouseMaxLevel(cd);
      const houseOpts = Object.values(cd?.houseRoomDetailMap || {}).sort((a, b) => (a.sortIndex ?? 99) - (b.sortIndex ?? 99)).map((hr) => `<option value="${escapeHtml(hr.hrid)}">${escapeHtml(ctx.i18n.getHouseRoomName(hr.hrid))}</option>`).join("");
      const root = createEl("div", {
        className: "mwi-px-panel mwi-lite-calc-root",
        "data-mwi-lite": "1",
        innerHTML: `<div class="mwi-lite-calc-topbar">
        <div class="mwi-lite-calc-searchbox"><input type="text" class="mwi-px-input mwi-lite-calc-search" placeholder="${escapeHtml(t("搜索物品名称...", "Search item..."))}"/>
          <input type="text" class="mwi-px-input mwi-lite-calc-qty" value="1"/><button type="button" class="mwi-px-btn mwi-px-btn-green mwi-lite-calc-add" data-act="add-item">${escapeHtml(t("添加", "Add"))}</button>
          <button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lite-calc-clear" data-act="clear-all">${escapeHtml(t("清空", "Clear"))}</button><div class="mwi-lite-calc-dropdown" style="display:none"></div></div>
        <div class="mwi-lite-calc-housebox"><select class="mwi-px-input mwi-lite-calc-house">${houseOpts}</select><input type="number" min="1" max="${maxLv}" value="1" class="mwi-px-input mwi-lite-calc-lv"/>
          <button type="button" class="mwi-px-btn mwi-px-btn-green mwi-lite-calc-add" data-act="add-house">${escapeHtml(t("房屋", "+Room"))}</button></div>
      </div><div class="mwi-lite-calc-columns"><div class="mwi-lite-calc-left"></div><div class="mwi-lite-calc-right"></div></div>`
      });
      const searchInput = root.querySelector(".mwi-lite-calc-search");
      const qtyInput = root.querySelector(".mwi-lite-calc-qty");
      const dropdown = root.querySelector(".mwi-lite-calc-dropdown");
      const houseSelect = houseSelectEl = root.querySelector(".mwi-lite-calc-house");
      const houseLv = houseLvEl = root.querySelector(".mwi-lite-calc-lv");
      listHost = root.querySelector(".mwi-lite-calc-columns");
      syncHouseSelectOptions();
      const commitItem = () => {
        const hrid = ctx.i18n.getItemHridByName(searchInput.value.trim());
        if (!hrid) return;
        const cnt = parseInt(qtyInput.value, 10) || 1, existing = targets.get(hrid);
        if (existing) {
          if (existing.categoryOverride !== "/item_categories/task") existing.count += cnt;
        } else targets.set(hrid, { itemHrid: hrid, count: cnt, needCalc: true });
        searchInput.value = "";
        qtyInput.value = "1";
        dropdown.style.display = "none";
        saveAndRender();
      };
      searchInput.addEventListener("input", () => {
        const q = searchInput.value.trim().toLowerCase(), itemMap = q ? ctx?.gameData.getClientData()?.itemDetailMap : null;
        const hits = itemMap ? Object.keys(itemMap).filter((h) => ctx.i18n.getItemName(h).toLowerCase().includes(q)).slice(0, 30) : [];
        if (!hits.length) {
          dropdown.style.display = "none";
          return;
        }
        dropdown.innerHTML = hits.map((h) => `<div class="mwi-lite-calc-opt" data-pick="${escapeHtml(ctx.i18n.getItemName(h))}">${itemIconHtml(h)}<span>${escapeHtml(ctx.i18n.getItemName(h))}</span></div>`).join("");
        dropdown.style.display = "block";
      });
      searchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") commitItem();
        else if (e.key === "Escape") dropdown.style.display = "none";
      });
      root.addEventListener("click", (e) => {
        const el = e.target instanceof Element ? e.target.closest("[data-act],[data-pick]") : null;
        if (!el) return;
        if (el.dataset.pick !== void 0) {
          searchInput.value = el.dataset.pick;
          dropdown.style.display = "none";
          return;
        }
        const act = el.dataset.act;
        if (act === "add-item") commitItem();
        else if (act === "clear-all") {
          targets.clear();
          saveAndRender();
        } else if (act === "add-house" && houseSelect.value) {
          const maxLv2 = getHouseMaxLevel(ctx.gameData.getClientData(), houseSelect.value);
          targets.set(houseSelect.value, { itemHrid: houseSelect.value, count: Math.max(1, Math.min(maxLv2, parseInt(houseLv.value, 10) || 1)), needCalc: true });
          saveAndRender();
        } else if (act === "cat-clear" && el.dataset.cat) {
          e.preventDefault();
          e.stopPropagation();
          for (const [k, v] of targets) if (getItemCategory(v.itemHrid, v.categoryOverride) === el.dataset.cat) targets.delete(k);
          saveAndRender();
        } else if (act === "item-del" && el.dataset.hrid) {
          targets.delete(el.dataset.hrid);
          saveAndRender();
        }
      });
      listHost.addEventListener("change", (e) => {
        const inp = e.target instanceof HTMLInputElement ? e.target : null;
        if (!inp) return;
        const act = inp.dataset.act, entry = inp.dataset.hrid ? targets.get(inp.dataset.hrid) : void 0;
        if (act === "cat-toggle" && inp.dataset.cat) {
          catEnabled.set(inp.dataset.cat, inp.checked);
          saveAndRender();
        } else if (act === "item-toggle" && entry) {
          entry.needCalc = inp.checked;
          saveAndRender();
        } else if (act === "item-count" && entry && entry.categoryOverride !== "/item_categories/task") {
          entry.count = parseInt(inp.value, 10) || 0;
          saveAndRender();
        }
      });
      listHost.addEventListener("dblclick", (e) => {
        const buyEl = e.target instanceof Element ? e.target.closest("[data-buy-hrid]") : null;
        if (buyEl?.dataset.buyHrid) openMarketAndPrefill(buyEl.dataset.buyHrid, Number(buyEl.dataset.buyQty) || 1);
      });
      return root;
    };
    const toggleCalcTab = (panelsContainer, gameButtons, showMine) => {
      for (const p of Array.from(panelsContainer.children)) {
        if (p !== tabPanel) p.style.display = showMine ? "none" : p.style.display === "none" ? "" : p.style.display;
      }
      if (tabPanel) tabPanel.style.display = showMine ? "" : "none";
      if (showMine) gameButtons.forEach((b) => {
        b.classList.remove("Mui-selected");
        b.tabIndex = -1;
      });
      if (tabButton) {
        tabButton.classList.toggle("Mui-selected", showMine);
        tabButton.tabIndex = showMine ? 0 : -1;
      }
      if (showMine) renderCalculatorContent();
      ctx?.domScheduler.scheduleRun(false);
    };
    let lastTabMissTs = 0;
    let lastTabMissRoute = null;
    const ensureTabInjected = (route) => {
      if (!ctx) return;
      if (lastTabMissTs > 0 && lastTabMissRoute === route && Date.now() - lastTabMissTs < 600) return;
      const container = document.querySelector('[class^="CharacterManagement_tabsComponentContainer"]') || document.querySelector('[class*="CharacterManagement_tabsComponentContainer"]');
      if (!container) {
        lastTabMissTs = Date.now();
        lastTabMissRoute = route;
        return;
      }
      const tabs = container.querySelector('[class*="TabsComponent_tabsContainer"]');
      const panels = container.querySelector('[class*="TabsComponent_tabPanelsContainer"]');
      if (!tabs || !panels) {
        lastTabMissTs = Date.now();
        lastTabMissRoute = route;
        return;
      }
      lastTabMissTs = 0;
      if (lastCharId !== getCharScope()) loadSaved();
      if (document.getElementById(TAB_BTN_ID)) {
        const gBtns = Array.from(tabs.querySelectorAll("button")).filter((b) => b.id !== TAB_BTN_ID);
        if (tabPanel && tabPanel.style.display !== "none" && gBtns.some((b) => b.classList.contains("Mui-selected"))) toggleCalcTab(panels, gBtns, false);
        return;
      }
      const gameButtons = Array.from(tabs.querySelectorAll("button"));
      const samplePanel = panels.children[0];
      if (!gameButtons.length || !samplePanel) return;
      tabAbort?.abort();
      tabAbort = new AbortController();
      const { signal } = tabAbort;
      tabButton = gameButtons[gameButtons.length - 1].cloneNode(true);
      tabButton.id = TAB_BTN_ID;
      tabButton.setAttribute("data-mwi-lite", "1");
      tabButton.classList.remove("Mui-selected");
      tabButton.tabIndex = -1;
      (tabButton.children[0] || tabButton).textContent = ctx.i18n.t("MWI计算器", "Calculator");
      gameButtons[0].parentElement?.appendChild(tabButton);
      tabPanel = createEl("div", {
        id: TAB_PANEL_ID,
        "data-mwi-lite": "1",
        className: samplePanel.className.replace(/TabPanel_hidden__[A-Za-z0-9_-]+/g, "").trim(),
        style: "display:none"
      }, buildCalculatorPanelDom());
      panels.appendChild(tabPanel);
      gameButtons.forEach((b) => b.addEventListener("click", () => toggleCalcTab(panels, gameButtons, false), { capture: true, signal }));
      tabButton.addEventListener("click", () => toggleCalcTab(panels, gameButtons, true), { capture: true, signal });
    };
    const ensureImportTasksButton = () => {
      if (!ctx) return;
      const info = (ctx.domScheduler.getActiveRouteElement() || document).querySelector('[class*="TasksPanel_taskBoardInfo"]');
      if (!info || info.querySelector(`.${IMPORT_BTN_CLASS}`)) return;
      const btn = createEl("button", {
        type: "button",
        className: `mwi-px-btn ${IMPORT_BTN_CLASS}`,
        "data-mwi-lite": "1",
        textContent: ctx.i18n.t("导入计算器", "Import to Calc"),
        onClick: () => {
          if (importTasksToCalculator() === 0) alert(ctx.i18n.t("未找到可导入的制造任务", "No crafting tasks found"));
        }
      });
      (info.querySelector('[class*="TasksPanel_taskSlotCount"]') || info).appendChild(btn);
    };
    return {
      id: "planner-item-calculator",
      nameZh: "物品规划计算器",
      nameEn: "Item Planner Calculator",
      descriptionZh: "目标物品/房屋材料递归计算、导入制造任务、库存抵扣与缺口双击跳市场自动填量",
      descriptionEn: "Recursive crafting & house material planner with task import and market shortage prefill",
      category: "planner",
      defaultEnabled: true,
      domScope: DOM_SCOPE.HEADER | DOM_SCOPE.ROUTE,
      init(context) {
        ctx = context;
        loadSaved();
        unregStyle = ctx.addStyle(
          "planner-item-calculator",
          `.${IMPORT_BTN_CLASS}{margin-left:8px}.mwi-lite-calc-root{display:flex;flex-direction:column;gap:8px;padding:8px;font-size:12px}
.mwi-lite-calc-topbar{display:flex;flex-wrap:wrap;gap:6px}.mwi-lite-calc-searchbox,.mwi-lite-calc-housebox{display:flex;align-items:center;gap:4px;background:#141f46;border:1px solid var(--mwi-px-border-inner,#4f6fc4);padding:4px;position:relative}
.mwi-lite-calc-searchbox{flex:1.4;min-width:240px}.mwi-lite-calc-housebox{flex:1;min-width:180px}.mwi-lite-calc-searchbox>input:first-child,.mwi-lite-calc-housebox select{flex:1;min-width:60px}
.mwi-lite-calc-qty{width:52px}.mwi-lite-calc-lv{width:42px}.mwi-lite-calc-columns{display:grid;grid-template-columns:1.3fr 1fr;gap:8px;align-items:start}
.mwi-lite-calc-dropdown{position:absolute;left:4px;top:34px;width:224px;max-height:280px;overflow-y:auto;background:#0e1634;border:2px solid var(--mwi-px-border,#9dbbff);box-shadow:0 0 0 2px #070b16;z-index:1200;padding:3px}
.mwi-lite-calc-opt{display:flex;align-items:center;gap:6px;padding:4px 6px;cursor:pointer}.mwi-lite-calc-opt:hover{background:#22356b}
.mwi-lite-calc-cat,.mwi-lite-calc-shortages,.mwi-lite-calc-required{border-width:1px;margin-bottom:6px;padding:3px}
.mwi-lite-calc-cat.active>summary{background:#165132;border-bottom:1px solid #4ade80}.mwi-lite-calc-cat.muted>summary{background:#1c284f}
.mwi-lite-calc-shortages>summary{background:#6b2416;border-bottom:1px solid #f87171}.mwi-lite-calc-required>summary{background:#22356b;border-bottom:1px solid #8eb1ff}
.mwi-lite-calc-root summary{display:flex;align-items:center;gap:5px;padding:3px 6px;cursor:pointer;font-weight:700}.mwi-lite-calc-x{margin-left:auto;color:#fca5a5;padding:0 4px;cursor:pointer}
.mwi-lite-calc-row{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:3px 5px;border-bottom:1px dashed #223468}.mwi-lite-calc-row.off{opacity:.55}
.mwi-lite-calc-itemname{display:flex;align-items:center;gap:5px;cursor:pointer;min-width:0;overflow:hidden}.mwi-lite-calc-itemname span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mwi-lite-calc-rightctrl{display:flex;align-items:center;gap:4px}.mwi-lite-calc-num{width:56px;padding:2px 4px;text-align:right}
.mwi-lite-calc-short-badge{background:#141f46;border:1px solid var(--mwi-px-gold,#fde047);color:var(--mwi-px-gold,#fde047);padding:1px 6px;font-weight:700}`
        );
        unsubs = [
          ctx.gameData.on("client_data_ready", () => {
            syncHouseSelectOptions();
            scheduleRender();
          }),
          ctx.gameData.on("character_initialized", () => {
            loadSaved();
            syncHouseSelectOptions();
            scheduleRender();
          }),
          ctx.gameData.on("items_updated", scheduleRender),
          ctx.gameData.on("house_rooms_updated", () => {
            syncHouseSelectOptions();
            scheduleRender();
          }),
          ctx.marketStore.onPriceUpdate(scheduleRender)
        ];
        return () => {
          tabAbort?.abort();
          tabAbort = null;
          unsubs.forEach((u) => u());
          unsubs = [];
          unregStyle?.();
          unregStyle = null;
          if (renderTimer !== null) {
            clearTimeout(renderTimer);
            renderTimer = null;
          }
          pendingPrefill = null;
          document.getElementById(TAB_BTN_ID)?.remove();
          document.getElementById(TAB_PANEL_ID)?.remove();
          document.querySelectorAll(`.${IMPORT_BTN_CLASS}`).forEach((el) => el.remove());
          tabButton = null;
          tabPanel = null;
          listHost = null;
          houseSelectEl = null;
          houseLvEl = null;
          cachedRecipeClient = null;
          cachedRecipeByOutput.clear();
          ctx = null;
        };
      },
      onDom(_doc, route) {
        if (!tabButton?.isConnected || !tabPanel?.isConnected) ensureTabInjected(route);
        if (route === "tasks") ensureImportTasksButton();
        if (pendingPrefill) tryApplyMarketPrefill();
      }
    };
  }

  // src/features/planner/queue-next.ts
  var MENU_SEL = '[class*="QueuedActions_queuedActionsEditMenu"]';
  var ROW_SEL = '[class*="QueuedActions_action__"][data-action-id]';
  var NEXT_ATTR = "data-mwi-lite-queue-next";
  function createNextIcon(refSvg) {
    const icon = refSvg.cloneNode(false);
    icon.setAttribute("aria-label", "next");
    icon.setAttribute("viewBox", "0 0 20 20");
    icon.removeAttribute("fill");
    icon.innerHTML = '<path d="M0 1.5h20M0 5.5h20" stroke="#FEFEFE" stroke-width="3"/><path d="M10 9 0 19h20L10 9Z" fill="#FEFEFE"/>';
    return icon;
  }
  function readVerifiedQueueState(menuEl) {
    const owner = walkReactFiber(
      menuEl,
      (f) => {
        const inst = f.stateNode, p = inst?.props;
        return inst && p && Array.isArray(p.characterActions) && typeof p.moveCharacterActionHandler === "function" ? inst : null;
      },
      48
    );
    const actions = owner?.props?.characterActions;
    if (!owner || !Array.isArray(actions) || actions.length < 2) return null;
    const currentId = Number(actions[0]?.id);
    if (!Number.isSafeInteger(currentId) || currentId <= 0) return null;
    const pendingIds = actions.slice(1).filter((a) => !a?.partyID).map((a) => Number(a?.id));
    if (pendingIds.some((id) => !Number.isSafeInteger(id) || id <= 0)) return null;
    const rows = Array.from(menuEl.querySelectorAll(ROW_SEL)).filter((r) => r.closest(MENU_SEL) === menuEl);
    if (rows.length !== pendingIds.length || rows.some((r, i) => Number(r.getAttribute("data-action-id")) !== pendingIds[i])) return null;
    return { owner, currentId, pendingIds, rows };
  }
  function createQueueNextModule() {
    let ctx = null;
    let unregStyle = null;
    let unregWs = null;
    let pendingLock = null;
    const clearLock = () => {
      if (!pendingLock) return;
      clearTimeout(pendingLock.timer);
      pendingLock = null;
    };
    const syncMenu = () => {
      if (!ctx) return;
      const menu = document.querySelector(MENU_SEL);
      if (!menu) return clearLock();
      const snap = readVerifiedQueueState(menu);
      if (!snap) return;
      if (pendingLock && (snap.currentId === pendingLock.targetId || !snap.pendingIds.includes(pendingLock.targetId) || snap.pendingIds[0] === pendingLock.targetId)) {
        clearLock();
      }
      snap.rows.forEach((row, index) => {
        const actionId = snap.pendingIds[index];
        const topBtn = Array.from(row.querySelectorAll("button")).find((b) => !b.hasAttribute(NEXT_ATTR) && b.querySelector('svg[aria-label="top"]'));
        const topIcon = topBtn?.querySelector('svg[aria-label="top"]');
        if (!topBtn || !topIcon) return;
        let nextBtn = row.querySelector(`button[${NEXT_ATTR}]`);
        if (!nextBtn) {
          nextBtn = createEl(
            "button",
            {
              type: "button",
              className: `${topBtn.className} mwi-px-btn`,
              "data-mwi-lite": "1",
              onClick: (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                if (!ev.isTrusted || pendingLock) return;
                const latest = readVerifiedQueueState(menu);
                const targetId = Number(nextBtn.getAttribute(NEXT_ATTR));
                if (!latest || latest.pendingIds.indexOf(targetId) <= 0) return;
                pendingLock = { targetId, timer: window.setTimeout(() => {
                  clearLock();
                  syncMenu();
                }, 3e3) };
                syncMenu();
                try {
                  Reflect.apply(latest.owner.props.moveCharacterActionHandler, latest.owner, [targetId, 0]);
                } catch {
                  clearLock();
                  syncMenu();
                }
              }
            },
            createNextIcon(topIcon)
          );
          topBtn.parentNode?.insertBefore(nextBtn, topBtn.nextSibling);
        }
        nextBtn.setAttribute(NEXT_ATTR, String(actionId));
        const isAlreadyNext = index === 0;
        nextBtn.disabled = isAlreadyNext || pendingLock !== null;
        const tip = isAlreadyNext ? ctx.i18n.t("当前已是下一项动作", "Already next in queue") : ctx.i18n.t("设为下一项（排在当前动作之后）", "Set as Next action");
        if (nextBtn.title !== tip) {
          nextBtn.title = tip;
          nextBtn.setAttribute("aria-label", tip);
        }
      });
    };
    return {
      id: "planner-queue-next",
      nameZh: "队列设为下一步",
      nameEn: "Queue: Set as Next",
      descriptionZh: "在排队编辑菜单注入「设为下一项」按钮，1:1 安全触发原生移动逻辑不打断当前动作",
      descriptionEn: "Add a 'Set as Next' button in queue edit menu (1:1 human click -> native queue move)",
      category: "planner",
      defaultEnabled: true,
      domScope: DOM_SCOPE.MODAL,
      init(context) {
        ctx = context;
        unregStyle = ctx.addStyle(
          "planner-queue-next",
          `[${NEXT_ATTR}]{position:relative;min-width:26px;border-radius:0!important;border:1px solid var(--mwi-px-border,#8eb1ff)!important;background:var(--mwi-px-btn-bg)!important;box-shadow:var(--mwi-px-shadow-btn)!important;color:#f8fafc!important;font-family:var(--mwi-px-mono,monospace)!important;font-weight:700!important}
[${NEXT_ATTR}]:disabled{cursor:default;opacity:.4;filter:saturate(.35)}`
        );
        unregWs = ctx.wsBus.on("actions_updated", syncMenu);
        return () => {
          clearLock();
          unregWs?.();
          unregWs = null;
          unregStyle?.();
          unregStyle = null;
          document.querySelectorAll(`button[${NEXT_ATTR}]`).forEach((b) => b.remove());
          ctx = null;
        };
      },
      onDom() {
        syncMenu();
      }
    };
  }

  // src/features/planner/quick-inputs.ts
  var QUICK_INPUTS_ID = "mwi-lite-quick-inputs";
  var ADD_MODE_STORAGE_KEY = "planner_quick_inputs_add_mode_v1";
  var HOUR_PRESETS = [0.5, 1, 2, 4, 8, 12, 24];
  var COUNT_PRESETS = [["1", 1], ["10", 10], ["100", 100], ["1K", 1e3], ["10K", 1e4]];
  var BTN_BASE = "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-lite-qi-btn";
  function createQuickInputsModule() {
    let ctx = null;
    let addMode = false;
    let refreshTimer = null;
    const injectOrRefresh = () => {
      if (!ctx) return;
      const detail = document.querySelector('[class*="SkillActionDetail_skillActionDetail"]');
      const firstSection = detail?.querySelector('[class*="maxActionCountInput"]');
      const mainInput = firstSection?.querySelector('input[class*="Input_input"]');
      if (!detail || !firstSection || !mainInput) return;
      const clientData = ctx.gameData.getClientData(), lookup = getLocalizedNameLookup(ctx);
      const resolved = clientData && lookup ? resolveDetailAction(detail, clientData, lookup) : null;
      const actionHrid = resolved?.actionHrid || "", action = resolved?.action || null;
      const isCombat = resolved ? resolved.isCombat : Boolean(detail.closest('[class*="CombatPanel_combatPanel"]'));
      const characterLoadouts = ctx.gameData.getCharacterLoadouts();
      const { loadoutId, loadout } = findSelectedLoadout(detail, action?.type || "", characterLoadouts);
      const buffSources = ctx.gameData.getActionTypeBuffSources();
      const characterTalismans = ctx.gameData.getCharacterTalismans();
      let effectiveSecPerCount = 0;
      if (!isCombat && actionHrid && clientData) {
        const currentActions = [...ctx.gameData.getCharacterActions()].sort((a, b) => (a.ordinal ?? 0) - (b.ordinal ?? 0));
        effectiveSecPerCount = estimateActionTiming({
          action: loadoutId ? { actionHrid, characterLoadoutID: loadoutId } : { actionHrid },
          actionIndex: loadoutId ? 1 : 0,
          currentActionLoadoutId: currentActions[0]?.characterLoadoutID ?? null,
          clientData,
          buffSources,
          characterSkills: ctx.gameData.getCharacterSkills(),
          characterItems: ctx.gameData.getCharacterItems(),
          characterQuests: ctx.gameData.getCharacterQuests(),
          characterLoadouts,
          drinkSlotsMap: ctx.gameData.getActionTypeDrinkSlots(),
          characterTalismans
        }).effectiveSecPerCount;
      }
      const maxLimit = action && !isCombat && lookup ? computeMaterialLimit({
        actionDetail: action,
        clientData,
        characterItems: ctx.gameData.getCharacterItems(),
        drinkSlotsMap: ctx.gameData.getActionTypeDrinkSlots(),
        loadout,
        activeConsumableBuffs: buffSources.consumable?.[action.type || ""],
        characterTalismans
      }) : { isInfinite: true, max: Infinity, bottleneckHrid: "" };
      const bottleneck = maxLimit.bottleneckHrid && lookup ? lookup.getItemName(maxLimit.bottleneckHrid) : "";
      const sig = `${actionHrid}|${loadoutId ?? ""}|${effectiveSecPerCount.toFixed(3)}|${maxLimit.isInfinite ? "inf" : maxLimit.max}|${addMode ? 1 : 0}|${ctx.i18n.getLang()}`;
      let container = detail.querySelector(`#${QUICK_INPUTS_ID}`);
      if (container && container.dataset.mwiSig === sig) return;
      if (!container) {
        container = createEl("div", { id: QUICK_INPUTS_ID, "data-mwi-lite": "1" });
        firstSection.insertAdjacentElement("afterend", container);
      }
      container.dataset.mwiSig = sig;
      container.textContent = "";
      const applyValue = (val) => {
        const target = addMode ? (parsePositiveActionCount(mainInput) ?? 0) + val : val;
        setReactInputValue2(mainInput, Math.max(0, Math.floor(target)), false);
      };
      const makeBtn = (extraCls, textContent, title, onRun, dataset) => createEl("button", {
        type: "button",
        className: extraCls ? `${BTN_BASE} ${extraCls}` : BTN_BASE,
        textContent,
        title,
        dataset,
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          onRun();
        }
      });
      if (!isCombat && effectiveSecPerCount > 0) {
        container.appendChild(
          createEl(
            "div",
            { className: "mwi-lite-qi-row" },
            ...HOUR_PRESETS.map((h) => {
              const count = Math.max(1, Math.round(h * 3600 / effectiveSecPerCount));
              return makeBtn("mwi-lite-qi-hour", `${h}h`, `${h}h ≈ ${count.toLocaleString()} ${ctx.i18n.t("次", "acts")} (${effectiveSecPerCount.toFixed(2)}s/${ctx.i18n.t("次", "act")})`, () => applyValue(count));
            })
          )
        );
      }
      const { t } = ctx.i18n;
      const addTitle = addMode ? t("累加模式已开启：点击按钮累加数量", "Add Mode ON: click presets to add to current value") : t("点击开启累加模式 (+)", "Click to enable Add Mode (+)");
      const maxText = maxLimit.isInfinite ? "∞" : `Max(${formatActionCount(maxLimit.max)})`;
      const maxTitle = maxLimit.isInfinite ? t("设为无限次 (∞)", "Set unlimited (∞)") : `${t("最大可做", "Max craftable")}: ${maxLimit.max.toLocaleString()}${bottleneck ? ` · ${t("受限材料", "Bottleneck")}: ${bottleneck}` : ""}`;
      container.appendChild(
        createEl(
          "div",
          { className: "mwi-lite-qi-row" },
          makeBtn(addMode ? "mwi-lite-qi-add mwi-px-btn-green" : "mwi-lite-qi-add", "+", addTitle, () => {
            addMode = !addMode;
            ctx?.storage.set(ADD_MODE_STORAGE_KEY, addMode);
            injectOrRefresh();
          }, { active: addMode ? "1" : "0" }),
          ...COUNT_PRESETS.map(([lbl, val]) => makeBtn("", addMode ? `+${lbl}` : lbl, `${addMode ? "+" : ""}${val.toLocaleString()}`, () => applyValue(val))),
          makeBtn("mwi-lite-qi-max mwi-px-btn-gold", maxText, maxTitle, () => {
            if (!maxLimit.isInfinite) return applyValue(maxLimit.max);
            const infBtn = firstSection.querySelector('button:has([aria-label="Unlimited"])');
            if (infBtn && !infBtn.disabled) infBtn.click();
            else setReactInputValue2(mainInput, "∞", false);
          })
        )
      );
    };
    const scheduleRefresh = () => {
      if (refreshTimer !== null) return;
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        injectOrRefresh();
      }, 60);
    };
    return {
      id: "planner-quick-inputs",
      nameZh: "动作快捷数量输入",
      nameEn: "Quick Input Buttons",
      descriptionZh: "在技能/战斗详情数量框下方添加快捷小时(0.5h~24h)、固定次数(1~10K)、累加(+)与最大可做(Max)按钮。",
      descriptionEn: "Adds preset hour (0.5h–24h), count (1–10K), add (+) mode, and Max craftable buttons to action details.",
      category: "planner",
      defaultEnabled: true,
      routes: ["production", "combat", "tasks"],
      init(context) {
        ctx = context;
        addMode = context.storage.get(ADD_MODE_STORAGE_KEY, false);
        const unregStyle = context.addStyle(
          "planner-quick-inputs-css",
          `#${QUICK_INPUTS_ID}{display:flex;flex-direction:column;gap:4px;margin:4px 0 6px}
#${QUICK_INPUTS_ID} .mwi-lite-qi-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
#${QUICK_INPUTS_ID} .mwi-lite-qi-btn{height:22px!important;min-width:26px!important;padding:0 7px!important;font-size:11px!important;line-height:20px!important;border-radius:0!important;box-shadow:0 0 0 1px #080d1a!important}
#${QUICK_INPUTS_ID} .mwi-lite-qi-hour{border-color:#60a5fa!important;color:#dbeafe!important}
#${QUICK_INPUTS_ID} .mwi-lite-qi-add[data-active="1"]{background:var(--mwi-px-btn-green)!important;border-color:var(--mwi-px-green,#4ade80)!important;color:#f0fdf4!important}
#${QUICK_INPUTS_ID} .mwi-lite-qi-max{background:var(--mwi-px-btn-gold)!important;border-color:var(--mwi-px-gold,#fde047)!important;color:#fef08a!important}`
        );
        const unsubs = [
          context.gameData.on("items_updated", scheduleRefresh),
          context.gameData.on("character_initialized", scheduleRefresh),
          context.wsBus.on("actions_updated", scheduleRefresh),
          context.wsBus.on("consumable_buffs_updated", scheduleRefresh)
        ];
        return () => {
          if (refreshTimer !== null) {
            window.clearTimeout(refreshTimer);
            refreshTimer = null;
          }
          unsubs.forEach((u) => u());
          unregStyle();
          document.getElementById(QUICK_INPUTS_ID)?.remove();
          ctx = null;
        };
      },
      onDom() {
        injectOrRefresh();
      }
    };
  }

  // src/features/planner/required-materials.ts
  var BADGE_CLASS = "mwi-lite-req-mat";
  var COUNT_BADGE_CLASS = "mwi-lite-req-count";
  var UPGRADE_BADGE_CLASS = "mwi-lite-req-upgrade";
  var HIDDEN_ATTR = "data-mwi-req-hidden";
  function formatCompactOrExact(n) {
    const v = Math.max(0, Math.round(n));
    if (v >= 1e9) return `${(v / 1e9).toFixed(2).replace(/\.?0+$/, "")}B`;
    if (v >= 1e6) return `${(v / 1e6).toFixed(2).replace(/\.?0+$/, "")}M`;
    return v.toLocaleString("en-US");
  }
  function applyReqBadge(el, entry, targetCount, ctx, isUpgrade) {
    const reqFmt = formatCompactOrExact(entry.required);
    const missSuffix = entry.missing > 0 ? ` (${ctx.i18n.t(`缺${formatCompactOrExact(entry.missing)}`, `-${formatCompactOrExact(entry.missing)}`)})` : "";
    const perFmt = Math.abs(entry.perAction - Math.round(entry.perAction)) < 1e-9 ? Math.round(entry.perAction).toLocaleString("en-US") : Number(entry.perAction.toFixed(2)).toLocaleString("en-US", { maximumFractionDigits: 2 });
    el.dataset.state = entry.missing > 0 ? "miss" : "ok";
    el.textContent = isUpgrade ? `${formatCompactOrExact(entry.available)} / ${reqFmt}${missSuffix}` : ` / ${reqFmt}${missSuffix} `;
    el.title = ctx.i18n.t(
      `单次: ${perFmt} × ${targetCount} · 共需: ${entry.required.toLocaleString("en-US")} · 库存: ${entry.available.toLocaleString("en-US")} · 缺口: ${entry.missing.toLocaleString("en-US")}`,
      `Per craft: ${perFmt} × ${targetCount} · Total: ${entry.required.toLocaleString("en-US")} · Have: ${entry.available.toLocaleString("en-US")} · Missing: ${entry.missing.toLocaleString("en-US")}`
    );
  }
  function clearBadges(root) {
    root.querySelectorAll(`.${BADGE_CLASS}`).forEach((el) => el.remove());
    root.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach((el) => el.removeAttribute(HIDDEN_ATTR));
  }
  function createRequiredMaterialsModule() {
    let ctx = null;
    let abortController = null;
    let refreshTimer = null;
    let boundInputs = /* @__PURE__ */ new WeakSet();
    let boundDetails = /* @__PURE__ */ new WeakSet();
    const scheduleRefresh = (delayMs = 50) => {
      if (refreshTimer !== null) return;
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        renderDetail();
      }, delayMs);
    };
    const resetIfDirty = (detail, emptySig) => {
      if (detail.dataset.mwiReqSig !== emptySig || detail.querySelector(`.${BADGE_CLASS}, [${HIDDEN_ATTR}]`)) {
        clearBadges(detail);
        detail.dataset.mwiReqSig = emptySig;
      }
    };
    const renderDetail = () => {
      if (!ctx) return;
      const detail = document.querySelector('[class*="SkillActionDetail_skillActionDetail"]');
      const mainInput = detail?.querySelector('[class*="maxActionCountInput"] input[class*="Input_input"]');
      if (!detail || !mainInput) return;
      if (abortController) {
        const { signal } = abortController;
        if (!boundInputs.has(mainInput)) {
          boundInputs.add(mainInput);
          mainInput.addEventListener("input", renderDetail, { signal });
          mainInput.addEventListener("change", renderDetail, { signal });
        }
        if (!boundDetails.has(detail)) {
          boundDetails.add(detail);
          detail.addEventListener("click", () => scheduleRefresh(40), { signal });
        }
      }
      const targetCount = parsePositiveActionCount(mainInput);
      const clientData = ctx.gameData.getClientData(), lookup = getLocalizedNameLookup(ctx);
      const resolved = clientData && lookup ? resolveDetailAction(detail, clientData, lookup) : null;
      const action = resolved?.action || null;
      if (targetCount === null || !action || action.function !== "/action_functions/production") {
        return resetIfDirty(detail, `empty|${resolved?.actionHrid || ""}|${targetCount ?? "none"}`);
      }
      const { loadoutId, loadout } = findSelectedLoadout(detail, action.type || "", ctx.gameData.getCharacterLoadouts());
      const upgradeContainer = detail.querySelector('[class*="SkillActionDetail_upgradeItemSelectorInput"]');
      const enhMatch = (upgradeContainer?.querySelector('[class*="Item_enhancementLevel"]')?.textContent || "").match(/\+(\d+)/);
      const upgradeEnh = enhMatch && Number.isInteger(Number(enhMatch[1])) && Number(enhMatch[1]) > 0 ? Number(enhMatch[1]) : 0;
      const upgradeItemHash = upgradeEnh > 0 && typeof action.upgradeItemHrid === "string" && action.upgradeItemHrid ? `::/item_locations/inventory::${action.upgradeItemHrid}::${upgradeEnh}` : void 0;
      const result = computeProductionMaterialRequirements(
        {
          actionDetail: action,
          clientData,
          characterItems: ctx.gameData.getCharacterItems(),
          drinkSlotsMap: ctx.gameData.getActionTypeDrinkSlots(),
          loadout,
          upgradeItemHash,
          activeConsumableBuffs: ctx.gameData.getActionTypeBuffSources().consumable?.[action.type || ""],
          characterTalismans: ctx.gameData.getCharacterTalismans()
        },
        targetCount
      );
      if (!result.items.length) return resetIfDirty(detail, `none|${resolved?.actionHrid || ""}|${targetCount}`);
      const reqGrid = detail.querySelector('[class*="SkillActionDetail_itemRequirements"]');
      const regularEntries = result.items.filter((it) => !it.isUpgradeItem);
      const upgradeEntry = result.items.find((it) => it.isUpgradeItem) || null;
      const regularRows = [];
      if (reqGrid) {
        const children = Array.from(reqGrid.children);
        for (let i = 0; i < children.length; i++) {
          const child = children[i];
          if (!(child instanceof HTMLElement) || child.hasAttribute("data-mwi-lite") || !child.className.includes("SkillActionDetail_inputCount")) continue;
          let j = i + 1;
          while (j < children.length && children[j] instanceof HTMLElement && children[j].hasAttribute("data-mwi-lite")) j++;
          if (children[j] instanceof HTMLElement) regularRows.push({ inputEl: child, itemCell: children[j] });
        }
      }
      const expectedRegular = Math.min(regularRows.length, regularEntries.length);
      const expectedBadges = expectedRegular + (upgradeEntry && upgradeContainer ? 1 : 0);
      const itemsSig = result.items.map((it) => `${it.itemHrid}:${it.enhancementLevel}:${it.perAction.toFixed(4)}:${it.required}:${it.available}:${it.missing}`).join(",");
      const sig = `${resolved?.actionHrid || ""}|${targetCount}|${loadoutId ?? ""}|${upgradeEnh}|${ctx.i18n.getLang()}|${itemsSig}`;
      if (detail.dataset.mwiReqSig === sig && detail.querySelectorAll(`.${BADGE_CLASS}`).length === expectedBadges && detail.querySelectorAll(`[${HIDDEN_ATTR}="1"]`).length === expectedRegular) return;
      detail.dataset.mwiReqSig = sig;
      const regularByHrid = /* @__PURE__ */ new Map();
      for (const e of regularEntries) if (!regularByHrid.has(e.itemHrid)) regularByHrid.set(e.itemHrid, e);
      const activeInputs = /* @__PURE__ */ new Set(), activeSpans = /* @__PURE__ */ new Set();
      for (let i = 0; i < regularRows.length; i++) {
        const { inputEl, itemCell } = regularRows[i];
        const cellHrid = extractItemHridFromUse(itemCell);
        const entry = (cellHrid ? regularByHrid.get(cellHrid) : void 0) || regularEntries[i];
        const next = inputEl.nextElementSibling;
        let span = next instanceof HTMLSpanElement && next.classList.contains(COUNT_BADGE_CLASS) ? next : null;
        if (!entry) {
          inputEl.removeAttribute(HIDDEN_ATTR);
          span?.remove();
          continue;
        }
        inputEl.setAttribute(HIDDEN_ATTR, "1");
        activeInputs.add(inputEl);
        if (!span) {
          span = createEl("span", { className: `${BADGE_CLASS} ${COUNT_BADGE_CLASS}`, "data-mwi-lite": "1" });
          inputEl.insertAdjacentElement("afterend", span);
        }
        applyReqBadge(span, entry, targetCount, ctx, false);
        activeSpans.add(span);
      }
      detail.querySelectorAll(`.${COUNT_BADGE_CLASS}`).forEach((el) => {
        if (!activeSpans.has(el)) el.remove();
      });
      detail.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach((el) => {
        if (!activeInputs.has(el)) el.removeAttribute(HIDDEN_ATTR);
      });
      if (upgradeContainer) {
        let badge = upgradeContainer.querySelector(`:scope > .${UPGRADE_BADGE_CLASS}`);
        if (!upgradeEntry) badge?.remove();
        else {
          if (!badge) upgradeContainer.appendChild(badge = createEl("div", { className: `${BADGE_CLASS} ${UPGRADE_BADGE_CLASS}`, "data-mwi-lite": "1" }));
          applyReqBadge(badge, upgradeEntry, targetCount, ctx, true);
        }
      }
    };
    return {
      id: "planner-required-materials",
      nameZh: "制作材料总需求与缺口",
      nameEn: "Required Materials & Shortage",
      descriptionZh: "在生产动作详情中实时显示制作 X 次所需材料总量与当前库存缺口（含工匠茶减耗与升级基底物品）",
      descriptionEn: "Show total required materials and current inventory shortage for X crafts inside SkillActionDetail (with Artisan Tea and upgrade base)",
      category: "planner",
      defaultEnabled: true,
      routes: ["production", "tasks"],
      init(context) {
        ctx = context;
        abortController = new AbortController();
        boundInputs = /* @__PURE__ */ new WeakSet();
        boundDetails = /* @__PURE__ */ new WeakSet();
        const unregStyle = context.addStyle(
          "planner-required-materials-css",
          `[${HIDDEN_ATTR}="1"]{display:none!important}
.${BADGE_CLASS}[data-state="ok"]{color:var(--mwi-px-green,#4ade80)}
.${BADGE_CLASS}[data-state="miss"]{color:#f87171}
.${COUNT_BADGE_CLASS}{display:inline-flex;align-items:center;justify-content:flex-start;white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:700;cursor:help}
[class*="SkillActionDetail_upgradeItemSelectorInput"]:has(> .${UPGRADE_BADGE_CLASS}){flex-wrap:wrap}
.${UPGRADE_BADGE_CLASS}{display:block;flex:1 0 100%;width:100%;margin-top:3px;font:700 11px/1.3 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;white-space:nowrap;cursor:help}`
        );
        const trigger = () => scheduleRefresh();
        const unsubs = [
          ...["items_updated", "character_initialized", "consumables_updated", "buffs_updated"].map((ev) => context.gameData.on(ev, trigger)),
          context.wsBus.on("consumable_buffs_updated", trigger),
          context.wsBus.on("actions_updated", trigger)
        ];
        return () => {
          if (refreshTimer !== null) {
            window.clearTimeout(refreshTimer);
            refreshTimer = null;
          }
          abortController?.abort();
          abortController = null;
          unsubs.forEach((u) => u());
          unregStyle();
          clearBadges(document);
          document.querySelectorAll('[class*="SkillActionDetail_skillActionDetail"]').forEach((el) => delete el.dataset.mwiReqSig);
          boundInputs = /* @__PURE__ */ new WeakSet();
          boundDetails = /* @__PURE__ */ new WeakSet();
          ctx = null;
        };
      },
      onDom() {
        renderDetail();
      }
    };
  }

  // src/features/planner/skill-stock.ts
  var STOCK_BADGE_CLASS = "mwi-lite-skill-stock";
  function resolveSkillStockOutputHrids(actionHrid, clientData) {
    const outs = resolveActionOutputHrids(actionHrid, clientData);
    if (outs.length <= 1) return outs;
    const actionSlug = typeof actionHrid === "string" ? actionHrid.split("/").pop() || "" : "";
    const prefix = actionSlug.split("_").filter(Boolean)[0] || "";
    if (prefix) {
      const matches = outs.filter((hrid) => (hrid.split("/").pop() || "").startsWith(`${prefix}_`));
      if (matches.length === 1) return matches;
    }
    return outs;
  }
  function resolveTileOutputs(tile, clientData, byKey, lookup) {
    const itemMap = clientData?.itemDetailMap || {};
    let spriteType = "", key = "";
    for (const u of tile.querySelectorAll("use")) {
      if (u.closest("[data-mwi-lite]")) continue;
      const href = u.getAttribute("href") || u.getAttribute("xlink:href") || "";
      const hashIdx = href.indexOf("#");
      if (hashIdx < 0) continue;
      key = href.slice(hashIdx + 1).trim();
      if (href.includes("items_sprite")) spriteType = "items";
      else if (href.includes("actions_sprite")) spriteType = "actions";
      if (key) break;
    }
    if (key && (spriteType === "items" || spriteType === "actions")) {
      const actionHrid = byKey.get(key);
      if (actionHrid) {
        const outs = resolveSkillStockOutputHrids(actionHrid, clientData);
        if (outs.length > 0 || spriteType === "actions") return outs;
      }
      if (spriteType === "items") return itemMap[`/items/${key}`] ? [`/items/${key}`] : [];
    }
    const name = tile.querySelector('[class*="SkillAction_name"]')?.textContent?.trim() || "";
    if (name) {
      for (const hrid of lookup.actionNameToHrids.get(name.toLowerCase()) || []) {
        const outs = resolveSkillStockOutputHrids(hrid, clientData);
        if (outs.length > 0) return outs;
      }
    }
    return [];
  }
  function createSkillStockModule() {
    let ctx = null;
    let cachedClient = null;
    let cachedByKey = null;
    let refreshTimer = null;
    const updateBadges = () => {
      if (!ctx) return;
      const routeEl = ctx.domScheduler.getActiveRouteElement();
      const tiles = routeEl?.matches('[class*="GatheringProductionSkillPanel_"]') ? routeEl.querySelectorAll('[class*="SkillAction_skillAction"]') : document.querySelectorAll('[class*="GatheringProductionSkillPanel_"] [class*="SkillAction_skillAction"]');
      if (!tiles.length) return;
      const clientData = ctx.gameData.getClientData(), lookup = getLocalizedNameLookup(ctx);
      if (!clientData || !lookup) return;
      if (!cachedByKey || cachedClient !== clientData) {
        cachedClient = clientData;
        cachedByKey = /* @__PURE__ */ new Map();
        for (const [hrid, act] of Object.entries(clientData.actionDetailMap || {})) {
          if (!act || act.type === "/action_types/combat") continue;
          const k = hrid.split("/").pop() || "";
          if (k && !cachedByKey.has(k)) cachedByKey.set(k, hrid);
        }
      }
      const invCounts = buildInventoryMap(ctx.gameData.getCharacterItems());
      for (const tile of tiles) {
        const outputHrids = resolveTileOutputs(tile, clientData, cachedByKey, lookup);
        const existing = tile.querySelector(`.${STOCK_BADGE_CLASS}`);
        if (!outputHrids.length) {
          existing?.remove();
          continue;
        }
        const isMulti = outputHrids.length > 1;
        let total = 0;
        const lines = outputHrids.map((hrid) => {
          const count = invCounts.get(hrid) || 0;
          total += count;
          return `${lookup.getItemName(hrid)}: ${count.toLocaleString()}`;
        });
        const text = isMulti ? `Σ${formatActionCount(total)}` : formatActionCount(total);
        const tooltip = lines.join("\n");
        const isZero = total === 0;
        const sig = `${text}|${isMulti ? 1 : 0}|${isZero ? 1 : 0}|${tooltip}`;
        if (existing && existing.dataset.mwiStockSig === sig) continue;
        const badge = existing || createEl("div", { className: STOCK_BADGE_CLASS, "data-mwi-lite": "1" });
        if (!existing) tile.appendChild(badge);
        badge.dataset.mwiStockSig = sig;
        badge.dataset.multi = isMulti ? "1" : "0";
        badge.dataset.zero = isZero ? "1" : "0";
        badge.textContent = text;
        badge.title = tooltip;
      }
    };
    const scheduleUpdate = () => {
      if (refreshTimer !== null) return;
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        updateBadges();
      }, 80);
    };
    return {
      id: "planner-skill-stock",
      nameZh: "技能页仓库库存显示",
      nameEn: "Skill Page Item Count",
      descriptionZh: "在挤奶、采摘、伐木、制作等技能页每个动作卡片右下角直接显示仓库现有产物数量（多掉落区显示总计与明细提示）。",
      descriptionEn: "Displays current inventory stock badges directly on skill action tiles (with breakdown tooltip for multi-drop zones).",
      category: "planner",
      defaultEnabled: true,
      routes: ["production"],
      init(context) {
        ctx = context;
        const unregStyle = context.addStyle(
          "planner-skill-stock-css",
          `[class*="GatheringProductionSkillPanel_"] [class*="SkillAction_skillAction"]:has(.${STOCK_BADGE_CLASS}){position:relative!important}
.${STOCK_BADGE_CLASS}{position:absolute;right:4px;bottom:4px;z-index:2;pointer-events:auto;padding:1px 5px;font:700 11px/1.3 var(--mwi-px-mono,monospace);background:rgba(12,18,40,.88);border:1px solid var(--mwi-px-border,#9dbbff);color:#a5f3fc;box-shadow:0 0 0 1px #060913;white-space:nowrap}
.${STOCK_BADGE_CLASS}[data-multi="1"]{border-color:var(--mwi-px-gold,#fde047);color:#fef08a}
.${STOCK_BADGE_CLASS}[data-zero="1"]{border-color:#475569;color:#64748b;opacity:.78}`
        );
        const unsubs = [
          context.gameData.on("items_updated", scheduleUpdate),
          context.gameData.on("character_initialized", () => {
            cachedByKey = null;
            scheduleUpdate();
          })
        ];
        return () => {
          if (refreshTimer !== null) {
            window.clearTimeout(refreshTimer);
            refreshTimer = null;
          }
          unsubs.forEach((u) => u());
          unregStyle();
          cachedClient = null;
          cachedByKey = null;
          document.querySelectorAll(`.${STOCK_BADGE_CLASS}`).forEach((el) => el.remove());
          ctx = null;
        };
      },
      onDom() {
        updateBadges();
      }
    };
  }

  // src/features/planner/task-board.ts
  var TASK_AUTO_N1_MODULE_ID = "planner-task-auto-n1";
  var TASK_SORT_PREF_KEY = "task_board_sort_pref_v1";
  var UNREAD_TASKS_SEL = '[class*="TasksPanel_unreadTasks"]';
  var TASK_PROGRESS_BAR_SEL = '[class*="RandomTask_progressBar"]';
  var TASK_BUTTONS_SEL = '[class*="RandomTask_buttonsContainer"]';
  var SKILL_DETAIL_SEL = '[class*="SkillActionDetail_skillActionDetail"]';
  var MAIN_PANEL_SEL = '[class*="MainPanel_mainPanel"]';
  var TASKS_PANEL_SEL = '[class*="TasksPanel_tasksPanel"]';
  var TAB_PANEL_SEL = '[class*="TabPanel_tabPanel"]';
  var SUB_PANEL_SEL = '[class*="MainPanel_subPanelContainer"]';
  var NAV_LINK_SEL = '[class*="NavigationBar_navigationLink__"]';
  var TASK_N1_ID = "mwi-lite-task-n1";
  var TASK_QUEUE_BTN_CLASS = "mwi-lite-task-queue-btn";
  var TASK_PROGRESS_CLASS = "mwi-lite-task-progress";
  var TASK_QUEUED_BADGE_CLASS = "mwi-lite-task-queued-badge";
  var ACTION_DETAIL_MOUNTED_SEL = '[class*="enhancingComponent"], [class*="alchemyComponent"], [class*="primaryItemSelectorContainer"], [class*="buttonsContainer"]';
  var CLAIM_REWARD_BTN_RE = /领取奖励|Claim\s*Reward/i;
  var REROLL_ENTRY_BTN_RE = /^(重置|Reroll)$/i;
  var REROLL_BACK_BTN_RE = /^(返回|Back)$/i;
  var REROLL_CONFIRM_BTN_RE = /^(?:支付\s*[\d.,]+[KMB]?|Pay\s*[\d.,]+[KMB]?|哞卡免费重置|MooPass\s*Free\s*Reroll)$/i;
  var GO_BTN_RE = /^(前往|Go)$/i;
  var ADD_TO_QUEUE_BTN_RE = /添加到队列|Add\s*(?:to\s*)?Queue/i;
  var UPGRADE_QUEUE_BTN_RE = /升级(?:行动)?队列|解锁(?:行动)?队列|Upgrade\s*Queue|Unlock\s*Queue/i;
  var START_ONLY_BTN_RE = /^(开始|Start)$/i;
  var STOP_BTN_RE = /^(停止|Stop)$/i;
  var QUICK_QUEUE_ASYNC_TIMEOUT_MS = 600;
  var QUEUE_FEEDBACK_TTL_MS = 1200;
  var MONSTER_SPRITE_HOST_ID = "mwi-lite-monster-sprite-host";
  var MONSTER_SPRITE_ID_PREFIX = "mwi-lite-ms-";
  function namespaceMonsterSpriteSvg(svgText, prefix = MONSTER_SPRITE_ID_PREFIX) {
    if (typeof svgText !== "string") return null;
    const start = svgText.search(/<svg\b/i);
    const end = svgText.search(/<\/svg\s*>/i);
    if (start < 0 || end < start) return null;
    const closeIdx = svgText.indexOf(">", end);
    if (closeIdx < 0) return null;
    const rawSvg = svgText.slice(start, closeIdx + 1);
    const definedIds = /* @__PURE__ */ new Set();
    const symbolIds = /* @__PURE__ */ new Set();
    const tagRe = /<[a-zA-Z][^>]*>/g;
    const idAttrRe = /\bid\s*=\s*(["'])([^"']+)\1/g;
    rawSvg.replace(tagRe, (tag) => {
      const isSymbol = /^<symbol(?:\s|>|\/)/i.test(tag);
      idAttrRe.lastIndex = 0;
      let m;
      while (m = idAttrRe.exec(tag)) {
        const id = m[2];
        if (!id) continue;
        definedIds.add(id);
        if (isSymbol) symbolIds.add(id);
      }
      return tag;
    });
    let rewritten = rawSvg.replace(
      tagRe,
      (tag) => tag.replace(
        /\b(id\s*=\s*)(["'])([^"']+)\2/g,
        (all, attr, q, id) => definedIds.has(id) ? `${attr}${q}${prefix}${id}${q}` : all
      ).replace(
        /\b((?:xlink:)?href\s*=\s*)(["'])#([^"']+)\2/g,
        (all, attr, q, id) => definedIds.has(id) ? `${attr}${q}#${prefix}${id}${q}` : all
      )
    );
    rewritten = rewritten.replace(
      /url\(\s*(["']?)#([^)"'\s]+)\1\s*\)/g,
      (all, q, id) => definedIds.has(id) ? `url(${q}#${prefix}${id}${q})` : all
    );
    if (/\bxlink:/.test(rewritten) && !/\bxmlns:xlink\s*=/.test(rewritten)) {
      rewritten = rewritten.replace(/^<svg\b/i, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
    }
    return { svgMarkup: rewritten, symbolIds };
  }
  function resolveTaskIconUseHref(resolved, spriteUrl, inlineMonsterSymbols, prefix = MONSTER_SPRITE_ID_PREFIX) {
    if (!resolved.symbolId) return null;
    if (resolved.spriteType === "monsters") {
      if (!inlineMonsterSymbols) return null;
      if (inlineMonsterSymbols.size === 0 || inlineMonsterSymbols.has(resolved.symbolId)) {
        return `#${prefix}${resolved.symbolId}`;
      }
      return spriteUrl ? `${spriteUrl}#${resolved.symbolId}` : null;
    }
    return spriteUrl ? `${spriteUrl}#${resolved.symbolId}` : null;
  }
  var SKILL_ORDER = {
    Milking: 1,
    "挤奶": 1,
    Foraging: 2,
    "采摘": 2,
    "采集": 2,
    Woodcutting: 3,
    "伐木": 3,
    Cheesesmithing: 4,
    "奶酪锻造": 4,
    Crafting: 5,
    "制作": 5,
    "锻造": 5,
    Tailoring: 6,
    "缝纫": 6,
    "裁缝": 6,
    Cooking: 7,
    "烹饪": 7,
    Brewing: 8,
    "冲泡": 8,
    "酿造": 8,
    Alchemy: 9,
    "炼金": 9,
    Enhancing: 10,
    "强化": 10,
    Defeat: 99,
    "击败": 99
  };
  var SKILL_TYPE_TO_ACTION_TYPE = {
    milking: "/action_types/milking",
    "挤奶": "/action_types/milking",
    foraging: "/action_types/foraging",
    "采摘": "/action_types/foraging",
    "采集": "/action_types/foraging",
    woodcutting: "/action_types/woodcutting",
    "伐木": "/action_types/woodcutting",
    cheesesmithing: "/action_types/cheesesmithing",
    "奶酪锻造": "/action_types/cheesesmithing",
    crafting: "/action_types/crafting",
    "制作": "/action_types/crafting",
    "锻造": "/action_types/crafting",
    tailoring: "/action_types/tailoring",
    "缝纫": "/action_types/tailoring",
    "裁缝": "/action_types/tailoring",
    cooking: "/action_types/cooking",
    "烹饪": "/action_types/cooking",
    brewing: "/action_types/brewing",
    "冲泡": "/action_types/brewing",
    "酿造": "/action_types/brewing",
    alchemy: "/action_types/alchemy",
    "炼金": "/action_types/alchemy",
    enhancing: "/action_types/enhancing",
    "强化": "/action_types/enhancing",
    defeat: "/action_types/combat",
    "击败": "/action_types/combat"
  };
  function resolveExpectedActionType(skillType) {
    if (typeof skillType !== "string") return null;
    const key = skillType.trim().toLowerCase();
    return key ? SKILL_TYPE_TO_ACTION_TYPE[key] ?? null : null;
  }
  function inferActionTypeFromHrid(actionHrid, clientData) {
    if (!actionHrid) return null;
    const detailType = clientData?.actionDetailMap?.[actionHrid]?.type;
    if (typeof detailType === "string" && detailType) return detailType;
    const m = actionHrid.match(/^\/actions\/([^/]+)\//);
    return m ? `/action_types/${m[1]}` : null;
  }
  function findButtonByTextRe(root, re, skipClass) {
    for (const btn of root.querySelectorAll("button")) {
      if (skipClass && btn.classList.contains(skipClass)) continue;
      if (re.test((btn.textContent || "").trim())) return btn;
    }
    return null;
  }
  var isBtnReady = (btn) => !btn.disabled && !btn.className.includes("Button_disabled");
  var findAnyClaimButton = (card) => findButtonByTextRe(card, CLAIM_REWARD_BTN_RE);
  var findReadyClaimButton = (card) => {
    const btn = findAnyClaimButton(card);
    return btn && isBtnReady(btn) ? btn : null;
  };
  function parseActionCount(raw) {
    if (raw == null) return null;
    const cleaned = String(raw).trim().toLowerCase().replace(/[\s,]/g, "");
    if (!cleaned || cleaned === "∞") return null;
    const u = cleaned.slice(-1);
    const mul = u === "k" ? 1e3 : u === "m" ? 1e6 : u === "b" ? 1e9 : 1;
    const n = Number(mul > 1 ? cleaned.slice(0, -1) : cleaned);
    return Number.isFinite(n) ? Math.floor(n * mul) : null;
  }
  function buildQueuedActionMap(actions) {
    const buckets = /* @__PURE__ */ new Map();
    let slotIndex = 0;
    for (const raw of actions) {
      if (!raw || typeof raw !== "object") continue;
      const action = raw;
      if (action.isDone === true) continue;
      const actionHrid = typeof action.actionHrid === "string" ? action.actionHrid.trim() : "";
      if (!actionHrid) continue;
      slotIndex += 1;
      if (actionHrid.startsWith("/actions/combat/")) continue;
      const rawMax = Number(action.maxCount);
      const finiteLimit = Boolean(action.hasMaxCount) && Number.isFinite(rawMax) && rawMax > 0;
      const maxCount = finiteLimit ? Math.floor(rawMax) : null;
      const curCount = finiteLimit ? Math.max(0, Math.floor(Number(action.currentCount ?? 0))) : null;
      const remainingCount = maxCount !== null && curCount !== null ? Math.max(0, maxCount - curCount) : null;
      let list = buckets.get(actionHrid);
      if (!list) buckets.set(actionHrid, list = []);
      list.push({ slotIndex, isRunning: slotIndex === 1, isInfinite: !finiteLimit, remainingCount, maxCount });
    }
    const out = /* @__PURE__ */ new Map();
    for (const [actionHrid, entries] of buckets.entries()) {
      out.set(actionHrid, { actionHrid, isRunning: entries[0].isRunning, primarySlot: entries[0].slotIndex, entries });
    }
    return out;
  }
  function buildProgressMetrics(rawPct, completed, current, goal, remaining, exact) {
    const displayPct = completed ? 100 : rawPct <= 0 ? 0 : Math.min(99, Math.max(1, Math.floor(rawPct)));
    const fillPct = completed ? 100 : rawPct <= 0 ? 0 : Number(Math.max(2, Math.min(99.5, rawPct)).toFixed(2));
    const tone = completed ? "done" : displayPct === 0 ? "zero" : displayPct >= 80 ? "near" : "mid";
    return { current, goal, remaining, rawPct, displayPct, fillPct, tone, exact };
  }
  function computeTaskProgress(currentCount, goalCount, isCompleted = false) {
    if (!Number.isFinite(goalCount) || !Number.isFinite(currentCount)) return null;
    const goal = Math.floor(goalCount);
    if (goal <= 0) return null;
    const rawCurrent = Math.max(0, Math.floor(currentCount));
    const completed = Boolean(isCompleted) || rawCurrent >= goal;
    const current = completed ? Math.max(rawCurrent, goal) : rawCurrent;
    const remaining = completed ? 0 : Math.max(0, goal - current);
    const rawPct = completed ? 100 : Math.max(0, Math.min(100, current / goal * 100));
    return buildProgressMetrics(rawPct, completed, current, goal, remaining, true);
  }
  function computeTaskProgressFromPct(rawPctInput, isCompleted = false) {
    if (!Number.isFinite(rawPctInput)) return null;
    const clamped = isCompleted ? 100 : Math.max(0, Math.min(100, rawPctInput));
    return buildProgressMetrics(clamped, isCompleted || clamped >= 100, 0, 0, 0, false);
  }
  function computeMergedQuickQueueCount(input) {
    const step = input.isBossMonster ? 10 : 1;
    const applyMinusOne = input.autoMinusOne && !input.isBossMonster;
    if (input.mergedRemainingGoal !== null && Number.isFinite(input.mergedRemainingGoal) && input.mergedRemainingGoal > 0) {
      const totalGoals = Math.floor(input.mergedRemainingGoal);
      return (applyMinusOne && totalGoals > 1 ? totalGoals - 1 : totalGoals) * step;
    }
    if (input.baseInputCount === null || !Number.isFinite(input.baseInputCount) || input.baseInputCount <= 0) return null;
    const normalized = Math.floor(input.baseInputCount);
    return applyMinusOne && normalized > step ? normalized - step : normalized;
  }
  function resolveActionIconSprite(actionHrid, clientData) {
    const key = typeof actionHrid === "string" ? actionHrid.split("/").pop() || "" : "";
    const detail = actionHrid ? clientData?.actionDetailMap?.[actionHrid] : null;
    const itemMap = clientData?.itemDetailMap || {};
    const outHrid = Array.isArray(detail?.outputItems) ? detail.outputItems[0]?.itemHrid : void 0;
    if (typeof outHrid === "string" && itemMap[outHrid]) {
      return { spriteType: "items", symbolId: outHrid.split("/").pop() || "" };
    }
    if (key && itemMap[`/items/${key}`]) {
      return { spriteType: "items", symbolId: key };
    }
    if (Array.isArray(detail?.dropTable) && detail.dropTable.length > 0) {
      const dropSlugs = [];
      for (const entry of detail.dropTable) {
        const hrid = entry?.itemHrid;
        if (typeof hrid === "string" && itemMap[hrid]) {
          const slug = hrid.split("/").pop() || "";
          if (slug && !dropSlugs.includes(slug)) dropSlugs.push(slug);
        }
      }
      if (dropSlugs.length > 0) {
        const actionTokens = key.split("_").filter(Boolean);
        const leadToken = actionTokens[0] || "";
        if (leadToken) {
          const prefixHit = dropSlugs.find((s) => s === leadToken || s.startsWith(`${leadToken}_`));
          if (prefixHit) return { spriteType: "items", symbolId: prefixHit };
        }
        if (actionTokens.length > 0) {
          const tokenSet = new Set(actionTokens);
          const tokenHit = dropSlugs.find((s) => s.split("_").some((t) => tokenSet.has(t)));
          if (tokenHit) return { spriteType: "items", symbolId: tokenHit };
        }
        return { spriteType: "items", symbolId: dropSlugs[0] };
      }
    }
    return { spriteType: "actions", symbolId: key };
  }
  function resolveMonsterHridFromText(taskTarget, clientData, monsterNameToHrid, getMonsterName) {
    const clean = taskTarget.replace(/Z\d+$/i, "").trim().toLowerCase();
    if (!clean) return null;
    const mapped = monsterNameToHrid?.get(clean);
    if (mapped) return mapped;
    const monsterMap = clientData?.combatMonsterDetailMap || clientData?.monsterDetailMap || {};
    for (const [id, detail] of Object.entries(monsterMap)) {
      const eng = typeof detail?.name === "string" ? detail.name.trim().toLowerCase() : "";
      if (eng && eng === clean) return id;
      if (getMonsterName) {
        const loc = getMonsterName(id).trim().toLowerCase();
        if (loc && loc === clean) return id;
      }
      const zhFallback = FALLBACK_MONSTER_NAMES_ZH[id]?.trim().toLowerCase();
      if (zhFallback && zhFallback === clean) return id;
    }
    for (const [id, zhName] of Object.entries(FALLBACK_MONSTER_NAMES_ZH)) {
      if (zhName.trim().toLowerCase() === clean) return id;
    }
    return null;
  }
  function monsterHridMatchesTarget(monsterHrid, taskTarget, clientData, getMonsterName) {
    const clean = taskTarget.replace(/Z\d+$/i, "").trim().toLowerCase();
    if (!clean) return false;
    const detail = clientData?.combatMonsterDetailMap?.[monsterHrid] || clientData?.monsterDetailMap?.[monsterHrid];
    const eng = typeof detail?.name === "string" ? detail.name.trim().toLowerCase() : "";
    if (eng && eng === clean) return true;
    if (getMonsterName) {
      const loc = getMonsterName(monsterHrid).trim().toLowerCase();
      if (loc && loc === clean) return true;
    }
    const zhFallback = FALLBACK_MONSTER_NAMES_ZH[monsterHrid]?.trim().toLowerCase();
    return Boolean(zhFallback && zhFallback === clean);
  }
  function actionHridMatchesTarget(actionHrid, taskTarget, clientData, getActionName) {
    const clean = taskTarget.trim().toLowerCase();
    if (!clean) return false;
    const eng = typeof clientData?.actionDetailMap?.[actionHrid]?.name === "string" ? clientData.actionDetailMap[actionHrid].name.trim().toLowerCase() : "";
    if (eng && eng === clean) return true;
    if (getActionName) {
      const loc = getActionName(actionHrid).trim().toLowerCase();
      if (loc && loc === clean) return true;
    }
    return false;
  }
  function resolveConsistentNonCombatActionHrid(input) {
    const expectedType = resolveExpectedActionType(input.skillType);
    const rawFiber = typeof input.quest?.actionHrid === "string" ? input.quest.actionHrid.trim() : "";
    let fiberActionHrid = rawFiber && !rawFiber.startsWith("/actions/combat/") ? rawFiber : null;
    if (fiberActionHrid && expectedType) {
      const fiberType = inferActionTypeFromHrid(fiberActionHrid, input.clientData);
      if (fiberType && fiberType !== expectedType) fiberActionHrid = null;
    }
    const textActionHrid = input.resolveActionHrid?.(input.taskTarget, expectedType) || null;
    if (fiberActionHrid) {
      if (textActionHrid && textActionHrid !== fiberActionHrid && !actionHridMatchesTarget(fiberActionHrid, input.taskTarget, input.clientData, input.getActionName)) {
        return textActionHrid;
      }
      return fiberActionHrid;
    }
    return textActionHrid;
  }
  function resolveTaskCardIcon(input) {
    const {
      isCombat,
      skillType,
      taskTarget,
      quest,
      clientData,
      monsterZoneOrder,
      monsterNameToHrid,
      getMonsterName,
      getActionName,
      resolveMonsterHrid,
      resolveActionHrid
    } = input;
    if (isCombat) {
      const fiberMonsterHrid = typeof quest?.monsterHrid === "string" ? quest.monsterHrid.trim() : "";
      const textMonsterHrid = resolveMonsterHrid?.(taskTarget) ?? resolveMonsterHridFromText(taskTarget, clientData, monsterNameToHrid, getMonsterName);
      let mHrid = null;
      if (fiberMonsterHrid) {
        if (textMonsterHrid && textMonsterHrid !== fiberMonsterHrid && !monsterHridMatchesTarget(fiberMonsterHrid, taskTarget, clientData, getMonsterName)) {
          mHrid = textMonsterHrid;
        } else {
          mHrid = fiberMonsterHrid;
        }
      } else {
        mHrid = textMonsterHrid;
      }
      if (!mHrid) return null;
      const symbolId = mHrid.split("/").pop() || "";
      return symbolId ? {
        spriteType: "monsters",
        symbolId,
        monsterSortIndex: monsterZoneOrder?.get(mHrid) ?? 999999999
      } : null;
    }
    const aHrid = resolveConsistentNonCombatActionHrid({
      skillType,
      taskTarget,
      quest,
      clientData,
      getActionName,
      resolveActionHrid
    });
    if (!aHrid) return null;
    const sprite = resolveActionIconSprite(aHrid, clientData);
    return sprite.symbolId ? { ...sprite, monsterSortIndex: 0 } : null;
  }
  function collectBossMonsterHrids(clientData) {
    const bossSet = /* @__PURE__ */ new Set();
    for (const detail of Object.values(clientData?.actionDetailMap || {})) {
      const zi = detail?.type === "/action_types/combat" ? detail.combatZoneInfo : null;
      if (!zi || zi.isDungeon) continue;
      for (const spawn of zi.fightInfo?.bossSpawns || []) {
        if (typeof spawn?.combatMonsterHrid === "string" && spawn.combatMonsterHrid) bossSet.add(spawn.combatMonsterHrid);
      }
    }
    return bossSet;
  }
  function isMatchingActiveRandomQuest(quest, target) {
    if (!quest || typeof quest !== "object") return false;
    const q = quest;
    if (q.status && q.status !== "/quest_status/in_progress") return false;
    if (q.category && q.category !== "/quest_category/random_task") return false;
    return target.isCombat ? q.monsterHrid === target.hrid : q.actionHrid === target.hrid;
  }
  function resolveMergedTaskGoal(target, quests, clickedQuest) {
    const byId = /* @__PURE__ */ new Map(), anonymous = [];
    const add = (q) => {
      if (q.id !== void 0 && q.id !== null) byId.set(String(q.id), q);
      else anonymous.push(q);
    };
    for (const q of quests) if (isMatchingActiveRandomQuest(q, target)) add(q);
    if (clickedQuest && isMatchingActiveRandomQuest(clickedQuest, target)) add(clickedQuest);
    let questCount = 0, totalRemainingGoal = 0;
    for (const q of [...byId.values(), ...anonymous]) {
      const goal = Number(q.goalCount), current = Number(q.currentCount ?? 0);
      if (!Number.isFinite(goal) || goal <= 0) continue;
      const rem = Math.max(0, Math.floor(goal - (Number.isFinite(current) ? current : 0)));
      if (rem <= 0) continue;
      questCount++;
      totalRemainingGoal += rem;
    }
    return { hrid: target.hrid, isCombat: target.isCombat, questCount, totalRemainingGoal };
  }
  function findTasksNavButton(doc) {
    const links = Array.from(doc.querySelectorAll(NAV_LINK_SEL));
    const iconMatches = links.filter(
      (el) => Boolean(el.querySelector('svg[aria-label="navigationBar.tasks"]')) || (el.querySelector("use")?.getAttribute("href") || el.querySelector("use")?.getAttribute("xlink:href") || "").endsWith("#tasks")
    );
    if (iconMatches.length) return iconMatches.find((el) => el.offsetParent !== null) || iconMatches[0];
    const textMatches = links.filter((el) => /^(任务|Tasks)(\s*\d+)?$/i.test((el.textContent || "").trim()));
    return textMatches.find((el) => el.offsetParent !== null) || textMatches[0] || null;
  }
  function findReactNavCore(doc) {
    const start = findReactFiber(doc.getElementById("root") || doc.body);
    if (!start) return null;
    const queue = [start];
    for (let visited = 0; queue.length > 0 && visited < 2e3; visited++) {
      const cur = queue.shift(), inst = cur?.stateNode;
      if (inst?.state && "navTarget" in inst.state && typeof inst.handleChangeNavTarget === "function") return inst;
      if (cur?.child) queue.push(cur.child);
      if (cur?.sibling) queue.push(cur.sibling);
    }
    return null;
  }
  function getDetailActionCount(detail) {
    return walkReactFiber(detail, (f) => {
      if (typeof f.stateNode?.getActionCount !== "function") return null;
      try {
        const n = Number(f.stateNode.getActionCount());
        return Number.isFinite(n) ? n : null;
      } catch {
        return null;
      }
    }, 16);
  }
  function buildMonsterZoneOrderMap(clientData) {
    const orderMap = /* @__PURE__ */ new Map();
    const catMap = clientData?.actionCategoryDetailMap || {};
    const monsterMap = clientData?.combatMonsterDetailMap || clientData?.monsterDetailMap || {};
    const combatActions = Object.values(clientData?.actionDetailMap || {}).filter((d) => d?.type === "/action_types/combat" && d?.combatZoneInfo).sort((a, b) => (a.sortIndex ?? 999) - (b.sortIndex ?? 999));
    const reg = (hrid, zOrd, aOrd, sub) => {
      if (hrid && !orderMap.has(hrid)) orderMap.set(hrid, zOrd * 1e6 + aOrd * 1e3 + sub);
    };
    for (const d of combatActions) {
      if (d.combatZoneInfo.isDungeon) continue;
      const fi = d.combatZoneInfo.fightInfo || {};
      const uniq = new Set(
        [...fi.randomSpawnInfo?.spawns || [], ...fi.fixedSpawns || [], ...fi.bossSpawns || []].map((s) => s?.combatMonsterHrid).filter((h) => typeof h === "string" && h.length > 0)
      );
      if (uniq.size === 1) reg(Array.from(uniq)[0], catMap[d.category]?.sortIndex ?? 999, d.sortIndex ?? 999, 0);
    }
    for (const d of combatActions) {
      const zi = d.combatZoneInfo, zOrd = catMap[d.category]?.sortIndex ?? 999, aOrd = d.sortIndex ?? 999;
      let sub = 0;
      if (!zi.isDungeon) {
        const fi = zi.fightInfo || {};
        for (const s of [...fi.randomSpawnInfo?.spawns || [], ...fi.fixedSpawns || []]) reg(s?.combatMonsterHrid, zOrd, aOrd, sub++);
        for (const s of fi.bossSpawns || []) reg(s?.combatMonsterHrid, zOrd, aOrd, 500 + sub++);
      } else {
        const di = zi.dungeonInfo || {};
        const sortWaves = (m) => Object.entries(m || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
        for (const [, w] of sortWaves(di.randomSpawnInfoMap)) for (const s of w?.spawns || []) reg(s?.combatMonsterHrid, zOrd, aOrd, sub++);
        for (const [, sp] of sortWaves(di.fixedSpawnsMap)) for (const s of sp || []) reg(s?.combatMonsterHrid, zOrd, aOrd, 500 + sub++);
      }
    }
    for (const [hrid, m] of Object.entries(monsterMap)) {
      if (orderMap.has(hrid)) continue;
      const lvl = Number(m?.combatDetails?.combatLevel);
      orderMap.set(hrid, 9e8 + (Number.isFinite(lvl) ? Math.round(lvl * 100) : 999999));
    }
    return orderMap;
  }
  function createTaskBoardModule() {
    let ctx = null, unregStyle = null;
    let unsubs = [], listenerAbort = null;
    let refreshTimerId = null, cooldownSyncTimer = null;
    let sortMode = "skill", autoSort = true;
    let lastPointerDownTs = 0, cooldownWaitStartTs = 0, lastTaskListRef = null;
    let timers = [], isQuickQueueing = false, manualSortedActive = false, destroyed = false;
    let quickQueueAsyncCleanup = null;
    const queueFeedbackMap = /* @__PURE__ */ new Map();
    const pinnedRerollCards = /* @__PURE__ */ new Set(), expandingRerollCards = /* @__PURE__ */ new Set(), pinnedUnreadCards = /* @__PURE__ */ new Set();
    const cardParseCache = /* @__PURE__ */ new WeakMap();
    let pendingRerollReplace = null;
    let pendingUnreadReveal = null;
    const spriteUrls = {};
    let manifestFetching = null;
    let manifestDone = false, manifestNextRetryTs = 0;
    let monsterSpriteCache = null;
    let monsterSpriteFetching = null;
    let monsterSpriteNextRetryTs = 0;
    let actionNameToHrids = null, monsterNameToHrid = null;
    let monsterZoneOrder = null, bossMonsterHrids = null;
    let clientLookupBuilt = false, i18nBundleCount = 0;
    const getTaskList = () => findTaskPanelElement(ctx, TASK_LIST_SEL);
    const getCardsFromList = (list) => list ? Array.from(list.children).filter((el) => el.matches(TASK_CARD_SEL)) : [];
    const getTaskCards = () => getCardsFromList(getTaskList());
    const savePref = () => ctx?.storage.set(TASK_SORT_PREF_KEY, { mode: sortMode, autoSort });
    const clearTaskPins = () => {
      pinnedRerollCards.clear();
      expandingRerollCards.clear();
      pinnedUnreadCards.clear();
      pendingRerollReplace = null;
      pendingUnreadReveal = null;
      document.querySelectorAll("[data-mwi-reroll-pinned]").forEach((el) => el.removeAttribute("data-mwi-reroll-pinned"));
      document.querySelectorAll("[data-mwi-unread-pinned]").forEach((el) => el.removeAttribute("data-mwi-unread-pinned"));
    };
    const addActionNameAlias = (rawName, hrid) => {
      const key = typeof rawName === "string" && hrid ? rawName.trim().toLowerCase() : "";
      if (!key || !actionNameToHrids) return;
      let list = actionNameToHrids.get(key);
      if (!list) actionNameToHrids.set(key, list = []);
      if (!list.includes(hrid)) list.push(hrid);
    };
    const ensureLookupMaps = () => {
      if (!ctx) return;
      const cd = ctx.gameData.getClientData();
      if (!cd) return;
      actionNameToHrids ||= /* @__PURE__ */ new Map();
      monsterNameToHrid ||= /* @__PURE__ */ new Map();
      const i18nObj = ctx.gameData.getReactGameCore()?.props?.i18n;
      const resourceSets = [i18nObj?.options?.resources, i18nObj?.store?.data].filter(Boolean);
      let totalBundles = 0;
      for (const resources of resourceSets) totalBundles += Object.keys(resources).length;
      if (totalBundles > i18nBundleCount) {
        for (const resources of resourceSets) {
          for (const bundle of Object.values(resources)) {
            const tr = bundle?.translation;
            for (const [h, n] of Object.entries(tr?.actionNames || {})) addActionNameAlias(n, h);
            for (const [h, n] of Object.entries(tr?.monsterNames || {})) if (typeof n === "string" && n.trim()) monsterNameToHrid.set(n.trim().toLowerCase(), h);
          }
        }
        i18nBundleCount = totalBundles;
      }
      if (!clientLookupBuilt) {
        for (const [h, d] of Object.entries(cd.actionDetailMap || {})) addActionNameAlias(d?.name, h);
        const monsterMap = cd.combatMonsterDetailMap || cd.monsterDetailMap || {};
        for (const [h, d] of Object.entries(monsterMap)) if (typeof d?.name === "string" && d.name.trim()) monsterNameToHrid.set(d.name.trim().toLowerCase(), h);
        for (const [h, zhName] of Object.entries(FALLBACK_MONSTER_NAMES_ZH)) {
          const key = zhName.trim().toLowerCase();
          if (!key) continue;
          const existing = monsterNameToHrid.get(key);
          if (!existing || monsterMap[h] && !monsterMap[existing]) monsterNameToHrid.set(key, h);
        }
        monsterZoneOrder = buildMonsterZoneOrderMap(cd);
        bossMonsterHrids = collectBossMonsterHrids(cd);
        clientLookupBuilt = true;
      }
    };
    const detectDomSprites = () => {
      for (const [key, token] of [["items", "items_sprite"], ["actions", "actions_sprite"], ["monsters", "combat_monsters_sprite"]]) {
        if (spriteUrls[key]) continue;
        const u = document.querySelector(`use[href*="${token}"]`);
        const base = (u?.getAttribute("href") || u?.href?.baseVal || "").split("#")[0];
        if (base) spriteUrls[key] = base;
      }
    };
    const ensureManifestSprites = () => {
      detectDomSprites();
      if (spriteUrls.items && spriteUrls.actions && spriteUrls.monsters || manifestFetching || manifestDone || Date.now() < manifestNextRetryTs) return;
      manifestFetching = (async () => {
        try {
          const res = await fetch("/asset-manifest.json");
          if (!res.ok) {
            manifestNextRetryTs = Date.now() + 5e3;
            return;
          }
          const manifest = await res.json();
          let updated = false;
          for (const [k, val] of Object.entries(manifest?.files || manifest || {})) {
            if (typeof val !== "string" || !val.endsWith(".svg")) continue;
            if (!spriteUrls.items && (k.includes("items_sprite") || val.includes("items_sprite"))) {
              spriteUrls.items = val;
              updated = true;
            } else if (!spriteUrls.actions && (k.includes("actions_sprite") || val.includes("actions_sprite"))) {
              spriteUrls.actions = val;
              updated = true;
            } else if (!spriteUrls.monsters && (k.includes("combat_monsters_sprite") || val.includes("combat_monsters_sprite"))) {
              spriteUrls.monsters = val;
              updated = true;
            }
          }
          manifestDone = true;
          if (updated && !destroyed) ctx?.domScheduler.scheduleRun(false);
        } catch {
          manifestNextRetryTs = Date.now() + 5e3;
        } finally {
          manifestFetching = null;
        }
      })();
    };
    const parseCard = (card) => {
      const nameEl = card.querySelector(TASK_NAME_SEL);
      if (!nameEl) return null;
      const fullText = readCleanTaskNameText(nameEl), isCompleted = Boolean(findAnyClaimButton(card));
      const cached = cardParseCache.get(card);
      if (cached && cached.text === fullText && cached.claim === isCompleted && cached.parsed?.nameEl === nameEl) return cached.parsed;
      const m = fullText.match(/^(.+?)\s*-\s*(.+)$/);
      const parsed = m ? { nameEl, fullText, skillType: m[1].trim(), taskTarget: m[2].trim(), isCombat: m[1].trim() === "Defeat" || m[1].trim() === "击败", isCompleted } : null;
      cardParseCache.set(card, { text: fullText, claim: isCompleted, parsed });
      return parsed;
    };
    const resolveMonsterHridByTarget = (taskTarget, cd) => {
      const clean = taskTarget.replace(/Z\d+$/i, "").trim().toLowerCase();
      let hrid = resolveMonsterHridFromText(taskTarget, cd, monsterNameToHrid, ctx?.i18n.getMonsterName);
      if (hrid && clean) monsterNameToHrid?.set(clean, hrid);
      if (!hrid && ctx) hrid = ctx.gameData.getCharacterQuests().find((it) => it?.monsterHrid && taskTarget.includes(ctx.i18n.getMonsterName(it.monsterHrid)))?.monsterHrid || null;
      return hrid;
    };
    const pickActionCandidate = (candidates, cd, expectedActionType) => {
      if (!candidates?.length) return null;
      if (expectedActionType) {
        const exact = candidates.find((h) => inferActionTypeFromHrid(h, cd) === expectedActionType);
        if (exact) return exact;
      }
      const actionMap = cd?.actionDetailMap || {};
      return candidates.find((h) => !h.startsWith("/actions/combat/") && Boolean(actionMap[h])) || candidates.find((h) => !h.startsWith("/actions/combat/")) || candidates[0] || null;
    };
    const resolveActionHridByTarget = (targetName, cd, expectedActionType) => {
      const key = targetName.trim().toLowerCase();
      if (!key) return null;
      const cached = pickActionCandidate(actionNameToHrids?.get(key), cd, expectedActionType);
      if (cached && (!expectedActionType || inferActionTypeFromHrid(cached, cd) === expectedActionType)) return cached;
      if (!ctx) return cached;
      let fallbackMatch = null;
      for (const id of Object.keys(cd?.actionDetailMap || {})) {
        const loc = ctx.i18n.getActionName(id).trim().toLowerCase();
        if (!loc || loc !== key) continue;
        addActionNameAlias(loc, id);
        if (!expectedActionType || inferActionTypeFromHrid(id, cd) === expectedActionType) return id;
        if (!fallbackMatch) fallbackMatch = id;
      }
      return cached || fallbackMatch;
    };
    const resolveQuestForCard = (card, fiberQuest, questById) => {
      const fq = fiberQuest !== void 0 ? fiberQuest : readQuestFromCardFiber(card);
      if (!fq) return null;
      if (fq.monsterHrid || fq.actionHrid) return fq;
      if (fq.id != null && questById) return questById.get(String(fq.id)) ?? fq;
      return fq;
    };
    const resolveIconForCard = (parsed, quest) => {
      if (!ctx) return null;
      ensureLookupMaps();
      const cd = ctx.gameData.getClientData();
      return resolveTaskCardIcon({
        isCombat: parsed.isCombat,
        skillType: parsed.skillType,
        taskTarget: parsed.taskTarget,
        quest,
        clientData: cd,
        monsterZoneOrder,
        getMonsterName: ctx.i18n.getMonsterName,
        getActionName: ctx.i18n.getActionName,
        resolveMonsterHrid: (target) => resolveMonsterHridByTarget(target, cd),
        resolveActionHrid: (target, expectedType) => cd ? resolveActionHridByTarget(target, cd, expectedType) : null
      });
    };
    const mountInlineMonsterSprite = (url, parsed) => {
      if (destroyed || !document.body) return false;
      const existing = document.getElementById(MONSTER_SPRITE_HOST_ID);
      if (existing && existing.getAttribute("data-mwi-sprite-url") === url) return true;
      existing?.remove();
      const doc = new DOMParser().parseFromString(parsed.svgMarkup, "image/svg+xml");
      const svgRoot = doc.documentElement;
      if (!svgRoot || svgRoot.tagName.toLowerCase() !== "svg" || doc.querySelector("parsererror")) return false;
      const imported = document.importNode(svgRoot, true);
      imported.id = MONSTER_SPRITE_HOST_ID;
      imported.setAttribute("data-mwi-lite", "1");
      imported.setAttribute("data-mwi-sprite-url", url);
      imported.setAttribute("aria-hidden", "true");
      imported.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");
      imported.removeAttribute("width");
      imported.removeAttribute("height");
      document.body.appendChild(imported);
      return true;
    };
    const ensureInlineMonsterSprite = (url) => {
      if (!url) return null;
      if (monsterSpriteCache && monsterSpriteCache.url === url) {
        return mountInlineMonsterSprite(url, monsterSpriteCache.parsed) ? monsterSpriteCache.parsed.symbolIds : null;
      }
      if (monsterSpriteFetching || Date.now() < monsterSpriteNextRetryTs) return null;
      monsterSpriteFetching = (async () => {
        try {
          const res = await fetch(url);
          if (!res.ok) {
            monsterSpriteNextRetryTs = Date.now() + 5e3;
            return;
          }
          const text = await res.text();
          const parsed = namespaceMonsterSpriteSvg(text);
          if (!parsed) {
            monsterSpriteNextRetryTs = Date.now() + 5e3;
            return;
          }
          monsterSpriteCache = { url, parsed };
          if (!destroyed && mountInlineMonsterSprite(url, parsed)) {
            ctx?.domScheduler.scheduleRun(false);
          }
        } catch {
          monsterSpriteNextRetryTs = Date.now() + 5e3;
        } finally {
          monsterSpriteFetching = null;
        }
      })();
      return null;
    };
    const renderTaskIcons = (cards, fiberQuests, questById) => {
      detectDomSprites();
      let needManifest = false;
      const clearCardIcons = (card) => {
        card.querySelectorAll(".mwi-lite-task-icon").forEach((el) => el.remove());
        card.removeAttribute("data-mwi-task-icon");
      };
      for (const card of cards) {
        const parsed = parseCard(card);
        if (!parsed) {
          clearCardIcons(card);
          continue;
        }
        const quest = resolveQuestForCard(card, fiberQuests ? fiberQuests.get(card) ?? null : void 0, questById);
        const resolved = resolveIconForCard(parsed, quest);
        if (!resolved?.symbolId) {
          clearCardIcons(card);
          continue;
        }
        const spriteUrl = spriteUrls[resolved.spriteType];
        if (!spriteUrl) {
          clearCardIcons(card);
          needManifest = true;
          continue;
        }
        const inlineMonsterSymbols = resolved.spriteType === "monsters" ? ensureInlineMonsterSprite(spriteUrl) : null;
        const useHref = resolveTaskIconUseHref(resolved, spriteUrl, inlineMonsterSymbols);
        if (!useHref) {
          clearCardIcons(card);
          continue;
        }
        const sig = `${parsed.fullText}|${useHref}`;
        const existingIcons = card.querySelectorAll(".mwi-lite-task-icon");
        if (existingIcons.length === 1 && existingIcons[0].parentElement === parsed.nameEl && existingIcons[0].querySelector("use")?.getAttribute("href") === useHref && card.getAttribute("data-mwi-task-icon") === sig) {
          continue;
        }
        existingIcons.forEach((el) => el.remove());
        const wrap = createEl("span", {
          className: "mwi-lite-task-icon",
          "data-mwi-lite": "1",
          innerHTML: `<svg width="20" height="20" aria-hidden="true"><use href="${useHref}"></use></svg>`
        });
        parsed.nameEl.insertBefore(wrap, parsed.nameEl.firstChild);
        card.setAttribute("data-mwi-task-icon", sig);
      }
      if (needManifest) ensureManifestSprites();
    };
    const renderTaskStockBadges = (cards, fiberQuests, questById) => {
      if (!ctx) return;
      ensureLookupMaps();
      const cd = ctx.gameData.getClientData();
      if (!cd) return;
      const invCounts = buildInventoryMap(ctx.gameData.getCharacterItems());
      for (const card of cards) {
        const parsed = parseCard(card);
        const quest = parsed && !parsed.isCombat ? resolveQuestForCard(card, fiberQuests ? fiberQuests.get(card) ?? null : void 0, questById) : null;
        const aHrid = parsed && !parsed.isCombat ? resolveConsistentNonCombatActionHrid({
          skillType: parsed.skillType,
          taskTarget: parsed.taskTarget,
          quest,
          clientData: cd,
          getActionName: ctx.i18n.getActionName,
          resolveActionHrid: (target, expectedType) => resolveActionHridByTarget(target, cd, expectedType)
        }) : null;
        const outputHrids = aHrid ? resolveActionOutputHrids(aHrid, cd) : [];
        if (!parsed || !outputHrids.length) {
          card.querySelector(".mwi-lite-task-stock-group, .mwi-lite-task-stock")?.remove();
          card.removeAttribute("data-mwi-task-stock");
          continue;
        }
        const targetLower = parsed.taskTarget.trim().toLowerCase();
        const entries = outputHrids.map((hrid) => {
          const count = invCounts.get(hrid) || 0, itemName = ctx.i18n.getItemName(hrid);
          const text = outputHrids.length === 1 && itemName.trim().toLowerCase() === targetLower ? `${ctx.i18n.t("库存", "Stock")} ${formatActionCount(count)}` : `${itemName} ${formatActionCount(count)}`;
          return { hrid, count, text, title: `${ctx.i18n.t("仓库库存", "Inventory stock")}: ${itemName} ${count.toLocaleString()}` };
        });
        const sig = `${parsed.fullText}|${entries.map((e) => `${e.hrid}:${e.count}:${e.text}`).join(";")}`;
        const existing = card.querySelector(".mwi-lite-task-stock-group");
        if (existing && card.getAttribute("data-mwi-task-stock") === sig) continue;
        const host = card.querySelector(TASK_ACTION_SEL) || parsed.nameEl.parentElement;
        if (!host) continue;
        const group = existing || createEl("span", { className: "mwi-lite-task-stock-group", "data-mwi-lite": "1" });
        group.replaceChildren(...entries.map(
          (e) => createEl("span", { className: "mwi-lite-task-stock", "data-mwi-lite": "1", dataset: { level: e.count === 0 ? "zero" : "ok" }, textContent: e.text, title: e.title })
        ));
        if (!existing) host.appendChild(group);
        card.setAttribute("data-mwi-task-stock", sig);
      }
    };
    const readCardProgressMetrics = (card, questById, fiberQuest) => {
      const claimReady = Boolean(findReadyClaimButton(card));
      if (fiberQuest) {
        const storeQuest = fiberQuest.id != null ? questById.get(String(fiberQuest.id)) : void 0;
        const same = storeQuest && storeQuest.actionHrid === fiberQuest.actionHrid && storeQuest.monsterHrid === fiberQuest.monsterHrid && Number(storeQuest.goalCount) === Number(fiberQuest.goalCount);
        const latest = storeQuest || fiberQuest;
        const cur = same ? Math.max(Number(storeQuest.currentCount ?? 0), Number(fiberQuest.currentCount ?? 0)) : Number(latest.currentCount ?? 0);
        const done = (s) => s === "/quest_status/completed" || s === "/quest_status/claimed";
        const fromFiber = computeTaskProgress(cur, Number(latest.goalCount), claimReady || done(latest.status) || Boolean(same) && done(fiberQuest.status));
        if (fromFiber) return fromFiber;
      }
      const domProg = readDomCardProgress(card);
      if (!domProg) return null;
      if (domProg.goalCount != null && domProg.currentCount != null) return computeTaskProgress(domProg.currentCount, domProg.goalCount, claimReady);
      return domProg.progressPct != null ? computeTaskProgressFromPct(domProg.progressPct, claimReady) : null;
    };
    const findTaskProgressTextHost = (card) => {
      const infoRoot = card.querySelector(TASK_INFO_SEL);
      if (!infoRoot) return null;
      const ok = (el) => el instanceof HTMLElement && isProgressTextNode(el) && TASK_PROGRESS_TEXT_RE.test(el.textContent || "");
      for (const child of Array.from(infoRoot.children)) if (ok(child)) return child;
      for (const el of Array.from(infoRoot.querySelectorAll("div"))) if (ok(el)) return el;
      return null;
    };
    const renderTaskProgressBars = (cards, fiberQuests) => {
      if (!ctx) return;
      const lang = ctx.i18n.getLang(), questById = buildQuestByIdMap(ctx);
      for (const card of cards) {
        const metrics = readCardProgressMetrics(card, questById, fiberQuests.get(card) ?? null);
        const existing = card.querySelector(`.${TASK_PROGRESS_CLASS}`);
        if (!metrics) {
          existing?.remove();
          card.removeAttribute("data-mwi-task-progress");
          continue;
        }
        const progressHost = findTaskProgressTextHost(card), inlineMode = Boolean(progressHost);
        const sig = `${inlineMode ? 1 : 0}:${metrics.exact ? 1 : 0}:${metrics.current}/${metrics.goal}:${metrics.displayPct}:${metrics.fillPct}:${metrics.tone}:${lang}`;
        if (existing && card.getAttribute("data-mwi-task-progress") === sig && (!progressHost || existing.parentElement === progressHost)) continue;
        const tooltip = metrics.exact ? metrics.tone === "done" ? ctx.i18n.t(`进度: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()}（已完成）`, `Progress: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()} (Completed)`) : ctx.i18n.t(`进度: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()}（剩余 ${metrics.remaining.toLocaleString()}）`, `Progress: ${metrics.current.toLocaleString()} / ${metrics.goal.toLocaleString()} (${metrics.remaining.toLocaleString()} left)`) : ctx.i18n.t(`进度: ${metrics.displayPct}%`, `Progress: ${metrics.displayPct}%`);
        let wrap = existing;
        let fillEl = wrap?.querySelector(".mwi-lite-task-progress-fill") || null;
        let pctEl = wrap?.querySelector(".mwi-lite-task-progress-pct") || null;
        if (!wrap || !fillEl || !pctEl) {
          wrap?.remove();
          fillEl = createEl("span", { className: "mwi-lite-task-progress-fill" });
          pctEl = createEl("span", { className: "mwi-lite-task-progress-pct" });
          wrap = createEl(
            "span",
            { className: TASK_PROGRESS_CLASS, "data-mwi-lite": "1" },
            createEl("span", { className: "mwi-lite-task-progress-track", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100" }, fillEl),
            pctEl
          );
        }
        if (progressHost) {
          if (wrap.parentElement !== progressHost) progressHost.appendChild(wrap);
        } else if (!wrap.isConnected) {
          const taskInfo = card.querySelector(TASK_INFO_SEL);
          const anchor = taskInfo?.querySelector(TASK_REWARDS_SEL) || card.querySelector(TASK_REWARDS_SEL) || (!taskInfo ? card.querySelector(TASK_BUTTONS_SEL) : null);
          if (anchor) anchor.insertAdjacentElement("beforebegin", wrap);
          else (taskInfo || card).appendChild(wrap);
        }
        wrap.dataset.inline = inlineMode ? "1" : "0";
        wrap.dataset.tone = metrics.tone;
        wrap.title = tooltip;
        wrap.querySelector(".mwi-lite-task-progress-track")?.setAttribute("aria-valuenow", String(metrics.displayPct));
        fillEl.style.width = `${metrics.fillPct}%`;
        pctEl.dataset.pct = `${metrics.displayPct}%`;
        card.setAttribute("data-mwi-task-progress", sig);
      }
    };
    const renderTaskQueuedIndicators = (cards, fiberQuests) => {
      if (!ctx) return;
      const lang = ctx.i18n.getLang(), actions = ctx.gameData.getCharacterActions();
      const queuedMap = buildQueuedActionMap(Array.isArray(actions) ? actions : []);
      for (const card of cards) {
        let actionHrid = null;
        if (!findAnyClaimButton(card)) {
          const parsed = parseCard(card);
          const q = fiberQuests.get(card);
          if (parsed && !parsed.isCompleted && !parsed.isCombat) {
            ensureLookupMaps();
            const cd = ctx.gameData.getClientData();
            const activeQuest = q && q.status !== "/quest_status/completed" && q.status !== "/quest_status/claimed" ? q : null;
            actionHrid = resolveConsistentNonCombatActionHrid({
              skillType: parsed.skillType,
              taskTarget: parsed.taskTarget,
              quest: activeQuest,
              clientData: cd,
              getActionName: ctx.i18n.getActionName,
              resolveActionHrid: (target, expectedType) => cd ? resolveActionHridByTarget(target, cd, expectedType) : null
            });
          } else if (!parsed && q && q.status !== "/quest_status/completed" && q.status !== "/quest_status/claimed" && !q.monsterHrid && typeof q.actionHrid === "string" && q.actionHrid && !q.actionHrid.startsWith("/actions/combat/")) {
            actionHrid = q.actionHrid;
          }
        }
        const status = actionHrid ? queuedMap.get(actionHrid) || null : null;
        const existing = card.querySelector(`.${TASK_QUEUED_BADGE_CLASS}`);
        if (!status) {
          existing?.remove();
          card.removeAttribute("data-mwi-task-queued");
          card.removeAttribute("data-mwi-task-queued-sig");
          continue;
        }
        const mode = status.isRunning ? "running" : "queued";
        const suffix = status.entries.length > 1 ? ` (+${status.entries.length - 1})` : "";
        const label = status.isRunning ? ctx.i18n.t(`▶ 执行中${suffix}`, `▶ Running${suffix}`) : ctx.i18n.t(`队列 #${status.primarySlot}${suffix}`, `Queue #${status.primarySlot}${suffix}`);
        const tooltip = status.entries.map((e) => {
          const cnt = e.isInfinite ? ctx.i18n.t("∞ 次", "∞") : e.isRunning ? ctx.i18n.t(`剩余 ${e.remainingCount?.toLocaleString() ?? 0} 次`, `${e.remainingCount?.toLocaleString() ?? 0} left`) : ctx.i18n.t(`${e.maxCount?.toLocaleString() ?? 0} 次`, `${e.maxCount?.toLocaleString() ?? 0} acts`);
          return e.isRunning ? ctx.i18n.t(`正在执行中 (#${e.slotIndex}) · ${cnt}`, `Running (#${e.slotIndex}) · ${cnt}`) : ctx.i18n.t(`已在行动队列 (#${e.slotIndex}) · ${cnt}`, `In action queue (#${e.slotIndex}) · ${cnt}`);
        }).join("\n");
        const sig = `${mode}:${status.entries.map((e) => `${e.slotIndex}:${e.isInfinite ? "inf" : e.remainingCount}/${e.maxCount}`).join(",")}:${lang}`;
        if (existing && card.getAttribute("data-mwi-task-queued") === mode && card.getAttribute("data-mwi-task-queued-sig") === sig) continue;
        let badge = existing;
        if (!badge) {
          badge = createEl("span", { className: TASK_QUEUED_BADGE_CLASS, "data-mwi-lite": "1" });
          const actionHost = card.querySelector(TASK_ACTION_SEL);
          const lockBadge = actionHost?.querySelector(".mwi-lite-reroll-lock-badge");
          const nameEl = actionHost?.querySelector(TASK_NAME_SEL) || card.querySelector(TASK_NAME_SEL);
          const stockGroup = actionHost?.querySelector(".mwi-lite-task-stock-group");
          if (lockBadge) lockBadge.insertAdjacentElement("afterend", badge);
          else if (nameEl?.parentElement) nameEl.insertAdjacentElement("afterend", badge);
          else if (stockGroup) stockGroup.insertAdjacentElement("beforebegin", badge);
          else (actionHost || card).appendChild(badge);
        }
        badge.dataset.mode = mode;
        if (badge.textContent !== label) badge.textContent = label;
        if (badge.title !== tooltip) badge.title = tooltip;
        card.setAttribute("data-mwi-task-queued", mode);
        card.setAttribute("data-mwi-task-queued-sig", sig);
      }
    };
    const buildCardSortKey = (card, idx, fiberQuests, questById) => {
      const parsed = parseCard(card);
      const quest = parsed ? resolveQuestForCard(card, fiberQuests ? fiberQuests.get(card) ?? null : void 0, questById) : null;
      const resolved = parsed ? resolveIconForCard(parsed, quest) : null;
      return {
        card,
        idx,
        isCompleted: parsed?.isCompleted ?? false,
        skillOrder: parsed ? SKILL_ORDER[parsed.skillType] ?? 999 : 999,
        isCombat: parsed?.isCombat ?? false,
        monsterSortIndex: resolved?.monsterSortIndex ?? 999999999,
        targetName: parsed?.taskTarget || ""
      };
    };
    const compareCardSortKeys = (a, b, preserveIdx = true) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? -1 : 1;
      if (sortMode === "skill") {
        if (a.skillOrder !== b.skillOrder) return a.skillOrder - b.skillOrder;
        if (a.isCombat && b.isCombat && a.monsterSortIndex !== b.monsterSortIndex) return a.monsterSortIndex - b.monsterSortIndex;
      }
      const cmp = a.targetName.localeCompare(b.targetName, "zh-CN");
      return cmp !== 0 ? cmp : preserveIdx ? a.idx - b.idx : 0;
    };
    const sortTaskCards = (force = false, fiberQuests, questById) => {
      if (!ctx || !force && !autoSort) return;
      const taskList = getTaskList();
      if (!taskList) return;
      let cards = getCardsFromList(taskList);
      if (!force && pendingUnreadReveal) {
        if (Date.now() > pendingUnreadReveal.expiresAt) pendingUnreadReveal = null;
        else {
          const prev = pendingUnreadReveal.prevKnownCards, added = cards.filter((c) => !prev.has(c));
          if (added.length) {
            const firstExisting = cards.find((c) => prev.has(c)) || null;
            for (const c of added) {
              pinnedUnreadCards.add(c);
              c.setAttribute("data-mwi-unread-pinned", "1");
            }
            if (firstExisting && added.some((c, i) => cards[i] !== c)) for (const c of added) taskList.insertBefore(c, firstExisting);
            pendingUnreadReveal = null;
            cards = getCardsFromList(taskList);
          }
        }
      }
      if (!force && Date.now() - lastPointerDownTs < 250) {
        timers.push(window.setTimeout(() => sortTaskCards(false), 260));
        return;
      }
      if (pendingRerollReplace) {
        if (Date.now() > pendingRerollReplace.expiresAt) pendingRerollReplace = null;
        else if (!(pendingRerollReplace.oldCard.isConnected && cards.includes(pendingRerollReplace.oldCard))) {
          const added = cards.filter((c) => !pendingRerollReplace.prevKnownCards.has(c));
          const repl = added.find((c) => !parseCard(c)?.isCompleted) || added[0];
          pinnedRerollCards.delete(pendingRerollReplace.oldCard);
          expandingRerollCards.delete(pendingRerollReplace.oldCard);
          pinnedUnreadCards.delete(pendingRerollReplace.oldCard);
          if (repl) {
            pinnedRerollCards.add(repl);
            repl.setAttribute("data-mwi-reroll-pinned", "1");
            const rest = cards.filter((c) => c !== repl);
            const anchor = rest[Math.max(0, Math.min(pendingRerollReplace.slotIdx, rest.length))] || null;
            if (repl.nextSibling !== anchor) taskList.insertBefore(repl, anchor);
            cards = getCardsFromList(taskList);
          }
          pendingRerollReplace = null;
        }
      }
      if (cards.length < 2) return;
      for (const set of [pinnedRerollCards, expandingRerollCards, pinnedUnreadCards]) for (const c of set) if (!c.isConnected) set.delete(c);
      const ordered = new Array(cards.length).fill(null);
      const unpinned = [];
      for (let i = 0; i < cards.length; i++) {
        const c = cards[i];
        if (!force && (pinnedUnreadCards.has(c) || pinnedRerollCards.has(c) || expandingRerollCards.has(c))) ordered[i] = c;
        else unpinned.push(buildCardSortKey(c, i, fiberQuests, questById));
      }
      unpinned.sort((a, b) => compareCardSortKeys(a, b, true));
      let uIdx = 0;
      const finalOrder = ordered.map((c) => c ?? unpinned[uIdx++].card);
      if (finalOrder.every((c, i) => c === cards[i])) return;
      for (let i = finalOrder.length - 1; i >= 0; i--) {
        const next = i + 1 < finalOrder.length ? finalOrder[i + 1] : null;
        if (finalOrder[i].nextSibling !== next) taskList.insertBefore(finalOrder[i], next);
      }
    };
    const syncClaimNextButton = (cards) => {
      const btn = ctx ? (ctx.domScheduler.getActiveRouteElement() || document).querySelector(".mwi-lite-task-claim-next") : null;
      if (!ctx || !btn) return;
      const title = ctx.i18n.t("领取下一个已完成任务的积分奖励（每次点击领取 1 个）", "Claim reward from the next completed task (1 click = 1 claim)");
      let readyCount = 0, pendingCount = 0;
      for (const c of cards ?? getTaskCards()) {
        const claimBtn = findAnyClaimButton(c);
        if (!claimBtn) continue;
        pendingCount++;
        if (isBtnReady(claimBtn)) readyCount++;
      }
      const clearCooldown = () => {
        cooldownWaitStartTs = 0;
        if (cooldownSyncTimer !== null) {
          clearTimeout(cooldownSyncTimer);
          cooldownSyncTimer = null;
        }
      };
      const apply = (disabled, ready, text) => {
        if (btn.disabled !== disabled) btn.disabled = disabled;
        if (btn.dataset.ready !== ready) btn.dataset.ready = ready;
        if (btn.textContent !== text) btn.textContent = text;
        if (btn.title !== title) btn.title = title;
      };
      if (readyCount > 0) {
        clearCooldown();
        apply(false, "1", ctx.i18n.t(`领取下一个 (${readyCount})`, `Claim Next (${readyCount})`));
      } else if (pendingCount > 0) {
        apply(true, "0", ctx.i18n.t(`冷却中 (${pendingCount})`, `Cooldown (${pendingCount})`));
        if (btn.isConnected && ctx.domScheduler.getActiveRoute() === "tasks" && cooldownSyncTimer === null && !destroyed) {
          if (cooldownWaitStartTs === 0) cooldownWaitStartTs = Date.now();
          if (Date.now() - cooldownWaitStartTs < 2500) {
            cooldownSyncTimer = window.setTimeout(() => {
              cooldownSyncTimer = null;
              if (!destroyed && ctx?.domScheduler.getActiveRoute() === "tasks") syncClaimNextButton();
            }, 200);
          }
        }
      } else {
        clearCooldown();
        apply(true, "0", ctx.i18n.t("领取下一个", "Claim Next"));
      }
    };
    const claimNextCompletedTask = () => {
      if (!ctx || destroyed) return;
      const cards = getTaskCards(), targetBtn = cards.map(findReadyClaimButton).find(Boolean) || null;
      if (!targetBtn) return syncClaimNextButton(cards);
      try {
        targetBtn.click();
      } catch {
      }
      syncClaimNextButton();
      timers.push(window.setTimeout(() => {
        if (!destroyed && ctx?.domScheduler.getActiveRoute() === "tasks") syncClaimNextButton();
      }, 120));
    };
    const injectToolbar = () => {
      const slotCount = ctx ? findTaskPanelElement(ctx, SLOT_COUNT_SEL) : null;
      if (!ctx || !slotCount || slotCount.querySelector(".mwi-lite-task-toolbar")) return;
      const btnBase = "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-lite-task-btn";
      const mkBtn = (extra, onClick) => createEl("button", { type: "button", className: extra ? `${btnBase} ${extra}` : btnBase, onClick: (e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      } });
      const claimNextBtn = mkBtn("mwi-lite-task-claim-next", claimNextCompletedTask);
      const sortBtn = mkBtn("", () => {
        sortMode = sortMode === "skill" ? "name" : "skill";
        manualSortedActive = true;
        clearTaskPins();
        syncSort();
        savePref();
        sortTaskCards(true);
      });
      const autoBtn = mkBtn("mwi-lite-task-auto", () => {
        autoSort = !autoSort;
        if (autoSort) {
          manualSortedActive = false;
          clearTaskPins();
        }
        syncAuto();
        savePref();
        if (autoSort) sortTaskCards(true);
      });
      const syncSort = () => {
        sortBtn.textContent = `${ctx.i18n.t("排序", "Sort")}: ${sortMode === "skill" ? ctx.i18n.t("按类型", "Skill") : ctx.i18n.t("按名称", "Name")}`;
      };
      const syncAuto = () => {
        autoBtn.textContent = autoSort ? ctx.i18n.t("自动排序: 开", "Auto: ON") : ctx.i18n.t("自动排序: 关", "Auto: OFF");
        autoBtn.dataset.active = autoSort ? "1" : "0";
      };
      syncSort();
      syncAuto();
      slotCount.appendChild(createEl("span", { className: "mwi-lite-task-toolbar", "data-mwi-lite": "1" }, claimNextBtn, sortBtn, autoBtn));
      syncClaimNextButton();
    };
    const injectTaskMinusOneButton = () => {
      if (!ctx) return;
      const panel = document.querySelector(SKILL_DETAIL_SEL);
      if (!panel || panel.querySelector(`#${TASK_N1_ID}`)) return;
      const inputSections = panel.querySelectorAll('[class*="maxActionCountInput"]');
      const firstSection = inputSections[0], mainInput = firstSection?.querySelector('input[class*="Input_input"]');
      if (!firstSection || !mainInput) return;
      const btn = createEl("button", { type: "button", className: "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-px-btn-gold mwi-lite-task-n1-btn" });
      const wrap = createEl("div", { id: TASK_N1_ID, "data-mwi-lite": "1" }, createEl("span", { textContent: ctx.i18n.t("任务次数 ", "Task count ") }), btn, createEl("span", { textContent: " (N-1)" }));
      const siblingBtns = firstSection.querySelectorAll(":scope > button");
      if (siblingBtns.length) siblingBtns[siblingBtns.length - 1].insertAdjacentElement("afterend", wrap);
      else firstSection.appendChild(wrap);
      const updateBtn = () => {
        const base = parseActionCount(mainInput.value);
        btn.textContent = base !== null && base > 0 ? formatActionCount(Math.max(base - 1, 0)) : "-";
        btn.disabled = base === null || base <= 1;
      };
      const signal = listenerAbort?.signal;
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const base = parseActionCount(mainInput.value);
        if (base !== null && base > 1) {
          setReactInputValue2(mainInput, Math.max(base - 1, 0));
          updateBtn();
        }
      });
      mainInput.addEventListener("input", updateBtn, { signal });
      mainInput.addEventListener("change", updateBtn, { signal });
      inputSections[1]?.querySelector('input[class*="Input_input"]')?.addEventListener("input", updateBtn, { signal });
      updateBtn();
      timers.push(window.setTimeout(updateBtn, 150));
    };
    const buildTaskCardKeys = (cards) => {
      const counts = /* @__PURE__ */ new Map();
      return cards.map((card, idx) => {
        const base = parseCard(card)?.fullText || (card.querySelector(TASK_NAME_SEL)?.textContent || "").trim();
        if (!base) return `idx:${idx}`;
        const nth = counts.get(base) || 0;
        counts.set(base, nth + 1);
        return `${base}#${nth}`;
      });
    };
    const setQueueFeedback = (taskKey, label, tone) => {
      queueFeedbackMap.set(taskKey, { label, tone, expiresAt: Date.now() + QUEUE_FEEDBACK_TTL_MS });
      timers.push(window.setTimeout(() => {
        const cur = queueFeedbackMap.get(taskKey);
        if (cur && cur.expiresAt <= Date.now()) {
          queueFeedbackMap.delete(taskKey);
          if (!destroyed && ctx?.domScheduler.getActiveRoute() === "tasks") {
            const list = getTaskCards();
            if (list.length) renderTaskQueueButtons(list);
          }
        }
      }, QUEUE_FEEDBACK_TTL_MS + 20));
    };
    const captureVisualFreezeOverlay = (savedTabScrollTop) => {
      const mainPanel = findRealGameElement(document, MAIN_PANEL_SEL);
      const tasksPanel = findRealGameElement(document, TASKS_PANEL_SEL);
      if (!mainPanel || !tasksPanel) return { mount: () => {
      }, remove: () => {
      } };
      const clone = tasksPanel.cloneNode(true);
      clone.style.cssText = "width:100%;height:100%;box-sizing:border-box";
      const clonedTabPanel = clone.querySelector(TAB_PANEL_SEL);
      let overlayEl = null;
      return {
        mount() {
          if (overlayEl || destroyed || !document.body) return;
          const r = mainPanel.getBoundingClientRect(), bg = getComputedStyle(mainPanel).backgroundColor || "#121629";
          document.getElementById(FREEZE_OVERLAY_ID)?.remove();
          overlayEl = createEl("div", {
            id: FREEZE_OVERLAY_ID,
            "data-mwi-lite": "1",
            style: `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;background:${bg === "rgba(0, 0, 0, 0)" || bg === "transparent" ? "#121629" : bg};z-index:9400;overflow:hidden;pointer-events:auto`
          }, clone);
          document.body.appendChild(overlayEl);
          if (clonedTabPanel && savedTabScrollTop > 0) clonedTabPanel.scrollTop = savedTabScrollTop;
        },
        remove() {
          overlayEl?.remove();
          overlayEl = null;
        }
      };
    };
    const renderTaskQueueButtons = (cards) => {
      if (!ctx) return;
      const now = Date.now(), autoMinusOne = ctx.isFeatureEnabled(TASK_AUTO_N1_MODULE_ID);
      const baseText = ctx.i18n.t("添加到队列", "Add to Queue");
      const baseTitle = autoMinusOne ? ctx.i18n.t("后台静默前往，自动合并同类进行中任务并按 (N-1)（Boss 除外）添加到队列后返回任务界面", "Silently go, merge same-target active tasks, apply (N-1) (except Boss), add to queue, and return") : ctx.i18n.t("后台静默前往，自动合并同类进行中任务并添加到队列后返回任务界面", "Silently go, merge same-target active tasks, add to queue, and return");
      const taskKeys = buildTaskCardKeys(cards);
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i], goBtn = findButtonByTextRe(card, GO_BTN_RE, TASK_QUEUE_BTN_CLASS);
        const existing = card.querySelector(`button.${TASK_QUEUE_BTN_CLASS}`);
        if (!goBtn) {
          existing?.remove();
          continue;
        }
        const fb = queueFeedbackMap.get(taskKeys[i]), activeFb = fb && fb.expiresAt > now ? fb : null;
        if (fb && !activeFb) queueFeedbackMap.delete(taskKeys[i]);
        let queueBtn = existing;
        if (!queueBtn) {
          queueBtn = createEl("button", {
            type: "button",
            className: `Button_button__1Fe9z mwi-px-btn ${TASK_QUEUE_BTN_CLASS}`,
            "data-mwi-lite": "1",
            onClick: (ev) => {
              const ts = Date.now();
              ev.preventDefault();
              ev.stopPropagation();
              const curCard = queueBtn.closest(TASK_CARD_SEL);
              const curGoBtn = curCard ? findButtonByTextRe(curCard, GO_BTN_RE, TASK_QUEUE_BTN_CLASS) : null;
              if (curCard && curGoBtn && !curGoBtn.disabled) quickQueueTaskCard(curCard, curGoBtn, ts);
            }
          });
          goBtn.insertAdjacentElement("afterend", queueBtn);
        } else if (queueBtn.previousElementSibling !== goBtn) {
          goBtn.insertAdjacentElement("afterend", queueBtn);
        }
        const nextLabel = activeFb ? activeFb.label : baseText, nextState = activeFb ? activeFb.tone : "";
        const nextDisabled = goBtn.disabled || isQuickQueueing;
        if (queueBtn.textContent !== nextLabel) queueBtn.textContent = nextLabel;
        if (queueBtn.dataset.state !== nextState) {
          if (nextState) queueBtn.dataset.state = nextState;
          else queueBtn.removeAttribute("data-state");
        }
        if (queueBtn.disabled !== nextDisabled) queueBtn.disabled = nextDisabled;
        if (queueBtn.title !== baseTitle) queueBtn.title = baseTitle;
      }
    };
    const resolveQuickQueueMergeForCard = (card, allCards) => {
      if (!ctx) return { mergedRemainingGoal: null, questCount: 0, isBossMonster: false };
      ensureLookupMaps();
      const cd = ctx.gameData.getClientData(), clickedQuest = readQuestFromCardFiber(card);
      let target = clickedQuest?.monsterHrid ? { hrid: clickedQuest.monsterHrid, isCombat: true } : clickedQuest?.actionHrid ? { hrid: clickedQuest.actionHrid, isCombat: false } : null;
      if (!target) {
        const parsed = parseCard(card);
        if (parsed) {
          const hrid = parsed.isCombat ? resolveMonsterHridByTarget(parsed.taskTarget, cd) : resolveActionHridByTarget(parsed.taskTarget, cd);
          if (hrid) target = { hrid, isCombat: parsed.isCombat };
        }
      }
      if (!target) return { mergedRemainingGoal: null, questCount: 0, isBossMonster: false };
      const fiberQuests = allCards.map((c) => readQuestFromCardFiber(c)).filter(Boolean);
      const summary = resolveMergedTaskGoal(target, fiberQuests.length ? fiberQuests : ctx.gameData.getCharacterQuests(), clickedQuest);
      return {
        mergedRemainingGoal: summary.totalRemainingGoal > 0 ? summary.totalRemainingGoal : null,
        questCount: summary.questCount,
        isBossMonster: target.isCombat && Boolean(bossMonsterHrids?.has(target.hrid))
      };
    };
    const quickQueueTaskCard = (card, goBtn, clickStartTs) => {
      if (!ctx || destroyed || isQuickQueueing || !goBtn.isConnected || goBtn.disabled) return;
      const cardsBefore = getTaskCards(), mergeInfo = resolveQuickQueueMergeForCard(card, cardsBefore);
      const cardIdx = cardsBefore.indexOf(card);
      const taskKey = cardIdx >= 0 ? buildTaskCardKeys(cardsBefore)[cardIdx] || "" : "";
      const isSorted = cardsBefore.length < 2 || cardsBefore.every((_, i) => i === 0 || compareCardSortKeys(buildCardSortKey(cardsBefore[i - 1], i - 1), buildCardSortKey(cardsBefore[i], i), false) <= 0);
      const preserveManualSort = manualSortedActive || isSorted;
      const tabScrollBefore = getTaskList()?.closest(TAB_PANEL_SEL)?.scrollTop ?? 0;
      const subScrollBefore = findRealGameElement(document, SUB_PANEL_SEL)?.scrollTop ?? 0;
      const winScrollXBefore = window.scrollX, winScrollYBefore = window.scrollY;
      isQuickQueueing = true;
      const freeze = captureVisualFreezeOverlay(tabScrollBefore);
      const navigateBackToTasks = () => {
        findTasksNavButton(document)?.click();
        if (!findRealGameElement(document, TASK_LIST_SEL)) findReactNavCore(document)?.handleChangeNavTarget?.("tasks");
      };
      const finalizeOnTasks = (feedback) => {
        const taskListAfter = findRealGameElement(document, TASK_LIST_SEL);
        if (!taskListAfter) return false;
        isQuickQueueing = false;
        if (feedback) setQueueFeedback(taskKey, feedback.label, feedback.tone);
        syncDom("tasks", autoSort || preserveManualSort);
        const tabAfter = taskListAfter.closest(TAB_PANEL_SEL);
        if (tabAfter && tabAfter.scrollTop !== tabScrollBefore) tabAfter.scrollTop = tabScrollBefore;
        const subAfter = findRealGameElement(document, SUB_PANEL_SEL);
        if (subAfter && subAfter.scrollTop !== subScrollBefore) subAfter.scrollTop = subScrollBefore;
        if (window.scrollX !== winScrollXBefore || window.scrollY !== winScrollYBefore) window.scrollTo(winScrollXBefore, winScrollYBefore);
        return true;
      };
      const tryDetailStep = (detail, isSync) => {
        const mainInput = detail.querySelector('[class*="maxActionCountInput"] input[class*="Input_input"]');
        const addQueueBtn = findButtonByTextRe(detail, ADD_TO_QUEUE_BTN_RE);
        const upgradeQueueBtn = findButtonByTextRe(detail, UPGRADE_QUEUE_BTN_RE);
        const startOnlyBtn = findButtonByTextRe(detail, START_ONLY_BTN_RE);
        if (!mainInput && !addQueueBtn && !upgradeQueueBtn && !startOnlyBtn) {
          return detail.querySelector(ACTION_DETAIL_MOUNTED_SEL) ? { status: "done", feedback: { label: ctx.i18n.t("无法入队", "Cannot Queue"), tone: "err" } } : { status: "retry" };
        }
        if (upgradeQueueBtn && !addQueueBtn) return { status: "done", feedback: { label: ctx.i18n.t("队列已满", "Queue Full"), tone: "err" } };
        if (mainInput) {
          const base = parseActionCount(mainInput.value);
          const target = computeMergedQuickQueueCount({ baseInputCount: base, mergedRemainingGoal: mergeInfo.mergedRemainingGoal, isBossMonster: mergeInfo.isBossMonster, autoMinusOne: ctx.isFeatureEnabled(TASK_AUTO_N1_MODULE_ID) });
          if (target !== null && target !== base) setReactInputValue2(mainInput, target, false);
        }
        if (!isSync) return { status: "leave-on-detail" };
        const latestAddBtn = findButtonByTextRe(detail, ADD_TO_QUEUE_BTN_RE);
        if (latestAddBtn) {
          if (!isBtnReady(latestAddBtn)) return { status: "done", feedback: { label: ctx.i18n.t("无法入队", "Cannot Queue"), tone: "err" } };
          latestAddBtn.click();
          return {
            status: "done",
            feedback: { label: mergeInfo.questCount > 1 ? ctx.i18n.t(`✓ 已合并(${mergeInfo.questCount})`, `✓ Merged (${mergeInfo.questCount})`) : ctx.i18n.t("✓ 已入队", "✓ Queued"), tone: "ok" }
          };
        }
        const detailCount = getDetailActionCount(detail);
        const isEmptyQueue = detailCount !== null ? detailCount === 0 : ctx.gameData.getCharacterActions().length === 0;
        let startBtn = isEmptyQueue ? findButtonByTextRe(detail, START_ONLY_BTN_RE) : null;
        if (!startBtn && isEmptyQueue && detail.querySelector('[class*="enhancingComponent"], [class*="alchemyComponent"]')) {
          const okBtn = detail.querySelector('[class*="buttonsContainer"] button[class*="Button_success"]');
          if (okBtn && !STOP_BTN_RE.test((okBtn.textContent || "").trim())) startBtn = okBtn;
        }
        if (startBtn) {
          if (!isBtnReady(startBtn)) return { status: "done", feedback: { label: ctx.i18n.t("无法开始", "Cannot Start"), tone: "err" } };
          startBtn.click();
          return {
            status: "done",
            feedback: { label: mergeInfo.questCount > 1 ? ctx.i18n.t(`✓ 已合并开始(${mergeInfo.questCount})`, `✓ Started (${mergeInfo.questCount})`) : ctx.i18n.t("✓ 已开始", "✓ Started"), tone: "ok" }
          };
        }
        return { status: "done", feedback: { label: ctx.i18n.t("无法入队", "Cannot Queue"), tone: "err" } };
      };
      goBtn.click();
      const syncDetail = findRealGameElement(document, SKILL_DETAIL_SEL);
      let pendingFeedback, detailHandled = false, backNavTs = 0;
      if (syncDetail) {
        const step = tryDetailStep(syncDetail, true);
        if (step.status === "done") {
          detailHandled = true;
          pendingFeedback = step.feedback;
          backNavTs = Date.now();
          navigateBackToTasks();
          if (finalizeOnTasks(pendingFeedback)) return;
        }
      }
      freeze.mount();
      let pollId = null, guardId = null, restoreId = null, finished = false;
      const clearAsyncTimers = () => {
        if (pollId !== null) clearTimeout(pollId);
        if (guardId !== null) clearTimeout(guardId);
        if (restoreId !== null) clearTimeout(restoreId);
      };
      const releaseOverlay = () => {
        quickQueueAsyncCleanup = null;
        freeze.remove();
      };
      const cleanupAsync = (fallbackFb, keepOnDetail = false) => {
        if (finished) return;
        finished = true;
        clearAsyncTimers();
        if (keepOnDetail) {
          releaseOverlay();
          isQuickQueueing = false;
          return;
        }
        const fb = fallbackFb ?? pendingFeedback;
        if (!findRealGameElement(document, TASK_LIST_SEL)) navigateBackToTasks();
        if (finalizeOnTasks(fb)) return releaseOverlay();
        isQuickQueueing = false;
        if (fb) setQueueFeedback(taskKey, fb.label, fb.tone);
        const start = Date.now();
        const waitRestore = () => {
          if (destroyed || finalizeOnTasks(fb) || Date.now() - start >= 300) return releaseOverlay();
          restoreId = window.setTimeout(waitRestore, 16);
        };
        restoreId = window.setTimeout(waitRestore, 16);
      };
      quickQueueAsyncCleanup = () => {
        if (finished) return;
        finished = true;
        clearAsyncTimers();
        releaseOverlay();
        isQuickQueueing = false;
      };
      const timeoutFb = () => ({ label: ctx.i18n.t("操作超时", "Timeout"), tone: "err" });
      const tick = () => {
        if (finished || destroyed) return cleanupAsync();
        if (!detailHandled) {
          const detail = findRealGameElement(document, SKILL_DETAIL_SEL);
          if (detail) {
            const step = tryDetailStep(detail, false);
            if (step.status === "leave-on-detail") return cleanupAsync(void 0, true);
            if (step.status === "done") {
              detailHandled = true;
              pendingFeedback = step.feedback;
              backNavTs = Date.now();
              navigateBackToTasks();
            }
          }
        } else if (!findRealGameElement(document, TASK_LIST_SEL) && Date.now() - backNavTs >= 250) {
          backNavTs = Date.now();
          navigateBackToTasks();
        }
        if (detailHandled && finalizeOnTasks(pendingFeedback)) {
          finished = true;
          clearAsyncTimers();
          return releaseOverlay();
        }
        if (Date.now() - clickStartTs >= QUICK_QUEUE_ASYNC_TIMEOUT_MS) return cleanupAsync(detailHandled ? pendingFeedback : timeoutFb());
        pollId = window.setTimeout(tick, 16);
      };
      guardId = window.setTimeout(() => cleanupAsync(detailHandled ? pendingFeedback : timeoutFb()), QUICK_QUEUE_ASYNC_TIMEOUT_MS + 40);
      timers.push(guardId);
      pollId = window.setTimeout(tick, 16);
    };
    const bindTaskListListeners = (taskList) => {
      lastTaskListRef = taskList;
      const signal = listenerAbort?.signal;
      taskList.addEventListener("pointerdown", () => {
        lastPointerDownTs = Date.now();
      }, { capture: true, signal });
      taskList.addEventListener("click", (ev) => {
        const btn = ev.target instanceof Element ? ev.target.closest("button") : null;
        if (!btn || btn.hasAttribute("data-mwi-lite")) return;
        if (btn.closest(UNREAD_TASKS_SEL)) {
          pendingUnreadReveal = { prevKnownCards: new Set(getCardsFromList(taskList)), expiresAt: Date.now() + 5e3 };
          return;
        }
        const card = btn.closest(TASK_CARD_SEL);
        if (!card) return;
        const text = (btn.textContent || "").trim();
        if (REROLL_ENTRY_BTN_RE.test(text)) expandingRerollCards.add(card);
        else if (REROLL_BACK_BTN_RE.test(text)) expandingRerollCards.delete(card);
        else if (btn.closest('[class*="rerollOptionsContainer"]') || REROLL_CONFIRM_BTN_RE.test(text)) {
          expandingRerollCards.delete(card);
          pinnedRerollCards.add(card);
          card.setAttribute("data-mwi-reroll-pinned", "1");
          const curCards = getCardsFromList(taskList), slotIdx = curCards.indexOf(card);
          pendingRerollReplace = { oldCard: card, slotIdx: slotIdx >= 0 ? slotIdx : 0, prevKnownCards: new Set(curCards), expiresAt: Date.now() + 5e3 };
        }
      }, { capture: true, signal });
    };
    const syncDom = (route, forceSort = false) => {
      injectTaskMinusOneButton();
      const taskList = route === "tasks" ? getTaskList() : findRealGameElement(document, TASK_LIST_SEL);
      if (!taskList) return;
      injectToolbar();
      if (lastTaskListRef !== taskList) bindTaskListListeners(taskList);
      const cards = getCardsFromList(taskList);
      syncClaimNextButton(cards);
      if (!cards.length) return;
      const fiberQuests = /* @__PURE__ */ new Map();
      for (const card of cards) fiberQuests.set(card, readQuestFromCardFiber(card));
      const questById = buildQuestByIdMap(ctx);
      renderTaskIcons(cards, fiberQuests, questById);
      renderTaskStockBadges(cards, fiberQuests, questById);
      renderTaskQueuedIndicators(cards, fiberQuests);
      renderTaskProgressBars(cards, fiberQuests);
      sortTaskCards(forceSort, fiberQuests, questById);
      renderTaskQueueButtons(cards);
    };
    return {
      id: "planner-task-board",
      nameZh: "任务图标、排序与快速入队",
      nameEn: "Task Icons, Sorter & Quick-Queue",
      descriptionZh: "显示任务图标、同行像素进度条、队列中显眼提醒、库存与自动排序，支持原地「领取下一个」（1:1 点击）、「前往」旁「添加到队列」（自动合并同类进行中任务）及 (N-1) 按钮",
      descriptionEn: "Task icons, inline pixel progress bars, in-queue indicators, stock badges, sorter, 1:1 Claim Next button, Quick-Queue beside Go (auto-merges same-target active tasks), and (N-1) action helper",
      category: "planner",
      defaultEnabled: true,
      routes: ["tasks", "production", "combat"],
      init(context) {
        ctx = context;
        destroyed = false;
        cooldownWaitStartTs = 0;
        listenerAbort = new AbortController();
        const saved = ctx.storage.get(TASK_SORT_PREF_KEY, null);
        if (saved) {
          if (saved.mode === "skill" || saved.mode === "name") sortMode = saved.mode;
          if (typeof saved.autoSort === "boolean") autoSort = saved.autoSort;
        }
        unregStyle = ctx.addStyle(
          "planner-task-board",
          `.mwi-lite-task-toolbar{display:inline-flex;align-items:center;gap:6px;margin-left:10px;vertical-align:middle}
.mwi-lite-task-btn{padding:2px 8px!important;font-size:11.5px!important;border-radius:0!important}
.mwi-lite-task-auto[data-active="1"]{border-color:var(--mwi-px-green-soft,#86efac)!important;background:var(--mwi-px-btn-green)!important}
.mwi-lite-task-auto[data-active="0"]{background:linear-gradient(180deg,#27324a 0%,#1a2235 100%)!important;border-color:#64748b!important}
.mwi-lite-task-claim-next{font-variant-numeric:tabular-nums!important}
.mwi-lite-task-claim-next[data-ready="1"]{border-color:var(--mwi-px-gold,#fde047)!important;background:var(--mwi-px-btn-gold)!important;color:#fef08a!important;box-shadow:0 0 0 1px #080d1a,inset 1px 1px 0 #eab308!important}
.mwi-lite-task-claim-next:disabled{opacity:.5;cursor:not-allowed!important;background:linear-gradient(180deg,#27324a 0%,#1a2235 100%)!important;border-color:#64748b!important;color:#94a3b8!important}
.mwi-lite-task-icon{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-right:6px;background:#0e1634;border:1px solid var(--mwi-px-border-inner,#4f6fc4);box-shadow:0 0 0 1px #070b16;vertical-align:middle;pointer-events:none;flex-shrink:0}.mwi-lite-task-icon svg{width:20px;height:20px;display:block}
${TASK_ACTION_SEL}{display:flex!important;align-items:center!important;justify-content:flex-start!important;flex-wrap:wrap!important;gap:4px 8px!important}
.mwi-lite-task-stock-group{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:4px;max-width:100%;margin-left:auto}
.mwi-lite-task-stock{display:inline-flex;align-items:center;max-width:100%;padding:1px 6px;font:700 11px/1.35 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;background:#0b1228;border:1px solid var(--mwi-px-border-inner,#4f6fc4);box-shadow:0 0 0 1px #070b16;color:var(--mwi-px-accent,#93c5fd);white-space:nowrap;flex-shrink:0}
.mwi-lite-task-stock[data-level="zero"]{background:#3d2a06;border-color:var(--mwi-px-gold,#fde047);color:var(--mwi-px-gold,#fde047)}
${TASK_CARD_SEL}[data-mwi-task-queued]{position:relative!important;border-color:rgba(56,189,248,.72)!important;background-image:linear-gradient(90deg,rgba(56,189,248,.13) 0%,rgba(56,189,248,.03) 38%,transparent 72%)!important}
${TASK_CARD_SEL}[data-mwi-task-queued="running"]{border-color:rgba(34,211,238,.88)!important;background-image:linear-gradient(90deg,rgba(34,211,238,.18) 0%,rgba(34,211,238,.04) 44%,transparent 78%)!important}
${TASK_CARD_SEL}[data-mwi-task-queued]::before{content:"";position:absolute;left:2px;top:2px;bottom:2px;width:4px;z-index:2;pointer-events:none;background:#38bdf8;box-shadow:0 0 6px rgba(56,189,248,.55)}
${TASK_CARD_SEL}[data-mwi-task-queued="running"]::before{background:#22d3ee;box-shadow:0 0 8px rgba(34,211,238,.8)}
.${TASK_QUEUED_BADGE_CLASS}{display:inline-flex;align-items:center;padding:1px 6px;font:800 10.5px/1.35 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;letter-spacing:.02em;white-space:nowrap;flex-shrink:0;background:linear-gradient(180deg,#1d4ed8 0%,#1e3a8a 100%);border:1px solid #38bdf8;box-shadow:0 0 0 1px #070b16,inset 1px 1px 0 rgba(125,211,252,.35);color:#e0f2fe;text-shadow:1px 1px 0 #070b16}
.${TASK_QUEUED_BADGE_CLASS}[data-mode="running"]{background:linear-gradient(180deg,#0e7490 0%,#155e75 100%);border-color:#67e8f9;box-shadow:0 0 0 1px #070b16,0 0 8px rgba(34,211,238,.45),inset 1px 1px 0 rgba(165,243,252,.45);color:#ecfeff}
${TASK_CARD_SEL}:has(.${TASK_PROGRESS_CLASS}) ${TASK_PROGRESS_BAR_SEL}{display:none!important}
${TASK_INFO_SEL} :has(> .${TASK_PROGRESS_CLASS}){display:flex!important;align-items:center!important;flex-wrap:wrap!important;row-gap:4px!important;column-gap:0!important;width:100%!important}
.${TASK_PROGRESS_CLASS}{display:inline-flex;align-items:center;gap:6px;width:100%;max-width:260px;margin:4px 0 3px;box-sizing:border-box;vertical-align:middle}
.${TASK_PROGRESS_CLASS}[data-inline="1"]{flex:1 1 110px;min-width:96px;max-width:240px;width:auto;margin:0 0 0 10px}
.mwi-lite-task-progress-track{display:block;position:relative;flex:1 1 auto;min-width:64px;height:11px;overflow:hidden;background:#080d1e;border:1px solid var(--mwi-px-border-inner,#4f6fc4);box-shadow:0 0 0 1px var(--mwi-px-border-dark,#070b16),inset 0 1px 0 rgba(0,0,0,.72),inset 0 -1px 0 rgba(147,197,253,.12);box-sizing:border-box}
.mwi-lite-task-progress-track::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 5px,rgba(7,11,22,.42) 5px 6px)}
.mwi-lite-task-progress-fill{display:block;position:relative;height:100%;width:0%;transition:width 140ms steps(8,end);box-shadow:inset 0 2px 0 rgba(255,255,255,.28),inset 0 -2px 0 rgba(0,0,0,.3)}
.mwi-lite-task-progress-pct{flex:0 0 auto;min-width:28px;text-align:left;font:800 11px/1 var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;letter-spacing:.02em;white-space:nowrap}.mwi-lite-task-progress-pct::after{content:attr(data-pct)}
.${TASK_PROGRESS_CLASS}[data-tone="zero"] .mwi-lite-task-progress-track{border-color:#36497a}.${TASK_PROGRESS_CLASS}[data-tone="zero"] .mwi-lite-task-progress-fill{background:#1e293b}.${TASK_PROGRESS_CLASS}[data-tone="zero"] .mwi-lite-task-progress-pct{color:var(--mwi-px-muted,#7f95cc)}
.${TASK_PROGRESS_CLASS}[data-tone="mid"] .mwi-lite-task-progress-fill{background:linear-gradient(180deg,#60a5fa 0%,#3b82f6 55%,#1d4ed8 100%)}.${TASK_PROGRESS_CLASS}[data-tone="mid"] .mwi-lite-task-progress-pct{color:var(--mwi-px-accent,#93c5fd)}
.${TASK_PROGRESS_CLASS}[data-tone="near"] .mwi-lite-task-progress-track{border-color:#d4a62a}.${TASK_PROGRESS_CLASS}[data-tone="near"] .mwi-lite-task-progress-fill{background:linear-gradient(180deg,#fef08a 0%,#eab308 55%,#a16207 100%)}.${TASK_PROGRESS_CLASS}[data-tone="near"] .mwi-lite-task-progress-pct{color:var(--mwi-px-gold,#fde047)}
.${TASK_PROGRESS_CLASS}[data-tone="done"] .mwi-lite-task-progress-track{border-color:var(--mwi-px-green-soft,#86efac)}.${TASK_PROGRESS_CLASS}[data-tone="done"] .mwi-lite-task-progress-fill{background:linear-gradient(180deg,#86efac 0%,#22c55e 55%,#15803d 100%)}.${TASK_PROGRESS_CLASS}[data-tone="done"] .mwi-lite-task-progress-pct{color:var(--mwi-px-green,#4ade80)}
#${TASK_N1_ID}{display:inline-flex;align-items:center;gap:4px;margin-left:6px;color:var(--mwi-px-gold,#fde047);font:11.5px var(--mwi-px-mono,monospace)}
#${TASK_N1_ID} .mwi-lite-task-n1-btn{padding:2px 7px!important;font-weight:800!important;border-radius:0!important;box-shadow:0 0 0 1px #080d1a,inset 1px 1px 0 #eab308!important}
[class*="RandomTask_buttonsContainer"]:has(.${TASK_QUEUE_BTN_CLASS}){flex-wrap:wrap!important;gap:4px 6px!important}
[class*="RandomTask_buttonsContainer"]:has(.${TASK_QUEUE_BTN_CLASS})>[class*="RandomTask_buttonGroup"]{margin-right:auto!important}
.${TASK_QUEUE_BTN_CLASS}{padding:0 10px!important;border-radius:0!important;font-size:12px!important}
@media (max-width:767px){.${TASK_QUEUE_BTN_CLASS}{padding:0 7px!important;font-size:10px!important}}
.${TASK_QUEUE_BTN_CLASS}[data-state="ok"]{border-color:var(--mwi-px-green-soft,#86efac)!important;background:var(--mwi-px-btn-green)!important;color:#dcfce7!important}
.${TASK_QUEUE_BTN_CLASS}[data-state="err"]{border-color:#fca5a5!important;background:var(--mwi-px-btn-red)!important;color:#fee2e2!important}`
        );
        const scheduleTasksRefresh = () => {
          if (ctx?.domScheduler.getActiveRoute() !== "tasks") return;
          if (refreshTimerId !== null) clearTimeout(refreshTimerId);
          refreshTimerId = window.setTimeout(() => {
            refreshTimerId = null;
            ctx?.domScheduler.scheduleRun(false);
          }, 120);
        };
        unsubs = [
          ...["quests_updated", "items_updated", "actions_updated", "action_completed", "character_initialized"].map((ev) => ctx.gameData.on(ev, scheduleTasksRefresh)),
          ctx.domScheduler.onRouteChange((nextRoute) => {
            if (nextRoute !== "tasks" && !isQuickQueueing) clearTaskPins();
          })
        ];
        return () => {
          destroyed = true;
          manifestDone = false;
          manifestNextRetryTs = 0;
          monsterSpriteNextRetryTs = 0;
          isQuickQueueing = false;
          manualSortedActive = false;
          clearTaskPins();
          cooldownWaitStartTs = 0;
          quickQueueAsyncCleanup?.();
          quickQueueAsyncCleanup = null;
          queueFeedbackMap.clear();
          listenerAbort?.abort();
          listenerAbort = null;
          if (cooldownSyncTimer !== null) {
            clearTimeout(cooldownSyncTimer);
            cooldownSyncTimer = null;
          }
          if (refreshTimerId !== null) {
            clearTimeout(refreshTimerId);
            refreshTimerId = null;
          }
          unregStyle?.();
          unregStyle = null;
          unsubs.forEach((u) => u());
          unsubs = [];
          timers.forEach((t) => clearTimeout(t));
          timers = [];
          lastTaskListRef = null;
          document.querySelectorAll(`.mwi-lite-task-toolbar, .mwi-lite-task-icon, .mwi-lite-task-stock-group, .mwi-lite-task-stock, .${TASK_QUEUED_BADGE_CLASS}, .${TASK_PROGRESS_CLASS}, .${TASK_QUEUE_BTN_CLASS}, #${TASK_N1_ID}, #${FREEZE_OVERLAY_ID}, #${MONSTER_SPRITE_HOST_ID}`).forEach((el) => el.remove());
          for (const attr of ["data-mwi-task-icon", "data-mwi-task-stock", "data-mwi-task-progress", "data-mwi-task-queued", "data-mwi-task-queued-sig"]) {
            document.querySelectorAll(`[${attr}]`).forEach((el) => el.removeAttribute(attr));
          }
          ctx = null;
        };
      },
      onDom(_doc, route) {
        syncDom(route);
      }
    };
  }
  function createTaskAutoMinusOneModule() {
    return {
      id: TASK_AUTO_N1_MODULE_ID,
      nameZh: "任务一键入队自动 (N-1)",
      nameEn: "Task Quick-Queue: Auto (N-1)",
      descriptionZh: "点击任务界面「添加到队列」时在合并同类任务后将总目标次数减 1（战斗 Boss 任务不做 N-1，按满额 N×10 场入队；N≤1 时保持不变，默认关闭）",
      descriptionEn: "Apply (N-1) after merging same-target active tasks when using Quick-Queue (skips N-1 for combat boss tasks so they queue full N×10 fights; keeps 1 if N≤1)",
      category: "planner",
      defaultEnabled: false,
      init() {
      }
    };
  }

  // src/features/planner/task-reroll-lock-engine.ts
  var IRONCOW_SHARED_SCOPE = "ironcow_shared";
  var DEFAULT_LOCK_CONFIG = Object.freeze({
    actionTypes: Object.freeze([]),
    zoneHrids: Object.freeze([]),
    targetHrids: Object.freeze([]),
    minTaskTokens: null,
    tokenMode: "require",
    skipNearComplete: true
  });
  var FALLBACK_TASK_SKILLS = [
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
    "combat"
  ].map((slug, idx) => ({
    actionTypeHrid: `/action_types/${slug}`,
    skillHrid: `/skills/${slug}`,
    name: slug[0].toUpperCase() + slug.slice(1),
    sortIndex: idx + 1,
    isCombat: slug === "combat"
  }));
  var FALLBACK_SKILL_BY_TYPE = new Map(FALLBACK_TASK_SKILLS.map((s) => [s.actionTypeHrid, s]));
  var BACK_BTN_RE = /^(返回|Back)$/i;
  var REROLL_EXPAND_BTN_RE = /^(重置|Reroll)$/i;
  var REROLL_CONFIRM_BTN_RE2 = /^(?:支付\s*[\d.,]+[KMB]?|Pay\s*[\d.,]+[KMB]?|哞卡免费重置|MooPass\s*Free\s*Reroll|.*免费重置|.*Free\s*Reroll)/i;
  var DISCARD_CONFIRM_BTN_RE = /^(?:确认放弃|确认丢弃|放弃任务|Confirm\s*Discard|Discard\s*Task|Abandon)$/i;
  var trimStr = (v) => typeof v === "string" ? v.trim() : "";
  var finiteNum = (v, fb) => typeof v === "number" && Number.isFinite(v) ? v : fb;
  var extractSlug = (v) => typeof v === "string" ? v.split("/").filter(Boolean).pop() || "" : "";
  var slugLabel = (s) => s.split("_").filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1)).join(" ");
  function isIroncowGameMode(gameMode) {
    return typeof gameMode === "string" && gameMode.toLowerCase().includes("ironcow");
  }
  function resolveLockStorageScope(charId, gameMode, shareIroncow) {
    const trimmed = charId ? charId.trim() : "";
    if (!trimmed) return null;
    const isIroncow = isIroncowGameMode(gameMode), isSharedIroncow = isIroncow && Boolean(shareIroncow);
    return { scopeKey: isSharedIroncow ? IRONCOW_SHARED_SCOPE : trimmed, isIroncow, isSharedIroncow };
  }
  function selectInitialSharedConfig(sharedRaw, currentCharConfig) {
    const shared = normalizeLockConfig(sharedRaw);
    if (countActiveRules(shared) > 0) return { config: shared, migrated: false };
    const current = normalizeLockConfig(currentCharConfig);
    return countActiveRules(current) > 0 ? { config: current, migrated: true } : { config: DEFAULT_LOCK_CONFIG, migrated: false };
  }
  function normalizeStringList(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = /* @__PURE__ */ new Set(), out = [];
    for (const item of raw) {
      const t = trimStr(item);
      if (t && !seen.has(t)) {
        seen.add(t);
        out.push(t);
      }
    }
    return out;
  }
  function normalizeLockConfig(raw) {
    if (!raw || typeof raw !== "object") {
      return { actionTypes: [], zoneHrids: [], targetHrids: [], minTaskTokens: null, tokenMode: "require", skipNearComplete: true };
    }
    const obj = raw, rawTok = obj.minTaskTokens;
    const parsed = rawTok == null || rawTok === "" || typeof rawTok === "boolean" ? NaN : typeof rawTok === "number" ? rawTok : typeof rawTok === "string" ? Number(rawTok.trim()) : NaN;
    return {
      actionTypes: normalizeStringList(obj.actionTypes),
      zoneHrids: normalizeStringList(obj.zoneHrids),
      targetHrids: normalizeStringList(obj.targetHrids),
      minTaskTokens: Number.isFinite(parsed) && Math.floor(parsed) >= 1 ? Math.floor(parsed) : null,
      tokenMode: obj.tokenMode === "any" ? "any" : "require",
      skipNearComplete: obj.skipNearComplete !== false
    };
  }
  function countActiveRules(cfg) {
    return cfg.actionTypes.length + cfg.zoneHrids.length + cfg.targetHrids.length + (cfg.minTaskTokens ? 1 : 0);
  }
  function collectSpawnMonsterHrids(zoneInfo) {
    const seen = /* @__PURE__ */ new Set(), out = [];
    const pushAll = (list) => {
      for (const s of list || []) {
        const h = typeof s?.combatMonsterHrid === "string" ? s.combatMonsterHrid : typeof s?.monsterHrid === "string" ? s.monsterHrid : "";
        if (h && !seen.has(h)) {
          seen.add(h);
          out.push(h);
        }
      }
    };
    const fi = zoneInfo?.fightInfo;
    if (fi && typeof fi === "object") {
      pushAll(fi.randomSpawnInfo?.spawns);
      pushAll(fi.fixedSpawns);
      pushAll(fi.bossSpawns);
    }
    const di = zoneInfo?.dungeonInfo;
    if (di && typeof di === "object") {
      const sortWaves = (m) => Object.entries(m || {}).sort((a, b) => Number(a[0]) - Number(b[0]));
      for (const [, wave] of sortWaves(di.randomSpawnInfoMap)) pushAll(wave?.spawns);
      for (const [, spawns] of sortWaves(di.fixedSpawnsMap)) pushAll(spawns);
    }
    return out;
  }
  function buildSkillsCatalog(clientData) {
    const actionTypeMap = clientData?.actionTypeDetailMap || {};
    const skillMap = clientData?.skillDetailMap || {};
    const byActionType = /* @__PURE__ */ new Map();
    for (const [key, entry] of Object.entries(clientData?.randomTaskTypeDetailMap || {})) {
      if (!entry || typeof entry !== "object") continue;
      const rawSlug = extractSlug(entry.skillHrid) || extractSlug(entry.hrid || key);
      const isCombat = Boolean(entry.isCombat) || rawSlug === "combat" || rawSlug === "monster";
      const candidateType = trimStr(entry.actionTypeHrid) || (isCombat ? "/action_types/combat" : rawSlug ? `/action_types/${rawSlug}` : "");
      if (!candidateType) continue;
      const atDetail = actionTypeMap[candidateType], skillHrid = trimStr(entry.skillHrid) || (isCombat ? "/skills/combat" : `/skills/${extractSlug(candidateType)}`);
      const fb = FALLBACK_SKILL_BY_TYPE.get(candidateType);
      const name = trimStr(atDetail?.name) || trimStr(skillMap[skillHrid]?.name) || trimStr(entry.name) || fb?.name || slugLabel(extractSlug(candidateType));
      const sortIndex = finiteNum(entry.sortIndex, finiteNum(atDetail?.sortIndex, fb?.sortIndex ?? 999));
      const prev = byActionType.get(candidateType);
      if (!prev || sortIndex < prev.sortIndex) byActionType.set(candidateType, { actionTypeHrid: candidateType, skillHrid, name, sortIndex, isCombat });
    }
    if (!byActionType.size) {
      for (const fb of FALLBACK_TASK_SKILLS) {
        const atDetail = actionTypeMap[fb.actionTypeHrid];
        byActionType.set(fb.actionTypeHrid, {
          ...fb,
          name: trimStr(atDetail?.name) || trimStr(skillMap[fb.skillHrid]?.name) || fb.name,
          sortIndex: finiteNum(atDetail?.sortIndex, fb.sortIndex)
        });
      }
    }
    return Array.from(byActionType.values()).sort((a, b) => a.sortIndex - b.sortIndex || a.name.localeCompare(b.name));
  }
  function buildLockCatalog(clientData) {
    const skills = buildSkillsCatalog(clientData), skillOrderMap = new Map(skills.map((s, i) => [s.actionTypeHrid, i]));
    const catMap = clientData?.actionCategoryDetailMap || {};
    const monsterMap = clientData?.combatMonsterDetailMap || clientData?.monsterDetailMap || {};
    const zones = [], actionToType = /* @__PURE__ */ new Map(), actionTargets = [];
    for (const [hrid, detail] of Object.entries(clientData?.actionDetailMap || {})) {
      if (!detail || typeof detail !== "object") continue;
      const actionType = typeof detail.type === "string" ? detail.type : "", name = trimStr(detail.name);
      if (actionType) actionToType.set(hrid, actionType);
      if (actionType === "/action_types/combat" && detail.combatZoneInfo) {
        const monsterHrids = collectSpawnMonsterHrids(detail.combatZoneInfo);
        if (!monsterHrids.length) continue;
        const categoryHrid = typeof detail.category === "string" ? detail.category : "";
        zones.push({
          actionHrid: hrid,
          name: name || slugLabel(extractSlug(hrid)),
          isDungeon: Boolean(detail.combatZoneInfo.isDungeon),
          categoryHrid,
          categorySortIndex: finiteNum(catMap[categoryHrid]?.sortIndex, 999),
          sortIndex: finiteNum(detail.sortIndex, 999),
          monsterHrids
        });
      } else if (actionType && actionType !== "/action_types/combat" && skillOrderMap.has(actionType) && name) {
        actionTargets.push({ hrid, kind: "action", name, actionTypeHrid: actionType, sortIndex: finiteNum(detail.sortIndex, 999), zoneHrids: [] });
      }
    }
    zones.sort((a, b) => a.categorySortIndex - b.categorySortIndex || Number(a.isDungeon) - Number(b.isDungeon) || a.sortIndex - b.sortIndex || a.name.localeCompare(b.name) || a.actionHrid.localeCompare(b.actionHrid));
    const zoneToMonsters = /* @__PURE__ */ new Map(), monsterToZones = /* @__PURE__ */ new Map(), monsterZoneRank = /* @__PURE__ */ new Map();
    zones.forEach((zone, zoneIdx) => {
      zoneToMonsters.set(zone.actionHrid, new Set(zone.monsterHrids));
      zone.monsterHrids.forEach((mHrid, spawnIdx) => {
        let zSet = monsterToZones.get(mHrid);
        if (!zSet) monsterToZones.set(mHrid, zSet = /* @__PURE__ */ new Set());
        zSet.add(zone.actionHrid);
        if (!monsterZoneRank.has(mHrid)) monsterZoneRank.set(mHrid, zoneIdx * 1e3 + spawnIdx);
      });
    });
    const monsterTargets = [];
    for (const [hrid, detail] of Object.entries(monsterMap)) {
      const name = trimStr(detail?.name);
      if (!name) continue;
      const zSet = monsterToZones.get(hrid), lvl = Number(detail?.combatDetails?.combatLevel);
      const sortIndex = monsterZoneRank.get(hrid) ?? (Number.isFinite(lvl) ? 1e6 + Math.round(lvl * 100) : 9999999);
      monsterTargets.push({ hrid, kind: "monster", name, actionTypeHrid: "/action_types/combat", sortIndex, zoneHrids: zSet ? Array.from(zSet) : [] });
    }
    const targets = [...actionTargets, ...monsterTargets].sort(
      (a, b) => (skillOrderMap.get(a.actionTypeHrid) ?? 999) - (skillOrderMap.get(b.actionTypeHrid) ?? 999) || a.sortIndex - b.sortIndex || a.name.localeCompare(b.name)
    );
    return { skills, zones, targets, zoneToMonsters, monsterToZones, actionToType };
  }
  function sumTaskTokens(rewards) {
    if (!Array.isArray(rewards)) return null;
    let total = 0;
    for (const e of rewards) {
      const item = e && typeof e === "object" ? e : null;
      const count = item?.itemHrid === "/items/task_token" ? Number(item.count) : 0;
      if (Number.isFinite(count) && count > 0) total += count;
    }
    return total;
  }
  function extractTaskTokenReward(quest) {
    if (typeof quest.itemRewardsJSON === "string" && quest.itemRewardsJSON.trim()) {
      try {
        const summed = sumTaskTokens(JSON.parse(quest.itemRewardsJSON));
        if (summed !== null) return summed;
      } catch {
      }
    }
    const fromArray = sumTaskTokens(quest.itemRewards);
    if (fromArray !== null) return fromArray;
    return typeof quest.tokenCount === "number" && Number.isFinite(quest.tokenCount) && quest.tokenCount > 0 ? Math.floor(quest.tokenCount) : 0;
  }
  function isNearCompleteQuest(quest) {
    const goal = Number.isFinite(Number(quest.goalCount)) ? Math.floor(Number(quest.goalCount)) : 0;
    if (goal > 0 && Number.isFinite(Number(quest.currentCount))) {
      const cur = Math.max(0, Math.floor(Number(quest.currentCount)));
      return cur >= goal || cur > 0 && Math.min(99, Math.max(1, Math.floor(cur / goal * 100))) >= 80;
    }
    const rawPct = Number(quest.progressPct);
    if (!Number.isFinite(rawPct)) return false;
    const clamped = Math.max(0, Math.min(100, rawPct));
    return clamped >= 100 || clamped > 0 && Math.min(99, Math.max(1, Math.floor(clamped))) >= 80;
  }
  function evaluateQuestLock(quest, cfg, catalog) {
    if (!quest) return { matched: false, reasons: [], tokenCount: 0, hrid: "", actionTypeHrid: "" };
    const tokenCount = extractTaskTokenReward(quest);
    const monsterHrid = typeof quest.monsterHrid === "string" ? quest.monsterHrid : "";
    const actionHrid = typeof quest.actionHrid === "string" ? quest.actionHrid : "";
    const isCombat = Boolean(monsterHrid) || quest.type === "/quest_type/monster" || quest.type === "/quest_types/monster";
    const hrid = isCombat ? monsterHrid : actionHrid;
    const actionTypeHrid = isCombat ? "/action_types/combat" : catalog.actionToType.get(hrid) || "";
    const miss = { matched: false, reasons: [], tokenCount, hrid, actionTypeHrid };
    if (typeof quest.category === "string" && quest.category && quest.category !== "/quest_category/random_task") return miss;
    if (quest.status === "/quest_status/completed" || quest.status === "/quest_status/claimed") return miss;
    if (cfg.skipNearComplete && isNearCompleteQuest(quest)) return miss;
    const hasTargets = cfg.actionTypes.length + cfg.zoneHrids.length + cfg.targetHrids.length > 0;
    const hasTokens = cfg.minTaskTokens !== null && cfg.minTaskTokens > 0;
    if (!hasTargets && !hasTokens) return miss;
    const skillHit = Boolean(actionTypeHrid) && cfg.actionTypes.includes(actionTypeHrid);
    const zoneHit = isCombat && Boolean(hrid) && cfg.zoneHrids.some((z) => catalog.zoneToMonsters.get(z)?.has(hrid) || catalog.monsterToZones.get(hrid)?.has(z));
    const targetHitExact = Boolean(hrid) && cfg.targetHrids.includes(hrid);
    const targetHit = skillHit || zoneHit || targetHitExact;
    const tokenHit = hasTokens && tokenCount >= cfg.minTaskTokens;
    const matched = hasTargets && hasTokens ? cfg.tokenMode === "any" ? targetHit || tokenHit : targetHit && tokenHit : hasTargets ? targetHit : tokenHit;
    if (!matched) return miss;
    const reasons = [];
    if (skillHit) reasons.push("skill");
    if (zoneHit) reasons.push("zone");
    if (targetHitExact) reasons.push("target");
    if (tokenHit) reasons.push("tokens");
    return { matched: true, reasons, tokenCount, hrid, actionTypeHrid };
  }
  function classifyTaskCardButton(meta) {
    if (meta.isLiteNode || meta.disabled) return null;
    const cls = meta.className || "", text = (meta.text || "").trim();
    if (cls.includes("Button_disabled") || cls.includes("Button_success") || cls.includes("Button_buy")) return null;
    if (BACK_BTN_RE.test(text) || REROLL_EXPAND_BTN_RE.test(text) || meta.inDiscardContainer) return null;
    if (meta.inRerollOptions || REROLL_CONFIRM_BTN_RE2.test(text)) return "reroll";
    if (meta.inButtonsContainer && (cls.includes("Button_warning") || DISCARD_CONFIRM_BTN_RE.test(text))) return "discard";
    return null;
  }

  // src/features/planner/task-reroll-lock.ts
  var TASK_REROLL_LOCK_MODULE_ID = "planner-task-reroll-lock";
  var STORAGE_PREFIX = "task_reroll_lock_v1_";
  var IRONCOW_SHARE_KEY = "task_reroll_lock_ironcow_share_v1";
  var HEADER_BAR_CLASS = "mwi-lite-reroll-lock-bar";
  var HEADER_BTN_CLASS = "mwi-lite-reroll-lock-btn";
  var CARD_BADGE_CLASS = "mwi-lite-reroll-lock-badge";
  var MODAL_ID2 = "mwi-lite-reroll-lock-modal";
  var CONFIRM_MODAL_ID = "mwi-lite-reroll-lock-confirm-modal";
  var BACK_BTN_RE2 = /^(返回|Back)$/i;
  var FALLBACK_SKILL_ZH = {
    "/action_types/milking": "挤奶",
    "/action_types/foraging": "采摘",
    "/action_types/woodcutting": "伐木",
    "/action_types/cheesesmithing": "奶酪锻造",
    "/action_types/crafting": "制作",
    "/action_types/tailoring": "缝纫",
    "/action_types/cooking": "烹饪",
    "/action_types/brewing": "冲泡",
    "/action_types/alchemy": "炼金",
    "/action_types/enhancing": "强化",
    "/action_types/combat": "战斗"
  };
  function readDomCardTokenCount(card) {
    const rewards = card.querySelector(TASK_REWARDS_SEL);
    if (!rewards) return null;
    for (const u of rewards.querySelectorAll("use")) {
      if (!(u.getAttribute("href") || u.getAttribute("xlink:href") || "").includes("task_token")) continue;
      const c1 = u.closest('[class*="Item_itemContainer"]'), c2 = u.closest('[class*="Item_item"]');
      let box = c1 && c1 !== rewards && rewards.contains(c1) ? c1 : c2 && c2 !== rewards && rewards.contains(c2) ? c2 : null;
      if (!box) {
        let cur = u.parentElement;
        while (cur?.parentElement && cur.parentElement !== rewards) cur = cur.parentElement;
        box = cur?.parentElement === rewards ? cur : null;
      }
      const m = ((box?.querySelector('[class*="Item_count"]')?.textContent || "").trim() || box?.textContent || "").replace(/,/g, "").match(/(\d+)/);
      if (m && Number.isFinite(Number(m[1]))) return Number(m[1]);
    }
    return null;
  }
  var renderChip = (bucket, value, label, selected, title, metaHtml) => `<button type="button" class="mwi-rl-chip" data-selected="${selected ? "1" : "0"}" data-bucket="${bucket}" data-value="${escapeHtml(value)}" title="${escapeHtml(title)}"><span>${escapeHtml(label)}</span>${metaHtml}</button>`;
  var renderSection = (title, count, chipsHtml, wide = false) => `<div class="mwi-rl-section"><div class="mwi-rl-section-title">${escapeHtml(title)} (${count})</div><div class="mwi-rl-grid${wide ? " mwi-rl-grid-wide" : ""}">${chipsHtml}</div></div>`;
  function createTaskRerollLockModule() {
    let ctx = null, destroyed = false;
    let abortController = null, unregStyle = null;
    let unsubs = [], pendingSyncTimer = null, pendingSyncDueAt = 0;
    let config = DEFAULT_LOCK_CONFIG, configVersion = 0, loadedCharScope = null;
    let cachedClientRef = null, cachedCatalog = null;
    let modalEl = null, modalOpen = false, modalTab = "skills", modalQuery = "";
    let lastRenderedTab = null, lastRenderedQuery = "";
    let confirmModalEl = null, confirmModalOpen = false;
    let pendingConfirm = null;
    let bypassBtn = null;
    const cardFastCache = /* @__PURE__ */ new WeakMap();
    const resolveCharId = () => {
      const r = ctx?.gameData.getCharacterId();
      return r == null ? null : String(r).trim() || null;
    };
    const resolveActiveScope = () => resolveLockStorageScope(resolveCharId(), ctx?.gameData.getCharacterData()?.character?.gameMode ?? null, Boolean(ctx?.storage.get(IRONCOW_SHARE_KEY, false)));
    const getCatalog = () => {
      const cd = ctx?.gameData.getClientData() ?? null;
      if (!cachedCatalog || cachedClientRef !== cd) {
        cachedClientRef = cd;
        cachedCatalog = buildLockCatalog(cd);
      }
      return cachedCatalog;
    };
    const locSkill = (s) => !ctx ? s.name : ctx.i18n.getName(s.actionTypeHrid, "actionTypeNames") || ctx.i18n.getName(s.skillHrid, "skillNames") || ctx.i18n.isZh() && FALLBACK_SKILL_ZH[s.actionTypeHrid] || s.name || ctx.i18n.getSkillName(s.skillHrid) || s.actionTypeHrid;
    const locAction = (hrid, fb = "") => ctx ? ctx.i18n.getName(hrid, "actionNames") || fb || ctx.i18n.getActionName(hrid) || hrid : fb || hrid;
    const locMonster = (hrid, fb = "") => {
      if (!ctx) return fb || hrid;
      const tr = ctx.i18n.getName(hrid, "monsterNames");
      if (tr || fb) return tr || fb;
      const cd = ctx.gameData.getClientData(), d = cd?.combatMonsterDetailMap?.[hrid] || cd?.monsterDetailMap?.[hrid];
      return typeof d?.name === "string" && d.name.trim() || ctx.i18n.getMonsterName(hrid) || hrid;
    };
    const closeConfirmModal = () => {
      confirmModalOpen = false;
      pendingConfirm = null;
      confirmModalEl?.classList.remove("open");
    };
    const syncCharacterConfig = (forceReload = false) => {
      const scope = ctx ? resolveActiveScope() : null;
      if (!ctx || !scope) return false;
      const scopeChanged = loadedCharScope !== scope.scopeKey;
      if (!forceReload && !scopeChanged) return false;
      const nextConfig = normalizeLockConfig(ctx.storage.get(`${STORAGE_PREFIX}${scope.scopeKey}`, null));
      const changed = scopeChanged || JSON.stringify(config) !== JSON.stringify(nextConfig);
      loadedCharScope = scope.scopeKey;
      if (changed) {
        closeConfirmModal();
        config = nextConfig;
        configVersion++;
      }
      return changed;
    };
    const saveConfig = (next, skipListRender = false) => {
      config = normalizeLockConfig(next);
      configVersion++;
      if (!ctx) return;
      const scope = resolveActiveScope();
      if (scope) {
        loadedCharScope = scope.scopeKey;
        ctx.storage.set(`${STORAGE_PREFIX}${scope.scopeKey}`, config);
      }
      syncHeaderButton();
      syncCards();
      if (modalOpen) renderModalContent(skipListRender);
    };
    const toggleIroncowShare = (enabled) => {
      const charId = ctx ? resolveCharId() : null;
      if (!ctx || !charId || !resolveActiveScope()?.isIroncow) return;
      ctx.storage.set(IRONCOW_SHARE_KEY, enabled);
      if (enabled) {
        const { config: nextConfig, migrated } = selectInitialSharedConfig(ctx.storage.get(`${STORAGE_PREFIX}${IRONCOW_SHARED_SCOPE}`, null), config);
        if (migrated) ctx.storage.set(`${STORAGE_PREFIX}${IRONCOW_SHARED_SCOPE}`, nextConfig);
        config = nextConfig;
        loadedCharScope = IRONCOW_SHARED_SCOPE;
      } else {
        config = normalizeLockConfig(ctx.storage.get(`${STORAGE_PREFIX}${charId}`, null));
        loadedCharScope = charId;
      }
      configVersion++;
      closeConfirmModal();
      syncHeaderButton();
      syncCards();
      if (modalOpen) renderModalContent();
    };
    const enrichQuestProgress = (card, base, questById) => {
      let resolved = base;
      const store = base.id != null ? questById.get(String(base.id)) : void 0;
      if (store) {
        const same = store.actionHrid === base.actionHrid && store.monsterHrid === base.monsterHrid && Number(store.goalCount) === Number(base.goalCount);
        const done = (s) => s === "/quest_status/completed" || s === "/quest_status/claimed";
        resolved = same ? { ...base, ...store, currentCount: Math.max(Number(store.currentCount ?? 0), Number(base.currentCount ?? 0)), status: done(store.status) ? store.status : done(base.status) ? base.status : store.status ?? base.status } : store;
      }
      if (Number.isFinite(Number(resolved.goalCount)) && Number(resolved.goalCount) > 0 && Number.isFinite(Number(resolved.currentCount))) return resolved;
      const domProg = readDomCardProgress(card);
      return domProg ? { ...resolved, ...domProg } : resolved;
    };
    const readQuestFromCard = (card, questById, preFiber) => {
      const map = questById ?? buildQuestByIdMap(ctx);
      const fromFiber = preFiber !== void 0 ? preFiber : readQuestFromCardFiber(card);
      if (fromFiber) return enrichQuestProgress(card, fromFiber, map);
      if (!ctx) return null;
      const nameEl = card.querySelector(TASK_NAME_SEL);
      const match = nameEl ? readCleanTaskNameText(nameEl).match(/^(.+?)\s*-\s*(.+)$/) : null;
      if (!match) return null;
      const isCombat = match[1].trim() === "Defeat" || match[1].trim() === "击败";
      const targetClean = (isCombat ? match[2].trim().replace(/Z\d+$/i, "").trim() : match[2].trim()).toLowerCase();
      const cd = ctx.gameData.getClientData(), candidates = [];
      for (const q of ctx.gameData.getCharacterQuests()) {
        if (!q || typeof q !== "object") continue;
        if (isCombat && q.monsterHrid) {
          const raw = (cd?.combatMonsterDetailMap?.[q.monsterHrid]?.name || cd?.monsterDetailMap?.[q.monsterHrid]?.name || "").trim().toLowerCase();
          if (locMonster(q.monsterHrid).trim().toLowerCase() === targetClean || raw === targetClean) candidates.push(q);
        } else if (!isCombat && q.actionHrid) {
          const raw = (cd?.actionDetailMap?.[q.actionHrid]?.name || "").trim().toLowerCase();
          if (locAction(q.actionHrid).trim().toLowerCase() === targetClean || raw === targetClean) candidates.push(q);
        }
      }
      if (!candidates.length) return null;
      if (candidates.length === 1) return enrichQuestProgress(card, candidates[0], map);
      const active = candidates.filter((q) => q.status !== "/quest_status/completed" && q.status !== "/quest_status/claimed");
      const pool = active.length ? active : candidates, domTokens = readDomCardTokenCount(card);
      return enrichQuestProgress(card, (domTokens !== null ? pool.find((q) => extractTaskTokenReward(q) === domTokens) : void 0) || pool[0], map);
    };
    const ensureConfirmModal = () => {
      if (confirmModalEl?.isConnected) return confirmModalEl;
      confirmModalEl?.remove();
      confirmModalEl = null;
      document.getElementById(CONFIRM_MODAL_ID)?.remove();
      const modal = createEl("div", {
        id: CONFIRM_MODAL_ID,
        className: "mwi-px-modal-bg",
        "data-mwi-lite": "1",
        innerHTML: `<div class="mwi-px-panel mwi-rlc-card" role="alertdialog" aria-modal="true">
        <div class="mwi-px-head mwi-rlc-head"><div class="mwi-rlc-title"></div></div>
        <div class="mwi-rlc-body">
          <div class="mwi-rlc-row"><span class="mwi-rlc-label mwi-rlc-task-label"></span><span class="mwi-rlc-val mwi-rlc-task-val"></span></div>
          <div class="mwi-rlc-row"><span class="mwi-rlc-label mwi-rlc-action-label"></span><span class="mwi-rlc-val mwi-rlc-action-val"></span></div>
        </div>
        <div class="mwi-rlc-actions">
          <button type="button" class="mwi-px-btn mwi-rlc-cancel-btn"></button>
          <button type="button" class="mwi-px-btn mwi-px-btn-red mwi-rlc-confirm-btn"></button>
        </div>
      </div>`
      });
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) return closeConfirmModal();
        const el = ev.target instanceof Element ? ev.target : null;
        if (!el) return;
        if (el.closest(".mwi-rlc-cancel-btn")) return closeConfirmModal();
        if (el.closest(".mwi-rlc-confirm-btn")) {
          const target = pendingConfirm?.btn ?? null;
          closeConfirmModal();
          if (!target || !target.isConnected || target.disabled) return;
          bypassBtn = target;
          try {
            target.click();
          } finally {
            if (bypassBtn === target) bypassBtn = null;
          }
        }
      });
      document.body.appendChild(modal);
      return confirmModalEl = modal;
    };
    const openConfirmModal = (card, btn, kind, taskName, actionText) => {
      if (!ctx || destroyed) return;
      const { t } = ctx.i18n;
      const modal = ensureConfirmModal();
      pendingConfirm = { card, btn, kind, taskName, actionText };
      const isDiscard = kind === "discard";
      const setText = (sel, txt) => {
        const el = modal.querySelector(sel);
        if (el) el.textContent = txt;
      };
      setText(".mwi-rlc-title", isDiscard ? t("确认放弃已锁定任务？", "Confirm Discard Locked Task?") : t("确认重置已锁定任务？", "Confirm Reroll Locked Task?"));
      setText(".mwi-rlc-task-label", t("已锁定任务", "Locked Task"));
      setText(".mwi-rlc-task-val", taskName);
      setText(".mwi-rlc-action-label", t("将执行操作", "Action"));
      setText(".mwi-rlc-action-val", actionText);
      setText(".mwi-rlc-cancel-btn", t("取消", "Cancel"));
      setText(".mwi-rlc-confirm-btn", isDiscard ? t("确认放弃", "Confirm Discard") : t("确认重置", "Confirm Reroll"));
      confirmModalOpen = true;
      modal.classList.add("open");
    };
    const syncHeaderButton = () => {
      const slotCount = ctx ? findTaskPanelElement(ctx, SLOT_COUNT_SEL) : null;
      if (!ctx || !slotCount) return;
      let bar = slotCount.querySelector(`.${HEADER_BAR_CLASS}`);
      let btn = bar?.querySelector(`.${HEADER_BTN_CLASS}`) || null;
      if (!bar) {
        btn = createEl("button", {
          type: "button",
          className: `Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn ${HEADER_BTN_CLASS}`,
          "data-mwi-lite": "1",
          onClick: (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            openModal();
          }
        });
        slotCount.appendChild(createEl("span", { className: HEADER_BAR_CLASS, "data-mwi-lite": "1" }, btn));
      }
      if (!btn) return;
      const n = countActiveRules(config);
      const label = n > 0 ? ctx.i18n.t(`刷新锁 (${n})`, `Reroll Lock (${n})`) : ctx.i18n.t("刷新锁", "Reroll Lock");
      const active = n > 0 ? "1" : "0";
      const title = resolveActiveScope()?.isSharedIroncow ? ctx.i18n.t("配置目标任务刷新锁（当前：铁牛角色共享配置）", "Configure Task Reroll Lock rules (active: Ironcow shared)") : ctx.i18n.t("配置目标任务刷新锁（按角色独立保存）", "Configure Task Reroll Lock rules (saved per character)");
      if (btn.textContent !== label) btn.textContent = label;
      if (btn.dataset.active !== active) btn.dataset.active = active;
      if (btn.title !== title) btn.title = title;
    };
    const syncCards = () => {
      const taskList = ctx ? findTaskPanelElement(ctx, TASK_LIST_SEL) : null;
      if (!ctx || !taskList) return;
      const catalog = getCatalog(), lang = ctx.i18n.getLang(), questById = buildQuestByIdMap(ctx);
      const cards = Array.from(taskList.children).filter((el) => el.matches(TASK_CARD_SEL));
      if (pendingConfirm && (!pendingConfirm.card.isConnected || !pendingConfirm.btn.isConnected)) closeConfirmModal();
      for (const card of cards) {
        const fiberQuest = readQuestFromCardFiber(card);
        const storeQuest = fiberQuest?.id != null ? questById.get(String(fiberQuest.id)) : void 0;
        const existingBadge = card.querySelector(`.${CARD_BADGE_CLASS}`);
        const hasLockAttr = card.getAttribute("data-mwi-reroll-lock") === "1";
        const fast = cardFastCache.get(card);
        if (fast && fiberQuest && fast.fiberQuest === fiberQuest && fast.storeQuest === storeQuest && fast.cfgVer === configVersion && fast.lang === lang && Boolean(existingBadge) === hasLockAttr && card.dataset.mwiLockSig) continue;
        const quest = readQuestFromCard(card, questById, fiberQuest);
        const result = evaluateQuestLock(quest, config, catalog);
        if (pendingConfirm?.card === card && !result.matched) closeConfirmModal();
        if (fiberQuest) cardFastCache.set(card, { fiberQuest, storeQuest, cfgVer: configVersion, lang });
        const sig = result.matched ? `1|${lang}|${result.reasons.join(",")}|${result.tokenCount}|${result.hrid}` : "0";
        if (card.dataset.mwiLockSig === sig && hasLockAttr === result.matched && Boolean(existingBadge) === result.matched) continue;
        card.dataset.mwiLockSig = sig;
        if (!result.matched) {
          card.removeAttribute("data-mwi-reroll-lock");
          existingBadge?.remove();
          continue;
        }
        card.setAttribute("data-mwi-reroll-lock", "1");
        const reasonMap = {
          skill: ctx.i18n.t("技能", "Skill"),
          zone: ctx.i18n.t("区域", "Zone"),
          target: ctx.i18n.t("目标", "Target"),
          tokens: ctx.i18n.t(`代币 ${result.tokenCount}`, `Tokens ${result.tokenCount}`)
        };
        const reasonText = result.reasons.map((r) => reasonMap[r]).join(" + ");
        const badgeText = ctx.i18n.t("已锁定", "LOCKED");
        const badgeTitle = ctx.i18n.t(`任务刷新锁已命中：${reasonText}`, `Task Reroll Lock matched: ${reasonText}`);
        let badge = existingBadge;
        if (!badge) {
          badge = createEl("span", { className: CARD_BADGE_CLASS, "data-mwi-lite": "1" });
          const nameEl = card.querySelector(TASK_NAME_SEL);
          if (nameEl?.parentElement) nameEl.insertAdjacentElement("afterend", badge);
          else (card.querySelector(TASK_ACTION_SEL) || card).appendChild(badge);
        }
        if (badge.textContent !== badgeText) badge.textContent = badgeText;
        if (badge.title !== badgeTitle) badge.title = badgeTitle;
      }
    };
    const syncAll = () => {
      if (!ctx || destroyed) return;
      syncCharacterConfig();
      syncHeaderButton();
      syncCards();
    };
    const scheduleSync = (delayMs = 60) => {
      if (destroyed) return;
      const dueAt = Date.now() + delayMs;
      if (pendingSyncTimer !== null) {
        if (dueAt >= pendingSyncDueAt) return;
        window.clearTimeout(pendingSyncTimer);
      }
      pendingSyncDueAt = dueAt;
      pendingSyncTimer = window.setTimeout(() => {
        pendingSyncTimer = null;
        pendingSyncDueAt = 0;
        if (ctx?.domScheduler.getActiveRoute() === "tasks" || findTaskPanelElement(ctx, TASK_LIST_SEL)) syncAll();
      }, delayMs);
    };
    const handleDocumentClickCapture = (ev) => {
      if (!ctx || destroyed) return;
      const btn = ev.target instanceof Element ? ev.target.closest("button") : null;
      if (!btn || btn.closest(`#${FREEZE_OVERLAY_ID}`) || btn.closest("[data-mwi-lite]")) return;
      if (bypassBtn && btn === bypassBtn) {
        bypassBtn = null;
        return;
      }
      const card = btn.closest(TASK_CARD_SEL);
      if (!card) return;
      const text = (btn.textContent || "").replace(/\s+/g, " ").trim();
      if (BACK_BTN_RE2.test(text)) {
        if (pendingConfirm?.card === card) closeConfirmModal();
        return;
      }
      const kind = classifyTaskCardButton({
        isLiteNode: btn.hasAttribute("data-mwi-lite") || Boolean(btn.closest("[data-mwi-lite]")),
        disabled: btn.disabled || btn.className.includes("Button_disabled"),
        className: typeof btn.className === "string" ? btn.className : "",
        text,
        inRerollOptions: Boolean(btn.closest('[class*="rerollOptionsContainer"]')),
        inDiscardContainer: Boolean(btn.closest('[class*="discardButtonContainer"]')),
        inButtonsContainer: Boolean(btn.closest('[class*="buttonsContainer"]'))
      });
      if (!kind) return;
      syncCharacterConfig();
      const quest = readQuestFromCard(card), match = evaluateQuestLock(quest, config, getCatalog());
      if (!match.matched) return;
      ev.preventDefault();
      ev.stopPropagation();
      ev.stopImmediatePropagation();
      card.setAttribute("data-mwi-reroll-lock", "1");
      const nameEl = card.querySelector(TASK_NAME_SEL);
      const taskName = (nameEl ? readCleanTaskNameText(nameEl) : "") || (quest?.monsterHrid ? locMonster(quest.monsterHrid) : quest?.actionHrid ? locAction(quest.actionHrid) : "") || ctx.i18n.t("已锁定任务", "Locked Task");
      const actionText = text || (kind === "discard" ? ctx.i18n.t("放弃", "Discard") : ctx.i18n.t("重置", "Reroll"));
      openConfirmModal(card, btn, kind, taskName, actionText);
      scheduleSync(0);
    };
    const renderModalBodyList = (listEl) => {
      if (!ctx) return;
      const { t } = ctx.i18n, catalog = getCatalog(), q = modalQuery.trim().toLowerCase();
      const matchQ = (parts) => !q || parts.some((p) => p.toLowerCase().includes(q));
      const prevScrollTop = listEl.scrollTop, preserveScroll = modalTab === lastRenderedTab && q === lastRenderedQuery;
      const skillByType = new Map(catalog.skills.map((s) => [s.actionTypeHrid, s]));
      const zoneByHrid = new Map(catalog.zones.map((z) => [z.actionHrid, z]));
      const targetByHrid = new Map(catalog.targets.map((tg) => [tg.hrid, tg]));
      const renderSkillsHtml = (withHeading, onlySel = false) => {
        const items = (onlySel ? config.actionTypes.map((h) => ({ h, raw: skillByType.get(h)?.name || "", label: skillByType.get(h) ? locSkill(skillByType.get(h)) : h, sel: true })) : catalog.skills.map((s) => ({ h: s.actionTypeHrid, raw: s.name, label: locSkill(s), sel: config.actionTypes.includes(s.actionTypeHrid) }))).filter((it) => matchQ([it.label, it.raw, it.h]));
        if (!items.length) return "";
        const chips = items.map((it) => renderChip("actionTypes", it.h, it.label, it.sel, it.h, onlySel ? '<span class="mwi-rl-chip-x">×</span>' : it.sel ? '<span class="mwi-rl-chip-check">✓</span>' : "")).join("");
        return withHeading ? renderSection(onlySel ? t("已选技能类型", "Selected Skills") : t("技能", "Skills"), items.length, chips) : `<div class="mwi-rl-grid">${chips}</div>`;
      };
      const renderZonesHtml = (onlySel = false) => {
        if (onlySel) {
          const items = config.zoneHrids.map((h) => ({ h, raw: zoneByHrid.get(h)?.name || "", label: locAction(h, zoneByHrid.get(h)?.name || ""), isDgn: Boolean(zoneByHrid.get(h)?.isDungeon) })).filter((it) => matchQ([it.label, it.raw, it.h]));
          return items.length ? renderSection(t("已选区域 / 地下城", "Selected Zones / Dungeons"), items.length, items.map((it) => renderChip("zoneHrids", it.h, it.label, true, it.h, `<span class="mwi-rl-chip-meta">${escapeHtml(it.isDgn ? t("副本", "Dgn") : t("区域", "Zone"))}</span>`)).join("")) : "";
        }
        const filtered = catalog.zones.map((z) => {
          const label = locAction(z.actionHrid, z.name), monsters = z.monsterHrids.map((m) => locMonster(m));
          return { z, label, monsters, tip: monsters.length ? `${label}: ${monsters.join(", ")}` : `${label} (${z.actionHrid})`, sel: config.zoneHrids.includes(z.actionHrid) };
        }).filter((it) => matchQ([it.label, it.z.name, it.z.actionHrid, ...it.monsters]));
        if (!filtered.length) return "";
        const grpHtml = (title, grp) => grp.length ? renderSection(title, grp.length, grp.map((it) => renderChip("zoneHrids", it.z.actionHrid, it.label, it.sel, it.tip, `<span class="mwi-rl-chip-meta">${escapeHtml(t(`${it.z.monsterHrids.length}怪`, `${it.z.monsterHrids.length}m`))}</span>`)).join(""), true) : "";
        return grpHtml(t("战斗区域", "Combat Zones"), filtered.filter((it) => !it.z.isDungeon)) + grpHtml(t("地下城", "Dungeons"), filtered.filter((it) => it.z.isDungeon));
      };
      const renderTargetsHtml = (onlySel = false) => {
        if (onlySel) {
          const items = config.targetHrids.map((h) => {
            const tg = targetByHrid.get(h), isM = tg ? tg.kind === "monster" : h.startsWith("/monsters/");
            const skill = tg ? skillByType.get(tg.actionTypeHrid) : void 0;
            return { h, raw: tg?.name || "", label: isM ? locMonster(h, tg?.name || "") : locAction(h, tg?.name || ""), badge: skill ? locSkill(skill) : isM ? t("怪物", "Monster") : "" };
          }).filter((it) => matchQ([it.label, it.raw, it.h, it.badge]));
          return items.length ? renderSection(t("已选动作 / 怪物", "Selected Actions / Monsters"), items.length, items.map((it) => renderChip("targetHrids", it.h, it.label, true, it.h, `<span class="mwi-rl-chip-meta">${escapeHtml(it.badge)}</span>`)).join(""), true) : "";
        }
        const filtered = catalog.targets.map((tg) => {
          const skill = skillByType.get(tg.actionTypeHrid);
          return {
            tg,
            label: tg.kind === "monster" ? locMonster(tg.hrid, tg.name) : locAction(tg.hrid, tg.name),
            badge: skill ? locSkill(skill) : tg.kind === "monster" ? t("战斗", "Combat") : tg.actionTypeHrid,
            sel: config.targetHrids.includes(tg.hrid)
          };
        }).filter((it) => matchQ([it.label, it.tg.name, it.tg.hrid, it.badge]));
        if (!filtered.length) return "";
        const grouped = /* @__PURE__ */ new Map();
        for (const item of filtered) {
          const k = item.tg.actionTypeHrid || "other";
          let arr = grouped.get(k);
          if (!arr) grouped.set(k, arr = []);
          arr.push(item);
        }
        return Array.from(grouped.entries()).map(
          ([at, items]) => renderSection(skillByType.get(at) ? locSkill(skillByType.get(at)) : at, items.length, items.map((it) => renderChip("targetHrids", it.tg.hrid, it.label, it.sel, it.tg.hrid, `<span class="mwi-rl-chip-meta">${escapeHtml(it.badge)}</span>`)).join(""), true)
        ).join("");
      };
      const empty = (msg) => `<div class="mwi-rl-empty">${escapeHtml(msg)}</div>`;
      let html = "";
      if (modalTab === "selected") {
        html = [renderSkillsHtml(true, true), renderZonesHtml(true), renderTargetsHtml(true)].filter(Boolean).join("") || empty(
          config.minTaskTokens ? t(`未选择具体目标；当前仅按代币 ≥ ${config.minTaskTokens} 锁定任务。`, `No target rules selected. Currently locking tasks with ≥ ${config.minTaskTokens} tokens.`) : t("暂未选择保护规则，请在「技能」「区域 / 地下城」或「动作 / 怪物」中点选，或在上方设置最低代币阈值。", "No lock rules yet. Pick skills, zones/dungeons, actions/monsters, or set a minimum token threshold above.")
        );
      } else if (q) {
        html = [renderSkillsHtml(true), renderZonesHtml(), renderTargetsHtml()].filter(Boolean).join("") || empty(t("无匹配技能、区域或动作/怪物", "No matching skills, zones, or actions/monsters"));
      } else if (modalTab === "skills") html = renderSkillsHtml(false) || empty(t("无匹配技能", "No matching skills"));
      else if (modalTab === "zones") html = renderZonesHtml() || empty(t("无匹配区域或地下城", "No matching zones or dungeons"));
      else html = renderTargetsHtml() || empty(t("无匹配动作或怪物", "No matching actions or monsters"));
      listEl.innerHTML = html;
      listEl.scrollTop = preserveScroll ? prevScrollTop : 0;
      lastRenderedTab = modalTab;
      lastRenderedQuery = q;
    };
    const renderModalContent = (skipListRender = false) => {
      if (!ctx || !modalEl) return;
      const { t } = ctx.i18n, ruleCount = countActiveRules(config), charId = resolveCharId(), charName = ctx.gameData.getCharacterName(), activeScope = resolveActiveScope();
      const charIdTxt = charId === null ? t("未识别角色（初始化后自动保存）", "Character pending (saves after init)") : charName ? `${charName} (#${charId})` : `#${charId}`;
      const scopeLabel = activeScope?.isSharedIroncow ? t(`铁牛共享 (${charIdTxt})`, `Ironcow Shared (${charIdTxt})`) : charIdTxt;
      const statusEl = modalEl.querySelector(".mwi-rl-status");
      if (statusEl) statusEl.textContent = `${t("作用域", "Scope")}: ${scopeLabel} · ${ruleCount > 0 ? t(`已启用 ${ruleCount} 条规则`, `${ruleCount} active rules`) : t("未启用规则", "No active rules")}`;
      const syncRow = (cls, active, hintTxt, show = true) => {
        const row = modalEl.querySelector(`.mwi-rl-${cls}-row`);
        if (!row) return;
        row.style.display = show ? "" : "none";
        if (!show) return;
        row.dataset.active = active ? "1" : "0";
        const cb = row.querySelector(`.mwi-rl-${cls}-toggle`);
        if (cb && cb.checked !== active) cb.checked = active;
        const hint = row.querySelector(`.mwi-rl-${cls}-hint`);
        if (hint) hint.textContent = hintTxt;
      };
      const shared = Boolean(activeScope?.isSharedIroncow);
      syncRow("ironcow", shared, shared ? t("已开启 · 全部铁牛角色共用", "ON · Shared across all Ironcow chars") : t("关闭 · 仅当前角色生效", "OFF · Per-character only"), Boolean(activeScope?.isIroncow));
      syncRow("near", config.skipNearComplete, config.skipNearComplete ? t("已开启 · 进度 ≥ 80% 不触发刷新锁", "ON · ≥ 80% progress skips lock") : t("已关闭 · 进度 ≥ 80% 仍保持锁定", "OFF · ≥ 80% progress stays locked"));
      const clearBtn = modalEl.querySelector(".mwi-rl-clear-btn");
      if (clearBtn) clearBtn.disabled = ruleCount === 0;
      const tokenInput = modalEl.querySelector(".mwi-rl-token-input");
      if (tokenInput && document.activeElement !== tokenInput) tokenInput.value = config.minTaskTokens ? String(config.minTaskTokens) : "";
      const modeWrap = modalEl.querySelector(".mwi-rl-token-mode-wrap");
      if (modeWrap) {
        const hasTargets = config.actionTypes.length + config.zoneHrids.length + config.targetHrids.length > 0;
        const n = config.minTaskTokens ? String(config.minTaskTokens) : "N";
        modeWrap.innerHTML = hasTargets ? `<button type="button" class="mwi-rl-mode-btn" data-mode="require" data-active="${config.tokenMode === "require" ? "1" : "0"}">${escapeHtml(t(`命中目标且代币 ≥ ${n}`, `Target + ≥ ${n} tokens`))}</button><button type="button" class="mwi-rl-mode-btn" data-mode="any" data-active="${config.tokenMode === "any" ? "1" : "0"}">${escapeHtml(t(`命中目标或代币 ≥ ${n}`, `Target or ≥ ${n} tokens`))}</button>` : `<span class="mwi-rl-token-hint">${escapeHtml(config.minTaskTokens ? t(`仅按代币 ≥ ${config.minTaskTokens} 锁定任意任务`, `Lock any task with ≥ ${config.minTaskTokens} tokens`) : t("未设目标时，设置正整数即可按代币数单独锁定", "Set a positive number to lock by token count alone"))}</span>`;
      }
      const selCount = config.actionTypes.length + config.zoneHrids.length + config.targetHrids.length, catalog = getCatalog();
      const tabLabels = {
        selected: t(`已选 (${selCount})`, `Selected (${selCount})`),
        skills: t(`技能 (${catalog.skills.length})`, `Skills (${catalog.skills.length})`),
        zones: t(`区域 / 地下城 (${catalog.zones.length})`, `Zones / Dungeons (${catalog.zones.length})`),
        targets: t(`动作 / 怪物 (${catalog.targets.length})`, `Actions / Monsters (${catalog.targets.length})`)
      };
      modalEl.querySelectorAll(".mwi-rl-tab").forEach((b) => {
        const tab = b.dataset.tab;
        if (!tab) return;
        b.dataset.active = tab === modalTab ? "1" : "0";
        b.textContent = tabLabels[tab];
      });
      if (!skipListRender) {
        const listEl = modalEl.querySelector(".mwi-rl-list");
        if (listEl) renderModalBodyList(listEl);
      }
    };
    const closeModal = () => {
      modalOpen = false;
      modalEl?.classList.remove("open");
    };
    const ensureModal = () => {
      const lang = ctx.i18n.getLang();
      if (modalEl?.isConnected && modalEl.dataset.lang === lang) return modalEl;
      modalEl?.remove();
      modalEl = null;
      lastRenderedTab = null;
      lastRenderedQuery = "";
      document.getElementById(MODAL_ID2)?.remove();
      const { t } = ctx.i18n;
      const modal = createEl("div", {
        id: MODAL_ID2,
        className: "mwi-px-modal-bg",
        dataset: { lang },
        "data-mwi-lite": "1",
        innerHTML: `<div class="mwi-px-panel mwi-rl-card" role="dialog" aria-modal="true">
        <div class="mwi-px-head mwi-rl-header"><div><div class="mwi-rl-title">${escapeHtml(t("目标任务刷新锁", "Task Reroll Lock"))}</div><div class="mwi-rl-status"></div></div>
          <div class="mwi-rl-head-actions"><button type="button" class="mwi-px-btn mwi-rl-clear-btn">${escapeHtml(t("清空全部", "Clear All"))}</button><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-rl-close-btn">${escapeHtml(t("关闭", "Close"))}</button></div></div>
        <div class="mwi-rl-controls">
          <div class="mwi-rl-ctrl-row mwi-rl-ironcow-row" style="display:none"><label class="mwi-rl-toggle-label mwi-rl-ironcow-label"><input type="checkbox" class="mwi-rl-toggle mwi-rl-ironcow-toggle"/><span>${escapeHtml(t("铁牛角色共享配置", "Share across Ironcow characters"))}</span></label><span class="mwi-rl-hint mwi-rl-ironcow-hint"></span></div>
          <div class="mwi-rl-ctrl-row mwi-rl-near-row"><label class="mwi-rl-toggle-label mwi-rl-near-label"><input type="checkbox" class="mwi-rl-toggle mwi-rl-near-toggle"/><span>${escapeHtml(t("80–99% 将完成任务不锁定", "Skip near-complete tasks (80–99%)"))}</span></label><span class="mwi-rl-hint mwi-rl-near-hint"></span></div>
          <div class="mwi-rl-ctrl-row mwi-rl-token-row"><label class="mwi-rl-token-label"><span>${escapeHtml(t("最低任务代币", "Min Task Tokens"))}</span><input type="number" min="0" step="1" class="mwi-px-input mwi-rl-token-input" placeholder="${escapeHtml(t("不限", "Off"))}"/></label><div class="mwi-rl-token-mode-wrap"></div></div>
          <div class="mwi-rl-search-row"><input type="search" class="mwi-px-input mwi-rl-search" placeholder="${escapeHtml(t("搜索技能、区域、动作、怪物或 HRID...", "Search skills, zones, actions, monsters, or HRID..."))}"/></div>
          <div class="mwi-rl-tabs"><button type="button" class="mwi-rl-tab" data-tab="selected"></button><button type="button" class="mwi-rl-tab" data-tab="skills"></button><button type="button" class="mwi-rl-tab" data-tab="zones"></button><button type="button" class="mwi-rl-tab" data-tab="targets"></button></div>
        </div>
        <div class="mwi-rl-list"></div>
        <div class="mwi-rl-footer">${escapeHtml(t("命中活跃任务将绿框高亮；点击重置或放弃确认时，将弹出二次确认弹窗，确认后立即执行。", "Matched active tasks glow green; clicking a reroll or discard confirm opens an instant confirmation dialog."))}</div>
      </div>`
      });
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) return closeModal();
        const el = ev.target instanceof Element ? ev.target : null;
        if (!el) return;
        if (el.closest(".mwi-rl-close-btn")) return closeModal();
        if (el.closest(".mwi-rl-clear-btn")) return saveConfig({ ...DEFAULT_LOCK_CONFIG, skipNearComplete: config.skipNearComplete });
        const tabBtn = el.closest(".mwi-rl-tab");
        if (tabBtn?.dataset.tab) {
          modalTab = tabBtn.dataset.tab;
          return renderModalContent();
        }
        const modeBtn = el.closest(".mwi-rl-mode-btn");
        if (modeBtn?.dataset.mode === "require" || modeBtn?.dataset.mode === "any") return saveConfig({ ...config, tokenMode: modeBtn.dataset.mode }, modalTab !== "selected");
        const chip = el.closest(".mwi-rl-chip"), bucket = chip?.dataset.bucket, val = chip?.dataset.value;
        if (val && (bucket === "actionTypes" || bucket === "zoneHrids" || bucket === "targetHrids")) {
          const cur = config[bucket];
          saveConfig({ ...config, [bucket]: cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val] });
        }
      });
      modal.querySelector(".mwi-rl-ironcow-toggle")?.addEventListener("change", (e) => toggleIroncowShare(e.target.checked));
      modal.querySelector(".mwi-rl-near-toggle")?.addEventListener("change", (e) => saveConfig({ ...config, skipNearComplete: e.target.checked }, true));
      modal.querySelector(".mwi-rl-token-input")?.addEventListener("input", (e) => {
        const raw = e.target.value.trim(), p = raw ? Number(raw) : NaN;
        saveConfig({ ...config, minTaskTokens: Number.isFinite(p) && Math.floor(p) >= 1 ? Math.floor(p) : null }, modalTab !== "selected");
      });
      modal.querySelector(".mwi-rl-search")?.addEventListener("input", (e) => {
        modalQuery = e.target.value;
        const listEl = modal.querySelector(".mwi-rl-list");
        if (listEl) renderModalBodyList(listEl);
      });
      document.body.appendChild(modal);
      return modalEl = modal;
    };
    const openModal = () => {
      if (!ctx || destroyed) return;
      syncCharacterConfig(true);
      modalQuery = "";
      lastRenderedTab = null;
      lastRenderedQuery = "";
      modalTab = config.actionTypes.length + config.zoneHrids.length + config.targetHrids.length > 0 ? "selected" : "skills";
      const modal = ensureModal(), searchInput = modal.querySelector(".mwi-rl-search");
      if (searchInput) searchInput.value = "";
      modalOpen = true;
      modal.classList.add("open");
      renderModalContent();
    };
    return {
      id: TASK_REROLL_LOCK_MODULE_ID,
      nameZh: "目标任务刷新锁",
      nameEn: "Task Reroll Lock",
      descriptionZh: "按技能、区域/地下城、具体动作/怪物与代币阈值高亮锁定目标任务，点击重置或放弃确认时弹出二次确认弹窗防误点，确认后立即执行（默认跳过 80–99% 将完成任务，可在弹窗内关闭；按角色独立保存，铁牛角色可开启共享）",
      descriptionEn: "Highlight matching tasks by skill, zone/dungeon, action/monster, or token threshold and guard reroll/discard confirms with an instant confirmation dialog (skips 80–99% near-complete tasks by default, toggleable in modal; per character, optional Ironcow share)",
      category: "planner",
      defaultEnabled: true,
      routes: ["tasks"],
      init(context) {
        ctx = context;
        destroyed = false;
        loadedCharScope = null;
        config = DEFAULT_LOCK_CONFIG;
        configVersion = 0;
        cachedClientRef = null;
        cachedCatalog = null;
        abortController = new AbortController();
        syncCharacterConfig();
        unregStyle = context.addStyle(
          "planner-task-reroll-lock",
          `.${HEADER_BAR_CLASS}{display:inline-flex;align-items:center;margin-left:6px;vertical-align:middle}
.${HEADER_BTN_CLASS}{padding:2px 8px!important;font-size:11.5px!important;border-radius:0!important}
.${HEADER_BTN_CLASS}[data-active="1"]{border-color:var(--mwi-px-green-soft,#86efac)!important;background:var(--mwi-px-btn-green)!important;color:#dcfce7!important}
${TASK_CARD_SEL}[data-mwi-reroll-lock="1"]{position:relative!important;outline:2px solid var(--mwi-px-green,#4ade80)!important;outline-offset:-2px!important;box-shadow:0 0 0 2px #070b16,0 0 12px rgba(74,222,128,.28)!important}
.${CARD_BADGE_CLASS}{display:inline-flex;align-items:center;padding:1px 6px;margin-left:6px;background:linear-gradient(180deg,#1f6d43 0%,#124228 100%);border:1px solid var(--mwi-px-green-soft,#86efac);box-shadow:0 0 0 1px #070b16;color:#dcfce7;font:800 10.5px/1.3 var(--mwi-px-mono,monospace);white-space:nowrap;pointer-events:none;user-select:none}
#${CONFIRM_MODAL_ID}{z-index:9920;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}
#${CONFIRM_MODAL_ID} .mwi-rlc-card{width:min(380px,92vw);display:flex;flex-direction:column;overflow:hidden;font-family:inherit}
#${CONFIRM_MODAL_ID} .mwi-rlc-head{padding:11px 14px}
#${CONFIRM_MODAL_ID} .mwi-rlc-title{font-size:14.5px;font-weight:800;color:#fff;text-shadow:2px 2px 0 #070b16}
#${CONFIRM_MODAL_ID} .mwi-rlc-body{padding:12px 14px;display:flex;flex-direction:column;gap:8px;background:#0d1530}
#${CONFIRM_MODAL_ID} .mwi-rlc-row{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:7px 10px;background:var(--mwi-px-card-bg);border:1px solid var(--mwi-px-border-inner,#4f6fc4)}
#${CONFIRM_MODAL_ID} .mwi-rlc-label{font:700 11px var(--mwi-px-mono,monospace);color:var(--mwi-px-sub,#9dbbff);flex-shrink:0}
#${CONFIRM_MODAL_ID} .mwi-rlc-val{font-size:12.5px;font-weight:800;text-align:right;word-break:break-word}
#${CONFIRM_MODAL_ID} .mwi-rlc-task-val{color:var(--mwi-px-green-soft,#86efac)}
#${CONFIRM_MODAL_ID} .mwi-rlc-action-val{color:var(--mwi-px-gold,#fde047);font-family:var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums}
#${CONFIRM_MODAL_ID} .mwi-rlc-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:10px 14px;border-top:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#091024}
#${CONFIRM_MODAL_ID} .mwi-rlc-actions .mwi-px-btn{padding:5px 14px;font-size:12px}
#${MODAL_ID2}{z-index:9910;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}#${MODAL_ID2} .mwi-rl-card{width:min(720px,94vw);max-height:84vh;display:flex;flex-direction:column;overflow:hidden;font-family:inherit}
#${MODAL_ID2} .mwi-rl-header{padding:12px 16px;gap:10px}#${MODAL_ID2} .mwi-rl-title{font-size:15px;font-weight:800;color:#fff;text-shadow:2px 2px 0 #070b16}
#${MODAL_ID2} .mwi-rl-status{font:11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;color:var(--mwi-px-sub,#9dbbff);margin-top:2px}#${MODAL_ID2} .mwi-rl-head-actions{display:flex;align-items:center;gap:6px}
#${MODAL_ID2} .mwi-rl-controls{padding:10px 16px 0;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#0d1530}
#${MODAL_ID2} .mwi-rl-ctrl-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:6px 10px;background:var(--mwi-px-card-bg);border:1px solid var(--mwi-px-border-inner,#4f6fc4)}
#${MODAL_ID2} .mwi-rl-ironcow-row[data-active="1"]{border-color:var(--mwi-px-green-soft,#86efac);background:linear-gradient(180deg,#16482f 0%,#0e2d1e 100%)}
#${MODAL_ID2} .mwi-rl-near-row[data-active="1"]{border-color:#d4a62a;background:linear-gradient(180deg,#42310b 0%,#261c06 100%)}
#${MODAL_ID2} .mwi-rl-toggle-label{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:#f1f5f9;cursor:pointer;user-select:none}
#${MODAL_ID2} .mwi-rl-toggle{width:15px;height:15px;margin:0;cursor:pointer}#${MODAL_ID2} .mwi-rl-ironcow-toggle{accent-color:#4ade80}#${MODAL_ID2} .mwi-rl-near-toggle{accent-color:#facc15}
#${MODAL_ID2} .mwi-rl-hint{font:11px var(--mwi-px-mono,monospace);color:var(--mwi-px-muted,#7f95cc)}#${MODAL_ID2} .mwi-rl-ironcow-row[data-active="1"] .mwi-rl-ironcow-hint{color:var(--mwi-px-green-soft,#86efac)}#${MODAL_ID2} .mwi-rl-near-row[data-active="1"] .mwi-rl-near-hint{color:var(--mwi-px-gold,#fde047)}
#${MODAL_ID2} .mwi-rl-token-label{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:var(--mwi-px-gold,#fde047)}#${MODAL_ID2} .mwi-rl-token-input{width:82px;border-color:var(--mwi-px-border,#9dbbff);background:#070d1f;font-variant-numeric:tabular-nums}
#${MODAL_ID2} .mwi-rl-token-mode-wrap{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px}#${MODAL_ID2} .mwi-rl-token-hint{font-size:11px;color:var(--mwi-px-muted,#7f95cc)}
#${MODAL_ID2} .mwi-rl-mode-btn,#${MODAL_ID2} .mwi-rl-tab{border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#132046;color:var(--mwi-px-sub,#9dbbff);font-family:var(--mwi-px-mono,monospace);font-weight:700;cursor:pointer}
#${MODAL_ID2} .mwi-rl-mode-btn{padding:3px 8px;font-size:11px}#${MODAL_ID2} .mwi-rl-mode-btn[data-active="1"]{border-color:var(--mwi-px-gold,#fde047);background:var(--mwi-px-btn-gold);color:#fef08a}
#${MODAL_ID2} .mwi-rl-search{width:100%;padding:6px 10px;border-color:var(--mwi-px-border,#9dbbff);background:#070d1f;font-size:12.5px}#${MODAL_ID2} .mwi-rl-tabs{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:8px}
#${MODAL_ID2} .mwi-rl-tab{padding:4px 10px;font-size:11.5px;font-variant-numeric:tabular-nums}#${MODAL_ID2} .mwi-rl-tab[data-active="1"]{border-color:var(--mwi-px-border-bright,#d5e5ff);background:var(--mwi-px-btn-bg);color:#fff;box-shadow:var(--mwi-px-shadow-btn)}
#${MODAL_ID2} .mwi-rl-list{padding:12px 16px;overflow-y:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:12px}#${MODAL_ID2} .mwi-rl-section-title{font-size:11.5px;font-weight:800;color:var(--mwi-px-gold,#fde047);margin-bottom:6px;text-shadow:1px 1px 0 #070b16}
#${MODAL_ID2} .mwi-rl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:6px}#${MODAL_ID2} .mwi-rl-grid-wide{grid-template-columns:repeat(auto-fill,minmax(168px,1fr))}
#${MODAL_ID2} .mwi-rl-chip{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:var(--mwi-px-card-bg);box-shadow:0 0 0 1px #070b16;color:#e2e8f0;font-size:12px;font-weight:600;text-align:left;cursor:pointer}
#${MODAL_ID2} .mwi-rl-chip:hover{border-color:var(--mwi-px-border,#9dbbff)}#${MODAL_ID2} .mwi-rl-chip[data-selected="1"]{border-color:var(--mwi-px-green-soft,#86efac);background:var(--mwi-px-btn-green);color:#dcfce7}
#${MODAL_ID2} .mwi-rl-chip-meta{font:10.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;color:var(--mwi-px-sub,#9dbbff);flex-shrink:0}
#${MODAL_ID2} .mwi-rl-chip[data-selected="1"] .mwi-rl-chip-meta,#${MODAL_ID2} .mwi-rl-chip-check,#${MODAL_ID2} .mwi-rl-chip-x{color:#bbf7d0;font-weight:800;flex-shrink:0}
#${MODAL_ID2} .mwi-rl-empty{padding:20px 12px;text-align:center;font-size:12px;color:var(--mwi-px-muted,#7f95cc);border:1px dashed var(--mwi-px-border-inner,#4f6fc4);background:#091024}
#${MODAL_ID2} .mwi-rl-footer{padding:8px 16px;border-top:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#091024;font-size:11px;color:var(--mwi-px-muted,#7f95cc)}`
        );
        const { signal } = abortController;
        const syncSharedOnFocus = () => {
          if (!destroyed && !document.hidden && syncCharacterConfig(true)) {
            syncHeaderButton();
            syncCards();
            if (modalOpen) renderModalContent();
          }
        };
        document.addEventListener("click", handleDocumentClickCapture, { capture: true, signal });
        document.addEventListener("keydown", (ev) => {
          if (ev.key !== "Escape") return;
          if (confirmModalOpen) closeConfirmModal();
          else if (modalOpen) closeModal();
        }, { signal });
        window.addEventListener("focus", syncSharedOnFocus, { signal });
        document.addEventListener("visibilitychange", syncSharedOnFocus, { signal });
        unsubs = [
          context.gameData.on("character_initialized", () => {
            syncCharacterConfig(true);
            closeConfirmModal();
            if (modalOpen) renderModalContent();
            scheduleSync(40);
          }),
          context.gameData.on("quests_updated", () => scheduleSync(40)),
          context.gameData.on("client_data_ready", () => {
            cachedCatalog = null;
            if (modalOpen) renderModalContent();
            scheduleSync(40);
          }),
          context.domScheduler.onRouteChange((nextRoute) => {
            if (nextRoute !== "tasks") {
              closeConfirmModal();
              closeModal();
            } else {
              syncAll();
            }
          })
        ];
        return () => {
          destroyed = true;
          if (pendingSyncTimer !== null) {
            window.clearTimeout(pendingSyncTimer);
            pendingSyncTimer = null;
          }
          pendingSyncDueAt = 0;
          lastRenderedTab = null;
          lastRenderedQuery = "";
          bypassBtn = null;
          closeConfirmModal();
          confirmModalEl?.remove();
          confirmModalEl = null;
          abortController?.abort();
          abortController = null;
          unsubs.forEach((u) => u());
          unsubs = [];
          unregStyle?.();
          unregStyle = null;
          closeModal();
          modalEl?.remove();
          modalEl = null;
          document.querySelectorAll(`.${HEADER_BAR_CLASS}, .${CARD_BADGE_CLASS}`).forEach((el) => el.remove());
          document.querySelectorAll(TASK_CARD_SEL).forEach((card) => {
            card.removeAttribute("data-mwi-reroll-lock");
            delete card.dataset.mwiLockSig;
          });
          cachedClientRef = null;
          cachedCatalog = null;
          loadedCharScope = null;
          ctx = null;
        };
      },
      onDom() {
        syncAll();
      }
    };
  }

  // src/features/planner/index.ts
  var plannerModules = [
    createActionTimerModule(),
    createQueueNextModule(),
    createItemCalculatorModule(),
    createQuickInputsModule(),
    createRequiredMaterialsModule(),
    createSkillStockModule(),
    createTaskBoardModule(),
    createTaskAutoMinusOneModule(),
    createTaskRerollLockModule()
  ];

  // src/index.ts
  var VERSION = HUGUNN_VERSION;
  function bootstrap() {
    if (typeof location !== "undefined" && location.hostname === "shykai.github.io") {
      runShykaiSimulatorAutoImport();
      return;
    }
    const pageWin = getPageWindow();
    if (pageWin.__MWI_LITE_BOOTSTRAPPED__ || window.__MWI_LITE_BOOTSTRAPPED__) {
      return;
    }
    pageWin.__MWI_LITE_BOOTSTRAPPED__ = true;
    window.__MWI_LITE_BOOTSTRAPPED__ = true;
    wsBus.install();
    gameData.init();
    marketStore.init();
    registry.registerAll([...marketModules, ...plannerModules, ...combatModules]);
    registry.initAll();
    mountPixelTheme();
    mountSettingsUI(isLabyrinthWorkerActive);
    domScheduler.start();
    const diag = Object.freeze({
      name: "MWI · Hugunn",
      version: VERSION,
      getActiveRoute: () => domScheduler.getActiveRoute(),
      getModules: () => registry.list().map(({ module, enabled }) => ({
        id: module.id,
        category: module.category,
        enabled
      })),
      isWorkerActive: () => isLabyrinthWorkerActive(),
      getWsMessageCount: () => wsBus.getMessageCount()
    });
    try {
      window.__MWI_HUGUNN__ = diag;
      window.__MWI_LITE_SUITE__ = diag;
      if (pageWin !== window) {
        pageWin.__MWI_HUGUNN__ = diag;
        pageWin.__MWI_LITE_SUITE__ = diag;
      }
    } catch {
    }
  }
  bootstrap();
})();
