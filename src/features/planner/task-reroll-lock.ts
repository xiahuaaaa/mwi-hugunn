import { createEl, escapeHtml } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import {
  buildQuestByIdMap, findTaskPanelElement, FREEZE_OVERLAY_ID, readDomCardProgress, readQuestFromCardFiber,
  SLOT_COUNT_SEL, TASK_ACTION_SEL, TASK_CARD_SEL, TASK_LIST_SEL, TASK_NAME_SEL, TASK_REWARDS_SEL,
} from "./planner-utils";
import {
  advanceCardLockPhase, buildLockCatalog, classifyTaskCardButton, countActiveRules, DEFAULT_LOCK_CONFIG,
  enterConfirmPhase, evaluateQuestLock, extractTaskTokenReward, IRONCOW_SHARED_SCOPE, normalizeLockConfig,
  resolveLockStorageScope, selectInitialSharedConfig, type CardLockPhase, type LockCatalog, type LockCatalogSkill,
  type LockMatchReason, type TaskQuestSnapshot, type TaskRerollLockConfig,
} from "./task-reroll-lock-engine";

export const TASK_REROLL_LOCK_MODULE_ID = "planner-task-reroll-lock";

const STORAGE_PREFIX = "task_reroll_lock_v1_";
const IRONCOW_SHARE_KEY = "task_reroll_lock_ironcow_share_v1";
const HEADER_BAR_CLASS = "mwi-lite-reroll-lock-bar";
const HEADER_BTN_CLASS = "mwi-lite-reroll-lock-btn";
const CARD_BADGE_CLASS = "mwi-lite-reroll-lock-badge";
const CARD_BANNER_CLASS = "mwi-lite-reroll-lock-banner";
const MODAL_ID = "mwi-lite-reroll-lock-modal";
const COOLDOWN_MS = 3000, CONFIRM_MS = 3000, TICK_MS = 250;
const BACK_BTN_RE = /^(返回|Back)$/i;

type ModalTab = "selected" | "skills" | "zones" | "targets";

const FALLBACK_SKILL_ZH: Readonly<Record<string, string>> = {
  "/action_types/milking": "挤奶", "/action_types/foraging": "采摘", "/action_types/woodcutting": "伐木",
  "/action_types/cheesesmithing": "奶酪锻造", "/action_types/crafting": "制作", "/action_types/tailoring": "缝纫",
  "/action_types/cooking": "烹饪", "/action_types/brewing": "冲泡", "/action_types/alchemy": "炼金",
  "/action_types/enhancing": "强化", "/action_types/combat": "战斗",
};

function readDomCardTokenCount(card: Element): number | null {
  const rewards = card.querySelector(TASK_REWARDS_SEL);
  if (!rewards) return null;
  for (const u of rewards.querySelectorAll("use")) {
    if (!(u.getAttribute("href") || u.getAttribute("xlink:href") || "").includes("task_token")) continue;
    const c1 = u.closest('[class*="Item_itemContainer"]'), c2 = u.closest('[class*="Item_item"]');
    let box: Element | null = c1 && c1 !== rewards && rewards.contains(c1) ? c1 : c2 && c2 !== rewards && rewards.contains(c2) ? c2 : null;
    if (!box) {
      let cur: Element | null = u.parentElement;
      while (cur?.parentElement && cur.parentElement !== rewards) cur = cur.parentElement;
      box = cur?.parentElement === rewards ? cur : null;
    }
    const m = ((box?.querySelector('[class*="Item_count"]')?.textContent || "").trim() || box?.textContent || "").replace(/,/g, "").match(/(\d+)/);
    if (m && Number.isFinite(Number(m[1]))) return Number(m[1]);
  }
  return null;
}

function readCleanTaskNameText(nameEl: Element): string {
  let raw = "";
  for (const n of nameEl.childNodes) {
    if (n.nodeType === Node.TEXT_NODE) raw += n.nodeValue || "";
    else if (n instanceof Element && !n.hasAttribute("data-mwi-lite")) raw += n.textContent || "";
  }
  return (raw || nameEl.textContent || "").trim();
}

const renderChip = (bucket: string, value: string, label: string, selected: boolean, title: string, metaHtml: string) =>
  `<button type="button" class="mwi-rl-chip" data-selected="${selected ? "1" : "0"}" data-bucket="${bucket}" data-value="${escapeHtml(value)}" title="${escapeHtml(title)}"><span>${escapeHtml(label)}</span>${metaHtml}</button>`;

const renderSection = (title: string, count: number, chipsHtml: string, wide = false) =>
  `<div class="mwi-rl-section"><div class="mwi-rl-section-title">${escapeHtml(title)} (${count})</div><div class="mwi-rl-grid${wide ? " mwi-rl-grid-wide" : ""}">${chipsHtml}</div></div>`;

export function createTaskRerollLockModule(): FeatureModule {
  let ctx: KernelContext | null = null, destroyed = false;
  let abortController: AbortController | null = null, unregStyle: (() => void) | null = null;
  let unsubs: Array<() => void> = [], pendingSyncTimer: number | null = null, pendingSyncDueAt = 0;
  let config: TaskRerollLockConfig = DEFAULT_LOCK_CONFIG, configVersion = 0, loadedCharScope: string | null = null;
  let cachedClientRef: any = null, cachedCatalog: LockCatalog | null = null;
  let modalEl: HTMLDivElement | null = null, modalOpen = false, modalTab: ModalTab = "skills", modalQuery = "";
  let lastRenderedTab: ModalTab | null = null, lastRenderedQuery = "";

  const cardStates = new Map<HTMLElement, { questKey: string; phase: CardLockPhase; timerId: number | null }>();
  const cardFastCache = new WeakMap<HTMLElement, { fiberQuest: TaskQuestSnapshot | null; storeQuest: TaskQuestSnapshot | undefined; cfgVer: number; lang: string }>();

  const resolveCharId = (): string | null => { const r = ctx?.gameData.getCharacterId(); return r == null ? null : String(r).trim() || null; };
  const resolveActiveScope = () => resolveLockStorageScope(resolveCharId(), ctx?.gameData.getCharacterData()?.character?.gameMode ?? null, Boolean(ctx?.storage.get<boolean>(IRONCOW_SHARE_KEY, false)));
  const getCatalog = (): LockCatalog => {
    const cd = ctx?.gameData.getClientData() ?? null;
    if (!cachedCatalog || cachedClientRef !== cd) { cachedClientRef = cd; cachedCatalog = buildLockCatalog(cd); }
    return cachedCatalog;
  };

  const locSkill = (s: LockCatalogSkill): string =>
    !ctx ? s.name : ctx.i18n.getName(s.actionTypeHrid, "actionTypeNames") || ctx.i18n.getName(s.skillHrid, "skillNames") || (ctx.i18n.isZh() && FALLBACK_SKILL_ZH[s.actionTypeHrid]) || s.name || ctx.i18n.getSkillName(s.skillHrid) || s.actionTypeHrid;
  const locAction = (hrid: string, fb = ""): string =>
    ctx ? ctx.i18n.getName(hrid, "actionNames") || fb || ctx.i18n.getActionName(hrid) || hrid : fb || hrid;
  const locMonster = (hrid: string, fb = ""): string => {
    if (!ctx) return fb || hrid;
    const tr = ctx.i18n.getName(hrid, "monsterNames");
    if (tr || fb) return tr || fb;
    const cd = ctx.gameData.getClientData(), d = cd?.combatMonsterDetailMap?.[hrid] || cd?.monsterDetailMap?.[hrid];
    return (typeof d?.name === "string" && d.name.trim()) || ctx.i18n.getMonsterName(hrid) || hrid;
  };

  const clearCardState = (card: HTMLElement) => {
    const st = cardStates.get(card);
    if (st) { if (st.timerId !== null) window.clearTimeout(st.timerId); cardStates.delete(card); }
    card.querySelector(`.${CARD_BANNER_CLASS}`)?.remove();
  };

  const clearAllCardStates = () => {
    for (const [card, st] of cardStates.entries()) {
      if (st.timerId !== null) window.clearTimeout(st.timerId);
      card.querySelector(`.${CARD_BANNER_CLASS}`)?.remove();
    }
    cardStates.clear();
  };

  const syncCharacterConfig = (forceReload = false): boolean => {
    const scope = ctx ? resolveActiveScope() : null;
    if (!ctx || !scope) return false;
    const scopeChanged = loadedCharScope !== scope.scopeKey;
    if (!forceReload && !scopeChanged) return false;
    const nextConfig = normalizeLockConfig(ctx.storage.get<unknown>(`${STORAGE_PREFIX}${scope.scopeKey}`, null));
    const changed = scopeChanged || JSON.stringify(config) !== JSON.stringify(nextConfig);
    loadedCharScope = scope.scopeKey;
    if (changed) { clearAllCardStates(); config = nextConfig; configVersion++; }
    return changed;
  };

  const saveConfig = (next: TaskRerollLockConfig, skipListRender = false) => {
    config = normalizeLockConfig(next);
    configVersion++;
    if (!ctx) return;
    const scope = resolveActiveScope();
    if (scope) { loadedCharScope = scope.scopeKey; ctx.storage.set(`${STORAGE_PREFIX}${scope.scopeKey}`, config); }
    syncHeaderButton();
    syncCards();
    if (modalOpen) renderModalContent(skipListRender);
  };

  const toggleIroncowShare = (enabled: boolean) => {
    const charId = ctx ? resolveCharId() : null;
    if (!ctx || !charId || !resolveActiveScope()?.isIroncow) return;
    ctx.storage.set(IRONCOW_SHARE_KEY, enabled);
    if (enabled) {
      const { config: nextConfig, migrated } = selectInitialSharedConfig(ctx.storage.get<unknown>(`${STORAGE_PREFIX}${IRONCOW_SHARED_SCOPE}`, null), config);
      if (migrated) ctx.storage.set(`${STORAGE_PREFIX}${IRONCOW_SHARED_SCOPE}`, nextConfig);
      config = nextConfig;
      loadedCharScope = IRONCOW_SHARED_SCOPE;
    } else {
      config = normalizeLockConfig(ctx.storage.get<unknown>(`${STORAGE_PREFIX}${charId}`, null));
      loadedCharScope = charId;
    }
    configVersion++;
    clearAllCardStates();
    syncHeaderButton();
    syncCards();
    if (modalOpen) renderModalContent();
  };

  const enrichQuestProgress = (card: Element, base: TaskQuestSnapshot, questById: Map<string, TaskQuestSnapshot>): TaskQuestSnapshot => {
    let resolved = base;
    const store = base.id != null ? questById.get(String(base.id)) : undefined;
    if (store) {
      const same = store.actionHrid === base.actionHrid && store.monsterHrid === base.monsterHrid && Number(store.goalCount) === Number(base.goalCount);
      const done = (s?: string) => s === "/quest_status/completed" || s === "/quest_status/claimed";
      resolved = same
        ? { ...base, ...store, currentCount: Math.max(Number(store.currentCount ?? 0), Number(base.currentCount ?? 0)), status: done(store.status) ? store.status : done(base.status) ? base.status : store.status ?? base.status }
        : store;
    }
    if (Number.isFinite(Number(resolved.goalCount)) && Number(resolved.goalCount) > 0 && Number.isFinite(Number(resolved.currentCount))) return resolved;
    const domProg = readDomCardProgress(card);
    return domProg ? { ...resolved, ...domProg } : resolved;
  };

  const readQuestFromCard = (card: Element, questById?: Map<string, TaskQuestSnapshot>, preFiber?: TaskQuestSnapshot | null): TaskQuestSnapshot | null => {
    const map = questById ?? buildQuestByIdMap<TaskQuestSnapshot>(ctx);
    const fromFiber = preFiber !== undefined ? preFiber : (readQuestFromCardFiber(card) as TaskQuestSnapshot | null);
    if (fromFiber) return enrichQuestProgress(card, fromFiber, map);
    if (!ctx) return null;

    const nameEl = card.querySelector(TASK_NAME_SEL);
    const match = nameEl ? readCleanTaskNameText(nameEl).match(/^(.+?)\s*-\s*(.+)$/) : null;
    if (!match) return null;

    const isCombat = match[1].trim() === "Defeat" || match[1].trim() === "击败";
    const targetClean = (isCombat ? match[2].trim().replace(/Z\d+$/i, "").trim() : match[2].trim()).toLowerCase();
    const cd = ctx.gameData.getClientData(), candidates: TaskQuestSnapshot[] = [];
    for (const q of ctx.gameData.getCharacterQuests()) {
      if (!q || typeof q !== "object") continue;
      if (isCombat && q.monsterHrid) {
        const raw = (cd?.combatMonsterDetailMap?.[q.monsterHrid]?.name || cd?.monsterDetailMap?.[q.monsterHrid]?.name || "").trim().toLowerCase();
        if (locMonster(q.monsterHrid).trim().toLowerCase() === targetClean || raw === targetClean) candidates.push(q);
      } else if (!isCombat && q.actionHrid) {
        const raw = (cd?.actionDetailMap?.[q.actionHrid]?.name || "").trim().toLowerCase();
        if (locAction(q.actionHrid).trim().toLowerCase() === targetClean || raw === targetClean) candidates.push(q);
      }
    }
    if (!candidates.length) return null;
    if (candidates.length === 1) return enrichQuestProgress(card, candidates[0], map);
    const active = candidates.filter((q) => q.status !== "/quest_status/completed" && q.status !== "/quest_status/claimed");
    const pool = active.length ? active : candidates, domTokens = readDomCardTokenCount(card);
    return enrichQuestProgress(card, (domTokens !== null ? pool.find((q) => extractTaskTokenReward(q) === domTokens) : undefined) || pool[0], map);
  };

  const renderCardBanner = (card: HTMLElement, phase: CardLockPhase, nowMs: number) => {
    if (!ctx || phase.stage === "armed") { card.querySelector(`.${CARD_BANNER_CLASS}`)?.remove(); return; }
    let banner = card.querySelector<HTMLDivElement>(`.${CARD_BANNER_CLASS}`);
    if (!banner) card.appendChild((banner = createEl("div", { className: CARD_BANNER_CLASS, "data-mwi-lite": "1" })));
    const aZh = phase.kind === "discard" ? "放弃" : "重置", aEn = phase.kind === "discard" ? "discard" : "reroll";
    const sec = Math.max(1, Math.ceil(((phase.stage === "cooldown" ? phase.unlockAt : phase.expiresAt) - nowMs) / 1000));
    banner.dataset.stage = phase.stage;
    banner.textContent = phase.stage === "cooldown"
      ? ctx.i18n.t(`已锁定 · ${aZh}冷却 ${sec}s`, `Locked · ${aEn} cooldown ${sec}s`)
      : ctx.i18n.t(`${sec}s 内再次点击确认${aZh}`, `Click again within ${sec}s to confirm ${aEn}`);
  };

  const scheduleCardTick = (card: HTMLElement) => {
    const st = cardStates.get(card);
    if (!st) return;
    if (st.timerId !== null) window.clearTimeout(st.timerId);
    const tick = () => {
      const cur = cardStates.get(card);
      if (destroyed || !card.isConnected || !cur) return clearCardState(card);
      cur.timerId = null;
      const now = Date.now();
      if (cur.phase.stage === "cooldown" && now >= cur.phase.unlockAt) cur.phase = enterConfirmPhase(cur.phase, now, CONFIRM_MS);
      if (cur.phase.stage === "confirm" && now > cur.phase.expiresAt) return clearCardState(card);
      renderCardBanner(card, cur.phase, now);
      cur.timerId = window.setTimeout(tick, TICK_MS);
    };
    st.timerId = window.setTimeout(tick, TICK_MS);
  };

  const syncHeaderButton = () => {
    const slotCount = ctx ? findTaskPanelElement(ctx, SLOT_COUNT_SEL) : null;
    if (!ctx || !slotCount) return;
    let bar = slotCount.querySelector<HTMLSpanElement>(`.${HEADER_BAR_CLASS}`);
    let btn = bar?.querySelector<HTMLButtonElement>(`.${HEADER_BTN_CLASS}`) || null;
    if (!bar) {
      btn = createEl("button", {
        type: "button", className: `Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn ${HEADER_BTN_CLASS}`, "data-mwi-lite": "1",
        onClick: (ev: MouseEvent) => { ev.preventDefault(); ev.stopPropagation(); openModal(); },
      });
      slotCount.appendChild(createEl("span", { className: HEADER_BAR_CLASS, "data-mwi-lite": "1" }, btn));
    }
    if (!btn) return;
    const n = countActiveRules(config);
    const label = n > 0 ? ctx.i18n.t(`刷新锁 (${n})`, `Reroll Lock (${n})`) : ctx.i18n.t("刷新锁", "Reroll Lock");
    const active = n > 0 ? "1" : "0";
    const title = resolveActiveScope()?.isSharedIroncow
      ? ctx.i18n.t("配置目标任务刷新锁（当前：铁牛角色共享配置）", "Configure Task Reroll Lock rules (active: Ironcow shared)")
      : ctx.i18n.t("配置目标任务刷新锁（按角色独立保存）", "Configure Task Reroll Lock rules (saved per character)");
    if (btn.textContent !== label) btn.textContent = label;
    if (btn.dataset.active !== active) btn.dataset.active = active;
    if (btn.title !== title) btn.title = title;
  };

  const syncCards = () => {
    const taskList = ctx ? findTaskPanelElement(ctx, TASK_LIST_SEL) : null;
    if (!ctx || !taskList) return;
    const catalog = getCatalog(), lang = ctx.i18n.getLang(), questById = buildQuestByIdMap<TaskQuestSnapshot>(ctx);
    const cards = Array.from(taskList.children).filter((el): el is HTMLElement => el.matches(TASK_CARD_SEL));
    const activeSet = new Set(cards);
    for (const card of Array.from(cardStates.keys())) if (!activeSet.has(card) || !card.isConnected) clearCardState(card);

    for (const card of cards) {
      const fiberQuest = readQuestFromCardFiber(card) as TaskQuestSnapshot | null;
      const storeQuest = fiberQuest?.id != null ? questById.get(String(fiberQuest.id)) : undefined;
      const existingBadge = card.querySelector<HTMLSpanElement>(`.${CARD_BADGE_CLASS}`);
      const hasLockAttr = card.getAttribute("data-mwi-reroll-lock") === "1";
      const fast = cardFastCache.get(card);
      if (fast && fiberQuest && fast.fiberQuest === fiberQuest && fast.storeQuest === storeQuest && fast.cfgVer === configVersion && fast.lang === lang && Boolean(existingBadge) === hasLockAttr && card.dataset.mwiLockSig) continue;

      const quest = readQuestFromCard(card, questById, fiberQuest);
      const result = evaluateQuestLock(quest, config, catalog), questKey = String(quest?.id ?? result.hrid);
      const st = cardStates.get(card);
      if (st && (!result.matched || st.questKey !== questKey)) clearCardState(card);
      if (fiberQuest) cardFastCache.set(card, { fiberQuest, storeQuest, cfgVer: configVersion, lang });

      const sig = result.matched ? `1|${lang}|${result.reasons.join(",")}|${result.tokenCount}|${result.hrid}` : "0";
      if (card.dataset.mwiLockSig === sig && hasLockAttr === result.matched && Boolean(existingBadge) === result.matched) continue;

      card.dataset.mwiLockSig = sig;
      if (!result.matched) { card.removeAttribute("data-mwi-reroll-lock"); existingBadge?.remove(); continue; }

      card.setAttribute("data-mwi-reroll-lock", "1");
      const reasonMap: Record<LockMatchReason, string> = {
        skill: ctx.i18n.t("技能", "Skill"), zone: ctx.i18n.t("区域", "Zone"),
        target: ctx.i18n.t("目标", "Target"), tokens: ctx.i18n.t(`代币 ${result.tokenCount}`, `Tokens ${result.tokenCount}`),
      };
      const reasonText = result.reasons.map((r) => reasonMap[r]).join(" + ");
      const badgeText = ctx.i18n.t("已锁定", "LOCKED");
      const badgeTitle = ctx.i18n.t(`任务刷新锁已命中：${reasonText}`, `Task Reroll Lock matched: ${reasonText}`);
      let badge = existingBadge;
      if (!badge) {
        badge = createEl("span", { className: CARD_BADGE_CLASS, "data-mwi-lite": "1" });
        const nameEl = card.querySelector(TASK_NAME_SEL);
        if (nameEl?.parentElement) nameEl.insertAdjacentElement("afterend", badge);
        else (card.querySelector(TASK_ACTION_SEL) || card).appendChild(badge);
      }
      if (badge.textContent !== badgeText) badge.textContent = badgeText;
      if (badge.title !== badgeTitle) badge.title = badgeTitle;
    }
  };

  const syncAll = () => {
    if (!ctx || destroyed) return;
    syncCharacterConfig();
    syncHeaderButton();
    syncCards();
  };

  const scheduleSync = (delayMs = 60) => {
    if (destroyed) return;
    const dueAt = Date.now() + delayMs;
    if (pendingSyncTimer !== null) { if (dueAt >= pendingSyncDueAt) return; window.clearTimeout(pendingSyncTimer); }
    pendingSyncDueAt = dueAt;
    pendingSyncTimer = window.setTimeout(() => {
      pendingSyncTimer = null; pendingSyncDueAt = 0;
      if (ctx?.domScheduler.getActiveRoute() === "tasks" || findTaskPanelElement(ctx, TASK_LIST_SEL)) syncAll();
    }, delayMs);
  };

  const handleDocumentClickCapture = (ev: MouseEvent) => {
    if (!ctx || destroyed) return;
    const btn = ev.target instanceof Element ? ev.target.closest("button") : null;
    if (!btn || btn.closest(`#${FREEZE_OVERLAY_ID}`) || btn.closest("[data-mwi-lite]")) return;
    const card = btn.closest<HTMLElement>(TASK_CARD_SEL);
    if (!card) return;
    const text = (btn.textContent || "").trim();
    if (BACK_BTN_RE.test(text)) return clearCardState(card);

    const kind = classifyTaskCardButton({
      isLiteNode: btn.hasAttribute("data-mwi-lite") || Boolean(btn.closest("[data-mwi-lite]")),
      disabled: btn.disabled || btn.className.includes("Button_disabled"),
      className: typeof btn.className === "string" ? btn.className : "", text,
      inRerollOptions: Boolean(btn.closest('[class*="rerollOptionsContainer"]')),
      inDiscardContainer: Boolean(btn.closest('[class*="discardButtonContainer"]')),
      inButtonsContainer: Boolean(btn.closest('[class*="buttonsContainer"]')),
    });
    if (!kind) return;

    syncCharacterConfig();
    const quest = readQuestFromCard(card), match = evaluateQuestLock(quest, config, getCatalog());
    if (!match.matched) return clearCardState(card);

    const questKey = String(quest?.id ?? match.hrid), existing = cardStates.get(card);
    const currentPhase: CardLockPhase = existing && existing.questKey === questKey ? existing.phase : { stage: "armed" };
    if (existing && existing.questKey !== questKey) clearCardState(card);

    const now = Date.now(), outcome = advanceCardLockPhase(currentPhase, kind, now, COOLDOWN_MS, CONFIRM_MS);
    if (outcome.allow) return clearCardState(card);

    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();
    const st = cardStates.get(card);
    if (st) { st.questKey = questKey; st.phase = outcome.nextPhase; }
    else cardStates.set(card, { questKey, phase: outcome.nextPhase, timerId: null });
    card.setAttribute("data-mwi-reroll-lock", "1");
    renderCardBanner(card, outcome.nextPhase, now);
    scheduleCardTick(card);
    scheduleSync(0);
  };

  const renderModalBodyList = (listEl: HTMLElement) => {
    if (!ctx) return;
    const { t } = ctx.i18n, catalog = getCatalog(), q = modalQuery.trim().toLowerCase();
    const matchQ = (parts: string[]) => !q || parts.some((p) => p.toLowerCase().includes(q));
    const prevScrollTop = listEl.scrollTop, preserveScroll = modalTab === lastRenderedTab && q === lastRenderedQuery;
    const skillByType = new Map(catalog.skills.map((s) => [s.actionTypeHrid, s]));
    const zoneByHrid = new Map(catalog.zones.map((z) => [z.actionHrid, z]));
    const targetByHrid = new Map(catalog.targets.map((tg) => [tg.hrid, tg]));

    const renderSkillsHtml = (withHeading: boolean, onlySel = false): string => {
      const items = (onlySel
        ? config.actionTypes.map((h) => ({ h, raw: skillByType.get(h)?.name || "", label: skillByType.get(h) ? locSkill(skillByType.get(h)!) : h, sel: true }))
        : catalog.skills.map((s) => ({ h: s.actionTypeHrid, raw: s.name, label: locSkill(s), sel: config.actionTypes.includes(s.actionTypeHrid) }))
      ).filter((it) => matchQ([it.label, it.raw, it.h]));
      if (!items.length) return "";
      const chips = items.map((it) => renderChip("actionTypes", it.h, it.label, it.sel, it.h, onlySel ? '<span class="mwi-rl-chip-x">×</span>' : it.sel ? '<span class="mwi-rl-chip-check">✓</span>' : "")).join("");
      return withHeading ? renderSection(onlySel ? t("已选技能类型", "Selected Skills") : t("技能", "Skills"), items.length, chips) : `<div class="mwi-rl-grid">${chips}</div>`;
    };

    const renderZonesHtml = (onlySel = false): string => {
      if (onlySel) {
        const items = config.zoneHrids
          .map((h) => ({ h, raw: zoneByHrid.get(h)?.name || "", label: locAction(h, zoneByHrid.get(h)?.name || ""), isDgn: Boolean(zoneByHrid.get(h)?.isDungeon) }))
          .filter((it) => matchQ([it.label, it.raw, it.h]));
        return items.length ? renderSection(t("已选区域 / 地下城", "Selected Zones / Dungeons"), items.length, items.map((it) => renderChip("zoneHrids", it.h, it.label, true, it.h, `<span class="mwi-rl-chip-meta">${escapeHtml(it.isDgn ? t("副本", "Dgn") : t("区域", "Zone"))}</span>`)).join("")) : "";
      }
      const filtered = catalog.zones.map((z) => {
        const label = locAction(z.actionHrid, z.name), monsters = z.monsterHrids.map((m) => locMonster(m));
        return { z, label, monsters, tip: monsters.length ? `${label}: ${monsters.join(", ")}` : `${label} (${z.actionHrid})`, sel: config.zoneHrids.includes(z.actionHrid) };
      }).filter((it) => matchQ([it.label, it.z.name, it.z.actionHrid, ...it.monsters]));
      if (!filtered.length) return "";
      const grpHtml = (title: string, grp: typeof filtered) =>
        grp.length ? renderSection(title, grp.length, grp.map((it) => renderChip("zoneHrids", it.z.actionHrid, it.label, it.sel, it.tip, `<span class="mwi-rl-chip-meta">${escapeHtml(t(`${it.z.monsterHrids.length}怪`, `${it.z.monsterHrids.length}m`))}</span>`)).join(""), true) : "";
      return grpHtml(t("战斗区域", "Combat Zones"), filtered.filter((it) => !it.z.isDungeon)) + grpHtml(t("地下城", "Dungeons"), filtered.filter((it) => it.z.isDungeon));
    };

    const renderTargetsHtml = (onlySel = false): string => {
      if (onlySel) {
        const items = config.targetHrids.map((h) => {
          const tg = targetByHrid.get(h), isM = tg ? tg.kind === "monster" : h.startsWith("/monsters/");
          const skill = tg ? skillByType.get(tg.actionTypeHrid) : undefined;
          return { h, raw: tg?.name || "", label: isM ? locMonster(h, tg?.name || "") : locAction(h, tg?.name || ""), badge: skill ? locSkill(skill) : isM ? t("怪物", "Monster") : "" };
        }).filter((it) => matchQ([it.label, it.raw, it.h, it.badge]));
        return items.length ? renderSection(t("已选动作 / 怪物", "Selected Actions / Monsters"), items.length, items.map((it) => renderChip("targetHrids", it.h, it.label, true, it.h, `<span class="mwi-rl-chip-meta">${escapeHtml(it.badge)}</span>`)).join(""), true) : "";
      }
      const filtered = catalog.targets.map((tg) => {
        const skill = skillByType.get(tg.actionTypeHrid);
        return {
          tg, label: tg.kind === "monster" ? locMonster(tg.hrid, tg.name) : locAction(tg.hrid, tg.name),
          badge: skill ? locSkill(skill) : tg.kind === "monster" ? t("战斗", "Combat") : tg.actionTypeHrid,
          sel: config.targetHrids.includes(tg.hrid),
        };
      }).filter((it) => matchQ([it.label, it.tg.name, it.tg.hrid, it.badge]));
      if (!filtered.length) return "";
      const grouped = new Map<string, typeof filtered>();
      for (const item of filtered) {
        const k = item.tg.actionTypeHrid || "other";
        let arr = grouped.get(k);
        if (!arr) grouped.set(k, (arr = []));
        arr.push(item);
      }
      return Array.from(grouped.entries()).map(([at, items]) =>
        renderSection(skillByType.get(at) ? locSkill(skillByType.get(at)!) : at, items.length, items.map((it) => renderChip("targetHrids", it.tg.hrid, it.label, it.sel, it.tg.hrid, `<span class="mwi-rl-chip-meta">${escapeHtml(it.badge)}</span>`)).join(""), true)
      ).join("");
    };

    const empty = (msg: string) => `<div class="mwi-rl-empty">${escapeHtml(msg)}</div>`;
    let html = "";
    if (modalTab === "selected") {
      html = [renderSkillsHtml(true, true), renderZonesHtml(true), renderTargetsHtml(true)].filter(Boolean).join("") || empty(
        config.minTaskTokens
          ? t(`未选择具体目标；当前仅按代币 ≥ ${config.minTaskTokens} 锁定任务。`, `No target rules selected. Currently locking tasks with ≥ ${config.minTaskTokens} tokens.`)
          : t("暂未选择保护规则，请在「技能」「区域 / 地下城」或「动作 / 怪物」中点选，或在上方设置最低代币阈值。", "No lock rules yet. Pick skills, zones/dungeons, actions/monsters, or set a minimum token threshold above.")
      );
    } else if (q) {
      html = [renderSkillsHtml(true), renderZonesHtml(), renderTargetsHtml()].filter(Boolean).join("") || empty(t("无匹配技能、区域或动作/怪物", "No matching skills, zones, or actions/monsters"));
    } else if (modalTab === "skills") html = renderSkillsHtml(false) || empty(t("无匹配技能", "No matching skills"));
    else if (modalTab === "zones") html = renderZonesHtml() || empty(t("无匹配区域或地下城", "No matching zones or dungeons"));
    else html = renderTargetsHtml() || empty(t("无匹配动作或怪物", "No matching actions or monsters"));

    listEl.innerHTML = html;
    listEl.scrollTop = preserveScroll ? prevScrollTop : 0;
    lastRenderedTab = modalTab;
    lastRenderedQuery = q;
  };

  const renderModalContent = (skipListRender = false) => {
    if (!ctx || !modalEl) return;
    const { t } = ctx.i18n, ruleCount = countActiveRules(config), charId = resolveCharId(), charName = ctx.gameData.getCharacterName(), activeScope = resolveActiveScope();
    const charIdTxt = charId === null ? t("未识别角色（初始化后自动保存）", "Character pending (saves after init)") : charName ? `${charName} (#${charId})` : `#${charId}`;
    const scopeLabel = activeScope?.isSharedIroncow ? t(`铁牛共享 (${charIdTxt})`, `Ironcow Shared (${charIdTxt})`) : charIdTxt;
    const statusEl = modalEl.querySelector<HTMLElement>(".mwi-rl-status");
    if (statusEl) statusEl.textContent = `${t("作用域", "Scope")}: ${scopeLabel} · ${ruleCount > 0 ? t(`已启用 ${ruleCount} 条规则`, `${ruleCount} active rules`) : t("未启用规则", "No active rules")}`;

    const syncRow = (cls: string, active: boolean, hintTxt: string, show = true) => {
      const row = modalEl!.querySelector<HTMLElement>(`.mwi-rl-${cls}-row`);
      if (!row) return;
      row.style.display = show ? "" : "none";
      if (!show) return;
      row.dataset.active = active ? "1" : "0";
      const cb = row.querySelector<HTMLInputElement>(`.mwi-rl-${cls}-toggle`);
      if (cb && cb.checked !== active) cb.checked = active;
      const hint = row.querySelector<HTMLElement>(`.mwi-rl-${cls}-hint`);
      if (hint) hint.textContent = hintTxt;
    };

    const shared = Boolean(activeScope?.isSharedIroncow);
    syncRow("ironcow", shared, shared ? t("已开启 · 全部铁牛角色共用", "ON · Shared across all Ironcow chars") : t("关闭 · 仅当前角色生效", "OFF · Per-character only"), Boolean(activeScope?.isIroncow));
    syncRow("near", config.skipNearComplete, config.skipNearComplete ? t("已开启 · 进度 ≥ 80% 不触发刷新锁", "ON · ≥ 80% progress skips lock") : t("已关闭 · 进度 ≥ 80% 仍保持锁定", "OFF · ≥ 80% progress stays locked"));

    const clearBtn = modalEl.querySelector<HTMLButtonElement>(".mwi-rl-clear-btn");
    if (clearBtn) clearBtn.disabled = ruleCount === 0;
    const tokenInput = modalEl.querySelector<HTMLInputElement>(".mwi-rl-token-input");
    if (tokenInput && document.activeElement !== tokenInput) tokenInput.value = config.minTaskTokens ? String(config.minTaskTokens) : "";

    const modeWrap = modalEl.querySelector<HTMLElement>(".mwi-rl-token-mode-wrap");
    if (modeWrap) {
      const hasTargets = config.actionTypes.length + config.zoneHrids.length + config.targetHrids.length > 0;
      const n = config.minTaskTokens ? String(config.minTaskTokens) : "N";
      modeWrap.innerHTML = hasTargets
        ? `<button type="button" class="mwi-rl-mode-btn" data-mode="require" data-active="${config.tokenMode === "require" ? "1" : "0"}">${escapeHtml(t(`命中目标且代币 ≥ ${n}`, `Target + ≥ ${n} tokens`))}</button><button type="button" class="mwi-rl-mode-btn" data-mode="any" data-active="${config.tokenMode === "any" ? "1" : "0"}">${escapeHtml(t(`命中目标或代币 ≥ ${n}`, `Target or ≥ ${n} tokens`))}</button>`
        : `<span class="mwi-rl-token-hint">${escapeHtml(config.minTaskTokens ? t(`仅按代币 ≥ ${config.minTaskTokens} 锁定任意任务`, `Lock any task with ≥ ${config.minTaskTokens} tokens`) : t("未设目标时，设置正整数即可按代币数单独锁定", "Set a positive number to lock by token count alone"))}</span>`;
    }

    const selCount = config.actionTypes.length + config.zoneHrids.length + config.targetHrids.length, catalog = getCatalog();
    const tabLabels: Record<ModalTab, string> = {
      selected: t(`已选 (${selCount})`, `Selected (${selCount})`), skills: t(`技能 (${catalog.skills.length})`, `Skills (${catalog.skills.length})`),
      zones: t(`区域 / 地下城 (${catalog.zones.length})`, `Zones / Dungeons (${catalog.zones.length})`), targets: t(`动作 / 怪物 (${catalog.targets.length})`, `Actions / Monsters (${catalog.targets.length})`),
    };
    modalEl.querySelectorAll<HTMLButtonElement>(".mwi-rl-tab").forEach((b) => {
      const tab = b.dataset.tab as ModalTab | undefined;
      if (!tab) return;
      b.dataset.active = tab === modalTab ? "1" : "0";
      b.textContent = tabLabels[tab];
    });
    if (!skipListRender) { const listEl = modalEl.querySelector<HTMLElement>(".mwi-rl-list"); if (listEl) renderModalBodyList(listEl); }
  };

  const closeModal = () => { modalOpen = false; modalEl?.classList.remove("open"); };

  const ensureModal = (): HTMLDivElement => {
    const lang = ctx!.i18n.getLang();
    if (modalEl?.isConnected && modalEl.dataset.lang === lang) return modalEl;
    modalEl?.remove();
    modalEl = null;
    lastRenderedTab = null;
    lastRenderedQuery = "";
    document.getElementById(MODAL_ID)?.remove();

    const { t } = ctx!.i18n;
    const modal = createEl("div", {
      id: MODAL_ID, className: "mwi-px-modal-bg", dataset: { lang }, "data-mwi-lite": "1",
      innerHTML: `<div class="mwi-px-panel mwi-rl-card" role="dialog" aria-modal="true">
        <div class="mwi-px-head mwi-rl-header"><div><div class="mwi-rl-title">${escapeHtml(t("目标任务刷新锁", "Task Reroll Lock"))}</div><div class="mwi-rl-status"></div></div>
          <div class="mwi-rl-head-actions"><button type="button" class="mwi-px-btn mwi-rl-clear-btn">${escapeHtml(t("清空全部", "Clear All"))}</button><button type="button" class="mwi-px-btn mwi-px-btn-red mwi-rl-close-btn">${escapeHtml(t("关闭", "Close"))}</button></div></div>
        <div class="mwi-rl-controls">
          <div class="mwi-rl-ctrl-row mwi-rl-ironcow-row" style="display:none"><label class="mwi-rl-toggle-label mwi-rl-ironcow-label"><input type="checkbox" class="mwi-rl-toggle mwi-rl-ironcow-toggle"/><span>${escapeHtml(t("铁牛角色共享配置", "Share across Ironcow characters"))}</span></label><span class="mwi-rl-hint mwi-rl-ironcow-hint"></span></div>
          <div class="mwi-rl-ctrl-row mwi-rl-near-row"><label class="mwi-rl-toggle-label mwi-rl-near-label"><input type="checkbox" class="mwi-rl-toggle mwi-rl-near-toggle"/><span>${escapeHtml(t("80–99% 将完成任务不锁定", "Skip near-complete tasks (80–99%)"))}</span></label><span class="mwi-rl-hint mwi-rl-near-hint"></span></div>
          <div class="mwi-rl-ctrl-row mwi-rl-token-row"><label class="mwi-rl-token-label"><span>${escapeHtml(t("最低任务代币", "Min Task Tokens"))}</span><input type="number" min="0" step="1" class="mwi-px-input mwi-rl-token-input" placeholder="${escapeHtml(t("不限", "Off"))}"/></label><div class="mwi-rl-token-mode-wrap"></div></div>
          <div class="mwi-rl-search-row"><input type="search" class="mwi-px-input mwi-rl-search" placeholder="${escapeHtml(t("搜索技能、区域、动作、怪物或 HRID...", "Search skills, zones, actions, monsters, or HRID..."))}"/></div>
          <div class="mwi-rl-tabs"><button type="button" class="mwi-rl-tab" data-tab="selected"></button><button type="button" class="mwi-rl-tab" data-tab="skills"></button><button type="button" class="mwi-rl-tab" data-tab="zones"></button><button type="button" class="mwi-rl-tab" data-tab="targets"></button></div>
        </div>
        <div class="mwi-rl-list"></div>
        <div class="mwi-rl-footer">${escapeHtml(t("命中活跃任务将绿框高亮；点击重置或放弃确认时，先冷却 3 秒再开启 3 秒确认窗口。", "Matched active tasks glow green; reroll or discard confirms trigger a 3s cooldown before a 3s confirmation window."))}</div>
      </div>`,
    });

    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) return closeModal();
      const el = ev.target instanceof Element ? ev.target : null;
      if (!el) return;
      if (el.closest(".mwi-rl-close-btn")) return closeModal();
      if (el.closest(".mwi-rl-clear-btn")) return saveConfig({ ...DEFAULT_LOCK_CONFIG, skipNearComplete: config.skipNearComplete });
      const tabBtn = el.closest<HTMLButtonElement>(".mwi-rl-tab");
      if (tabBtn?.dataset.tab) { modalTab = tabBtn.dataset.tab as ModalTab; return renderModalContent(); }
      const modeBtn = el.closest<HTMLButtonElement>(".mwi-rl-mode-btn");
      if (modeBtn?.dataset.mode === "require" || modeBtn?.dataset.mode === "any") return saveConfig({ ...config, tokenMode: modeBtn.dataset.mode }, modalTab !== "selected");
      const chip = el.closest<HTMLButtonElement>(".mwi-rl-chip"), bucket = chip?.dataset.bucket, val = chip?.dataset.value;
      if (val && (bucket === "actionTypes" || bucket === "zoneHrids" || bucket === "targetHrids")) {
        const cur = config[bucket];
        saveConfig({ ...config, [bucket]: cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val] });
      }
    });

    modal.querySelector<HTMLInputElement>(".mwi-rl-ironcow-toggle")?.addEventListener("change", (e) => toggleIroncowShare((e.target as HTMLInputElement).checked));
    modal.querySelector<HTMLInputElement>(".mwi-rl-near-toggle")?.addEventListener("change", (e) => saveConfig({ ...config, skipNearComplete: (e.target as HTMLInputElement).checked }, true));
    modal.querySelector<HTMLInputElement>(".mwi-rl-token-input")?.addEventListener("input", (e) => {
      const raw = (e.target as HTMLInputElement).value.trim(), p = raw ? Number(raw) : NaN;
      saveConfig({ ...config, minTaskTokens: Number.isFinite(p) && Math.floor(p) >= 1 ? Math.floor(p) : null }, modalTab !== "selected");
    });
    modal.querySelector<HTMLInputElement>(".mwi-rl-search")?.addEventListener("input", (e) => {
      modalQuery = (e.target as HTMLInputElement).value;
      const listEl = modal.querySelector<HTMLElement>(".mwi-rl-list");
      if (listEl) renderModalBodyList(listEl);
    });
    document.body.appendChild(modal);
    return (modalEl = modal);
  };

  const openModal = () => {
    if (!ctx || destroyed) return;
    syncCharacterConfig(true);
    modalQuery = "";
    lastRenderedTab = null;
    lastRenderedQuery = "";
    modalTab = config.actionTypes.length + config.zoneHrids.length + config.targetHrids.length > 0 ? "selected" : "skills";
    const modal = ensureModal(), searchInput = modal.querySelector<HTMLInputElement>(".mwi-rl-search");
    if (searchInput) searchInput.value = "";
    modalOpen = true;
    modal.classList.add("open");
    renderModalContent();
  };

  return {
    id: TASK_REROLL_LOCK_MODULE_ID,
    nameZh: "目标任务刷新锁",
    nameEn: "Task Reroll Lock",
    descriptionZh: "按技能、区域/地下城、具体动作/怪物与代币阈值高亮锁定目标任务，3 秒防连点冷却 + 3 秒确认窗口拦截误点重置与放弃（默认跳过 80–99% 将完成任务，可在弹窗内关闭；按角色独立保存，铁牛角色可开启共享）",
    descriptionEn: "Highlight matching tasks by skill, zone/dungeon, action/monster, or token threshold and guard reroll/discard confirms with a 3s cooldown + 3s confirm window (skips 80–99% near-complete tasks by default, toggleable in modal; per character, optional Ironcow share)",
    category: "planner",
    defaultEnabled: true,
    routes: ["tasks"],

    init(context) {
      ctx = context;
      destroyed = false;
      loadedCharScope = null;
      config = DEFAULT_LOCK_CONFIG;
      configVersion = 0;
      cachedClientRef = null;
      cachedCatalog = null;
      abortController = new AbortController();
      syncCharacterConfig();

      unregStyle = context.addStyle(
        "planner-task-reroll-lock",
        `.${HEADER_BAR_CLASS}{display:inline-flex;align-items:center;margin-left:6px;vertical-align:middle}
.${HEADER_BTN_CLASS}{padding:2px 8px!important;font-size:11.5px!important;border-radius:0!important}
.${HEADER_BTN_CLASS}[data-active="1"]{border-color:var(--mwi-px-green-soft,#86efac)!important;background:var(--mwi-px-btn-green)!important;color:#dcfce7!important}
${TASK_CARD_SEL}[data-mwi-reroll-lock="1"]{position:relative!important;outline:2px solid var(--mwi-px-green,#4ade80)!important;outline-offset:-2px!important;box-shadow:0 0 0 2px #070b16,0 0 12px rgba(74,222,128,.28)!important}
.${CARD_BADGE_CLASS}{display:inline-flex;align-items:center;padding:1px 6px;margin-left:6px;background:linear-gradient(180deg,#1f6d43 0%,#124228 100%);border:1px solid var(--mwi-px-green-soft,#86efac);box-shadow:0 0 0 1px #070b16;color:#dcfce7;font:800 10.5px/1.3 var(--mwi-px-mono,monospace);white-space:nowrap;pointer-events:none;user-select:none}
.${CARD_BANNER_CLASS}{margin-top:6px;padding:4px 8px;font:800 11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;text-align:center;border:1px solid var(--mwi-px-green-soft,#86efac);background:linear-gradient(180deg,#14532d 0%,#0b2f1a 100%);color:#dcfce7;box-shadow:0 0 0 1px #070b16;pointer-events:none}
.${CARD_BANNER_CLASS}[data-stage="confirm"]{border-color:var(--mwi-px-gold,#fde047);background:linear-gradient(180deg,#7c580c 0%,#4d3506 100%);color:#fef08a}
#${MODAL_ID}{z-index:9910;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}#${MODAL_ID} .mwi-rl-card{width:min(720px,94vw);max-height:84vh;display:flex;flex-direction:column;overflow:hidden;font-family:inherit}
#${MODAL_ID} .mwi-rl-header{padding:12px 16px;gap:10px}#${MODAL_ID} .mwi-rl-title{font-size:15px;font-weight:800;color:#fff;text-shadow:2px 2px 0 #070b16}
#${MODAL_ID} .mwi-rl-status{font:11.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;color:var(--mwi-px-sub,#9dbbff);margin-top:2px}#${MODAL_ID} .mwi-rl-head-actions{display:flex;align-items:center;gap:6px}
#${MODAL_ID} .mwi-rl-controls{padding:10px 16px 0;display:flex;flex-direction:column;gap:8px;border-bottom:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#0d1530}
#${MODAL_ID} .mwi-rl-ctrl-row{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:6px 10px;background:var(--mwi-px-card-bg);border:1px solid var(--mwi-px-border-inner,#4f6fc4)}
#${MODAL_ID} .mwi-rl-ironcow-row[data-active="1"]{border-color:var(--mwi-px-green-soft,#86efac);background:linear-gradient(180deg,#16482f 0%,#0e2d1e 100%)}
#${MODAL_ID} .mwi-rl-near-row[data-active="1"]{border-color:#d4a62a;background:linear-gradient(180deg,#42310b 0%,#261c06 100%)}
#${MODAL_ID} .mwi-rl-toggle-label{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:700;color:#f1f5f9;cursor:pointer;user-select:none}
#${MODAL_ID} .mwi-rl-toggle{width:15px;height:15px;margin:0;cursor:pointer}#${MODAL_ID} .mwi-rl-ironcow-toggle{accent-color:#4ade80}#${MODAL_ID} .mwi-rl-near-toggle{accent-color:#facc15}
#${MODAL_ID} .mwi-rl-hint{font:11px var(--mwi-px-mono,monospace);color:var(--mwi-px-muted,#7f95cc)}#${MODAL_ID} .mwi-rl-ironcow-row[data-active="1"] .mwi-rl-ironcow-hint{color:var(--mwi-px-green-soft,#86efac)}#${MODAL_ID} .mwi-rl-near-row[data-active="1"] .mwi-rl-near-hint{color:var(--mwi-px-gold,#fde047)}
#${MODAL_ID} .mwi-rl-token-label{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:var(--mwi-px-gold,#fde047)}#${MODAL_ID} .mwi-rl-token-input{width:82px;border-color:var(--mwi-px-border,#9dbbff);background:#070d1f;font-variant-numeric:tabular-nums}
#${MODAL_ID} .mwi-rl-token-mode-wrap{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px}#${MODAL_ID} .mwi-rl-token-hint{font-size:11px;color:var(--mwi-px-muted,#7f95cc)}
#${MODAL_ID} .mwi-rl-mode-btn,#${MODAL_ID} .mwi-rl-tab{border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#132046;color:var(--mwi-px-sub,#9dbbff);font-family:var(--mwi-px-mono,monospace);font-weight:700;cursor:pointer}
#${MODAL_ID} .mwi-rl-mode-btn{padding:3px 8px;font-size:11px}#${MODAL_ID} .mwi-rl-mode-btn[data-active="1"]{border-color:var(--mwi-px-gold,#fde047);background:var(--mwi-px-btn-gold);color:#fef08a}
#${MODAL_ID} .mwi-rl-search{width:100%;padding:6px 10px;border-color:var(--mwi-px-border,#9dbbff);background:#070d1f;font-size:12.5px}#${MODAL_ID} .mwi-rl-tabs{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:8px}
#${MODAL_ID} .mwi-rl-tab{padding:4px 10px;font-size:11.5px;font-variant-numeric:tabular-nums}#${MODAL_ID} .mwi-rl-tab[data-active="1"]{border-color:var(--mwi-px-border-bright,#d5e5ff);background:var(--mwi-px-btn-bg);color:#fff;box-shadow:var(--mwi-px-shadow-btn)}
#${MODAL_ID} .mwi-rl-list{padding:12px 16px;overflow-y:auto;flex:1 1 auto;display:flex;flex-direction:column;gap:12px}#${MODAL_ID} .mwi-rl-section-title{font-size:11.5px;font-weight:800;color:var(--mwi-px-gold,#fde047);margin-bottom:6px;text-shadow:1px 1px 0 #070b16}
#${MODAL_ID} .mwi-rl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(126px,1fr));gap:6px}#${MODAL_ID} .mwi-rl-grid-wide{grid-template-columns:repeat(auto-fill,minmax(168px,1fr))}
#${MODAL_ID} .mwi-rl-chip{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 8px;border:1px solid var(--mwi-px-border-inner,#4f6fc4);background:var(--mwi-px-card-bg);box-shadow:0 0 0 1px #070b16;color:#e2e8f0;font-size:12px;font-weight:600;text-align:left;cursor:pointer}
#${MODAL_ID} .mwi-rl-chip:hover{border-color:var(--mwi-px-border,#9dbbff)}#${MODAL_ID} .mwi-rl-chip[data-selected="1"]{border-color:var(--mwi-px-green-soft,#86efac);background:var(--mwi-px-btn-green);color:#dcfce7}
#${MODAL_ID} .mwi-rl-chip-meta{font:10.5px var(--mwi-px-mono,monospace);font-variant-numeric:tabular-nums;color:var(--mwi-px-sub,#9dbbff);flex-shrink:0}
#${MODAL_ID} .mwi-rl-chip[data-selected="1"] .mwi-rl-chip-meta,#${MODAL_ID} .mwi-rl-chip-check,#${MODAL_ID} .mwi-rl-chip-x{color:#bbf7d0;font-weight:800;flex-shrink:0}
#${MODAL_ID} .mwi-rl-empty{padding:20px 12px;text-align:center;font-size:12px;color:var(--mwi-px-muted,#7f95cc);border:1px dashed var(--mwi-px-border-inner,#4f6fc4);background:#091024}
#${MODAL_ID} .mwi-rl-footer{padding:8px 16px;border-top:1px solid var(--mwi-px-border-inner,#4f6fc4);background:#091024;font-size:11px;color:var(--mwi-px-muted,#7f95cc)}`
      );

      const { signal } = abortController;
      const syncSharedOnFocus = () => {
        if (!destroyed && !document.hidden && syncCharacterConfig(true)) {
          syncHeaderButton();
          syncCards();
          if (modalOpen) renderModalContent();
        }
      };
      document.addEventListener("click", handleDocumentClickCapture, { capture: true, signal });
      document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && modalOpen) closeModal(); }, { signal });
      window.addEventListener("focus", syncSharedOnFocus, { signal });
      document.addEventListener("visibilitychange", syncSharedOnFocus, { signal });

      unsubs = [
        context.gameData.on("character_initialized", () => {
          syncCharacterConfig(true);
          clearAllCardStates();
          if (modalOpen) renderModalContent();
          scheduleSync(40);
        }),
        context.gameData.on("quests_updated", () => scheduleSync(40)),
        context.gameData.on("client_data_ready", () => {
          cachedCatalog = null;
          if (modalOpen) renderModalContent();
          scheduleSync(40);
        }),
        context.domScheduler.onRouteChange((nextRoute) => {
          if (nextRoute !== "tasks") {
            clearAllCardStates();
            closeModal();
          } else {
            syncAll();
          }
        }),
      ];

      return () => {
        destroyed = true;
        if (pendingSyncTimer !== null) {
          window.clearTimeout(pendingSyncTimer);
          pendingSyncTimer = null;
        }
        pendingSyncDueAt = 0;
        lastRenderedTab = null;
        lastRenderedQuery = "";
        clearAllCardStates();
        abortController?.abort();
        abortController = null;
        unsubs.forEach((u) => u());
        unsubs = [];
        unregStyle?.();
        unregStyle = null;
        closeModal();
        modalEl?.remove();
        modalEl = null;
        document.querySelectorAll(`.${HEADER_BAR_CLASS}, .${CARD_BADGE_CLASS}, .${CARD_BANNER_CLASS}`).forEach((el) => el.remove());
        document.querySelectorAll<HTMLElement>(TASK_CARD_SEL).forEach((card) => {
          card.removeAttribute("data-mwi-reroll-lock");
          delete card.dataset.mwiLockSig;
        });
        cachedClientRef = null;
        cachedCatalog = null;
        loadedCharScope = null;
        ctx = null;
      };
    },

    onDom() { syncAll(); },
  };
}
