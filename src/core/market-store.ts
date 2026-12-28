import type { MarketPriceEntry, MarketStore, MarketVolumeStats } from "./types";
import { wsBus } from "./ws-bus";

declare const GM_xmlhttpRequest:
  | ((opts: {
      method?: string;
      url: string;
      timeout?: number;
      onload?: (res: { status: number; responseText: string }) => void;
      onerror?: (err: any) => void;
      ontimeout?: () => void;
    }) => void)
  | undefined;

const MARKET_API_FALLBACK_URLS = [
  "https://www.milkywayidlecn.com/game_data/marketplace.json",
  "https://www.milkywayidle.com/game_data/marketplace.json",
];
const Q7_API_HOST = "https://q7.nainai.eu.org";
const DB_NAME = "MWILiteMarketDB";
const STORE_PRICES = "prices";
const STORE_VOLUME = "volume";
const PRICES_TTL_MS = 10 * 60 * 1000;
const VOLUME_TTL_MS = 5 * 60 * 1000;
const MAX_LIVE_PRICE_PATCHES = 2000;

function normalizeApiTimestampMs(raw: unknown): number {
  if (typeof raw !== "number" || !Number.isFinite(raw) || raw <= 0) return 0;
  return raw < 1e12 ? raw * 1000 : raw;
}

function getMarketApiUrls(): string[] {
  const urls: string[] = [];
  try {
    const { protocol, origin, hostname } = window.location;
    if ((protocol === "https:" || protocol === "http:") && hostname.includes("milkywayidle")) {
      urls.push(`${origin}/game_data/marketplace.json`);
    }
  } catch {}
  for (const fallback of MARKET_API_FALLBACK_URLS) {
    if (!urls.includes(fallback)) urls.push(fallback);
  }
  return urls;
}

function isValidMarketData(data: unknown): data is Record<string, Record<string, { a: number; b: number }>> {
  return !!data && typeof data === "object" && Object.keys(data).length > 0;
}

function normalizePrice(val: unknown): number | null {
  return typeof val === "number" && Number.isFinite(val) && val >= 0 ? val : null;
}

async function requestJson(url: string, timeoutMs = 8000): Promise<any> {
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
        ontimeout: () => reject(new Error("GM_xmlhttpRequest timeout")),
      });
    });
  }
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
  try {
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function evictOldest<K, V>(map: Map<K, V>, max: number): void {
  if (map.size > max) {
    const k = map.keys().next().value;
    if (k !== undefined) map.delete(k);
  }
}

export class LiteMarketStore implements MarketStore {
  private initialized = false;
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private marketData: Record<string, Record<string, { a: number; b: number }>> | null = null;
  private marketDataApiTs = 0;
  private lastFetchTs = 0;
  private loadingPrices: Promise<boolean> | null = null;
  private livePricePatches = new Map<string, { ask: number | null; bid: number | null; ts: number }>();
  private orderBookCache = new Map<string, { asks: any[]; bids: any[] }>();
  private volumeMemCache = new Map<string, { stats: MarketVolumeStats; ts: number }>();
  private volumePending = new Map<string, Promise<MarketVolumeStats | null>>();
  private listeners = new Set<() => void>();
  private writeCount = 0;

  init(): void {
    if (this.initialized) return;
    this.initialized = true;

    wsBus.on("market_item_order_books_updated", (data) => {
      this.applyOrderBookUpdate(data);
    });

    void this.ensurePricesLoaded(false);
  }

  applyOrderBookUpdate(data: any, now = Date.now()): boolean {
    const itemHrid = data?.marketItemOrderBooks?.itemHrid;
    const orderBooks = data?.marketItemOrderBooks?.orderBooks;
    if (!itemHrid || !orderBooks) return false;
    const entries: Array<[string, any]> = Array.isArray(orderBooks)
      ? orderBooks.map((ob, idx) => [String(idx), ob])
      : Object.entries(orderBooks);
    let updated = false;
    for (const [enhKey, ob] of entries) {
      if (!ob) continue;
      const asks = Array.isArray(ob.asks) ? ob.asks : [];
      const bids = Array.isArray(ob.bids) ? ob.bids : [];
      const key = `${itemHrid}:${enhKey}`;
      this.orderBookCache.set(key, { asks, bids });
      evictOldest(this.orderBookCache, 400);
      this.livePricePatches.set(key, {
        ask: normalizePrice(asks[0]?.price),
        bid: normalizePrice(bids[0]?.price),
        ts: now,
      });
      evictOldest(this.livePricePatches, MAX_LIVE_PRICE_PATCHES);
      updated = true;
    }
    if (updated) this.notify();
    return updated;
  }

  applyMarketSnapshot(
    marketData: Record<string, Record<string, { a: number; b: number }>>,
    apiTimestamp?: number,
    fetchedAt = Date.now()
  ): boolean {
    if (!isValidMarketData(marketData)) return false;
    this.marketData = marketData;
    this.marketDataApiTs = normalizeApiTimestampMs(apiTimestamp);
    this.lastFetchTs = fetchedAt;
    this.notify();
    return true;
  }

  private openDB(): Promise<IDBDatabase | null> {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === "undefined") return (this.dbPromise = Promise.resolve(null));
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

  private async idbGet<T = any>(storeName: string, key: string): Promise<T | null> {
    const db = await this.openDB();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const req = db.transaction([storeName], "readonly").objectStore(storeName).get(key);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  private async idbSet(storeName: string, record: any): Promise<void> {
    const db = await this.openDB();
    if (!db) return;
    await new Promise<void>((resolve) => {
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
      } catch {}
    }
  }

  async ensurePricesLoaded(force = false): Promise<boolean> {
    if (!force && this.marketData && Date.now() - this.lastFetchTs < PRICES_TTL_MS) return true;
    if (this.loadingPrices) return this.loadingPrices;
    this.loadingPrices = (async () => {
      try {
        if (!force) {
          const cached = await this.idbGet<{ marketData: any; apiTimestamp?: number; fetchedAt: number }>(STORE_PRICES, "snapshot");
          if (isValidMarketData(cached?.marketData) && Date.now() - cached.fetchedAt < PRICES_TTL_MS) {
            this.applyMarketSnapshot(cached.marketData, cached.apiTimestamp, cached.fetchedAt);
            return true;
          }
        }
        for (const url of getMarketApiUrls()) {
          try {
            const data = await requestJson(url, 7000);
            if (isValidMarketData(data?.marketData)) {
              const fetchedAt = Date.now();
              this.applyMarketSnapshot(data.marketData, data.timestamp, fetchedAt);
              void this.idbSet(STORE_PRICES, {
                key: "snapshot",
                marketData: data.marketData,
                apiTimestamp: data.timestamp || 0,
                fetchedAt,
              });
              return true;
            }
          } catch {}
        }
      } finally {
        if (!this.marketData) {
          const stale = await this.idbGet<{ marketData: any; apiTimestamp?: number; fetchedAt: number }>(STORE_PRICES, "snapshot");
          if (isValidMarketData(stale?.marketData)) {
            this.applyMarketSnapshot(stale.marketData, stale.apiTimestamp, stale.fetchedAt || 0);
          }
        }
        this.loadingPrices = null;
      }
      return this.marketData !== null;
    })();
    return this.loadingPrices;
  }

  isPricesLoaded(): boolean {
    return this.marketData !== null || this.livePricePatches.size > 0;
  }

  getPrice(itemHrid: string, enhancementLevel = 0): MarketPriceEntry | null {
    if (!itemHrid) return null;
    if (this.initialized && this.marketData && !this.loadingPrices && Date.now() - this.lastFetchTs >= PRICES_TTL_MS) {
      void this.ensurePricesLoaded(false);
    }
    const patch = this.livePricePatches.get(`${itemHrid}:${enhancementLevel}`);
    if (patch && (this.marketDataApiTs === 0 || patch.ts >= this.marketDataApiTs)) {
      return { ask: patch.ask, bid: patch.bid };
    }
    const entry = this.marketData?.[itemHrid]?.[String(enhancementLevel)];
    return entry ? { ask: normalizePrice(entry.a), bid: normalizePrice(entry.b) } : null;
  }

  getOrderBook(itemHrid: string, enhancementLevel = 0): { asks: any[]; bids: any[] } | null {
    return this.orderBookCache.get(`${itemHrid}:${enhancementLevel}`) ?? null;
  }

  async getVolumeStats(itemHrid: string, enhancementLevel = 0): Promise<MarketVolumeStats | null> {
    if (!itemHrid || itemHrid === "/items/") return null;
    const key = `${itemHrid}:${enhancementLevel}`;
    const mem = this.volumeMemCache.get(key);
    if (mem && Date.now() - mem.ts < VOLUME_TTL_MS) return mem.stats;
    const inflight = this.volumePending.get(key);
    if (inflight) return inflight;

    const promise = (async (): Promise<MarketVolumeStats | null> => {
      try {
        const cached = await this.idbGet<{ rows: any[]; ts: number }>(STORE_VOLUME, key);
        let rows: any[] | null = null;
        if (cached && Array.isArray(cached.rows) && Date.now() - cached.ts < VOLUME_TTL_MS) {
          rows = cached.rows;
        } else {
          const raw = await requestJson(
            `${Q7_API_HOST}/api/market/history?item_id=${encodeURIComponent(itemHrid)}&variant=${enhancementLevel}&days=7`,
            6000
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

  private computeVolumeStats(
    itemHrid: string,
    enhancementLevel: number,
    rows: Array<{ p: number; v: number; a?: number; b?: number; time: number }>
  ): MarketVolumeStats {
    const nowSec = Math.floor(Date.now() / 1000);
    const calcWindow = (days: number) => {
      const cutoff = nowSec - days * 86400;
      const slice = rows.filter((r) => typeof r?.time === "number" && r.time >= cutoff && r.v > 0);
      let volume = 0;
      let pv = 0;
      let buyVolume = 0;
      let sellVolume = 0;
      const hourly = new Map<number, typeof slice>();
      const priceList: Array<{ price: number; volume: number }> = [];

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
        const hrRows = hourly.get(hr)!;
        let askSum = 0;
        let askN = 0;
        let bidSum = 0;
        let bidN = 0;
        for (const x of hrRows) {
          if ((x.a || 0) > 0) { askSum += x.a!; askN++; }
          if ((x.b || 0) > 0) { bidSum += x.b!; bidN++; }
        }
        const avgAsk = askN ? askSum / askN : prevAsk;
        const avgBid = bidN ? bidSum / bidN : prevBid;
        for (const r of hrRows) {
          if ((avgAsk > 0 && r.p >= avgAsk) || (prevAsk > 0 && r.p >= prevAsk)) buyVolume += r.v;
          else if ((avgBid > 0 && r.p <= avgBid) || (prevBid > 0 && r.p <= prevBid)) sellVolume += r.v;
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
        maxPrice: priceList.length ? this.roundLegalPrice(priceList[priceList.length - 1].price, "up") : 0,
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
      maxPrice: maxP > 0 ? this.roundLegalPrice(maxP, "up") : 0,
    };
  }

  private getPriceStepAt(price: number): number {
    const p = Math.trunc(price);
    if (p < 100) return 1;
    const text = String(p);
    const digits = text.length;
    const lead = text[0];
    if (lead === "1" || lead === "2") return digits >= 4 ? 5 * Math.pow(10, digits - 4) : 1;
    if (lead === "3" || lead === "4") return digits >= 3 ? Math.pow(10, digits - 3) : 1;
    return digits >= 3 ? 2 * Math.pow(10, digits - 3) : 1;
  }

  roundLegalPrice(price: number, direction: "up" | "down"): number {
    if (!Number.isFinite(price) || price <= 0) return 0;
    const p = Math.trunc(price);
    if (p <= 1) return 1;
    const step = this.getPriceStepAt(p);
    const lower = p - (p % step);
    return direction === "up" && p > lower ? lower + step : Math.max(1, lower);
  }

  stepLegalPrice(price: number, deltaSteps: number): number {
    if (!Number.isFinite(price) || price <= 0) return 1;
    let cur = this.roundLegalPrice(price, deltaSteps >= 0 ? "up" : "down");
    const steps = Math.abs(Math.trunc(deltaSteps));
    const dir = deltaSteps >= 0 ? 1 : -1;
    for (let i = 0; i < steps; i++) {
      if (dir > 0) cur += this.getPriceStepAt(cur);
      else if (cur <= 1) { cur = 1; break; }
      else {
        const down = cur - 1;
        cur = Math.max(1, down - (down % this.getPriceStepAt(down)));
      }
    }
    return Math.max(1, cur);
  }

  onPriceUpdate(cb: () => void): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  private notify(): void {
    for (const cb of this.listeners) {
      try {
        cb();
      } catch (err) {
        console.error("[MWI Lite marketStore] listener error:", err);
      }
    }
  }
}

export const marketStore: MarketStore = new LiteMarketStore();
