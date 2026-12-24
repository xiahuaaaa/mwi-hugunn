// Credit: Loot luck & percentile CDF statistics inspired by [银河奶牛]康康运气 (Weierstras, https://greasyfork.org/scripts/536205, MIT License).
import type { MarketStore } from "../../core/types";

export type CombatPriceMode = "bid_net" | "ask";

export interface CountedLootItem { itemHrid: string; count: number; enhancementLevel?: number; }

export interface BattlePlayerSnapshot {
  characterId: number | string; name: string; isCurrentPlayer?: boolean;
  loot: CountedLootItem[]; skillExp: Record<string, number>;
  consumables: Array<{ itemHrid: string; count: number }>;
  combatDropQuantity: number; combatDropRate: number; combatRareFind: number; drinkConcentration: number;
  deathCount: number; aura: string | null;
}

export interface ItemDropModel { hrid: string; dropRate: number; minCount: number; maxCount: number; price: number; }
export interface SpawnEntry { hrid: string; strength: number; rate: number; difficultyTier: number; }

interface RawMapDrop {
  isRare: boolean; itemHrid: string; dropRate: number; dropRatePerDifficultyTier: number;
  minCount: number; maxCount: number; minDifficultyTier: number;
}

export interface CombatMapEntry {
  info: { type: "solo" | "group" | "dungeon"; mapHrid: string; name: string; order: number };
  spawnInfo: { bossWave: number; maxSpawnCount: number; maxTotalStrength: number; spawns: SpawnEntry[]; expectedSpawns: Record<string, number> };
  monsterDrops: Record<string, RawMapDrop[]>;
  bossDrops: Record<string, RawMapDrop[]>;
}

export interface MapDropData {
  mapType: "solo" | "group" | "dungeon";
  spawnInfo: CombatMapEntry["spawnInfo"];
  bossCount: number; normalCount: number;
  bossDrops: Record<string, ItemDropModel[]>;
  monsterDrops: Record<string, ItemDropModel[]>;
}

export interface AnalyzedLootEntry {
  itemHrid: string; count: number; enhancementLevel: number;
  unitPrice: number; totalPrice: number; expectedCount: number; rarity: number;
}

export interface AnalyzedConsumableEntry {
  itemHrid: string; remainingCount: number; askPrice: number; dailyCount: number; dailyCost: number;
}

export interface PlayerBattleAnalysis {
  characterId: number | string; name: string; priceMode: CombatPriceMode;
  durationSec: number; runCount: number; completedRuns: number; eph: number;
  currentIncome: number; expectation: number; variance: number; stddev: number;
  hourlyIncome: number; dailyIncome: number; dailyExpectation: number; dailyStddev: number;
  foodDailyCost: number; currentProfit: number; profitExpectation: number; dailyProfit: number; dailyProfitExpectation: number;
  luck: number | null; luckColor: string;
  topSkillHrid: string | null; topSkillXp: number; topSkillXpPerHour: number;
  totalXp: number; totalXpPerHour: number;
  skillExpEntries: Array<{ skillHrid: string; xp: number; xpPerHour: number }>;
  lootItems: AnalyzedLootEntry[]; consumables: AnalyzedConsumableEntry[];
  aura: string | null; deathCount: number; hasMapModel: boolean;
}

const DUNGEON_PREFIXES = ["chimerical", "sinister", "enchanted", "pirate", "constellation"] as const;
export const DUNGEON_ENTRY_KEYS: Record<string, string> = Object.fromEntries(
  DUNGEON_PREFIXES.map((p) => [`/items/${p}_chest`, `/items/${p}_entry_key`])
);
export const DUNGEON_CHEST_KEYS: Record<string, string> = Object.fromEntries(
  DUNGEON_PREFIXES.flatMap((p) => [[`/items/${p}_chest`, `/items/${p}_chest_key`], [`/items/${p}_refinement_chest`, `/items/${p}_chest_key`]])
);
export const CHEST_COST_FALLBACKS: Record<string, { keyAsk: number; keyBid: number; entryAsk?: number; entryBid?: number }> = {
  "/items/chimerical_chest": { keyAsk: 3600e3, keyBid: 3400e3, entryAsk: 210e3, entryBid: 190e3 },
  "/items/sinister_chest": { keyAsk: 6700e3, keyBid: 6400e3, entryAsk: 330e3, entryBid: 300e3 },
  "/items/enchanted_chest": { keyAsk: 8200e3, keyBid: 7800e3, entryAsk: 400e3, entryBid: 370e3 },
  "/items/pirate_chest": { keyAsk: 9400e3, keyBid: 9200e3, entryAsk: 460e3, entryBid: 440e3 },
};

const DUNGEON_CHEST_RE = /^\/items\/([a-z0-9_]+?)(_refinement)?_chest$/;

export function resolveDungeonKeyHrids(
  chestHrid: string,
  clientData: any | null
): { chestKeyHrid?: string; entryKeyHrid?: string } {
  if (!chestHrid || typeof chestHrid !== "string") return {};
  const itemMap = clientData?.itemDetailMap;
  const openableDetail = itemMap?.[chestHrid]?.openableDetail;
  let chestKeyHrid: string | undefined =
    typeof openableDetail?.keyItemHrid === "string" && openableDetail.keyItemHrid
      ? openableDetail.keyItemHrid
      : undefined;
  let entryKeyHrid: string | undefined;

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
    for (const detail of Object.values<any>(clientData.actionDetailMap)) {
      if (!detail?.combatZoneInfo?.isDungeon) continue;
      const dInfo = detail.combatZoneInfo.dungeonInfo;
      const rewards = Array.isArray(dInfo?.rewardDropTable) ? dInfo.rewardDropTable : [];
      if (rewards.some((r: any) => r?.itemHrid === chestHrid)) {
        if (typeof dInfo?.keyItemHrid === "string" && dInfo.keyItemHrid) {
          entryKeyHrid = dInfo.keyItemHrid;
        }
        break;
      }
    }
  }

  return { chestKeyHrid, entryKeyHrid };
}
export const AURA_ABILITY_SUFFIXES = [
  "revive", "insanity", "invincible", "fierce_aura", "aqua_aura", "sylvan_aura", "flame_aura", "speed_aura", "critical_aura",
];

export function getLuckColor(luck: number | null): string {
  if (luck === null || !Number.isFinite(luck)) return "#cbd5e1";
  const c = Math.min(Math.max(luck, 0), 1);
  const h = c * 0.34, s = 0.9 - c * 0.25, v = 1 - c * 0.25;
  const i = Math.floor(h * 6), f = h * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  const [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}

export function formatLuckPercent(luck: number | null): string {
  return luck === null || !Number.isFinite(luck) ? "--" : `${(Math.min(Math.max(luck, 0), 1) * 100).toFixed(2)}%`;
}

const PRICE_UNITS: readonly [number, string][] = [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]];

export function formatCombatPrice(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const sign = value < 0 ? "-" : "", abs = Math.abs(value);
  if (abs < 10000) return `${sign}${Math.round(abs)}`;
  for (const [unit, suffix] of PRICE_UNITS) {
    if (abs >= unit) return `${sign}${(abs / unit).toPrecision(4).replace(/\.?0+$/, "")}${suffix}`;
  }
  return `${sign}${Math.round(abs)}`;
}

export function formatBattleDuration(seconds: number): string {
  const sec = Math.max(0, Math.floor(seconds));
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}m ${String(sec % 60).padStart(2, "0")}s`;
}

export function formatChatSummary(stat: PlayerBattleAnalysis, mapName: string, tier: number, isZh: boolean): string {
  const tag = tier > 0 ? ` T${tier}` : "";
  const dur = formatBattleDuration(stat.durationSec);
  const [inc, daily, exp, prof] = [stat.currentIncome, stat.dailyIncome, stat.dailyExpectation, stat.dailyProfit].map(formatCombatPrice);
  const luck = formatLuckPercent(stat.luck);
  return isZh
    ? `${mapName}${tag} (${dur}, ${stat.eph.toFixed(1)} 场/h) | 总计价值: ${inc}   每天收入: ${daily}/d   期望日入: ${exp}/d   预计日利: ${prof}/d   当前运气: ${luck}`
    : `${mapName}${tag} (${dur}, ${stat.eph.toFixed(1)} EPH) | Income: ${inc}   Daily: ${daily}/d   Expected: ${exp}/d   Profit: ${prof}/d   Luck: ${luck}`;
}

const fftTables = new Map<number, { rev: Uint32Array; cos: Float64Array; sin: Float64Array }>();

function getFftTable(n: number) {
  let table = fftTables.get(n);
  if (table) return table;
  const bits = Math.round(Math.log2(n)), rev = new Uint32Array(n), half = n >>> 1;
  for (let i = 0; i < n; i++) {
    let x = i, r = 0;
    for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>>= 1; }
    rev[i] = r;
  }
  const cos = new Float64Array(half), sin = new Float64Array(half);
  for (let k = 0; k < half; k++) {
    const ang = (-2 * Math.PI * k) / n;
    cos[k] = Math.cos(ang);
    sin[k] = Math.sin(ang);
  }
  fftTables.set(n, (table = { rev, cos, sin }));
  return table;
}

/** In-place forward Radix-2 Cooley-Tukey FFT (matches ml-fft convention: angle = -2*pi*k/n). */
export function fftInPlace(re: Float64Array, im: Float64Array): void {
  const n = re.length;
  if (n <= 1) return;
  const { rev, cos, sin } = getFftTable(n);
  for (let i = 0; i < n; i++) {
    const j = rev[i];
    if (i < j) {
      const tr = re[i]; re[i] = re[j]; re[j] = tr;
      const ti = im[i]; im[i] = im[j]; im[j] = ti;
    }
  }
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >>> 1, step = n / size;
    for (let i = 0; i < n; i += size) {
      for (let j = 0; j < half; j++) {
        const wr = cos[j * step], wi = sin[j * step], k = i + j, l = k + half;
        const tr = wr * re[l] - wi * im[l], ti = wr * im[l] + wi * re[l];
        re[l] = re[k] - tr; im[l] = im[k] - ti;
        re[k] += tr; im[k] += ti;
      }
    }
  }
}

let rootCap = 0;
let rootScratch: Float64Array[] = [];
const cfPool: Array<{ re: Float64Array; im: Float64Array }> = [];
let cfPoolDepth = 0;

function getRootScratch(n: number): Float64Array[] {
  if (rootCap < n) { rootCap = n; rootScratch = Array.from({ length: 6 }, () => new Float64Array(n)); }
  return rootScratch;
}

function fillRoots(angleStep: number, samples: number, cos: Float64Array, sin: Float64Array): void {
  cos[0] = 1; sin[0] = 0;
  if (samples > 1) { cos[1] = Math.cos(angleStep); sin[1] = Math.sin(angleStep); }
  for (let i = 2; i < samples; i++) {
    const j = i >>> 1, k = i - j;
    sin[i] = sin[j] * cos[k] + cos[j] * sin[k];
    cos[i] = cos[j] * cos[k] - sin[j] * sin[k];
  }
}

function borrowBuf(samples: number): { re: Float64Array; im: Float64Array } {
  const idx = cfPoolDepth++;
  let pair = cfPool[idx];
  if (!pair || pair.re.length < samples) cfPool[idx] = pair = { re: new Float64Array(samples), im: new Float64Array(samples) };
  return pair;
}

export type CharaFunc = (samples: number, scale: number, outRe: Float64Array, outIm: Float64Array) => void;

export function constantCF(x: number): CharaFunc {
  return (samples, _scale, outRe, outIm) => { outRe.fill(x, 0, samples); outIm.fill(0, 0, samples); };
}

export function mulListCF(cfs: CharaFunc[]): CharaFunc {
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

export function powCF(cf: CharaFunc, n: number): CharaFunc {
  if (n === 1) return cf;
  if (n <= 0) return constantCF(1);
  if (Number.isInteger(n)) {
    return (samples, scale, outRe, outIm) => {
      cf(samples, scale, outRe, outIm);
      for (let i = 0; i < samples; i++) {
        let rr = 1, ri = 0, br = outRe[i], bi = outIm[i], e = n;
        while (e > 0) {
          if (e & 1) { const tr = rr * br - ri * bi; ri = rr * bi + ri * br; rr = tr; }
          e >>>= 1;
          if (e > 0) { const tr = br * br - bi * bi; bi = 2 * br * bi; br = tr; }
        }
        outRe[i] = rr; outIm[i] = ri;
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

export function itemCountExpt(item: { minCount: number; maxCount: number; dropRate: number }): number {
  return item.dropRate * (item.minCount + item.maxCount) * 0.5;
}

export function itemCountVar(item: { minCount: number; maxCount: number; dropRate: number }): number {
  const { minCount: l, maxCount: r, dropRate } = item;
  const F = (x: number) => { const a = Math.floor(x), p = x - a; return a * ((a * a + 0.5) / 3 + p * (a + p)) + p * p * 0.5; };
  let ex2: number;
  if (r > l + 1e-5) ex2 = (F(r) - F(l)) / (r - l);
  else { const x = (l + r) * 0.5, a = Math.floor(x), p = x - a; ex2 = a * a + 2 * a * p + p; }
  const ex = itemCountExpt(item);
  return Math.max(0, dropRate * ex2 - ex * ex);
}

export function dropItemCharaFunc(item: ItemDropModel): CharaFunc {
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
      for (let T = 0; T < samples; T++) { outRe[T] = c1[T] * pr + cR[T] * mpr + mr; outIm[T] = s1[T] * pr + sR[T] * mpr; }
    };
  }

  if (L === R) {
    const pL = (dropRate * (L - l) * (L - l)) / ((r - l) * 2);
    const pR = (dropRate * (r - R) * (r - R)) / ((r - l) * 2);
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
      let ir0: number, ir1: number;
      if (ctm1d2 > -eps && std2 < eps && std2 > -eps) {
        ir0 = span * el0; ir1 = span * (el1 + std2 * (span - 1));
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

let scaledBuf: [Float64Array, Float64Array, Float64Array] = [new Float64Array(0), new Float64Array(0), new Float64Array(0)];

function getScaledCDF(cf: CharaFunc, samples: number, scale: number): (x: number) => number {
  const offset = 0.4, N = samples * 2;
  if (scaledBuf[0].length < N) scaledBuf = [new Float64Array(N), new Float64Array(N), new Float64Array(N)];
  const re = scaledBuf[0].subarray(0, N), im = scaledBuf[1].subarray(0, N), rawCdf = scaledBuf[2];

  cf(samples, scale * (1 - offset), re, im);
  re.fill(0, samples); im.fill(0, samples);
  fftInPlace(re, im);

  let sum = 0;
  for (let i = 0; i < N; i++) { re[i] -= 0.5; sum += re[i]; }
  if (sum <= 0 || !Number.isFinite(sum)) return () => 0.5;
  const invSum = 1 / sum;
  for (let i = 0; i < N; i++) re[i] *= invSum;

  rawCdf[0] = (re[0] + re[N - 1]) * 0.5;
  for (let i = 1; i < N; i++) rawCdf[i] = rawCdf[i - 1] + (re[i] + re[i - 1]) * 0.5;

  // 4-point moving median: (sum - min - max) / 2 avoids per-sample sort().
  const cdf = new Float64Array(N);
  const med4 = (a: number, b: number, c: number, d: number) =>
    (a + b + c + d - Math.min(a, b, c, d) - Math.max(a, b, c, d)) * 0.5;
  cdf[0] = med4(rawCdf[N - 1] - 1, rawCdf[0], rawCdf[1], rawCdf[2]);
  for (let i = 1; i < N - 2; i++) cdf[i] = med4(rawCdf[i - 1], rawCdf[i], rawCdf[i + 1], rawCdf[i + 2]);
  cdf[N - 2] = med4(rawCdf[N - 3], rawCdf[N - 2], rawCdf[N - 1], rawCdf[0] + 1);
  cdf[N - 1] = med4(rawCdf[N - 2], rawCdf[N - 1], rawCdf[0] + 1, rawCdf[1] + 1);

  const base = cdf[Math.floor(N * (1 - offset))] - 1;
  cdf[0] -= base;
  for (let i = 1; i < N; i++) { const v = cdf[i] - base; cdf[i] = v < cdf[i - 1] ? cdf[i - 1] : v; }

  return (x: number) => {
    if (x < 0) return 0;
    if (x >= 1) return 1;
    const t = x * (1 - offset) * N - 0.5;
    const i = Math.min(N - 1, Math.max(0, Math.floor(t + 0.5)));
    const r = t - i, ci = cdf[i];
    const L = i === 0 ? cdf[N - 1] - 1 : cdf[i - 1];
    const R = i + 1 === N ? cdf[0] + 1 : cdf[i + 1];
    const ret =
      (r + 1) * (r - 0.5) * (r - 0.5) * (ci + L) +
      (1 - r) * (r + 0.5) * (r + 0.5) * (ci + R) +
      (r * r - 0.25) * ((r - 0.5) * (ci - L) + (r + 0.5) * (R - ci));
    return ret < 0 ? 0 : ret > 1 ? 1 : ret;
  };
}

export function getCharaFuncCDF(cf: CharaFunc, initialLimit: number, samples = 1024): { limit: number; cdf: (x: number) => number } {
  const eps = 1e-4, speed = 0.9;
  let limit = Math.max(100, initialLimit);
  for (let iter = 0; iter < 20; iter++) {
    const rough = getScaledCDF(cf, 64, 1 / limit);
    if (rough(speed) < 1 - eps) break;
    let l = 0, r = 1;
    for (let b = 0; b < 36; b++) { const mid = (l + r) * 0.5; if (rough(mid) < 1 - eps) l = mid; else r = mid; }
    const x = (l + r) * 0.5;
    if (x / speed > 1 - 1e-4 || x <= 1e-6) break;
    limit *= x / speed;
  }
  const finalCdf = getScaledCDF(cf, samples, 1 / limit);
  return { limit, cdf: (x: number) => finalCdf(x / limit) };
}


export function computeExpectedSpawns(spawns: SpawnEntry[], maxSpawnCount: number, maxTotalStrength: number): Record<string, number> {
  const res: Record<string, number> = {};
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

function normalWaveCF(spawnInfo: CombatMapEntry["spawnInfo"], monsterDrops: Record<string, ItemDropModel[]>): CharaFunc {
  const { spawns, maxSpawnCount, maxTotalStrength } = spawnInfo;
  if (!spawns.length || maxSpawnCount <= 0 || maxTotalStrength <= 0) return constantCF(1);

  const spawnCfs = spawns.map((m) => mulListCF((monsterDrops[m.hrid] || []).map(dropItemCharaFunc)));
  const K = Math.min(50, Math.floor(maxSpawnCount)), N = Math.min(200, Math.floor(maxTotalStrength));
  const idMap = new Map<number, number>();
  const graph: Array<{ init: number; edges: Array<{ to: number; spawnIdx: number }> }> = [];
  const getId = (i: number, j: number) => {
    const k = i * (K + 1) + j;
    let id = idMap.get(k);
    if (id === undefined) { id = graph.length; idMap.set(k, id); graph.push({ init: 0, edges: [] }); }
    return id;
  };
  getId(0, 0);
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j <= K; j++) {
      const id = idMap.get(i * (K + 1) + j);
      if (id === undefined) continue;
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
    if (tabRe.length < spawns.length * samples) { tabRe = new Float64Array(spawns.length * samples); tabIm = new Float64Array(spawns.length * samples); }
    if (dpRe.length < graph.length * samples) { dpRe = new Float64Array(graph.length * samples); dpIm = new Float64Array(graph.length * samples); }
    for (let s = 0; s < spawns.length; s++) {
      const sRe = tabRe.subarray(s * samples, (s + 1) * samples), sIm = tabIm.subarray(s * samples, (s + 1) * samples);
      spawnCfs[s](samples, scale, sRe, sIm);
      const rate = spawns[s].rate;
      for (let i = 0; i < samples; i++) { sRe[i] *= rate; sIm[i] *= rate; }
    }
    for (let u = graph.length - 1; u >= 0; u--) {
      const node = graph[u];
      const uRe = u === 0 ? outRe : dpRe.subarray(u * samples, (u + 1) * samples);
      const uIm = u === 0 ? outIm : dpIm.subarray(u * samples, (u + 1) * samples);
      uRe.fill(node.init, 0, samples); uIm.fill(0, 0, samples);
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


function forEachMapDrop(dropData: MapDropData, fn: (item: ItemDropModel, mult: number) => void): void {
  for (const drops of Object.values(dropData.bossDrops)) for (const item of drops) fn(item, dropData.bossCount);
  const expSpawns = dropData.spawnInfo.expectedSpawns;
  for (const [hrid, drops] of Object.entries(dropData.monsterDrops)) {
    const cnt = (expSpawns[hrid] || 0) * dropData.normalCount;
    if (cnt > 0) for (const item of drops) fn(item, cnt);
  }
}

export function computeDropExpectation(dropData: MapDropData): number {
  let total = 0;
  forEachMapDrop(dropData, (it, cnt) => { total += cnt * itemCountExpt(it) * it.price; });
  return total;
}

export function computeDropVariance(dropData: MapDropData): number {
  let total = 0;
  forEachMapDrop(dropData, (it, cnt) => { total += cnt * itemCountVar(it) * it.price * it.price; });
  return total;
}

export function computeBattleLuckCDF(dropData: MapDropData, expectation: number, stddev: number, samples = 1024): ((income: number) => number) | null {
  const totalWaves = dropData.bossCount + dropData.normalCount;
  if (totalWaves <= 0 || expectation <= 0 || stddev <= 0) return null;

  const dungeonDrops = dropData.bossDrops["_dungeon"];
  if (dropData.mapType === "dungeon" && dungeonDrops?.length) {
    let offset = 0;
    const randomCFs: CharaFunc[] = [];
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
    const initLimit = Math.max(1e6, Math.max(100, expectation - offset) + 10 * stddev, 2e5 * dropData.bossCount);
    const { cdf } = getCharaFuncCDF(mulListCF(randomCFs), initLimit, samples);
    return (income: number) => cdf(income - offset);
  }

  const parts: CharaFunc[] = [];
  if (dropData.normalCount > 0) parts.push(powCF(normalWaveCF(dropData.spawnInfo, dropData.monsterDrops), dropData.normalCount));
  if (dropData.bossCount > 0) {
    const bossItems = Object.values(dropData.bossDrops).flat().map(dropItemCharaFunc);
    if (bossItems.length) parts.push(powCF(mulListCF(bossItems), dropData.bossCount));
  }
  const initLimit = Math.max(1e8, 2e5 * totalWaves, (expectation + 10 * stddev) * 1.5);
  return getCharaFuncCDF(mulListCF(parts), initLimit, samples).cdf;
}


interface PriceTriple { ask: number; bid: number; bidNet: number; }
const scalePrice = (p: PriceTriple, div: number): PriceTriple => ({ ask: p.ask / div, bid: p.bid / div, bidNet: p.bidNet / div });

export class CombatPriceResolver {
  private marketStore: MarketStore;
  private clientData: any | null = null;
  private specialPrices = new Map<string, PriceTriple>();
  private cacheKey = "";

  constructor(marketStore: MarketStore) { this.marketStore = marketStore; }

  private ensureCache(clientData: any | null, marketLoadedKey: string): void {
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

    const costBest = new Map<string, PriceTriple>();
    for (const detail of Object.values<any>(clientData.shopItemDetailMap || {})) {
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
      for (const [boxHrid, items] of Object.entries<any[]>(openables)) {
        if (boxHrid === "/items/bag_of_10_cowbells" || !Array.isArray(items)) continue;
        let ask = 0, bid = 0, bidNet = 0;
        for (const drop of items) {
          if (!drop?.itemHrid) continue;
          const p = this.getAllPriceModes(drop.itemHrid);
          const ec = (drop.dropRate || 0) * ((drop.minCount || 0) + (drop.maxCount ?? drop.minCount ?? 0)) * 0.5;
          ask += p.ask * ec; bid += p.bid * ec; bidNet += p.bidNet * ec;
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
      for (const item of Object.values<any>(taskShop)) {
        if (item?.cost?.itemHrid !== "/items/task_token" || !item.cost.count) continue;
        const p = this.getAllPriceModes(item.itemHrid || `/items/${String(item.name || "").toLowerCase().replace(/\s+/g, "_")}`);
        tAsk = Math.max(tAsk, p.ask / item.cost.count);
        tBid = Math.max(tBid, p.bid / item.cost.count);
        tBidNet = Math.max(tBidNet, p.bidNet / item.cost.count);
      }
      if (tBidNet > 0 || tAsk > 0) this.specialPrices.set("/items/task_token", { ask: tAsk, bid: tBid, bidNet: tBidNet });
    }
  }

  private readRawPrice(itemHrid: string, enh = 0): PriceTriple {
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

  private getAllPriceModes(itemHrid: string, enh = 0): PriceTriple {
    return (enh === 0 ? this.specialPrices.get(itemHrid) : undefined) ?? this.readRawPrice(itemHrid, enh);
  }

  getUnitPrice(itemHrid: string, mode: CombatPriceMode, enh = 0, clientData: any | null = null, marketEpoch = "0"): number {
    this.ensureCache(clientData, marketEpoch);
    const all = this.getAllPriceModes(itemHrid, enh);
    return mode === "ask" ? all.ask : all.bidNet;
  }

  getAskPrice(itemHrid: string, enh = 0, clientData: any | null = null, marketEpoch = "0"): number {
    this.ensureCache(clientData, marketEpoch);
    return this.getAllPriceModes(itemHrid, enh).ask;
  }
}


const mapRawDrop = (d: any, isRare: boolean): RawMapDrop => ({
  isRare, itemHrid: d.itemHrid, dropRate: Number(d.dropRate) || 0,
  dropRatePerDifficultyTier: Number(d.dropRatePerDifficultyTier) || 0,
  minCount: Number(d.minCount) || 0, maxCount: Number(d.maxCount ?? d.minCount) || 0,
  minDifficultyTier: Number(d.minDifficultyTier ?? d.minEliteTier ?? 0) || 0,
});

export class CombatMapRegistry {
  private clientDataRef: any | null = null;
  private maps = new Map<string, CombatMapEntry>();
  private itemFreq = new Map<string, number>();

  private rebuildIfNeeded(clientData: any | null): void {
    if (!clientData || this.clientDataRef === clientData) return;
    this.clientDataRef = clientData;
    this.maps.clear();
    this.itemFreq.clear();

    const monsterMap = clientData.combatMonsterDetailMap || {};
    const collectDrops = (hrid: string): RawMapDrop[] => {
      const md = monsterMap[hrid];
      return md ? [...(md.dropTable || []).map((d: any) => mapRawDrop(d, false)), ...(md.rareDropTable || []).map((d: any) => mapRawDrop(d, true))] : [];
    };

    for (const [actionHrid, detail] of Object.entries<any>(clientData.actionDetailMap || {})) {
      if (!actionHrid.startsWith("/actions/combat/") || !detail?.combatZoneInfo) continue;
      if (detail.combatZoneInfo.isDungeon) {
        const rewardTable = detail.combatZoneInfo.dungeonInfo?.rewardDropTable || [];
        this.maps.set(actionHrid, {
          info: { type: "dungeon", mapHrid: actionHrid, name: detail.name || actionHrid, order: detail.sortIndex || 0 },
          spawnInfo: { bossWave: 1, maxSpawnCount: 0, maxTotalStrength: 0, spawns: [], expectedSpawns: {} },
          monsterDrops: {}, bossDrops: { _dungeon: rewardTable.map((d: any) => mapRawDrop(d, false)) },
        });
        continue;
      }

      const fightInfo = detail.combatZoneInfo.fightInfo, rawSpawn = fightInfo?.randomSpawnInfo;
      const rawSpawns = Array.isArray(rawSpawn?.spawns) ? rawSpawn.spawns : [];
      const totalRate = rawSpawns.reduce((s: number, x: any) => s + (Number(x.rate) || 0), 0);
      if (!rawSpawns.length || totalRate <= 0) continue;

      const spawns: SpawnEntry[] = rawSpawns.map((s: any) => ({
        hrid: s.combatMonsterHrid, strength: Number(s.strength) || 1,
        rate: (Number(s.rate) || 0) / totalRate, difficultyTier: Number(s.difficultyTier ?? s.eliteTier ?? 0) || 0,
      }));
      const bossWave = Number(fightInfo.battlesPerBoss) || 0;
      const monsterDrops: Record<string, RawMapDrop[]> = {};
      for (const s of spawns) monsterDrops[s.hrid] ??= collectDrops(s.hrid);
      const bossDrops: Record<string, RawMapDrop[]> = {};
      for (const bs of Array.isArray(fightInfo.bossSpawns) ? fightInfo.bossSpawns : []) {
        if (bs?.combatMonsterHrid) bossDrops[bs.combatMonsterHrid] ??= collectDrops(bs.combatMonsterHrid);
      }
      const maxSpawnCount = Number(rawSpawn.maxSpawnCount) || 1, maxTotalStrength = Number(rawSpawn.maxTotalStrength) || 1;
      this.maps.set(actionHrid, {
        info: { type: spawns.length > 1 || bossWave > 0 ? "group" : "solo", mapHrid: actionHrid, name: detail.name || actionHrid, order: detail.sortIndex || 0 },
        spawnInfo: { bossWave, maxSpawnCount, maxTotalStrength, spawns, expectedSpawns: computeExpectedSpawns(spawns, maxSpawnCount, maxTotalStrength) },
        monsterDrops, bossDrops,
      });
    }

    const itemTotal = new Map<string, number>(), itemNum = new Map<string, number>();
    const acc = (drops: RawMapDrop[], mult: number) => {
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

  getMapEntry(clientData: any | null, mapHrid: string | null): CombatMapEntry | null {
    if (!mapHrid) return null;
    this.rebuildIfNeeded(clientData);
    return this.maps.get(mapHrid) ?? null;
  }

  buildDropData(
    clientData: any | null, mapHrid: string, difficultyTier: number, runCount: number, playerCount: number,
    player: BattlePlayerSnapshot, priceResolver: CombatPriceResolver, priceMode: CombatPriceMode, marketEpoch: string
  ): MapDropData | null {
    const entry = this.getMapEntry(clientData, mapHrid);
    if (!entry) return null;

    const completed = Math.max(0, runCount - 1), bossWave = entry.spawnInfo.bossWave;
    const bossCount = bossWave > 0 ? Math.floor(completed / bossWave) : 0;
    const normalCount = bossWave > 0 ? bossCount * (bossWave - 1) + (completed % bossWave) : completed;
    const partySize = Math.max(1, playerCount), tier = Math.max(0, difficultyTier || 0);
    const dq = Math.max(0, player.combatDropQuantity || 0), dr = Math.max(0, player.combatDropRate || 0), rf = Math.max(0, player.combatRareFind || 0);
    const priceOf = (hrid: string) => priceResolver.getUnitPrice(hrid, priceMode, 0, clientData, marketEpoch);

    if (entry.info.type === "dungeon") {
      const chestsPerRun = (5 / partySize) * (1 + dq);
      const dungeonModels: ItemDropModel[] = [];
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
    const convert = (drops: RawMapDrop[]): ItemDropModel[] => {
      const list: ItemDropModel[] = [];
      for (const drop of drops) {
        if (drop.minDifficultyTier > tier) continue;
        const rate = Math.min(1, Math.max(0, drop.isRare ? drop.dropRate * (1 + rf) : tierMult * (drop.dropRate + drop.dropRatePerDifficultyTier * tier) * (1 + dr)));
        if (rate > 0) list.push({ hrid: drop.itemHrid, dropRate: rate, minCount: drop.minCount * qtyMult, maxCount: drop.maxCount * qtyMult, price: priceOf(drop.itemHrid) });
      }
      return list;
    };
    return {
      mapType: entry.info.type, spawnInfo: entry.spawnInfo, bossCount, normalCount,
      bossDrops: Object.fromEntries(Object.entries(entry.bossDrops).map(([h, d]) => [h, convert(d)])),
      monsterDrops: Object.fromEntries(Object.entries(entry.monsterDrops).map(([h, d]) => [h, convert(d)])),
    };
  }

  getItemRarity(itemHrid: string, unitPrice: number): number {
    const freq = this.itemFreq.get(itemHrid) ?? 0;
    if (freq >= 1 || unitPrice <= 1000) return itemHrid.includes("_chest") || itemHrid.includes("purdoras_box") ? 0 : -1;
    if (itemHrid.includes("_aura") || itemHrid === "/items/revive" || itemHrid === "/items/insanity" || itemHrid === "/items/invincible") return 6;
    if (unitPrice >= 2e6) return 5;
    if (unitPrice >= 8e5) return 4;
    if (unitPrice >= 2.5e5) return 3;
    if (unitPrice >= 2e5 || (unitPrice >= 1e5 && freq <= 0.02) || (unitPrice >= 5e4 && freq <= 7e-3)) return 2;
    return unitPrice >= 3e4 ? 1 : 0;
  }
}

const RARITY_COLORS = ["#f8fafc", "#b9f1be", "#a9d5ff", "#e586ff", "#ffa844", "#ff8888", "#64dbff"];
export const getRarityColor = (rarity: number): string => RARITY_COLORS[rarity] ?? "#94a3b8";


export function estimateConsumablesCost(
  player: BattlePlayerSnapshot, clientData: any | null, priceResolver: CombatPriceResolver, marketEpoch: string
): { costPerSec: number; dailyCost: number; items: AnalyzedConsumableEntry[] } {
  let costPerSec = 0;
  const items: AnalyzedConsumableEntry[] = [];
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

export class CombatLuckEngine {
  private priceResolver: CombatPriceResolver;
  private mapRegistry = new CombatMapRegistry();
  private coreCache = new Map<string, { expectation: number; variance: number; cdfFn: ((income: number) => number) | null }>();

  constructor(marketStore: MarketStore) { this.priceResolver = new CombatPriceResolver(marketStore); }
  getMapRegistry(): CombatMapRegistry { return this.mapRegistry; }
  clearCache(): void { this.coreCache.clear(); }

  analyzePlayer(params: {
    clientData: any | null; mapHrid: string | null; difficultyTier: number; durationSec: number;
    runCount: number; playerCount: number; player: BattlePlayerSnapshot; priceMode: CombatPriceMode; marketEpoch: string;
  }): PlayerBattleAnalysis {
    const { clientData, mapHrid, difficultyTier, durationSec, runCount, playerCount, player, priceMode, marketEpoch } = params;
    const safeDuration = Math.max(1, durationSec), completedRuns = Math.max(0, runCount - 1);
    const dropData = mapHrid && completedRuns > 0
      ? this.mapRegistry.buildDropData(clientData, mapHrid, difficultyTier, runCount, playerCount, player, this.priceResolver, priceMode, marketEpoch)
      : null;

    const expectedCountByHrid = new Map<string, number>();
    if (dropData) forEachMapDrop(dropData, (d, mult) => expectedCountByHrid.set(d.hrid, (expectedCountByHrid.get(d.hrid) || 0) + mult * itemCountExpt(d)));

    let currentIncome = 0;
    const lootItems: AnalyzedLootEntry[] = [];
    for (const item of player.loot) {
      if (!item?.itemHrid || item.count <= 0) continue;
      const enh = item.enhancementLevel || 0;
      const unitPrice = this.priceResolver.getUnitPrice(item.itemHrid, priceMode, enh, clientData, marketEpoch);
      const totalPrice = unitPrice * item.count;
      currentIncome += totalPrice;
      const bidRef = this.priceResolver.getUnitPrice(item.itemHrid, "bid_net", enh, clientData, marketEpoch);
      lootItems.push({
        itemHrid: item.itemHrid, count: item.count, enhancementLevel: enh, unitPrice, totalPrice,
        expectedCount: expectedCountByHrid.get(item.itemHrid) || 0,
        rarity: this.mapRegistry.getItemRarity(item.itemHrid, bidRef),
      });
    }

    let expectation = 0, variance = 0, luck: number | null = null;
    if (dropData) {
      const coreKey = [
        mapHrid || "", difficultyTier, runCount, playerCount, player.characterId,
        player.combatDropQuantity.toFixed(4), player.combatDropRate.toFixed(4), player.combatRareFind.toFixed(4), priceMode, marketEpoch,
      ].join("|");
      let entry = this.coreCache.get(coreKey);
      if (!entry) {
        const exp = computeDropExpectation(dropData), vari = computeDropVariance(dropData);
        entry = { expectation: exp, variance: vari, cdfFn: computeBattleLuckCDF(dropData, exp, Math.sqrt(Math.max(0, vari)), 1024) };
        if (this.coreCache.size > 24) { const oldest = this.coreCache.keys().next().value; if (oldest) this.coreCache.delete(oldest); }
        this.coreCache.set(coreKey, entry);
      }
      expectation = entry.expectation;
      variance = entry.variance;
      if (entry.cdfFn) { const val = entry.cdfFn(currentIncome); if (Number.isFinite(val)) luck = Math.min(Math.max(val, 0), 1); }
    }

    const dailyIncome = (86400 * currentIncome) / safeDuration, dailyExpectation = (86400 * expectation) / safeDuration;
    const cons = estimateConsumablesCost(player, clientData, this.priceResolver, marketEpoch);
    const skillExpEntries = Object.entries(player.skillExp)
      .map(([skillHrid, xp]) => ({ skillHrid, xp: Number(xp) || 0, xpPerHour: (3600 * (Number(xp) || 0)) / safeDuration }))
      .filter((e) => e.xp > 0)
      .sort((a, b) => b.xp - a.xp);
    const totalXp = skillExpEntries.reduce((s, e) => s + e.xp, 0), topSkill = skillExpEntries[0] || null;

    return {
      characterId: player.characterId, name: player.name, priceMode, durationSec: safeDuration, runCount, completedRuns,
      eph: completedRuns > 0 ? (3600 * completedRuns) / safeDuration : 0,
      currentIncome, expectation, variance, stddev: Math.sqrt(Math.max(0, variance)),
      hourlyIncome: (3600 * currentIncome) / safeDuration, dailyIncome, dailyExpectation,
      dailyStddev: Math.sqrt(Math.max(0, (86400 * variance) / safeDuration)),
      foodDailyCost: cons.dailyCost, currentProfit: currentIncome - cons.costPerSec * safeDuration,
      profitExpectation: expectation - cons.costPerSec * safeDuration,
      dailyProfit: dailyIncome - cons.dailyCost, dailyProfitExpectation: dailyExpectation - cons.dailyCost,
      luck, luckColor: getLuckColor(luck),
      topSkillHrid: topSkill?.skillHrid ?? null, topSkillXp: topSkill?.xp ?? 0, topSkillXpPerHour: topSkill?.xpPerHour ?? 0,
      totalXp, totalXpPerHour: (3600 * totalXp) / safeDuration, skillExpEntries,
      lootItems, consumables: cons.items, aura: player.aura, deathCount: player.deathCount, hasMapModel: Boolean(dropData),
    };
  }
}
