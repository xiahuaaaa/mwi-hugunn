import { createEl, escapeHtml, isFastVisible } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext } from "../../core/types";
import {
  AURA_ABILITY_SUFFIXES, CombatLuckEngine, formatBattleDuration, formatChatSummary,
  type BattlePlayerSnapshot, type CombatPriceMode, type CountedLootItem, type PlayerBattleAnalysis,
} from "./combat-luck-engine";
import {
  ensureItemsSpriteUrl, getCachedItemsSpriteUrl, getCombatPixelStyles, PIXEL_BAR_ICON_SVG, PIXEL_SWORD_SVG,
  renderLootBarState, renderModalDetailsHtml, renderModalHistoryHtml, renderModalOverviewHtml,
  type CombatHistoryViewEntry,
} from "./combat-pixel-ui";

const COUNTER_ID = "mwi-lite-combat-counter";
const LOOT_BAR_ID = "mwi-lite-combat-loot-bar";
const MODAL_ID = "mwi-lite-combat-modal";
const HISTORY_STORAGE_KEY = "combat_luck_history_v1";
const PRICE_MODE_STORAGE_KEY = "combat_luck_price_mode_v1";
const MAX_HISTORY_ENTRIES = 30;
const LOADOUT_BADGE_CLASS = "mwi-lite-loadout-enh";
const SCORE_BADGE_CLASS = "mwi-lite-combat-score";

interface ActiveBattleSession {
  startTimeSec: number; lastUpdatedTs: number; runCount: number; wave: number;
  players: BattlePlayerSnapshot[]; fromNewBattle: boolean;
}

const isCombatAction = (a: any) => Boolean(!a?.isDone && a?.actionHrid?.startsWith("/actions/combat/"));
const isLabExploreAction = (a: any) => Boolean(!a?.isDone && a?.actionHrid === "/actions/labyrinth/explore");
const readTier = (a: any) => Number(a?.difficultyTier ?? (a?.actionHrid?.includes("_elite") ? 1 : 0)) || 0;

function parsePlayerSnapshot(raw: any, currentCharId: number | string | null, fallbackName?: string): BattlePlayerSnapshot | null {
  if (!raw) return null;
  const charId = raw?.character?.id ?? raw?.characterId ?? currentCharId ?? 0;
  const loot: CountedLootItem[] = [];
  if (raw.totalLootMap && typeof raw.totalLootMap === "object") {
    for (const e of Object.values<any>(raw.totalLootMap)) {
      const count = Number(e?.count) || 0;
      if (e?.itemHrid && count > 0) loot.push({ itemHrid: e.itemHrid, count, enhancementLevel: Number(e.enhancementLevel) || 0 });
    }
  }
  const skillExp: Record<string, number> = {};
  if (raw.totalSkillExperienceMap && typeof raw.totalSkillExperienceMap === "object") {
    for (const [k, v] of Object.entries(raw.totalSkillExperienceMap)) { const n = Number(v) || 0; if (n > 0) skillExp[k] = n; }
  }
  const consumables = Array.isArray(raw.combatConsumables)
    ? raw.combatConsumables.filter((c: any) => c?.itemHrid).map((c: any) => ({ itemHrid: c.itemHrid, count: Number(c.count) || 0 }))
    : [];
  const auraAb = Array.isArray(raw.combatAbilities)
    ? raw.combatAbilities.find((ab: any) => AURA_ABILITY_SUFFIXES.some((s) => (ab?.abilityHrid || "").endsWith(s)))
    : null;
  const stats = raw?.combatDetails?.combatStats || {};
  return {
    characterId: charId,
    name: raw?.character?.name || fallbackName || `Player#${charId}`,
    isCurrentPlayer: fallbackName !== undefined || (currentCharId !== null && String(charId) === String(currentCharId)),
    loot, skillExp, consumables,
    combatDropQuantity: Number(stats.combatDropQuantity) || 0,
    combatDropRate: Number(stats.combatDropRate) || 0,
    combatRareFind: Number(stats.combatRareFind) || 0,
    drinkConcentration: Number(stats.drinkConcentration) || 0,
    deathCount: Number(raw.deathCount) || 0,
    aura: auraAb?.abilityHrid || null,
  };
}

export function createCombatLightTrackerModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let engine: CombatLuckEngine | null = null;
  let unsubs: Array<() => void> = [];
  let keydownHandler: ((e: KeyboardEvent) => void) | null = null;

  let session: ActiveBattleSession | null = null;
  let trackedCombatHrid: string | null = null;
  let trackedDifficultyTier = 0;
  let isLabyrinth = false;
  let labyrinthAttempt = 0;

  let priceMode: CombatPriceMode = "bid_net";
  let marketEpoch = "0";
  let priceBump = 0;
  let lastBarSignature = "";
  let modalTab: "overview" | "details" | "history" = "overview";
  let selectedPlayerKey: string | null = null;
  let lastHistorySaveTs = 0;

  const loadHistory = (): CombatHistoryViewEntry[] => {
    const list = ctx?.storage.get<CombatHistoryViewEntry[]>(HISTORY_STORAGE_KEY, []);
    return Array.isArray(list) ? list : [];
  };
  const saveHistoryList = (list: CombatHistoryViewEntry[]) => ctx?.storage.set(HISTORY_STORAGE_KEY, list.slice(0, MAX_HISTORY_ENTRIES));
  const resetSession = () => {
    session = null; trackedCombatHrid = null; trackedDifficultyTier = 0;
    isLabyrinth = false; labyrinthAttempt = 0; lastBarSignature = "";
  };
  const trackAction = (act: any) => {
    if (act?.actionHrid?.startsWith("/actions/combat/")) { trackedCombatHrid = act.actionHrid; trackedDifficultyTier = readTier(act); }
  };

  const resolveActiveCombatContext = () => {
    const actions = ctx?.gameData.getCharacterActions() || [];
    const activeAction = actions.find((a) => isCombatAction(a) || isLabExploreAction(a));
    const combatAct = actions.find(isCombatAction);
    const party = ctx?.gameData.getCharacterData()?.partyInfo?.party;

    let mapHrid: string | null = combatAct?.actionHrid || (party?.actionHrid?.startsWith("/actions/combat/") ? party.actionHrid : null) || trackedCombatHrid;
    const tier = combatAct ? readTier(combatAct) : party?.actionHrid?.startsWith("/actions/combat/") ? readTier(party) : trackedDifficultyTier;
    const isDungeon = Boolean(mapHrid && ctx?.gameData.getClientData()?.actionDetailMap?.[mapHrid]?.combatZoneInfo?.isDungeon);
    return { activeCombat: Boolean(activeAction || session), mapHrid, difficultyTier: tier, isDungeon };
  };

  const computeSessionAnalyses = () => {
    const { mapHrid, difficultyTier, isDungeon } = resolveActiveCombatContext();
    const clientData = ctx?.gameData.getClientData() ?? null;
    const mapName = mapHrid
      ? ctx?.i18n.getActionName(mapHrid) || mapHrid.replace("/actions/combat/", "")
      : ctx?.i18n.t("战斗统计", "Combat") || "Combat";
    if (!session || !engine || !session.players.length) {
      return { analyses: [] as PlayerBattleAnalysis[], primary: null as PlayerBattleAnalysis | null, mapHrid, mapName, difficultyTier, isDungeon };
    }
    const refSec = session.lastUpdatedTs > 0 ? session.lastUpdatedTs / 1000 : Date.now() / 1000;
    const durationSec = session.startTimeSec > 0 ? Math.max(1, refSec - session.startTimeSec) : 1;
    const analyses = session.players.map((player) =>
      engine!.analyzePlayer({
        clientData, mapHrid, difficultyTier, durationSec, runCount: session!.runCount,
        playerCount: Math.max(1, session!.players.length), player, priceMode, marketEpoch,
      })
    );
    const charId = ctx?.gameData.getCharacterId(), charName = ctx?.gameData.getCharacterName();
    const primary =
      analyses.find((a) => charId != null && String(a.characterId) === String(charId)) ||
      analyses.find((a) => charName && a.name === charName) ||
      analyses[0] || null;
    return { analyses, primary, mapHrid, mapName, difficultyTier, isDungeon };
  };

  const maybeRecordHistory = (force = false) => {
    if (!ctx || !session || session.runCount <= 1) return;
    const { primary, mapHrid, mapName, difficultyTier } = computeSessionAnalyses();
    if (!primary || !mapHrid) return;

    const bossWave = engine?.getMapRegistry().getMapEntry(ctx.gameData.getClientData(), mapHrid)?.spawnInfo.bossWave || 0;
    const now = Date.now();
    if (!force && !(bossWave > 0 && (session.runCount - 1) % bossWave === 0) && now - lastHistorySaveTs < 30000) return;

    lastHistorySaveTs = now;
    const startTime = Math.round(session.startTimeSec || now / 1000);
    const key = `${primary.characterId}:${mapHrid}:T${difficultyTier}:${startTime}`;
    const entry: CombatHistoryViewEntry = {
      key, characterId: primary.characterId, playerName: primary.name, mapHrid, mapName, difficultyTier, startTime,
      durationSec: primary.durationSec, runCount: primary.runCount, eph: primary.eph, income: primary.currentIncome,
      dailyIncome: primary.dailyIncome, dailyProfit: primary.dailyProfit, luck: primary.luck, priceMode: primary.priceMode,
    };
    saveHistoryList([entry, ...loadHistory().filter((h) => h.key !== key)]);
  };

  const refreshAllAndModal = () => {
    renderAll();
    if (document.getElementById(MODAL_ID)?.classList.contains("open")) renderModalContent();
  };

  const applyNewBattle = (data: any) => {
    if (!data) return;
    const charId = ctx?.gameData.getCharacterId() ?? null;
    const players = (Array.isArray(data.players) ? data.players : [])
      .map((p: any) => parsePlayerSnapshot(p, charId))
      .filter((p: BattlePlayerSnapshot | null): p is BattlePlayerSnapshot => p !== null);
    if (!players.length) return;
    isLabyrinth = false; labyrinthAttempt = 0;
    const startMs = data.combatStartTime ? new Date(data.combatStartTime).getTime() : 0;
    session = {
      startTimeSec: Number.isFinite(startMs) && startMs > 0 ? startMs / 1000 : Date.now() / 1000,
      lastUpdatedTs: Date.now(), runCount: Math.max(1, Number(data.battleId) || 1),
      wave: Number(data.wave ?? 0) || 0, players, fromNewBattle: true,
    };
    maybeRecordHistory(false);
    refreshAllAndModal();
  };

  const applyBattleUnitFallback = (data: any) => {
    if (session?.fromNewBattle || !data?.unit) return;
    const fallbackName = ctx?.gameData.getCharacterName() || ctx?.i18n.t("当前角色", "Current") || "Current";
    const player = parsePlayerSnapshot(data.unit, ctx?.gameData.getCharacterId() ?? null, fallbackName);
    if (!player) return;
    session = {
      startTimeSec: session?.startTimeSec || Date.now() / 1000, lastUpdatedTs: Date.now(),
      runCount: session?.runCount || 1, wave: session?.wave || 0, players: [player], fromNewBattle: false,
    };
    refreshAllAndModal();
  };

  const togglePriceMode = () => {
    priceMode = priceMode === "bid_net" ? "ask" : "bid_net";
    ctx?.storage.set(PRICE_MODE_STORAGE_KEY, priceMode);
    lastBarSignature = "";
    refreshAllAndModal();
  };

  const closeModal = () => document.getElementById(MODAL_ID)?.classList.remove("open");

  const ensureModal = (): HTMLElement => {
    const existing = document.getElementById(MODAL_ID);
    if (existing) return existing;
    const modal = createEl("div", {
      id: MODAL_ID, className: "mwi-px-modal-bg", "data-mwi-lite": "1",
      innerHTML: `<div class="mwi-px-panel mwi-combat-card">
        <div class="mwi-px-head mwi-combat-modal-header">
          <div class="mwi-combat-title-wrap"></div>
          <div class="mwi-combat-header-actions">
            <button type="button" class="mwi-px-btn mwi-combat-hbtn" data-action="toggle-price"></button>
            <button type="button" class="mwi-px-btn mwi-combat-hbtn" data-action="copy"></button>
            <button type="button" class="mwi-px-btn mwi-px-btn-red mwi-combat-close" data-action="close">×</button>
          </div>
        </div>
        <div class="mwi-combat-tabs"></div>
        <div class="mwi-combat-body"></div>
      </div>`,
      onClick: (e: Event) => {
        if (e.target === modal) { closeModal(); return; }
        const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-action],[data-tab],[data-player],[data-history-action]");
        if (!btn) return;
        if (btn.dataset.action === "close") closeModal();
        else if (btn.dataset.action === "toggle-price") togglePriceMode();
        else if (btn.dataset.action === "copy") {
          const { primary, mapName, difficultyTier } = computeSessionAnalyses();
          if (primary) {
            navigator.clipboard?.writeText(formatChatSummary(primary, mapName, difficultyTier, ctx?.i18n.isZh() ?? true)).catch(() => {});
            const orig = btn.textContent || "";
            btn.textContent = ctx?.i18n.t("✓ 已复制", "✓ Copied") || "✓ Copied";
            setTimeout(() => { if (btn.isConnected) btn.textContent = orig; }, 1400);
          }
        }
        const tab = btn.dataset.tab as "overview" | "details" | "history" | undefined;
        if (tab) { modalTab = tab; if (tab === "history") maybeRecordHistory(true); renderModalContent(); }
        if (btn.dataset.player) { selectedPlayerKey = btn.dataset.player; renderModalContent(); }
        if (btn.dataset.historyAction === "clear") { saveHistoryList([]); renderModalContent(); }
      },
    });
    document.body.appendChild(modal);
    return modal;
  };

  const openModal = (initialTab?: "overview" | "details" | "history") => {
    modalTab = initialTab ?? (session ? modalTab : "history");
    ensureModal().classList.add("open");
    renderModalContent();
  };

  const renderModalContent = () => {
    const modal = document.getElementById(MODAL_ID);
    if (!modal || !ctx) return;
    const isZh = ctx.i18n.isZh();
    const { analyses, primary, mapName, difficultyTier } = computeSessionAnalyses();
    const titleWrap = modal.querySelector(".mwi-combat-title-wrap");
    const tabsEl = modal.querySelector(".mwi-combat-tabs");
    const bodyEl = modal.querySelector(".mwi-combat-body");
    if (!titleWrap || !tabsEl || !bodyEl) return;

    const cardEl = modal.querySelector(".mwi-combat-card");
    cardEl?.classList.toggle("is-solo", modalTab === "overview" && analyses.length === 1);
    cardEl?.classList.toggle("is-party", modalTab === "overview" && analyses.length > 1);

    const ephStr = primary && primary.completedRuns > 0 ? `${primary.eph.toFixed(1)} EPH` : `#${session?.runCount || 0}`;
    titleWrap.innerHTML = session && primary
      ? `${PIXEL_SWORD_SVG}<span class="mwi-combat-map-name">${escapeHtml(mapName)}</span> <span class="mwi-combat-badge">T${difficultyTier}</span> <span class="mwi-combat-meta">${escapeHtml(ephStr)} · ${escapeHtml(formatBattleDuration(primary.durationSec))} · #${primary.runCount}</span>`
      : `${PIXEL_SWORD_SVG}<span class="mwi-combat-map-name">${escapeHtml(isZh ? "康康战斗统计" : "Combat Luck Stats")}</span>`;

    const priceBtn = modal.querySelector('[data-action="toggle-price"]');
    if (priceBtn) priceBtn.textContent = priceMode === "bid_net" ? (isZh ? "估值: Bid净值" : "Price: Bid Net") : (isZh ? "估值: Ask" : "Price: Ask");
    const copyBtn = modal.querySelector<HTMLElement>('[data-action="copy"]');
    if (copyBtn) { copyBtn.style.display = primary ? "" : "none"; copyBtn.textContent = isZh ? "复制战报" : "Copy"; }

    const tabs: Array<["overview" | "details" | "history", string]> = [
      ["overview", isZh ? "总览" : "Overview"], ["details", isZh ? "掉落明细与消耗" : "Drops & Costs"], ["history", isZh ? "历史记录" : "History"],
    ];
    tabsEl.innerHTML = tabs
      .map(([id, lbl]) => `<button type="button" class="mwi-combat-tab ${modalTab === id ? "active" : ""}" data-tab="${id}">${escapeHtml(lbl)}</button>`)
      .join("");

    const itemSpriteUrl = getCachedItemsSpriteUrl();
    if (!itemSpriteUrl && (modalTab === "overview" || modalTab === "details")) {
      void ensureItemsSpriteUrl(() => {
        if (document.getElementById(MODAL_ID)?.classList.contains("open")) renderModalContent();
      });
    }

    if (modalTab === "overview") bodyEl.innerHTML = renderModalOverviewHtml({ analyses, primary, i18n: ctx.i18n, itemSpriteUrl });
    else if (modalTab === "details") {
      const activeStat = analyses.find((a) => String(a.characterId) === selectedPlayerKey) || primary || analyses[0] || null;
      if (activeStat) selectedPlayerKey = String(activeStat.characterId);
      bodyEl.innerHTML = renderModalDetailsHtml({ analyses, activeStat, selectedPlayerKey, i18n: ctx.i18n, itemSpriteUrl });
    } else bodyEl.innerHTML = renderModalHistoryHtml({ history: loadHistory(), i18n: ctx.i18n });
  };

  const removeLootBar = () => { const el = document.getElementById(LOOT_BAR_ID); if (el) { el.remove(); lastBarSignature = ""; } };

  const renderAll = () => {
    if (!ctx) return;
    const activeRoute = ctx.domScheduler.getActiveRoute();
    const isCombatRoute = activeRoute === "combat" || activeRoute === "labyrinth";
    if (!session && !isLabyrinth && !isCombatRoute) { document.getElementById(COUNTER_ID)?.remove(); removeLootBar(); return; }

    const isZh = ctx.i18n.isZh();
    const { activeCombat, isDungeon } = resolveActiveCombatContext();

    const nameRow = document.querySelector('[class*="Header_actionName"]');
    if (nameRow) {
      const hasCount = isLabyrinth ? labyrinthAttempt > 0 : Boolean(session && session.runCount > 0);
      if (!activeCombat || !hasCount) document.getElementById(COUNTER_ID)?.remove();
      else {
        let counterEl = document.getElementById(COUNTER_ID);
        if (!counterEl) { counterEl = createEl("span", { id: COUNTER_ID, "data-mwi-lite": "1" }); nameRow.appendChild(counterEl); }
        const text = isLabyrinth ? ` · #${labyrinthAttempt}` : isDungeon ? ` · W${session?.wave ?? 0} · #${session?.runCount ?? 0}` : ` · #${session?.runCount ?? 0}`;
        if (counterEl.textContent !== text) counterEl.textContent = text;
      }
    }

    if (!isCombatRoute) { removeLootBar(); return; }
    const routeEl = ctx.domScheduler.getActiveRouteElement();
    const combatPanel =
      (routeEl && /BattlePanel_/.test(routeEl.className) ? routeEl : null) ||
      document.querySelector('[class*="BattlePanel_"]') ||
      (routeEl && /CombatPanel_/.test(routeEl.className) ? routeEl : null) ||
      document.querySelector('[class*="CombatPanel_"]');
    if (!combatPanel) { removeLootBar(); return; }

    const { primary } = computeSessionAnalyses();
    const historyCount = loadHistory().length;
    if ((!activeCombat || !session || !primary) && historyCount === 0) { removeLootBar(); return; }

    let summary = document.getElementById(LOOT_BAR_ID);
    if (!summary) {
      summary = createEl("div", {
        id: LOOT_BAR_ID, className: "mwi-px-card", "data-mwi-lite": "1",
        innerHTML: `<span class="mwi-combat-bar-metrics"></span><span class="mwi-combat-bar-actions"><button type="button" class="mwi-px-btn mwi-combat-bar-btn" data-bar-action="price"></button><button type="button" class="mwi-px-btn mwi-combat-bar-btn" data-bar-action="details"></button></span>`,
        onClick: (e: Event) => {
          const act = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-bar-action]")?.dataset.barAction;
          if (act === "price") togglePriceMode();
          else if (act === "details") openModal(session && computeSessionAnalyses().primary ? "overview" : "history");
        },
      });
      const gainedExp = combatPanel.querySelector('[class*="BattlePanel_gainedExp"]');
      if (gainedExp?.parentElement) gainedExp.insertAdjacentElement("afterend", summary);
      else combatPanel.insertBefore(summary, combatPanel.firstChild);
      lastBarSignature = "";
    }

    const metricsEl = summary.querySelector<HTMLElement>(".mwi-combat-bar-metrics");
    const priceBtnEl = summary.querySelector<HTMLButtonElement>('[data-bar-action="price"]');
    const detailsBtnEl = summary.querySelector<HTMLButtonElement>('[data-bar-action="details"]');
    if (!metricsEl || !priceBtnEl || !detailsBtnEl) return;

    if (!activeCombat || !session || !primary) {
      const sig = `hist:${historyCount}:${isZh}`;
      if (sig !== lastBarSignature) {
        lastBarSignature = sig;
        metricsEl.innerHTML = "";
        priceBtnEl.style.display = "none";
        detailsBtnEl.innerHTML = `${PIXEL_BAR_ICON_SVG}<span>${escapeHtml(isZh ? `战斗历史 (${historyCount})` : `History (${historyCount})`)}</span>`;
      }
      return;
    }

    const bar = renderLootBarState({ primary, priceMode, i18n: ctx.i18n });
    if (bar.signature !== lastBarSignature) {
      lastBarSignature = bar.signature;
      priceBtnEl.style.display = "";
      metricsEl.innerHTML = bar.metricsHtml;
      priceBtnEl.textContent = bar.priceLabel;
      detailsBtnEl.innerHTML = `${PIXEL_BAR_ICON_SVG}<span>${escapeHtml(bar.detailsLabel)}</span>`;
    }
  };

  return {
    id: "combat-light-tracker",
    nameZh: "康康战斗掉落与运气统计",
    nameEn: "Kangkang Combat & Luck Tracker",
    descriptionZh: "采用康康运气统计路线：16-bit 像素风 HUD 状态栏与紧凑战报弹窗，提供运气%、日均净利与明细统计",
    descriptionEn: "Kangkang Luck route with 16-bit pixel HUD & compact modal: FFT luck %, daily net profit and breakdown",
    category: "combat",
    defaultEnabled: true,
    domScope: DOM_SCOPE.ROUTE | DOM_SCOPE.HEADER | DOM_SCOPE.MODAL,

    init(context) {
      ctx = context;
      engine = new CombatLuckEngine(ctx.marketStore);
      priceMode = ctx.storage.get<string>(PRICE_MODE_STORAGE_KEY, "bid_net") === "ask" ? "ask" : "bid_net";
      marketEpoch = ctx.marketStore.isPricesLoaded() ? `loaded:${++priceBump}` : `init:${++priceBump}`;
      keydownHandler = (e: KeyboardEvent) => { if (e.key === "Escape") closeModal(); };
      document.addEventListener("keydown", keydownHandler);

      unsubs = [
        ctx.addStyle("combat-light-tracker", getCombatPixelStyles({ counterId: COUNTER_ID, lootBarId: LOOT_BAR_ID, modalId: MODAL_ID })),
        ctx.marketStore.onPriceUpdate(() => { marketEpoch = `upd:${++priceBump}`; lastBarSignature = ""; refreshAllAndModal(); }),
        ctx.wsBus.on("init_client_data", () => { engine?.clearCache(); renderAll(); }),
        ctx.wsBus.on("init_character_data", (data) => {
          resetSession();
          trackAction((Array.isArray(data?.characterActions) && data.characterActions.find(isCombatAction)) || data?.partyInfo?.party);
          renderAll();
        }),
        ctx.wsBus.on("new_battle", applyNewBattle),
        ctx.wsBus.on("battle_unit_fetched", applyBattleUnitFallback),
        ctx.wsBus.on("labyrinth_updated", (data) => {
          const lab = data?.labyrinth;
          if (!lab?.isActive || !(ctx?.gameData.getCharacterActions() || []).some(isLabExploreAction)) return;
          try {
            const path = JSON.parse(lab.pathData || "[]"), active = path[path.length - 1];
            const room = lab.roomData?.[active?.y]?.[active?.x];
            if (room?.roomType === "/labyrinth_room_types/combat" && (room.entryCount || 0) > 0) {
              isLabyrinth = true; labyrinthAttempt = room.entryCount; renderAll();
            }
          } catch { /* ignore */ }
        }),
        ctx.wsBus.on("action_completed", (data) => {
          if (isCombatAction(data?.endCharacterAction)) trackAction(data.endCharacterAction);
          if (session && !session.fromNewBattle) renderAll();
        }),
        ctx.wsBus.on("actions_updated", (data) => {
          const actions = ctx?.gameData.getCharacterActions() || [];
          trackAction(actions.find(isCombatAction));
          const hasAny = actions.some((a) => isCombatAction(a) || isLabExploreAction(a));
          const ended = Array.isArray(data?.endCharacterActions) && data.endCharacterActions.some((a: any) => a?.isDone && a?.actionHrid?.startsWith("/actions/combat/"));
          if (!hasAny && (ended || actions.length > 0)) { maybeRecordHistory(true); resetSession(); renderAll(); }
        }),
        ctx.wsBus.on("party_updated", (data) => trackAction(data?.partyInfo?.party)),
      ];

      const cachedBattle = ctx.gameData.getBattleData();
      if (cachedBattle?.players?.length) applyNewBattle(cachedBattle);

      return () => {
        unsubs.forEach((u) => u()); unsubs = [];
        if (keydownHandler) { document.removeEventListener("keydown", keydownHandler); keydownHandler = null; }
        [COUNTER_ID, LOOT_BAR_ID, MODAL_ID].forEach((id) => document.getElementById(id)?.remove());
        engine?.clearCache(); engine = null; resetSession(); ctx = null;
      };
    },

    onDom() { renderAll(); },
  };
}

export function createLoadoutBadgeModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;

  const renderBadges = () => {
    if (!ctx) return;
    const root = ctx.domScheduler.getActiveRouteElement() || document;
    const equipDiv = root.querySelector<HTMLElement>('[class*="LoadoutsPanel_selectedLoadout"] [class*="LoadoutsPanel_equipment"]');
    if (!equipDiv || !isFastVisible(equipDiv)) return;

    const enhMap = new Map<string, number>();
    for (const item of ctx.gameData.getCharacterItems()) {
      const lvl = item?.enhancementLevel || 0;
      if (item?.itemHrid && lvl > (enhMap.get(item.itemHrid) || 0)) enhMap.set(item.itemHrid, lvl);
    }

    const uses = equipDiv.querySelectorAll("use"), pairs: Array<[Element, number]> = [];
    let sig = "";
    for (let i = 0; i < uses.length; i++) {
      const u = uses[i], href = u.getAttribute("href") || u.getAttribute("xlink:href") || "";
      if (!href.includes("items_sprite")) continue;
      const slug = href.split("#")[1], enh = slug ? enhMap.get(`/items/${slug}`) || 0 : 0;
      sig += `${slug}:${enh}|`;
      if (enh > 0) pairs.push([u, enh]);
    }
    if (equipDiv.dataset.mwiEnhSig === sig) return;
    equipDiv.dataset.mwiEnhSig = sig;

    equipDiv.querySelectorAll(`.${LOADOUT_BADGE_CLASS}`).forEach((el) => el.remove());
    for (const [useEl, enh] of pairs) {
      const slot = useEl.closest('[class*="LoadoutsPanel_equipmentSlot"], [class*="Item_itemContainer"]') || useEl.parentElement?.parentElement;
      if (!slot) continue;
      if (getComputedStyle(slot).position === "static") (slot as HTMLElement).style.position = "relative";
      slot.appendChild(createEl("span", { className: LOADOUT_BADGE_CLASS, "data-mwi-lite": "1", textContent: `+${enh}` }));
    }
  };

  return {
    id: "combat-loadout-badge",
    nameZh: "配装强化等级角标",
    nameEn: "Loadout Enhancement Badges",
    descriptionZh: "在配装面板装备图标上直接显示仓库最高 +N 强化等级",
    descriptionEn: "Overlay +N enhancement level badges on equipment icons in Loadouts panel",
    category: "combat",
    defaultEnabled: true,
    routes: ["combat", "labyrinth", "production", "tasks", "other"],
    domScope: DOM_SCOPE.ROUTE,
    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        "combat-loadout-badge",
        `.${LOADOUT_BADGE_CLASS} { position: absolute; top: 1px; left: 2px; z-index: 5; font: 800 10px/1.2 var(--mwi-px-mono, monospace); color: var(--mwi-px-gold, #fde047); background: #0e1634; border: 1px solid var(--mwi-px-border-inner, #4f6fc4); padding: 0 3px; pointer-events: none; text-shadow: 1px 1px 0 #070b16; }`
      );
      return () => {
        unregStyle?.(); unregStyle = null;
        document.querySelectorAll(`.${LOADOUT_BADGE_CLASS}`).forEach((el) => el.remove());
        document.querySelectorAll<HTMLElement>("[data-mwi-enh-sig]").forEach((el) => delete el.dataset.mwiEnhSig);
        ctx = null;
      };
    },
    onDom() { renderBadges(); },
  };
}

const COMBAT_HOUSES = ["archery_range", "armory", "dining_room", "library", "observatory", "gym", "alchemy_lab"];

export function createCombatScoreModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unsubs: Array<() => void> = [];
  let lastProfile: any | null = null;

  const marketVal = (hrid: string, enh = 0) => { const p = ctx?.marketStore.getPrice(hrid, enh); return p?.ask ?? p?.bid ?? 0; };

  const computeScore = (profileWrapper: any) => {
    const profile = profileWrapper?.profile || profileWrapper || {}, clientData = ctx?.gameData.getClientData();
    if (!clientData) return { total: 0, house: 0, ability: 0, gear: 0 };

    let houseCost = 0, abilityCost = 0, gearCost = 0;
    for (const [roomHrid, info] of Object.entries<any>(profile.characterHouseRoomMap || {})) {
      const costsMap = COMBAT_HOUSES.some((k) => roomHrid.includes(k)) ? clientData.houseRoomDetailMap?.[roomHrid]?.upgradeCostsMap : null;
      if (!costsMap) continue;
      for (let i = 1; i <= (info?.level || 0); i++) {
        for (const c of costsMap[i] || []) houseCost += (c.itemHrid === "/items/coin" ? 1 : marketVal(c.itemHrid)) * (c.count || 0);
      }
    }
    const expTable = clientData.abilityExperienceThresholdTable || clientData.levelExperienceTable || [];
    for (const ab of profile.equippedAbilities || []) {
      const bookPrice = ab?.abilityHrid && ab.level ? marketVal(`/items/${ab.abilityHrid.replace("/abilities/", "")}`) : 0;
      if (bookPrice > 0) abilityCost += Math.ceil((expTable[ab.level] || ab.level * 50) / 50) * bookPrice;
    }
    const wearableEntries = profile.wearableItemMap instanceof Map
      ? Array.from(profile.wearableItemMap.values())
      : Object.values<any>(profile.wearableItemMap || {});
    for (const item of wearableEntries) {
      if (!item?.itemHrid) continue;
      const enh = item.enhancementLevel || 0, direct = marketVal(item.itemHrid, enh);
      gearCost += direct > 0 ? direct : marketVal(item.itemHrid) * Math.pow(1.35, Math.min(enh, 12));
    }
    const house = houseCost / 1e6, ability = abilityCost / 1e6, gear = gearCost / 1e6;
    return { total: house + ability + gear, house, ability, gear };
  };

  const injectScore = () => {
    if (!ctx) return;
    document.querySelectorAll('[class*="Profile_profile"]').forEach((panel) => {
      if (panel.querySelector(`.${SCORE_BADGE_CLASS}`) || !isFastVisible(panel)) return;
      const charData = ctx!.gameData.getCharacterData();
      const source = lastProfile || (charData ? {
        profile: {
          characterHouseRoomMap: Object.fromEntries(ctx!.gameData.getHouseRooms()),
          wearableItemMap: Object.fromEntries(ctx!.gameData.getCharacterItems().filter((i) => i.itemLocationHrid !== "/item_locations/inventory").map((i) => [i.itemLocationHrid, i])),
        },
      } : null);
      const s = source ? computeScore(source) : null;
      if (!s || s.total <= 0) return;

      const badge = createEl("div", {
        className: `mwi-px-card ${SCORE_BADGE_CLASS}`, "data-mwi-lite": "1",
        textContent: `🛡 ${ctx!.i18n.t("战斗评分", "Combat Score")}: ${s.total.toFixed(1)}M (${ctx!.i18n.t("房", "H")} ${s.house.toFixed(1)} + ${ctx!.i18n.t("技", "A")} ${s.ability.toFixed(1)} + ${ctx!.i18n.t("装", "G")} ${s.gear.toFixed(1)})`,
      });
      const header =
        panel.querySelector('[class*="Profile_characterName"]') ||
        panel.querySelector('[class*="Profile_header"]') ||
        panel.firstElementChild;
      header?.parentElement?.insertBefore(badge, header.nextSibling);
    });
  };

  return {
    id: "combat-score",
    nameZh: "角色战斗评分",
    nameEn: "Combat Score",
    descriptionZh: "在角色资料面板展示综合战力估值（战斗房屋 + 已装备技能书 + 装备价值）",
    descriptionEn: "Show Combat Score breakdown (houses + equipped abilities + gear) on Profile panel",
    category: "combat",
    defaultEnabled: true,
    domScope: DOM_SCOPE.MODAL,
    init(context) {
      ctx = context;
      unsubs = [
        ctx.addStyle("combat-score", `.${SCORE_BADGE_CLASS} { display: inline-block; margin: 4px 0; padding: 3px 9px; box-shadow: 0 0 0 1px #070b16, inset 1px 1px 0 #293e7a; color: var(--mwi-px-accent, #93c5fd); font-size: 12px; font-weight: 700; }`),
        ctx.wsBus.on("profile_shared", (data) => {
          lastProfile = data;
          document.querySelectorAll(`.${SCORE_BADGE_CLASS}`).forEach((el) => el.remove());
          ctx?.domScheduler.scheduleRun(false);
        }),
      ];
      return () => {
        unsubs.forEach((u) => u()); unsubs = [];
        document.querySelectorAll(`.${SCORE_BADGE_CLASS}`).forEach((el) => el.remove());
        lastProfile = null; ctx = null;
      };
    },
    onDom() { injectScore(); },
  };
}
