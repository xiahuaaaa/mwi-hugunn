// Credit: Labyrinth recommended-route & shroud UX adapted from mwi-muninn (xiahuaaaa), refactored for 1:1 human-click compliance.
import { createEl, escapeHtml } from "../../core/dom-utils";
import type { FeatureModule, KernelContext, PanelRoute } from "../../core/types";
import {
  computeCrateSkillBuffs, coordKey, DEFAULT_ROUTE_CONFIG, filterShroudPicks, MONSTER_KEYS,
  normalizeRouteConfig, parseLabyrinthPath, pickNextShroudTarget, shroudable, SKILL_KEYS, wantRoute,
  type Coord, type LabState, type Room, type RouteConfig,
} from "./labyrinth-route-engine";

const STORAGE_KEY = "labyrinth_helper_pref_v1";
const LEGACY_MUNINN_KEY = "mwi-muninn";
const PANEL_ID = "mwi-lite-lab-helper-panel";
const ENTRY_CLASS = "mwi-lite-lab-entry";
const ROUTE_BTN_CLASS = "mwi-lite-lab-route-btn";
const SHROUD_BAR_CLASS = "mwi-lite-lab-shroud-bar";
const GRID_SEL = '[class*="LabyrinthPanel_roomGrid"]';
const ATTR_ROUTE_STEP = "data-mwi-lab-step";
const ATTR_SHROUD_PICK = "data-mwi-lab-shroud";
const ACTION_TIMEOUT_MS = 2200;

interface HelperSettings { collapsed: boolean; migratedLegacy: boolean; cfg: RouteConfig; }
interface PendingAction { kind: "queue" | "shroud"; x: number; y: number; key: string; deadline: number; timerId: number; }

const ITEM_LABELS: Record<string, [string, string]> = {
  milking: ["挤奶", "Milking"], foraging: ["采摘", "Foraging"], woodcutting: ["伐木", "Woodcutting"],
  cheesesmithing: ["奶酪锻造", "Cheesesmithing"], crafting: ["制作", "Crafting"], tailoring: ["缝纫", "Tailoring"],
  cooking: ["烹饪", "Cooking"], brewing: ["冲泡", "Brewing"], alchemy: ["炼金", "Alchemy"], enhancing: ["强化", "Enhancing"],
  mimic: ["宝箱怪", "Mimic"], shadow_archer: ["暗影弓手", "Shadow Archer"], pyre_hunter: ["火焰猎手", "Pyre Hunter"],
  frost_sniper: ["霜冻狙击手", "Frost Sniper"], siren: ["海妖", "Siren"], salamander: ["火蜥蜴", "Salamander"],
  dryad: ["树精", "Dryad"], giant_scorpion: ["巨蝎", "Giant Scorpion"], giant_mantis: ["巨螳螂", "Giant Mantis"],
  cyclops: ["独眼巨人", "Cyclops"],
};

const MUNINN_ICON_PATHS =
  '<path fill="#070b16" d="M6 1h5v1H6zM5 2h1v1H5zM11 2h1v1H11zM4 3h1v1H4zM12 3h1v1H12zM4 4h1v1H4zM12 4h3v1H12zM3 5h1v1H3zM10 5h1v1H10zM15 5h1v1H15zM3 6h1v1H3zM10 6h1v1H10zM15 6h1v1H15zM2 7h1v1H2zM10 7h5v1H10zM2 8h1v1H2zM10 8h1v1H10zM1 9h1v1H1zM9 9h1v1H9zM1 10h1v1H1zM4 10h2v1H4zM8 10h1v1H8zM2 11h2v1H2zM6 11h3v1H6z"/><path fill="#121c3b" d="M9 5h1v1H9zM3 7h1v1H3zM3 8h2v1H3zM9 8h1v1H9zM2 9h3v1H2zM8 9h1v1H8zM2 10h2v1H2zM6 10h2v1H6z"/><path fill="#5b2a86" d="M8 3h1v1H8zM7 4h2v1H7zM10 4h1v1H10zM7 5h2v1H7zM5 6h2v1H5zM9 6h1v1H9zM5 7h3v1H5zM9 7h1v1H9zM6 8h3v1H6zM6 9h2v1H6z"/><path fill="#9b5de5" d="M6 2h4v1H6zM5 3h1v1H5zM5 4h1v1H5zM4 5h2v1H4zM4 6h1v1H4zM7 6h2v1H7zM4 7h1v1H4zM8 7h1v1H8zM5 8h1v1H5zM5 9h1v1H5z"/><path fill="#d8b4fe" d="M10 2h1v1H10zM6 3h2v1H6zM6 4h1v1H6zM6 5h1v1H6z"/><path fill="#f0abfc" d="M11 3h1v1H11zM9 4h1v1H9zM11 4h1v1H11z"/><path fill="#ffffff" d="M9 3h2v1H9z"/><path fill="#fde047" d="M2 0h1v1H2zM11 5h4v1H11zM14 11h1v1H14z"/><path fill="#f59e0b" d="M11 6h2v1H11zM5 12h1v1H5zM8 12h1v1H8zM4 13h2v1H4zM8 13h2v1H8z"/><path fill="#b45309" d="M13 6h2v1H13z"/>';

const muninnIconSvg = (size: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" shape-rendering="crispEdges" aria-hidden="true" style="display:inline-block;flex:0 0 auto;image-rendering:pixelated"><g transform="matrix(-1 0 0 1 16 0)">${MUNINN_ICON_PATHS}</g></svg>`;

const BTN_SEC = `[class*="LabyrinthPanel_buttonsSection"]:has(> .${ROUTE_BTN_CLASS})`;
const LAB_HELPER_STYLES = `
  [class*="LabyrinthPanel_gridContainer"], [class*="LabyrinthPanel_labyrinthTab"] { position: relative; }
  .${ENTRY_CLASS} { position: absolute; left: 6px; top: 6px; z-index: 5; width: 30px; height: 30px; margin: 0; padding: 0; user-select: none; }
  #${PANEL_ID} { position: fixed; top: 0; left: 0; z-index: 9500; width: 240px; padding: 8px; font-size: 12px; line-height: 1.4; }
  #${PANEL_ID} * { box-sizing: border-box; }
  #${PANEL_ID} .mwi-lh-head { display: flex; align-items: center; gap: 6px; color: var(--mwi-px-gold); padding-bottom: 4px; border-bottom: 1px solid var(--mwi-px-border-inner); }
  #${PANEL_ID} .mwi-lh-head b { flex: 1; font-size: 12px; }
  #${PANEL_ID} .mwi-lh-close { padding: 2px 6px; font-size: 12px; line-height: 1; }
  #${PANEL_ID} .mwi-lh-sub { color: var(--mwi-px-sub); margin-top: 6px; font-weight: 700; }
  #${PANEL_ID} .mwi-lh-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2px 6px; margin: 3px 0 4px; }
  #${PANEL_ID} .mwi-lh-grid label { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
  #${PANEL_ID} .mwi-lh-status { margin-top: 6px; min-height: 16px; color: var(--mwi-px-green-soft); word-break: break-word; font-size: 11px; }
  .${ROUTE_BTN_CLASS} { margin-top: 6px; height: 28px; padding: 0 12px; font-size: 12px; }
  ${BTN_SEC} { display: grid !important; grid-template-columns: auto auto; column-gap: 6px; row-gap: 4px; align-items: start; }
  ${BTN_SEC} > [class*="LabyrinthPanel_label"] { grid-column: 1 / -1; justify-self: center; }
  ${BTN_SEC} > .${ROUTE_BTN_CLASS} { grid-column: 1; grid-row: 2; margin-top: 4px; width: fit-content; justify-self: end; height: 30px; align-self: start; }
  ${BTN_SEC} > [class*="LabyrinthPanel_buttonsGrid"] { grid-column: 2; grid-row: 2; }
  .${SHROUD_BAR_CLASS} { display: inline-flex; flex-wrap: nowrap; align-items: center; align-self: flex-end; gap: 4px; margin: 0 0 0 6px; }
  .${SHROUD_BAR_CLASS} .mwi-lh-sbtn { height: 24px; padding: 0 8px; font-size: 11.5px; }
  .${SHROUD_BAR_CLASS} .mwi-lh-sbtn-sub { border-color: #64748b; background: linear-gradient(180deg, #27324a 0%, #1a2235 100%); color: #cbd5e1; }
  [${ATTR_ROUTE_STEP}], [${ATTR_SHROUD_PICK}] { position: relative; }
  [${ATTR_ROUTE_STEP}="1"] { outline: 2px solid #38bdf8; outline-offset: -2px; }
  [${ATTR_ROUTE_STEP}]::before { content: attr(${ATTR_ROUTE_STEP}); position: absolute; left: 1px; bottom: 1px; z-index: 4; padding: 0 3px; font: 700 10px/1.2 var(--mwi-px-mono); color: #e0f2fe; background: rgba(14, 116, 144, 0.92); border: 1px solid #38bdf8; pointer-events: none; }
  [${ATTR_ROUTE_STEP}="1"]::before { color: #082f49; background: #38bdf8; }
  [${ATTR_SHROUD_PICK}] { outline: 2px solid var(--mwi-px-gold); outline-offset: -2px; }
  [${ATTR_SHROUD_PICK}]::after { content: attr(${ATTR_SHROUD_PICK}); position: absolute; left: 1px; bottom: 1px; z-index: 5; padding: 0 3px; font: 700 10.5px/1.2 var(--mwi-px-mono); color: #111827; background: var(--mwi-px-gold); pointer-events: none; }
`;

function loadSettings(ctx: KernelContext): HelperSettings {
  const saved = ctx.storage.get<Partial<HelperSettings> | null>(STORAGE_KEY, null);
  if (saved && typeof saved === "object" && saved.cfg) {
    return { collapsed: typeof saved.collapsed === "boolean" ? saved.collapsed : true, migratedLegacy: Boolean(saved.migratedLegacy), cfg: normalizeRouteConfig(saved.cfg) };
  }
  let cfg: RouteConfig = { ...DEFAULT_ROUTE_CONFIG, wantSkills: [...DEFAULT_ROUTE_CONFIG.wantSkills], wantMonsters: [...DEFAULT_ROUTE_CONFIG.wantMonsters] };
  let collapsed = true, migrated = false;
  try {
    const parsed = JSON.parse(localStorage.getItem(LEGACY_MUNINN_KEY) || "null");
    if (parsed && typeof parsed === "object") {
      if (parsed.cfg) cfg = normalizeRouteConfig(parsed.cfg);
      if (typeof parsed.collapsed === "boolean") collapsed = parsed.collapsed;
      migrated = true;
    }
  } catch { /* ignore malformed legacy storage */ }
  const next: HelperSettings = { collapsed, migratedLegacy: migrated, cfg };
  ctx.storage.set(STORAGE_KEY, next);
  return next;
}

const serializeMap = (rec?: Readonly<Record<string, number>>) =>
  rec ? Object.entries(rec).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}:${v}`).join(",") : "";

const isShroudArmed = (btn: HTMLButtonElement | null) => {
  const txt = (btn?.textContent || "").trim();
  return txt === "X" || txt === "×" || /取消|Cancel/i.test(txt);
};

function describeRoom(ctx: KernelContext, room: Room | null | undefined, c: Coord): string {
  const coord = `(${c.x},${c.y})`;
  if (!room) return `${coord} ${ctx.i18n.t("未探索", "Hidden")}`;
  if (room.roomType === "/labyrinth_room_types/treasure") return `${coord} ${ctx.i18n.t("宝藏", "Treasure")}`;
  const isSkill = room.roomType === "/labyrinth_room_types/skilling" && room.skillHrid;
  const hrid = isSkill ? room.skillHrid : room.roomType === "/labyrinth_room_types/combat" ? room.monsterHrid : null;
  if (!hrid) return coord;
  const pair = ITEM_LABELS[hrid.slice(hrid.lastIndexOf("/") + 1)];
  const name = pair ? ctx.i18n.t(pair[0], pair[1]) : isSkill ? ctx.i18n.getSkillName(hrid) : ctx.i18n.getMonsterName(hrid);
  return `${coord} ${name}${room.recommendedLevel ? ` Lv.${room.recommendedLevel}` : ""}`;
}

export function createLabyrinthHelperModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let settings: HelperSettings | null = null;
  let destroyed = false;

  let currentFloor = 0;
  const blocked = new Set<string>(), noShroud = new Set<string>();
  let pending: PendingAction | null = null;
  let pickingShrouds = false, shroudPicks: Coord[] = [], shroudSkipped = 0;
  let stopPickListener: (() => void) | null = null, bypassPickSwallow = false, shroudArmRaf = 0;
  let routeCache = { sig: "", route: [] as Coord[] }, statusText = "", lastShroudSig = "";

  let entryBtn: HTMLButtonElement | null = null, panelEl: HTMLElement | null = null;
  let statusEl: HTMLElement | null = null, routeBtn: HTMLButtonElement | null = null, shroudBar: HTMLElement | null = null;

  const t = (zh: string, en: string) => ctx!.i18n.t(zh, en);
  const labRoot = (): ParentNode => ctx?.domScheduler.getActiveRouteElement() || document;
  const cellOf = (x: number, y: number) => labRoot().querySelector<HTMLElement>(`${GRID_SEL} [data-room-x="${x}"][data-room-y="${y}"]`);
  const findShroudButton = (): HTMLButtonElement | null => {
    for (const box of labRoot().querySelectorAll('[class*="LabyrinthPanel_supplyWithButton"]')) {
      if ((box.querySelector("use")?.getAttribute("href") || "").includes("shroud")) return box.querySelector<HTMLButtonElement>("button");
    }
    return null;
  };

  const saveSettings = () => { if (ctx && settings) ctx.storage.set(STORAGE_KEY, settings); };
  const clearMapMarks = (attr: string) => document.querySelectorAll<HTMLElement>(`[${attr}]`).forEach((el) => el.removeAttribute(attr));

  const clearPending = () => {
    if (pending) { window.clearTimeout(pending.timerId); pending = null; }
    if (shroudArmRaf) { window.cancelAnimationFrame(shroudArmRaf); shroudArmRaf = 0; }
  };

  const stopPicking = () => {
    pickingShrouds = false; shroudPicks = []; shroudSkipped = 0;
    stopPickListener?.(); stopPickListener = null;
    clearMapMarks(ATTR_SHROUD_PICK);
  };

  const setStatus = (text: string) => {
    statusText = text;
    if (statusEl && statusEl.textContent !== text) statusEl.textContent = text;
    if (entryBtn && ctx) {
      const next = `${t("迷宫助手", "Labyrinth Helper")}${text ? ` · ${text}` : ""}`;
      if (entryBtn.title !== next) entryBtn.title = next;
    }
  };

  const getLabState = (): LabState | null => {
    if (!ctx) return null;
    const lab = ctx.gameData.getLabyrinthData();
    if (!lab?.isActive || !Array.isArray(lab.roomData) || !lab.roomData.length) return null;
    const meta = ctx.gameData.getLabyrinthMeta();
    const skillLevels: Record<string, number> = {};
    for (const sk of ctx.gameData.getCharacterSkills()) if (sk?.skillHrid) skillLevels[sk.skillHrid] = Number(sk.level) || 1;
    return {
      floor: lab.currentFloor || 1, rooms: lab.roomData, path: parseLabyrinthPath(lab.pathData),
      shroud: lab.shroudCount || 0, pathCap: meta.pathCap, maxAttempts: meta.maxAttempts,
      skipThresholds: meta.skipThresholds, skillLevels: Object.keys(skillLevels).length ? skillLevels : undefined,
      crateBuffs: computeCrateSkillBuffs(lab.teaCrateItemHrid, lab.coffeeCrateItemHrid, ctx.gameData.getClientData()?.labyrinthCrateDetailMap),
      blocked, noShroud,
    };
  };

  const syncFloor = (labState: LabState | null) => {
    const floor = labState?.floor || 0;
    if (floor !== currentFloor) {
      currentFloor = floor; blocked.clear(); noShroud.clear();
      clearPending(); stopPicking(); routeCache = { sig: "", route: [] };
    }
  };

  const collectEffectiveBlocked = (labState: LabState): ReadonlySet<string> => {
    if (!labRoot().querySelector(GRID_SEL)) return blocked;
    const rooms = labState.rooms, n = rooms.length, pathFull = labState.path.length >= labState.pathCap;
    const isCleared = (x: number, y: number) => Boolean(rooms[y]?.[x]?.isCleared);
    const queued = new Set(labState.path.map((c) => coordKey(c.x, c.y)));
    let merged: Set<string> | null = null;
    const add = (k: string) => { (merged ??= new Set(blocked)).add(k); };
    for (let y = 0; y < n; y++) {
      const row = rooms[y];
      if (!row) continue;
      for (let x = 0; x < n; x++) {
        const room = row[x], k = coordKey(x, y);
        if (!room || room.isCleared || blocked.has(k) || queued.has(k)) continue;
        const el = cellOf(x, y);
        if (!el) continue;
        if (/LabyrinthPanel_fogRoom/.test(el.className) || el.querySelector('[class*="LabyrinthPanel_roomLevelWarning"]')) add(k);
        else if (!pathFull && (isCleared(x + 1, y) || isCleared(x - 1, y) || isCleared(x, y + 1) || isCleared(x, y - 1)) && !/LabyrinthPanel_interaction/.test(el.className)) add(k);
      }
    }
    return merged || blocked;
  };

  const getSuggestedRoute = (labState: LabState | null): Coord[] => {
    if (!labState || !settings || !ctx) return [];
    const meta = ctx.gameData.getLabyrinthMeta(), effBlocked = collectEffectiveBlocked(labState);
    const roomsSig = labState.rooms.map((row) =>
      row ? row.map((r) => (!r || (!r.isCleared && !r.roomType)) ? "." : r.isCleared ? "C" : `${r.roomType?.[22] || "?"}:${r.skillHrid || r.monsterHrid || ""}:${r.recommendedLevel || 0}:${r.failCount || 0}`).join(",") : "-"
    ).join(",");
    const sig = [
      meta.rev, labState.floor, labState.path.map((c) => coordKey(c.x, c.y)).join(";"), labState.pathCap, labState.maxAttempts,
      serializeMap(meta.skipThresholds), serializeMap(labState.skillLevels), serializeMap(labState.crateBuffs),
      roomsSig, Array.from(effBlocked).sort().join(";"), settings.cfg.wantSkills.join(","), settings.cfg.wantMonsters.join(","),
    ].join("|");
    if (sig !== routeCache.sig) routeCache = { sig, route: wantRoute({ ...labState, blocked: effBlocked }, settings.cfg) };
    return routeCache.route;
  };

  const settlePending = (labState: LabState | null): boolean => {
    if (!pending || !labState) return false;
    const p = pending, cleared = Boolean(labState.rooms[p.y]?.[p.x]?.isCleared);
    if (p.kind === "queue" ? cleared || labState.path.some((c) => c.x === p.x && c.y === p.y) : cleared) {
      clearPending();
      if (p.kind === "shroud") {
        shroudPicks = filterShroudPicks(shroudPicks, labState.rooms, noShroud).remaining;
        if (!shroudPicks.length) {
          const skip = shroudSkipped ? t(`（跳过 ${shroudSkipped} 个）`, ` (${shroudSkipped} skipped)`) : "";
          setStatus(t(`斗篷使用完成${skip}`, `Shrouds complete${skip}`));
          stopPicking();
        } else setStatus(t(`已罩住 (${p.x},${p.y})，剩 ${shroudPicks.length} 个`, `Shrouded (${p.x},${p.y}), ${shroudPicks.length} left`));
      } else setStatus(t(`已排入 (${p.x},${p.y})`, `Queued (${p.x},${p.y})`));
      return true;
    }
    if (Date.now() < p.deadline) return false;
    clearPending();
    if (p.kind === "queue") {
      blocked.add(p.key); routeCache.sig = "";
      setStatus(t(`(${p.x},${p.y}) 未响应，已跳过并重选`, `(${p.x},${p.y}) timed out, skipped`));
    } else {
      noShroud.add(p.key); shroudSkipped++;
      shroudPicks = shroudPicks.filter((c) => coordKey(c.x, c.y) !== p.key);
      const sb = findShroudButton();
      if (isShroudArmed(sb)) sb?.click();
      if (!shroudPicks.length) stopPicking();
      setStatus(t(`(${p.x},${p.y}) 游戏未接受斗篷，已跳过`, `(${p.x},${p.y}) rejected shroud, skipped`));
    }
    return true;
  };

  const armPendingTimeout = (kind: PendingAction["kind"], c: Coord) => {
    clearPending();
    const timerId = window.setTimeout(() => { if (!destroyed && settlePending(getLabState())) refreshUi(); }, ACTION_TIMEOUT_MS + 40);
    pending = { kind, x: c.x, y: c.y, key: coordKey(c.x, c.y), deadline: Date.now() + ACTION_TIMEOUT_MS, timerId };
  };

  /** Trigger a single labyrinth room queue toggle via DOM PointerEvents (1:1 click, read-only WS). */
  const triggerCellQueue = (x: number, y: number): "ok" | "refused" | "missing" => {
    const el = cellOf(x, y);
    if (!el) return "missing";
    if (!/LabyrinthPanel_interaction/.test(el.className)) return "refused";
    if (!/LabyrinthPanel_interactionClickable/.test(el.className)) return "missing";
    const r = el.getBoundingClientRect();
    const opts: PointerEventInit = { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: "mouse", isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    el.dispatchEvent(new PointerEvent("pointerdown", { ...opts, buttons: 1 }));
    window.requestAnimationFrame(() => (cellOf(x, y) || el).dispatchEvent(new PointerEvent("pointerup", { ...opts, buttons: 0 })));
    return "ok";
  };

  const handleQueueNextClick = () => {
    if (!ctx || destroyed || pending) return;
    const labState = getLabState();
    syncFloor(labState);
    if (!labState) { setStatus(t("未进入迷宫", "No active labyrinth")); refreshUi(); return; }

    for (let guard = 0; guard < 12; guard++) {
      const route = getSuggestedRoute(labState);
      if (!route.length) {
        setStatus(labState.path.length >= labState.pathCap ? t("路径已满", "Path full") : t("无推荐目标房间", "No wanted rooms reachable"));
        break;
      }
      const next = route[0], res = triggerCellQueue(next.x, next.y);
      if (res === "refused") { blocked.add(coordKey(next.x, next.y)); routeCache.sig = ""; continue; }
      if (res === "missing") { setStatus(t(`无法点击 (${next.x},${next.y})`, `Room (${next.x},${next.y}) not clickable`)); break; }
      armPendingTimeout("queue", next);
      setStatus(t(`排队 (${next.x},${next.y})…`, `Queueing (${next.x},${next.y})…`));
      break;
    }
    refreshUi();
  };

  const togglePickRoom = (x: number, y: number) => {
    const labState = ctx ? getLabState() : null;
    if (!ctx || !labState) return;
    const idx = shroudPicks.findIndex((c) => c.x === x && c.y === y);
    if (idx >= 0) shroudPicks.splice(idx, 1);
    else {
      if (!shroudable(labState.rooms[y]?.[x])) return;
      if (shroudPicks.length >= labState.shroud) { setStatus(t(`最多选择 ${labState.shroud} 个房间（受斗篷数限制）`, `Max ${labState.shroud} rooms (shroud limit)`)); refreshUi(); return; }
      shroudPicks.push({ x, y });
    }
    setStatus(shroudPicks.length
      ? t(`已选 ${shroudPicks.length} 个斗篷目标，点击下方按钮逐个使用`, `${shroudPicks.length} picked; click button to use 1 by 1`)
      : t("点击地图房间选择斗篷目标", "Click map rooms to pick shroud targets"));
    refreshUi();
  };

  const startPickingShrouds = () => {
    if (!ctx || destroyed) return;
    const labState = getLabState();
    syncFloor(labState);
    if (!labState || labState.shroud <= 0) { setStatus(t("没有可用斗篷", "No shrouds owned")); refreshUi(); return; }
    pickingShrouds = true; shroudPicks = []; shroudSkipped = 0; noShroud.clear(); stopPickListener?.();

    const swallow = (ev: Event) => {
      if (bypassPickSwallow || !pickingShrouds) return;
      const cell = ev.target instanceof Element ? ev.target.closest<HTMLElement>(`${GRID_SEL} [data-room-x][data-room-y]`) : null;
      if (!cell) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      if (ev.type === "pointerdown") togglePickRoom(Number(cell.dataset.roomX), Number(cell.dataset.roomY));
    };
    const evTypes = ["pointerdown", "mousedown", "click"] as const;
    evTypes.forEach((ev) => window.addEventListener(ev, swallow, true));
    stopPickListener = () => evTypes.forEach((ev) => window.removeEventListener(ev, swallow, true));
    setStatus(t("点击地图房间选择斗篷目标", "Click map rooms to pick shroud targets"));
    refreshUi();
  };

  const handleUseNextShroudClick = () => {
    if (!ctx || destroyed || pending) return;
    const labState = getLabState();
    syncFloor(labState);
    if (!labState) return;

    const filtered = filterShroudPicks(shroudPicks, labState.rooms, noShroud);
    shroudPicks = filtered.remaining; shroudSkipped += filtered.skippedCount;
    if (!shroudPicks.length || labState.shroud <= 0) {
      setStatus(!shroudPicks.length ? t("没有待使用的斗篷目标", "No shroud targets left") : t("斗篷不足", "Out of shrouds"));
      stopPicking(); refreshUi(); return;
    }

    const target = pickNextShroudTarget(shroudPicks, labState.rooms);
    const shroudBtn = target ? findShroudButton() : null;
    if (!target || !shroudBtn || shroudBtn.disabled || !cellOf(target.x, target.y)) {
      setStatus(t("未找到原生斗篷按钮或目标房间", "Shroud button or target cell unavailable")); refreshUi(); return;
    }

    armPendingTimeout("shroud", target);
    setStatus(t(`使用斗篷 (${target.x},${target.y})…`, `Shrouding (${target.x},${target.y})…`));
    refreshUi();

    const clickTargetCell = () => {
      const cell = cellOf(target.x, target.y);
      if (!cell) return;
      bypassPickSwallow = true;
      try { cell.click(); } finally { bypassPickSwallow = false; }
    };
    if (isShroudArmed(shroudBtn)) { clickTargetCell(); return; }

    shroudBtn.click();
    let frames = 0;
    const waitArmed = () => {
      shroudArmRaf = 0;
      if (destroyed || pending?.kind !== "shroud") return;
      if (isShroudArmed(findShroudButton()) || ++frames >= 10) { clickTargetCell(); return; }
      shroudArmRaf = window.requestAnimationFrame(waitArmed);
    };
    shroudArmRaf = window.requestAnimationFrame(waitArmed);
  };

  const positionPanel = () => {
    if (!panelEl || !entryBtn || !settings) return;
    const visible = !settings.collapsed && entryBtn.isConnected;
    const display = visible ? "block" : "none";
    if (panelEl.style.display !== display) panelEl.style.display = display;
    if (!visible) return;
    const er = entryBtn.getBoundingClientRect(), pr = panelEl.getBoundingClientRect();
    const left = Math.min(Math.max(4, er.left), Math.max(4, window.innerWidth - pr.width - 4));
    let top = er.bottom + 6;
    if (top + pr.height > window.innerHeight - 4) top = er.top - pr.height - 6;
    panelEl.style.left = `${Math.round(left)}px`;
    panelEl.style.top = `${Math.round(Math.min(Math.max(4, top), Math.max(4, window.innerHeight - pr.height - 4)))}px`;
  };

  const ensurePanelAndEntry = () => {
    if (!ctx || !settings) return;
    const root = labRoot();
    const host =
      root.querySelector<HTMLElement>('[class*="LabyrinthPanel_gridContainer"]') ||
      root.querySelector<HTMLElement>('[class*="LabyrinthPanel_labyrinthTab"]');
    if (!host) { entryBtn?.remove(); if (panelEl) panelEl.style.display = "none"; return; }

    if (!entryBtn) {
      entryBtn = createEl("button", {
        type: "button", className: `mwi-px-btn ${ENTRY_CLASS}`, "data-mwi-lite": "1",
        "aria-label": "Labyrinth Route Preferences", innerHTML: muninnIconSvg(20),
        onClick: (e: Event) => { e.preventDefault(); e.stopPropagation(); if (settings) { settings.collapsed = !settings.collapsed; saveSettings(); positionPanel(); } },
      });
    }
    if (entryBtn.parentElement !== host) host.prepend(entryBtn);

    if (!panelEl) {
      const checks = (keys: readonly string[], sel: readonly string[], group: "wantSkills" | "wantMonsters") =>
        keys.map((k) => `<label><input type="checkbox" data-group="${group}" value="${k}"${sel.includes(k) ? " checked" : ""}><span>${ITEM_LABELS[k] ? t(ITEM_LABELS[k][0], ITEM_LABELS[k][1]) : k}</span></label>`).join("");
      panelEl = createEl("div", {
        id: PANEL_ID, className: "mwi-px-panel", "data-mwi-lite": "1", style: "display:none",
        innerHTML: `<div class="mwi-lh-head"><b>${t("迷宫推荐路线偏好", "Labyrinth Route Prefs")}</b><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-lh-close" data-act="close" aria-label="Close">×</button></div>
          <div class="mwi-lh-sub">${t("要做的生活房", "Wanted Skilling Rooms")}</div>
          <div class="mwi-lh-grid">${checks(SKILL_KEYS, settings.cfg.wantSkills, "wantSkills")}</div>
          <div class="mwi-lh-sub">${t("要打的怪物", "Wanted Monsters")}</div>
          <div class="mwi-lh-grid">${checks(MONSTER_KEYS, settings.cfg.wantMonsters, "wantMonsters")}</div>
          <div class="mwi-lh-status"></div>`,
        onClick: (e: Event) => {
          if (e.target instanceof Element && e.target.closest<HTMLElement>("[data-act]")?.dataset.act === "close" && settings) {
            settings.collapsed = true; saveSettings(); positionPanel();
          }
        },
        onChange: (e: Event) => {
          const input = e.target instanceof HTMLInputElement ? e.target : null;
          const group = input?.dataset.group as "wantSkills" | "wantMonsters" | undefined;
          if (!input || !settings || (group !== "wantSkills" && group !== "wantMonsters")) return;
          const next = new Set(settings.cfg[group]);
          if (input.checked) next.add(input.value); else next.delete(input.value);
          settings.cfg[group] = Array.from(next);
          saveSettings(); routeCache.sig = ""; refreshUi();
        },
      });
      document.body.appendChild(panelEl);
      statusEl = panelEl.querySelector<HTMLElement>(".mwi-lh-status");
      if (statusEl) statusEl.textContent = statusText;
    }
    positionPanel();
  };

  const syncRouteButton = (labState: LabState | null, route: Coord[]) => {
    if (!ctx) return;
    const host = labRoot().querySelector<HTMLElement>('[class*="LabyrinthPanel_buttonsSection"]');
    if (!host || !labState) { routeBtn?.remove(); routeBtn = null; return; }
    if (!routeBtn) {
      routeBtn = createEl("button", {
        type: "button", className: `mwi-px-btn ${ROUTE_BTN_CLASS}`, "data-mwi-lite": "1",
        onClick: (e: Event) => { e.preventDefault(); e.stopPropagation(); handleQueueNextClick(); },
      });
    }
    const grid = host.querySelector<HTMLElement>(':scope > [class*="LabyrinthPanel_buttonsGrid"]');
    if (grid) { if (routeBtn.nextElementSibling !== grid) grid.before(routeBtn); }
    else if (routeBtn.parentElement !== host) host.appendChild(routeBtn);

    const busy = pending !== null, count = route.length, ready = count > 0 && !busy;
    const label = pending?.kind === "queue" ? t(`排队中… (${count})`, `Queueing… (${count})`)
      : count > 0 ? t(`排入下一个 (${count})`, `Queue Next (${count})`)
      : labState.path.length >= labState.pathCap ? t("路径已满", "Path Full")
      : t("排入推荐路线", "Queue Next");
    const title = count > 0
      ? t(`点击排入下一格：${describeRoom(ctx, labState.rooms[route[0].y]?.[route[0].x], route[0])}（每次点击排 1 格）`, `Click to queue next: ${describeRoom(ctx, labState.rooms[route[0].y]?.[route[0].x], route[0])} (1 click = 1 room)`)
      : t("当前没有可排入的推荐目标房间", "No reachable wanted rooms to queue");

    if (routeBtn.textContent !== label) routeBtn.textContent = label;
    if (routeBtn.title !== title) routeBtn.title = title;
    routeBtn.disabled = busy || count === 0;
    routeBtn.classList.toggle("mwi-px-btn-green", ready);
    routeBtn.dataset.ready = ready ? "1" : "0";
  };

  const syncShroudBar = (labState: LabState | null) => {
    if (!ctx) return;
    const supplyHost = labRoot().querySelector<HTMLElement>('[class*="LabyrinthPanel_supplyWithButton"]')?.parentElement ?? null;
    if (!supplyHost || !labState) { shroudBar?.remove(); shroudBar = null; lastShroudSig = ""; return; }
    if (pickingShrouds) shroudPicks = filterShroudPicks(shroudPicks, labState.rooms, noShroud).remaining.slice(0, labState.shroud);

    if (!shroudBar) {
      shroudBar = createEl("div", {
        className: SHROUD_BAR_CLASS, "data-mwi-lite": "1",
        onClick: (e: Event) => {
          const btn = e.target instanceof Element ? e.target.closest<HTMLButtonElement>("button[data-act]") : null;
          if (!btn || btn.disabled) return;
          e.preventDefault(); e.stopPropagation();
          if (btn.dataset.act === "pick") startPickingShrouds();
          else if (btn.dataset.act === "use-next") handleUseNextShroudClick();
          else if (btn.dataset.act === "cancel") {
            const sb = findShroudButton();
            if (isShroudArmed(sb)) sb?.click();
            stopPicking(); setStatus(t("已取消斗篷选房", "Shroud picking cancelled")); refreshUi();
          }
        },
      });
    }
    if (shroudBar.parentElement !== supplyHost || shroudBar.nextElementSibling !== null) supplyHost.appendChild(shroudBar);

    const busy = pending !== null, picked = shroudPicks.length;
    const nextShroud = pickingShrouds ? pickNextShroudTarget(shroudPicks, labState.rooms) : null;
    const nextHint = nextShroud ? describeRoom(ctx, labState.rooms[nextShroud.y]?.[nextShroud.x], nextShroud) : "";
    const sig = `${pickingShrouds ? 1 : 0}|${picked}|${labState.shroud}|${busy ? 1 : 0}|${pending?.kind === "shroud" ? 1 : 0}|${nextHint}|${ctx.i18n.getLang()}`;
    if (sig === lastShroudSig) return;
    lastShroudSig = sig;

    if (!pickingShrouds) {
      shroudBar.innerHTML = `<button type="button" class="mwi-px-btn mwi-lh-sbtn" data-act="pick"${labState.shroud <= 0 || busy ? " disabled" : ""}>${t("批量使用斗篷", "Batch Shroud")}</button>`;
    } else {
      const ready = picked > 0 && labState.shroud > 0 && !busy;
      const useLabel = pending?.kind === "shroud" ? t(`使用中… (${picked})`, `Using… (${picked})`) : t(`使用下一个 (${picked})`, `Use Next (${picked})`);
      const tip = t(`点地图选房 (≤${labState.shroud})`, `Pick rooms (≤${labState.shroud})`);
      const useTitle = nextHint ? t(`点击对 ${nextHint} 使用 1 个斗篷（1 点击 = 1 个）· ${tip}`, `Click to shroud ${nextHint} (1 click = 1 shroud) · ${tip}`) : tip;
      shroudBar.innerHTML = `<button type="button" class="mwi-px-btn mwi-lh-sbtn${ready ? " mwi-px-btn-gold" : ""}"${ready ? ' data-ready="1"' : ""} data-act="use-next" title="${escapeHtml(useTitle)}"${ready ? "" : " disabled"}>${escapeHtml(useLabel)}</button><button type="button" class="mwi-px-btn mwi-lh-sbtn mwi-lh-sbtn-sub" data-act="cancel">${escapeHtml(t("取消", "Cancel"))}</button>`;
    }
  };

  const syncAttrMarks = (attr: string, coords: readonly Coord[]) => {
    const want = new Map<HTMLElement, string>();
    coords.forEach((c, idx) => { const cell = cellOf(c.x, c.y); if (cell) want.set(cell, String(idx + 1)); });
    document.querySelectorAll<HTMLElement>(`[${attr}]`).forEach((el) => { if (!want.has(el)) el.removeAttribute(attr); });
    for (const [el, label] of want) if (el.getAttribute(attr) !== label) el.setAttribute(attr, label);
  };

  const refreshUi = () => {
    if (!ctx || destroyed || ctx.domScheduler.getActiveRoute() !== "labyrinth") return;
    ensurePanelAndEntry();
    const labState = getLabState();
    syncFloor(labState);
    settlePending(labState);
    const route = getSuggestedRoute(labState);
    syncRouteButton(labState, route);
    syncShroudBar(labState);
    if (!labState || !labRoot().querySelector(GRID_SEL)) { clearMapMarks(ATTR_ROUTE_STEP); clearMapMarks(ATTR_SHROUD_PICK); }
    else if (pickingShrouds && shroudPicks.length) { syncAttrMarks(ATTR_SHROUD_PICK, shroudPicks); clearMapMarks(ATTR_ROUTE_STEP); }
    else { clearMapMarks(ATTR_SHROUD_PICK); syncAttrMarks(ATTR_ROUTE_STEP, route); }
  };

  return {
    id: "combat-labyrinth-helper",
    nameZh: "迷宫推荐路线与斗篷助手",
    nameEn: "Labyrinth Route & Shroud Helper",
    descriptionZh: "在迷宫面板提供推荐路线「排入下一个」(1:1 点击)与「批量使用斗篷」(选房后逐个使用)，原位复用且纯只读总线驱动",
    descriptionEn: "1:1 Queue Next for recommended labyrinth routes and 1:1 batch shroud targeting, reusing original Muninn placements",
    category: "combat",
    defaultEnabled: true,
    routes: ["labyrinth"],

    init(context) {
      ctx = context; destroyed = false; settings = loadSettings(context);
      const onLabUpdate = () => {
        if (destroyed) return;
        const st = getLabState(); syncFloor(st); settlePending(st);
        if (ctx?.domScheduler.getActiveRoute() === "labyrinth") refreshUi();
      };
      const unsubs = [
        context.addStyle("combat-labyrinth-helper-css", LAB_HELPER_STYLES),
        ...["labyrinth_updated", "skills_updated", "client_data_ready", "character_initialized"].map((ev) => context.gameData.on(ev, onLabUpdate)),
        context.domScheduler.onRouteChange((nextRoute: PanelRoute) => {
          if (nextRoute !== "labyrinth") { clearPending(); stopPicking(); clearMapMarks(ATTR_ROUTE_STEP); if (panelEl) panelEl.style.display = "none"; }
          else refreshUi();
        }),
      ];
      if (context.domScheduler.getActiveRoute() === "labyrinth") refreshUi();

      return () => {
        destroyed = true; clearPending(); stopPicking(); clearMapMarks(ATTR_ROUTE_STEP);
        unsubs.forEach((u) => u());
        entryBtn?.remove(); panelEl?.remove(); routeBtn?.remove(); shroudBar?.remove();
        entryBtn = panelEl = statusEl = routeBtn = shroudBar = null;
        lastShroudSig = ""; blocked.clear(); noShroud.clear(); routeCache = { sig: "", route: [] }; currentFloor = 0; ctx = null;
      };
    },

    onDom(_doc, route) { if (route === "labyrinth") refreshUi(); },
  };
}
