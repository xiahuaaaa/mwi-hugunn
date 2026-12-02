const ITEM_HRID_RE = /^\/items\/[a-z0-9_]+$/;

export interface MarketNavTarget { readonly itemHrid: string; readonly level: number | null; }
export interface MarketNavState {
  readonly visible: boolean; readonly index: number; readonly total: number;
  readonly prev: MarketNavTarget | null; readonly next: MarketNavTarget | null;
}

export function normalizeMarketList(hrids: readonly unknown[]): readonly string[] {
  const seen = new Set<string>();
  const out: string[] = [];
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

export function resolveTargetLevel(
  targetItemHrid: string, currentLevel: number | null, isEnhanceable: (hrid: string) => boolean
): number | null {
  if (!isEnhanceable(targetItemHrid)) return 0;
  if (currentLevel === null) return null;
  return Number.isFinite(currentLevel) ? Math.max(0, Math.min(20, Math.trunc(currentLevel))) : 0;
}

export function resolveMarketListNavState(
  list: readonly string[], currentItemHrid: string, currentLevel: number | null, isEnhanceable: (hrid: string) => boolean
): MarketNavState {
  const index = list.indexOf(currentItemHrid);
  if (index < 0) return { visible: false, index: -1, total: list.length, prev: null, next: null };
  const mk = (hrid: string | null): MarketNavTarget | null =>
    hrid ? { itemHrid: hrid, level: resolveTargetLevel(hrid, currentLevel, isEnhanceable) } : null;
  return {
    visible: true, index, total: list.length,
    prev: mk(index > 0 ? list[index - 1] : null),
    next: mk(index < list.length - 1 ? list[index + 1] : null),
  };
}
