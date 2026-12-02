import { decompressFromUTF16 } from "../../core/lz-utf16";
import type { FeatureModule, KernelContext, PanelRoute } from "../../core/types";
import { createLabyrinthEngine, type LabyrinthEngineController } from "./labyrinth-engine";

const IDLE_TERMINATE_MS = 60_000;
let activeEngine: LabyrinthEngineController | null = null;

export const isLabyrinthWorkerActive = (): boolean => activeEngine?.isWorkerActive() ?? false;

export function createLabyrinthRateModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let idleTimer: number | null = null;

  const clearIdle = () => { if (idleTimer !== null) { clearTimeout(idleTimer); idleTimer = null; } };
  const activate = () => { clearIdle(); activeEngine?.start(); activeEngine?.refresh(); };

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
        getClientData: () => ctx?.gameData.getClientData() ?? null,
      });

      const onUnload = () => activeEngine?.terminateWorker("Page unload");
      window.addEventListener("beforeunload", onUnload);
      const unsubs = [
        ctx.wsBus.on("labyrinth_room_progress", (msg) => activeEngine?.onWsMessage(msg)),
        ctx.domScheduler.onRouteChange((nextRoute: PanelRoute) => {
          if (nextRoute === "labyrinth") activate();
          else if (idleTimer === null && activeEngine?.isWorkerActive()) {
            idleTimer = window.setTimeout(() => { idleTimer = null; activeEngine?.terminateWorker("Left Labyrinth for 60s"); }, IDLE_TERMINATE_MS);
          }
        }),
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

    onDom(_doc, route) { if (route === "labyrinth" && activeEngine) activate(); },
  };
}
