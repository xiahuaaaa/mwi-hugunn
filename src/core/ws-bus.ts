import type { WsBus, WsHandler } from "./types";

declare const unsafeWindow: (Window & typeof globalThis) | undefined;

export function getPageWindow(): Window & typeof globalThis {
  try {
    if (typeof unsafeWindow !== "undefined" && unsafeWindow) return unsafeWindow;
  } catch {}
  return window;
}

const SKIP_DEDUP_TYPES = new Set([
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
  "loot_opened",
]);

const GAME_WS_RE = /(?:api(?:-test)?\.milkywayidle|milkywayidlecn)\.com\/ws/;
const FAST_TYPE_RE = /^\{\s*"type"\s*:\s*"([^"]+)"/;

class PassiveWsBus implements WsBus {
  private installed = false;
  private listeners = new Map<string, Set<WsHandler>>();
  private anyListeners = new Set<WsHandler>();
  private seenEvents = new WeakSet<MessageEvent>();
  private recentHashes = new Map<string, number>();
  private messageCount = 0;

  install(): void {
    if (this.installed) return;
    this.installed = true;
    const pageWin = getPageWindow();
    const bus = this;

    try {
      const wrapCtor = (OrigWS: typeof WebSocket | undefined) => {
        if (!OrigWS || (OrigWS as any).__mwiLiteWrapped) return OrigWS;
        if (!/\[native code\]/.test(Function.prototype.toString.call(OrigWS))) return OrigWS;
        class LiteWrappedWebSocket extends OrigWS {
          constructor(url: string | URL, protocols?: string | string[]) {
            super(url, protocols);
            bus.attachSocket(this);
          }
        }
        (LiteWrappedWebSocket as any).__mwiLiteWrapped = true;
        return LiteWrappedWebSocket;
      };
      let currentWS = wrapCtor(pageWin.WebSocket);
      const desc = Object.getOwnPropertyDescriptor(pageWin, "WebSocket");
      if (!desc || desc.configurable) {
        Object.defineProperty(pageWin, "WebSocket", {
          configurable: true,
          enumerable: true,
          get: () => currentWS,
          set: (nextWs: typeof WebSocket) => {
            currentWS = wrapCtor(nextWs);
          },
        });
      }
    } catch {}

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
            const target = (this as MessageEvent).currentTarget;
            if (target && bus.isGameSocket(target) && !bus.seenEvents.has(this)) {
              bus.seenEvents.add(this);
              bus.handleRawMessage(msg);
            }
            return msg;
          },
        });
      }
    } catch {}
  }

  private attachSocket(socket: WebSocket): void {
    if ((socket as any).__mwiLiteAttached) return;
    (socket as any).__mwiLiteAttached = true;
    socket.addEventListener("message", (ev: MessageEvent) => {
      if (!this.isGameSocket(socket) || this.seenEvents.has(ev)) return;
      this.seenEvents.add(ev);
      this.handleRawMessage(ev.data);
    });
  }

  private isGameSocket(socket: unknown): boolean {
    const url = (socket as WebSocket | null)?.url;
    return typeof url === "string" && GAME_WS_RE.test(url);
  }

  private handleRawMessage(raw: unknown): void {
    if (typeof raw !== "string" || raw.length < 2 || raw[0] !== "{") return;

    this.messageCount++;

    if (this.anyListeners.size === 0) {
      const m = FAST_TYPE_RE.exec(raw.slice(0, 96));
      if (m) {
        const fastSet = this.listeners.get(m[1]);
        if (!fastSet || fastSet.size === 0) return;
      }
    }

    let parsed: any;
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
          if (now - ts > 4000) this.recentHashes.delete(k);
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

  on(messageType: string, handler: WsHandler): () => void {
    let set = this.listeners.get(messageType);
    if (!set) {
      set = new Set();
      this.listeners.set(messageType, set);
    }
    set.add(handler);
    return () => {
      set!.delete(handler);
      if (set!.size === 0) this.listeners.delete(messageType);
    };
  }

  onAny(handler: WsHandler): () => void {
    this.anyListeners.add(handler);
    return () => this.anyListeners.delete(handler);
  }

  isInstalled(): boolean {
    return this.installed;
  }

  getMessageCount(): number {
    return this.messageCount;
  }
}

export const wsBus: WsBus = new PassiveWsBus();
