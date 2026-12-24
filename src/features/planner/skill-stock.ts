import { buildInventoryMap, createEl } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import { formatActionCount, getLocalizedNameLookup, type LocalizedNameLookup, resolveActionOutputHrids } from "./planner-utils";

const STOCK_BADGE_CLASS = "mwi-lite-skill-stock";

export function resolveSkillStockOutputHrids(actionHrid: string, clientData: any): string[] {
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

function resolveTileOutputs(tile: Element, clientData: any, byKey: Map<string, string>, lookup: LocalizedNameLookup): string[] {
  const itemMap = clientData?.itemDetailMap || {};
  let spriteType: "items" | "actions" | "" = "", key = "";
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

export function createSkillStockModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let cachedClient: any = null;
  let cachedByKey: Map<string, string> | null = null;
  let refreshTimer: number | null = null;

  const updateBadges = () => {
    if (!ctx) return;
    const routeEl = ctx.domScheduler.getActiveRouteElement();
    const tiles = routeEl?.matches('[class*="GatheringProductionSkillPanel_"]')
      ? routeEl.querySelectorAll('[class*="SkillAction_skillAction"]')
      : document.querySelectorAll('[class*="GatheringProductionSkillPanel_"] [class*="SkillAction_skillAction"]');
    if (!tiles.length) return;

    const clientData = ctx.gameData.getClientData(), lookup = getLocalizedNameLookup(ctx);
    if (!clientData || !lookup) return;
    if (!cachedByKey || cachedClient !== clientData) {
      cachedClient = clientData;
      cachedByKey = new Map();
      for (const [hrid, act] of Object.entries<any>(clientData.actionDetailMap || {})) {
        if (!act || act.type === "/action_types/combat") continue;
        const k = hrid.split("/").pop() || "";
        if (k && !cachedByKey.has(k)) cachedByKey.set(k, hrid);
      }
    }

    const invCounts = buildInventoryMap(ctx.gameData.getCharacterItems());
    for (const tile of tiles) {
      const outputHrids = resolveTileOutputs(tile, clientData, cachedByKey, lookup);
      const existing = tile.querySelector<HTMLElement>(`.${STOCK_BADGE_CLASS}`);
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
    refreshTimer = window.setTimeout(() => { refreshTimer = null; updateBadges(); }, 80);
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
        context.gameData.on("character_initialized", () => { cachedByKey = null; scheduleUpdate(); }),
      ];
      return () => {
        if (refreshTimer !== null) { window.clearTimeout(refreshTimer); refreshTimer = null; }
        unsubs.forEach((u) => u());
        unregStyle();
        cachedClient = null;
        cachedByKey = null;
        document.querySelectorAll(`.${STOCK_BADGE_CLASS}`).forEach((el) => el.remove());
        ctx = null;
      };
    },

    onDom() { updateBadges(); },
  };
}
