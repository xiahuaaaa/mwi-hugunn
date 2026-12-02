// Credit: Pure labyrinth route planning (wantRoute & shroud selection) adapted from mwi-muninn (xiahuaaaa).
// Zero DOM, zero WebSocket — strictly pure computation.

export interface Room {
  readonly roomType?: string; readonly skillHrid?: string; readonly monsterHrid?: string;
  readonly recommendedLevel?: number; readonly isCleared?: boolean; readonly failCount?: number; readonly entryCount?: number;
}

export interface Coord { readonly x: number; readonly y: number; }

export interface LabState {
  readonly floor: number;
  readonly rooms: readonly (readonly (Room | null)[] | null)[];
  readonly path: readonly Coord[];
  readonly shroud: number; readonly pathCap: number; readonly maxAttempts: number;
  readonly skipThresholds?: Readonly<Record<string, number>>;
  readonly skillLevels?: Readonly<Record<string, number>>;
  readonly crateBuffs?: Readonly<Record<string, number>>;
  readonly blocked?: ReadonlySet<string>;
  readonly noShroud?: ReadonlySet<string>;
}

export interface RouteConfig {
  wantSkills: string[]; wantMonsters: string[];
  costAvoidSkilling: number; costAvoidCombat: number; costHidden: number;
}

export const SKILL_KEYS = [
  "milking", "foraging", "woodcutting", "cheesesmithing", "crafting",
  "tailoring", "cooking", "brewing", "alchemy", "enhancing",
] as const;

export const MONSTER_KEYS = [
  "mimic", "shadow_archer", "pyre_hunter", "frost_sniper", "siren",
  "salamander", "dryad", "giant_scorpion", "giant_mantis", "cyclops",
] as const;

export const DEFAULT_ROUTE_CONFIG: RouteConfig = {
  wantSkills: ["milking", "foraging", "woodcutting", "cooking", "brewing", "alchemy"],
  wantMonsters: ["mimic"],
  costAvoidSkilling: 6, costAvoidCombat: 8, costHidden: 4,
};

export type RoomClass = "cleared" | "hidden" | "want" | "avoid" | "exit";

const TREASURE = "/labyrinth_room_types/treasure", DESCEND = "/labyrinth_room_types/descend";
const SKILLING = "/labyrinth_room_types/skilling", COMBAT = "/labyrinth_room_types/combat";
const DIRS: readonly [number, number][] = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const VALID_SKILLS = new Set<string>(SKILL_KEYS), VALID_MONSTERS = new Set<string>(MONSTER_KEYS);
const ROOM_CLASSES: readonly RoomClass[] = ["cleared", "hidden", "want", "avoid", "exit"];
const [CLS_CLEARED, CLS_HIDDEN, CLS_WANT, CLS_AVOID, CLS_EXIT] = [0, 1, 2, 3, 4];

export const coordKey = (x: number, y: number): string => `${x},${y}`;
const tail = (hrid?: string): string => (hrid ? hrid.slice(hrid.lastIndexOf("/") + 1) : "");

export function parseLabyrinthPath(raw: unknown): Coord[] {
  if (typeof raw !== "string" || !raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((c): c is Coord => Number.isInteger(c?.x) && Number.isInteger(c?.y)) : [];
  } catch { return []; }
}

export function normalizeRouteConfig(raw: unknown): RouteConfig {
  const cfg: RouteConfig = {
    ...DEFAULT_ROUTE_CONFIG, wantSkills: [...DEFAULT_ROUTE_CONFIG.wantSkills], wantMonsters: [...DEFAULT_ROUTE_CONFIG.wantMonsters],
  };
  if (!raw || typeof raw !== "object") return cfg;
  const src = raw as Record<string, unknown>;
  const pick = (v: unknown, valid: Set<string>, fb: string[]) =>
    Array.isArray(v) ? Array.from(new Set(v.filter((x): x is string => typeof x === "string" && valid.has(x)))) : fb;
  const pos = (v: unknown, fb: number) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : fb);
  cfg.wantSkills = pick(src.wantSkills, VALID_SKILLS, cfg.wantSkills);
  cfg.wantMonsters = pick(src.wantMonsters, VALID_MONSTERS, cfg.wantMonsters);
  cfg.costAvoidSkilling = pos(src.costAvoidSkilling, cfg.costAvoidSkilling);
  cfg.costAvoidCombat = pos(src.costAvoidCombat, cfg.costAvoidCombat);
  cfg.costHidden = pos(src.costHidden, cfg.costHidden);
  return cfg;
}

export const isRoomRevealed = (room: Room | null | undefined): room is Room =>
  !!room && (Boolean(room.isCleared) || Boolean(room.roomType));

export const shroudable = (room: Room | null | undefined): boolean =>
  isRoomRevealed(room) && !room.isCleared && (room.roomType === SKILLING || room.roomType === COMBAT);

export function computeCrateSkillBuffs(
  teaCrateHrid: unknown, coffeeCrateHrid: unknown, crateDetailMap: Record<string, readonly any[]> | null | undefined
): Record<string, number> {
  const out: Record<string, number> = {};
  if (!crateDetailMap || typeof crateDetailMap !== "object") return out;
  for (const hrid of [teaCrateHrid, coffeeCrateHrid]) {
    const buffs = typeof hrid === "string" && hrid ? crateDetailMap[hrid] : null;
    if (!Array.isArray(buffs)) continue;
    for (const b of buffs) {
      const t: unknown = b?.typeHrid;
      if (typeof t !== "string" || !t.startsWith("/buff_types/") || !t.endsWith("_level")) continue;
      const skillKey = t.slice(12, -6);
      if (skillKey) out[`/skills/${skillKey}`] = (out[`/skills/${skillKey}`] || 0) + (Number(b.flatBoost) || 0);
    }
  }
  return out;
}

export function computeCombatLevel(levels: {
  stamina: number; intelligence: number; attack: number; defense: number; melee: number; ranged: number; magic: number;
}): number {
  const maxOff = Math.max(levels.melee, levels.ranged, levels.magic);
  const sum = levels.stamina + levels.intelligence + levels.attack + levels.defense + maxOff;
  return Math.floor(0.1 * sum + 0.5 * Math.max(levels.attack, levels.defense, maxOff));
}

export function getEffectiveLevelForRoom(
  room: Room | null | undefined, skillLevels?: Readonly<Record<string, number>>, crateBuffs?: Readonly<Record<string, number>>
): number {
  if (!room || !skillLevels) return 0;
  const eff = (hrid: string) => (skillLevels[hrid] || 1) + (crateBuffs?.[hrid] || 0);
  if (room.roomType === SKILLING && room.skillHrid) return eff(room.skillHrid);
  if (room.roomType !== COMBAT) return 0;
  return computeCombatLevel({
    stamina: eff("/skills/stamina"), intelligence: eff("/skills/intelligence"), attack: eff("/skills/attack"),
    defense: eff("/skills/defense"), melee: eff("/skills/melee"), ranged: eff("/skills/ranged"), magic: eff("/skills/magic"),
  });
}

export function wouldRoomBeSkipped(
  room: Room | null | undefined, skipThresholds?: Readonly<Record<string, number>>,
  skillLevels?: Readonly<Record<string, number>>, crateBuffs?: Readonly<Record<string, number>>
): boolean {
  if (!room || !skipThresholds || !skillLevels || (room.roomType !== SKILLING && room.roomType !== COMBAT)) return false;
  const roomKey = tail(room.roomType === SKILLING ? room.skillHrid : room.monsterHrid);
  const threshold = roomKey ? skipThresholds[roomKey] : undefined;
  if (typeof threshold !== "number" || !Number.isFinite(threshold)) return false;
  return (room.recommendedLevel || 0) - getEffectiveLevelForRoom(room, skillLevels, crateBuffs) >= threshold;
}

function classifyCode(room: Room | null | undefined, skills: Set<string>, monsters: Set<string>): number {
  if (!isRoomRevealed(room)) return CLS_HIDDEN;
  if (room.isCleared) return CLS_CLEARED;
  if (room.roomType === DESCEND) return CLS_EXIT;
  if (room.roomType === TREASURE) return CLS_WANT;
  if (room.roomType === SKILLING) return skills.has(tail(room.skillHrid)) ? CLS_WANT : CLS_AVOID;
  if (room.roomType === COMBAT) return monsters.has(tail(room.monsterHrid)) ? CLS_WANT : CLS_AVOID;
  return CLS_AVOID;
}

export function classifyRoom(room: Room | null | undefined, cfg: RouteConfig): RoomClass {
  return ROOM_CLASSES[classifyCode(room, new Set(cfg.wantSkills), new Set(cfg.wantMonsters))];
}

/** Recommended queue route up to `pathCap`, excluding exit, beacons, and shrouds. */
export function wantRoute(s: LabState, cfg: RouteConfig): Coord[] {
  const n = s.rooms.length;
  if (n === 0 || s.path.length >= s.pathCap) return [];

  const cells = n * n, wantSkills = new Set(cfg.wantSkills), wantMonsters = new Set(cfg.wantMonsters);
  const cls = new Uint8Array(cells), blocked = new Uint8Array(cells), queued = new Uint8Array(cells);
  const cost = new Float64Array(cells);

  for (let y = 0; y < n; y++) {
    const row = s.rooms[y];
    for (let x = 0; x < n; x++) {
      const id = y * n + x, r = row?.[x] ?? null;
      const c = classifyCode(r, wantSkills, wantMonsters);
      cls[id] = c;
      cost[id] = c === CLS_CLEARED ? 0
        : c === CLS_HIDDEN ? cfg.costHidden
        : c === CLS_AVOID ? (r?.roomType === SKILLING ? cfg.costAvoidSkilling : cfg.costAvoidCombat) : 1;
      if (
        (s.blocked?.has(coordKey(x, y)) ?? false) || c === CLS_HIDDEN ||
        (c !== CLS_CLEARED && r!.roomType !== TREASURE && r!.roomType !== DESCEND &&
          ((r!.failCount || 0) >= s.maxAttempts || wouldRoomBeSkipped(r, s.skipThresholds, s.skillLevels, s.crateBuffs)))
      ) blocked[id] = 1;
    }
  }

  for (const c of s.path) {
    if (c.x < 0 || c.y < 0 || c.x >= n || c.y >= n) continue;
    const id = c.y * n + c.x;
    if (cls[id] === CLS_EXIT) return [];
    queued[id] = 1;
  }

  const dist = new Float64Array(cells), prev = new Int16Array(cells);
  const done = new Uint8Array(cells), inBase = new Uint8Array(cells);
  const stack = new Int16Array(cells), order = new Int16Array(cells);
  const stepBuf: number[] = [], out: Coord[] = [];

  while (s.path.length + out.length < s.pathCap) {
    inBase.fill(0); done.fill(0); dist.fill(Infinity); prev.fill(-1);
    let stackTop = 1, orderLen = 1;
    inBase[0] = 1; dist[0] = 0; stack[0] = 0; order[0] = 0;

    while (stackTop > 0) {
      const cur = stack[--stackTop], cx = cur % n, cy = (cur - cx) / n;
      for (let d = 0; d < 4; d++) {
        const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
        const nid = ny * n + nx;
        if (inBase[nid] || (cls[nid] !== CLS_CLEARED && !queued[nid])) continue;
        inBase[nid] = 1; dist[nid] = 0; stack[stackTop++] = nid; order[orderLen++] = nid;
      }
    }

    for (;;) {
      let cur = -1, best = Infinity;
      for (let i = 0; i < orderLen; i++) {
        const id = order[i];
        if (!done[id] && dist[id] < best) { best = dist[id]; cur = id; }
      }
      if (cur < 0) break;
      done[cur] = 1;
      if (cls[cur] === CLS_EXIT) continue;
      const cx = cur % n, cy = (cur - cx) / n;
      for (let d = 0; d < 4; d++) {
        const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
        const nid = ny * n + nx;
        if (done[nid] || blocked[nid]) continue;
        const nd = best + (inBase[nid] ? 0 : cost[nid]);
        if (nd < dist[nid]) { if (dist[nid] === Infinity) order[orderLen++] = nid; dist[nid] = nd; prev[nid] = cur; }
      }
    }

    let bestId = -1, bestCost = Infinity;
    for (let i = 0; i < orderLen; i++) {
      const id = order[i];
      if (!inBase[id] && !queued[id] && cls[id] === CLS_WANT && dist[id] < bestCost) { bestCost = dist[id]; bestId = id; }
    }
    if (bestId < 0) break;

    stepBuf.length = 0;
    for (let c = bestId; c >= 0 && !inBase[c]; c = prev[c]) stepBuf.push(c);
    const remaining = s.pathCap - (s.path.length + out.length);
    let added = 0;
    for (let i = stepBuf.length - 1; i >= 0 && added < remaining; i--) {
      const id = stepBuf[i];
      if (cls[id] === CLS_HIDDEN) break;
      queued[id] = 1;
      const x = id % n;
      out.push({ x, y: (id - x) / n });
      added++;
    }
    if (added === 0) break;
  }
  return out;
}

export function filterShroudPicks(
  picks: readonly Coord[], rooms: readonly (readonly (Room | null)[] | null)[], noShroud?: ReadonlySet<string>
): { remaining: Coord[]; skippedCount: number } {
  const remaining: Coord[] = [];
  let skippedCount = 0;
  for (const c of picks) {
    if (!shroudable(rooms[c.y]?.[c.x])) continue;
    if (noShroud?.has(coordKey(c.x, c.y))) skippedCount++;
    else remaining.push(c);
  }
  return { remaining, skippedCount };
}

export function pickNextShroudTarget(
  picks: readonly Coord[], rooms: readonly (readonly (Room | null)[] | null)[]
): Coord | null {
  return picks.length
    ? picks.find((r) => DIRS.some(([dx, dy]) => Boolean(rooms[r.y + dy]?.[r.x + dx]?.isCleared))) ?? picks[0]
    : null;
}
