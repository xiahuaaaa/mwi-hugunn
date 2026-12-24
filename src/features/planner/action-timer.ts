import { createEl } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext } from "../../core/types";
import { estimateActionTiming, type ActionTimingEstimate } from "./action-time-math";
import { computeMaterialLimit, type MaterialLimitResult } from "./material-limit";

const HEADER_TIMER_ID = "mwi-lite-action-timer";
const QUEUE_TAG_CLASS = "mwi-lite-queue-time-tag";
const QUEUE_MENU_SEL = '[class*="QueuedActions_queuedActionsEditMenu"]';
const materialLimitCache = new Map<string, MaterialLimitResult>();

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0s";
  const s = Math.ceil(sec), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), rem = s % 60;
  if (d > 0) return `${d}d ${h}h ${m}m`;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(rem).padStart(2, "0")}s`;
  return `${rem}s`;
}

function formatFinishClock(secFromNow: number): string {
  if (!Number.isFinite(secFromNow) || secFromNow <= 0) return "";
  const now = new Date(), end = new Date(now.getTime() + secFromNow * 1000);
  const hhmm = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
  return end.getDate() !== now.getDate() || end.getMonth() !== now.getMonth() ? `${end.getMonth() + 1}/${end.getDate()} ${hhmm}` : hhmm;
}

function formatTimingTooltip(ctx: KernelContext, est: ActionTimingEstimate, limit?: MaterialLimitResult | null): string {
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

const durationText = (est: ActionTimingEstimate, sec: number) => `${est.materialLimited ? "~" : ""}${formatDuration(sec)}`;
const sortActions = (raw: readonly any[]) => (raw.length > 1 ? [...raw].sort((a, b) => (a.ordinal ?? 0) - (b.ordinal ?? 0)) : raw);

function buildActionEstimator(ctx: KernelContext, actions: readonly any[]) {
  const clientData = ctx.gameData.getClientData(), buffSources = ctx.gameData.getActionTypeBuffSources();
  const characterSkills = ctx.gameData.getCharacterSkills(), characterItems = ctx.gameData.getCharacterItems();
  const characterQuests = ctx.gameData.getCharacterQuests(), characterLoadouts = ctx.gameData.getCharacterLoadouts();
  const characterTalismans = ctx.gameData.getCharacterTalismans();
  const drinkSlotsMap = ctx.gameData.getActionTypeDrinkSlots(), currentActionLoadoutId = actions[0]?.characterLoadoutID ?? null;
  const nowMs = Date.now();

  const limitFor = (action: any, index: number): MaterialLimitResult | null => {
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

  const estimate = (action: any, index: number): ActionTimingEstimate => {
    const limit = limitFor(action, index);
    return estimateActionTiming({
      action, actionIndex: index, materialLimit: limit && !limit.isInfinite ? limit.max : null,
      currentActionLoadoutId, clientData, buffSources, characterSkills, characterItems, characterQuests, characterLoadouts, drinkSlotsMap, characterTalismans, nowMs,
    });
  };
  return { estimate, limitFor };
}

export function createActionTimerModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let unsubs: Array<() => void> = [];
  let intervalId: number | null = null;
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
    const nowSec = Math.floor(Date.now() / 1000);
    if (fromDom && !headerDirty && timerEl?.isConnected && nowSec === lastRenderSec) return;

    const actionNameEl = document.querySelector<HTMLElement>('div[class*="Header_actionName"]');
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
    const queuePart =
      actions.length > 1
        ? queueInf
          ? ` | ${ctx.i18n.t("队列", "Q")}: ∞`
          : ` | ${ctx.i18n.t("总计", "Total")}: ${queueMat ? "~" : ""}${formatDuration(queueTotal)}${totalClock ? ` (${totalClock})` : ""}`
        : "";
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
    const actionIndexById = new Map<number, number>();
    actions.forEach((a, idx) => { if (typeof a.id === "number") actionIndexById.set(a.id, idx); });

    const { estimate: estimateAt, limitFor } = buildActionEstimator(ctx, actions);
    const firstEst = estimateAt(actions[0], 0);
    let accSec = firstEst.totalSec, hasInf = firstEst.isInfinite;

    for (const row of menu.querySelectorAll('[class*="QueuedActions_action__"][data-action-id]')) {
      const idx = actionIndexById.get(Number(row.getAttribute("data-action-id")));
      if (idx === undefined) continue;
      const est = estimateAt(actions[idx], idx);
      if (idx > 0) {
        accSec += est.totalSec;
        if (est.isInfinite) hasInf = true;
      }
      let tag = row.querySelector<HTMLElement>(`.${QUEUE_TAG_CLASS}`);
      if (!tag) row.appendChild((tag = createEl("span", { className: QUEUE_TAG_CLASS, "data-mwi-lite": "1" })));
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
      if (intervalId !== null) { clearInterval(intervalId); intervalId = null; }
      return;
    }
    updateHeaderBar();
    updateQueuePopups();
    if (intervalId === null) intervalId = window.setInterval(() => { if (!document.hidden) updateHeaderBar(); }, 1000);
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
        ...["character_initialized", "actions_updated", "items_updated", "buffs_updated", "consumables_updated", "talismans_updated"].map((ev) => ctx!.gameData.on(ev, onMaterialsChanged)),
        ctx.gameData.on("action_completed", onActionCompleted),
        ...["skills_updated", "house_rooms_updated", "personal_buffs_updated", "quests_updated"].map((ev) => ctx!.gameData.on(ev, syncTimers)),
      ];
      document.addEventListener("visibilitychange", syncTimers);
      syncTimers();

      return () => {
        document.removeEventListener("visibilitychange", syncTimers);
        unsubs.forEach((u) => u());
        unsubs = [];
        unregStyle?.();
        unregStyle = null;
        if (intervalId !== null) { clearInterval(intervalId); intervalId = null; }
        materialLimitCache.clear();
        document.getElementById(HEADER_TIMER_ID)?.remove();
        document.querySelectorAll(`.${QUEUE_TAG_CLASS}`).forEach((el) => el.remove());
        ctx = null;
      };
    },

    onDom(_doc, _route, dirty) {
      if (!dirty || (dirty & DOM_SCOPE.HEADER)) updateHeaderBar(true);
      if (!dirty || (dirty & DOM_SCOPE.MODAL)) updateQueuePopups();
    },
  };
}
