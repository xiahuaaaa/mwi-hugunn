const HTML_ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const HIDDEN_ANCESTOR_SEL = '[class*="TabPanel_hidden"], [class*="MarketplacePanel_hide"], .hidden-route';
const spriteBaseCache = new Map<string, string>();

export function escapeHtml(str: unknown): string {
  return String(str ?? "").replace(/[&<>"']/g, (ch) => HTML_ESC[ch]);
}

export function isFastVisible(el: Element | null): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  const h = el as HTMLElement;
  if (h.hidden || h.style.display === "none") return false;
  if (h.closest(HIDDEN_ANCESTOR_SEL)) return false;
  return h.offsetParent !== null;
}

let cachedFiberKey: string | null = null;

function isCurrentFiberRoot(fiber: any): boolean {
  let node = fiber;
  for (let steps = 0; node && steps < 256; steps++) {
    if (!node.return) return node.stateNode?.current === node;
    node = node.return;
  }
  return false;
}

// React double-buffers Fiber trees across commits while host DOM nodes keep pointing at the initial
// mount Fiber. When alternate exists, follow .return to the HostRoot and prefer the committed tree.
function resolveCurrentFiber(fiber: any): any {
  if (!fiber || !fiber.alternate) return fiber;
  if (isCurrentFiberRoot(fiber)) return fiber;
  if (isCurrentFiberRoot(fiber.alternate)) return fiber.alternate;
  return fiber;
}

// MWI monkey-patches Object.keys and Object.getOwnPropertyNames on Elements to strip "__react*"; Reflect.ownKeys stays native.
export function findReactFiber(el: Element | null): any | null {
  if (!el) return null;
  if (cachedFiberKey) {
    const hit = (el as any)[cachedFiberKey];
    if (hit) return resolveCurrentFiber(hit);
  }
  for (const k of Reflect.ownKeys(el)) {
    if (
      typeof k === "string" &&
      (k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$") || k.startsWith("__reactContainer$"))
    ) {
      cachedFiberKey = k;
      return resolveCurrentFiber((el as any)[k]);
    }
  }
  return null;
}

export function walkReactFiber<T>(
  el: Element | null,
  match: (fiber: any) => T | null | undefined,
  maxDepth = 32
): T | null {
  let fiber = findReactFiber(el);
  for (let d = 0; fiber && d < maxDepth; d++, fiber = fiber.return) {
    const hit = match(fiber);
    if (hit !== null && hit !== undefined) return hit;
  }
  return null;
}

export function formatCompactCoins(val: number | null | undefined, fallback = "0"): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return fallback;
  const sign = val < 0 ? "-" : "";
  const abs = Math.abs(val);
  if (abs >= 1e12) return `${sign}${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}${(abs / 1e3).toFixed(1)}K`;
  return `${sign}${Math.round(abs).toLocaleString()}`;
}

export function parseCompactNumber(raw: string | null | undefined): number {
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

export function resolveSpriteBase(
  token = "items_sprite",
  fallback = "/static/media/items_sprite.9c39e2ec.svg"
): string {
  const cached = spriteBaseCache.get(token);
  if (cached) return cached;
  const useEl = document.querySelector(`use[href*="${token}"]`);
  const href = useEl?.getAttribute("href") || (useEl as SVGUseElement | null)?.href?.baseVal || "";
  const idx = href.indexOf("#");
  if (idx > 0) {
    const base = href.slice(0, idx);
    spriteBaseCache.set(token, base);
    return base;
  }
  return fallback;
}

export function extractItemHridFromUse(root: Element): string | null {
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
  let fallback: string | null = null;
  for (let i = 0; i < uses.length; i++) {
    const u = uses[i];
    if (u.closest("[data-mwi-lite]")) continue;
    const href = u.getAttribute("href") || u.getAttribute("xlink:href") || (u as SVGUseElement).href?.baseVal || "";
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

export function createEl<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props?: Record<string, unknown> | null,
  ...children: Array<Node | string | number | null | undefined | false>
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "className") node.className = String(v);
      else if (k === "textContent") node.textContent = String(v);
      else if (k === "innerHTML") node.innerHTML = String(v);
      else if (k === "style" && typeof v === "string") node.setAttribute("style", v);
      else if (k === "dataset" && typeof v === "object") Object.assign(node.dataset, v);
      else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
      else if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, String(v));
    }
  }
  for (const ch of children) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(typeof ch === "number" ? String(ch) : ch);
  }
  return node;
}

export function buildInventoryMap(items: readonly any[]): Map<string, number> {
  const map = new Map<string, number>();
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (!it?.itemHrid || (it.count || 0) <= 0) continue;
    if (it.itemLocationHrid && it.itemLocationHrid !== "/item_locations/inventory") continue;
    if ((it.enhancementLevel || 0) > 0) continue;
    map.set(it.itemHrid, (map.get(it.itemHrid) || 0) + it.count);
  }
  return map;
}
