import { isFastVisible } from "./dom-utils";
import { DOM_SCOPE, type DomScheduler, type PanelRoute } from "./types";

interface DomTask {
  id: string;
  routes?: PanelRoute[];
  scope: number;
  cb: (doc: Document, route: PanelRoute, dirty: number) => void;
}

const ROUTE_SELECTORS: ReadonlyArray<[PanelRoute, string | readonly string[]]> = [
  ["market", '[class*="MarketplacePanel_marketplacePanel"]'],
  ["labyrinth", '[class*="LabyrinthPanel_labyrinthPanel"]'],
  ["combat", '[class*="BattlePanel_"], [class*="CombatPanel_"], [class*="DungeonPanel_"]'],
  ["tasks", '[class*="TasksPanel_"]'],
  ["house", ['[class*="HousePanel_housePanel"]', '[class*="HousePanel_"]']],
  ["guild", '[class*="GuildPanel_guildPanel"]'],
  [
    "production",
    '[class*="GatheringProductionSkillPanel_"], [class*="SkillActionDetail_"], [class*="EnhancingPanel_"], [class*="AlchemyPanel_"]',
  ],
  ["calculator", "#mwi-lite-calculator-panel"],
];

const ROUTE_CLASS_RE = /Panel_|TabPanel_|hidden-route/;
const CHAT_SEL = '[class*="Chat_"], [class*="ChatHistory_"]';
const MODAL_SEL = '[class*="Modal_"], .MuiModal-root, [class*="QueuedActions_"]';
const HEADER_SEL = '[class*="Header_"], [class*="NavigationBar_"]';

function isPureLiteNode(node: Node | null): boolean {
  if (!node || node.nodeType !== Node.ELEMENT_NODE) return false;
  const el = node as Element;
  return el.hasAttribute("data-mwi-lite") || el.closest("[data-mwi-lite]") !== null;
}

function classText(el: Element | null): string {
  return el && typeof el.className === "string" ? el.className : "";
}

class SingleRafDomScheduler implements DomScheduler {
  private observer: MutationObserver | null = null;
  private tasks = new Map<string, DomTask>();
  private routeListeners = new Set<(route: PanelRoute, prevRoute: PanelRoute) => void>();
  private activeRoute: PanelRoute = "other";
  private activeRouteEl: HTMLElement | null = null;
  private rafId: number | null = null;
  private lastRunTs = 0;
  private cooldownTimer: number | null = null;
  private pendingDirty = 0;
  private readonly minIntervalMs = 100;

  private classifyTarget(node: Node | null): number {
    const el = node && node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node?.parentElement || null;
    if (!el || el === document.body || el === document.documentElement) return DOM_SCOPE.ALL;
    if (el.closest(CHAT_SEL)) return 0;
    if (this.activeRouteEl && this.activeRouteEl.contains(el)) return DOM_SCOPE.ROUTE;
    if (el.closest(".MuiTooltip-popper")) return DOM_SCOPE.TOOLTIP;
    if (el.closest(MODAL_SEL)) return DOM_SCOPE.MODAL;
    if (el.closest(HEADER_SEL)) return DOM_SCOPE.HEADER;
    return DOM_SCOPE.ALL;
  }

  start(): void {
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
              if (
                m.target === this.activeRouteEl ||
                (this.activeRouteEl && m.target.contains(this.activeRouteEl)) ||
                ROUTE_CLASS_RE.test(classText(m.target))
              ) {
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
                  const cls = classText(added as Element);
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
        attributeFilter: ["class", "hidden"],
      });

      this.pendingDirty = DOM_SCOPE.ALL;
      this.scheduleRun(true);
    };

    attach();
  }

  private findVisibleEl(selector: string | readonly string[]): HTMLElement | null {
    const selectors = typeof selector === "string" ? [selector] : selector;
    for (let s = 0; s < selectors.length; s++) {
      const els = document.querySelectorAll<HTMLElement>(selectors[s]);
      for (let i = 0; i < els.length; i++) {
        if (isFastVisible(els[i])) return els[i];
      }
    }
    return null;
  }

  detectRoute(): PanelRoute {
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

  getActiveRoute(): PanelRoute {
    return this.activeRoute;
  }

  getActiveRouteElement(): HTMLElement | null {
    if (this.activeRouteEl && this.activeRouteEl.isConnected) {
      return this.activeRouteEl;
    }
    return null;
  }

  registerDomHandler(
    id: string,
    routes: PanelRoute[] | undefined,
    cb: (doc: Document, route: PanelRoute, dirty?: number) => void,
    scope: number = DOM_SCOPE.ROUTE
  ): () => void {
    this.tasks.set(id, { id, routes, scope, cb });
    this.pendingDirty |= DOM_SCOPE.ALL;
    this.scheduleRun(true);
    return () => {
      this.tasks.delete(id);
    };
  }

  onRouteChange(cb: (route: PanelRoute, prevRoute: PanelRoute) => void): () => void {
    this.routeListeners.add(cb);
    return () => this.routeListeners.delete(cb);
  }

  scheduleRun(immediate = false): void {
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

  private queueRaf(): void {
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.flush();
    });
  }

  private flush(): void {
    if (!document.body) return;
    this.lastRunTs = performance.now();
    let dirty = this.pendingDirty || DOM_SCOPE.ALL;
    this.pendingDirty = 0;

    const prevRoute = this.activeRoute;
    const needRouteCheck =
      !this.activeRouteEl ||
      !this.activeRouteEl.isConnected ||
      (dirty & DOM_SCOPE.ALL) === DOM_SCOPE.ALL;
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
}

export const domScheduler: DomScheduler = new SingleRafDomScheduler();
