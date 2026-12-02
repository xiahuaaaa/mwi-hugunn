import { parseCompactNumber as parseCompact } from "../../core/dom-utils";
import type { MarketStore } from "../../core/types";

export interface GuildCreditMeta {
  readonly hrid: string; readonly iconId: string; readonly shortZh: string; readonly shortEn: string; readonly color: string;
}

const CREDIT_SPECS: ReadonlyArray<[string, string, string, string]> = [
  ["green_guild_credit", "绿", "Green", "#4ade80"], ["brown_guild_credit", "棕", "Brown", "#d97706"],
  ["white_guild_credit", "白", "White", "#e2e8f0"], ["blue_guild_credit", "蓝", "Blue", "#60a5fa"],
  ["purple_guild_credit", "紫", "Purple", "#c084fc"], ["red_guild_credit", "红", "Red", "#f87171"],
  ["silver_guild_credit", "银", "Silver", "#cbd5e1"], ["gold_guild_credit", "金", "Gold", "#facc15"],
];

export const GUILD_CREDIT_ORDER: readonly GuildCreditMeta[] = CREDIT_SPECS.map(([iconId, shortZh, shortEn, color]) => ({
  hrid: `/items/${iconId}`, iconId, shortZh, shortEn, color,
}));
export const GUILD_CREDIT_META_MAP = new Map<string, GuildCreditMeta>(GUILD_CREDIT_ORDER.map((m) => [m.hrid, m]));

export interface GuildCreditConversionSpec {
  readonly creditItemHrid: string; readonly itemHrid: string; readonly itemCount: number; readonly creditCount: number;
  readonly creditsPerItem: number; readonly isTradable: boolean; readonly fallbackName: string; readonly sortIndex: number;
}
export type GuildCreditCatalog = Map<string, GuildCreditConversionSpec[]>;
export type CreditSortKey = "askPerCredit" | "bidPerCredit" | "askPrice" | "bidPrice" | "rate" | "owned";
export type SortDirection = "asc" | "desc";

export interface RankedCreditItem extends GuildCreditConversionSpec {
  readonly askPrice: number | null; readonly bidPrice: number | null;
  readonly askPerCredit: number | null; readonly bidPerCredit: number | null; readonly owned: number;
}

export interface CreditRankQuery {
  readonly creditItemHrid: string; readonly sortBy: CreditSortKey; readonly sortDir: SortDirection;
  readonly tradableOnly?: boolean; readonly ownedOnly?: boolean; readonly searchText?: string;
  readonly resolveName?: (itemHrid: string) => string; readonly limit?: number;
}

export interface CreditNeedSpec { readonly creditItemHrid: string; readonly owned: number; readonly required: number; }
export interface BuffUpgradeOptionRow {
  readonly itemHrid: string; readonly itemCount: number; readonly creditCount: number; readonly neededItems: number;
  readonly askPrice: number | null; readonly bidPrice: number | null; readonly askPerCredit: number | null;
  readonly bidPerCredit: number | null; readonly askCost: number | null; readonly bidCost: number | null; readonly owned: number;
}
export interface BuffCreditUpgradeSummary extends CreditNeedSpec {
  readonly deficit: number; readonly bestAskCost: number | null; readonly bestBidCost: number | null;
  readonly topOptions: BuffUpgradeOptionRow[];
}

const catalogCache = new WeakMap<object, GuildCreditCatalog>();

export function parseCompactNumber(raw: string | null | undefined): number {
  return raw ? Math.round(parseCompact(raw.replace(/-/g, ""))) : 0;
}

export function formatCompactCoins(val: number | null | undefined): string {
  if (val === null || val === undefined || !Number.isFinite(val) || val <= 0) return "-";
  if (val >= 1e9) return `${(val / 1e9).toFixed(val >= 1e11 ? 0 : 2)}B`;
  if (val >= 1e6) return `${(val / 1e6).toFixed(val >= 1e8 ? 0 : 1)}M`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(val >= 1e5 ? 0 : 1)}K`;
  if (val >= 100) return `${Math.round(val)}`;
  return val >= 10 ? val.toFixed(1) : val.toFixed(2);
}

export function buildGuildCreditCatalog(clientData: any): GuildCreditCatalog {
  if (!clientData || typeof clientData !== "object") return new Map();
  const cached = catalogCache.get(clientData);
  if (cached) return cached;

  const catalog: GuildCreditCatalog = new Map(GUILD_CREDIT_ORDER.map((m) => [m.hrid, []]));
  for (const [itemHrid, detail] of Object.entries<any>(clientData.itemDetailMap || {})) {
    const conversions = detail?.guildCreditConversions;
    if (!Array.isArray(conversions) || !conversions.length) continue;
    for (const conv of conversions) {
      const creditItemHrid = conv?.creditItemHrid;
      const itemCount = Number(conv?.itemCount);
      const creditCount = Number(conv?.creditCount);
      if (typeof creditItemHrid !== "string" || !creditItemHrid || !(itemCount > 0) || !(creditCount > 0)) continue;
      let bucket = catalog.get(creditItemHrid);
      if (!bucket) catalog.set(creditItemHrid, (bucket = []));
      bucket.push({
        creditItemHrid, itemHrid, itemCount, creditCount, creditsPerItem: creditCount / itemCount,
        isTradable: detail?.isTradable !== false,
        fallbackName: typeof detail?.name === "string" ? detail.name : itemHrid,
        sortIndex: typeof detail?.sortIndex === "number" ? detail.sortIndex : 999999,
      });
    }
  }
  catalogCache.set(clientData, catalog);
  return catalog;
}

export function buildInventoryCountMap(characterItems: readonly any[]): Map<string, number> {
  const counts = new Map<string, number>();
  if (!Array.isArray(characterItems)) return counts;
  for (let i = 0; i < characterItems.length; i++) {
    const it = characterItems[i];
    if (it && it.count > 0 && it.itemLocationHrid === "/item_locations/inventory") {
      counts.set(it.itemHrid, (counts.get(it.itemHrid) || 0) + Number(it.count));
    }
  }
  return counts;
}

export function rankGuildCreditItems(
  catalog: GuildCreditCatalog,
  marketStore: Pick<MarketStore, "getPrice">,
  inventoryCounts: ReadonlyMap<string, number>,
  query: CreditRankQuery
): RankedCreditItem[] {
  const specs = catalog.get(query.creditItemHrid);
  if (!specs?.length) return [];

  const q = query.searchText?.trim().toLowerCase() || "";
  const tradableOnly = query.tradableOnly ?? true;
  const ownedOnly = query.ownedOnly ?? false;
  const out: RankedCreditItem[] = [];

  for (const spec of specs) {
    if (tradableOnly && !spec.isTradable) continue;
    const owned = inventoryCounts.get(spec.itemHrid) || 0;
    if (ownedOnly && owned <= 0) continue;
    if (q) {
      const name = (query.resolveName ? query.resolveName(spec.itemHrid) : spec.fallbackName).toLowerCase();
      if (!name.includes(q) && !spec.itemHrid.toLowerCase().includes(q)) continue;
    }
    const price = marketStore.getPrice(spec.itemHrid, 0);
    const askPrice = price?.ask && price.ask > 0 ? price.ask : null;
    const bidPrice = price?.bid && price.bid > 0 ? price.bid : null;
    out.push({
      ...spec, askPrice, bidPrice, owned,
      askPerCredit: askPrice !== null ? (askPrice * spec.itemCount) / spec.creditCount : null,
      bidPerCredit: bidPrice !== null ? (bidPrice * spec.itemCount) / spec.creditCount : null,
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

export function evaluateGuildBuffUpgrade(
  needs: readonly CreditNeedSpec[],
  catalog: GuildCreditCatalog,
  marketStore: Pick<MarketStore, "getPrice">,
  inventoryCounts: ReadonlyMap<string, number>,
  sortMode: "ask" | "bid" = "ask",
  topN = 3
): { rows: BuffCreditUpgradeSummary[]; totalAsk: number; totalBid: number } {
  const sortBy: CreditSortKey = sortMode === "bid" ? "bidPerCredit" : "askPerCredit";
  const rows: BuffCreditUpgradeSummary[] = [];
  let totalAsk = 0, totalBid = 0;

  for (const need of needs) {
    const deficit = Math.max(0, need.required - need.owned);
    const ranked = rankGuildCreditItems(catalog, marketStore, inventoryCounts, {
      creditItemHrid: need.creditItemHrid, sortBy, sortDir: "asc", tradableOnly: true, limit: topN,
    });
    const topOptions: BuffUpgradeOptionRow[] = ranked.map((r) => {
      const neededItems = deficit > 0 ? Math.ceil(deficit / r.creditCount) * r.itemCount : 0;
      return {
        ...r, neededItems,
        askCost: r.askPrice !== null && neededItems > 0 ? neededItems * r.askPrice : null,
        bidCost: r.bidPrice !== null && neededItems > 0 ? neededItems * r.bidPrice : null,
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
