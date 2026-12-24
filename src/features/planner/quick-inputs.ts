import { createEl } from "../../core/dom-utils";
import type { FeatureModule, KernelContext } from "../../core/types";
import { estimateActionTiming } from "./action-time-math";
import { computeMaterialLimit } from "./material-limit";
import {
  findSelectedLoadout,
  formatActionCount,
  getLocalizedNameLookup,
  parsePositiveActionCount,
  resolveDetailAction,
  setReactInputValue,
} from "./planner-utils";

const QUICK_INPUTS_ID = "mwi-lite-quick-inputs";
const ADD_MODE_STORAGE_KEY = "planner_quick_inputs_add_mode_v1";
const HOUR_PRESETS = [0.5, 1, 2, 4, 8, 12, 24] as const;
const COUNT_PRESETS = [["1", 1], ["10", 10], ["100", 100], ["1K", 1000], ["10K", 10000]] as const;
const BTN_BASE = "Button_button__1Fe9z Button_small__3fqC7 mwi-px-btn mwi-lite-qi-btn";

export function createQuickInputsModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let addMode = false;
  let refreshTimer: number | null = null;

  const injectOrRefresh = () => {
    if (!ctx) return;
    const detail = document.querySelector<HTMLElement>('[class*="SkillActionDetail_skillActionDetail"]');
    const firstSection = detail?.querySelector<HTMLElement>('[class*="maxActionCountInput"]');
    const mainInput = firstSection?.querySelector<HTMLInputElement>('input[class*="Input_input"]');
    if (!detail || !firstSection || !mainInput) return;

    const clientData = ctx.gameData.getClientData(), lookup = getLocalizedNameLookup(ctx);
    const resolved = clientData && lookup ? resolveDetailAction(detail, clientData, lookup) : null;
    const actionHrid = resolved?.actionHrid || "", action = resolved?.action || null;
    const isCombat = resolved ? resolved.isCombat : Boolean(detail.closest('[class*="CombatPanel_combatPanel"]'));
    const characterLoadouts = ctx.gameData.getCharacterLoadouts();
    const { loadoutId, loadout } = findSelectedLoadout(detail, action?.type || "", characterLoadouts);
    const buffSources = ctx.gameData.getActionTypeBuffSources();

    const characterTalismans = ctx.gameData.getCharacterTalismans();
    let effectiveSecPerCount = 0;
    if (!isCombat && actionHrid && clientData) {
      const currentActions = [...ctx.gameData.getCharacterActions()].sort((a, b) => (a.ordinal ?? 0) - (b.ordinal ?? 0));
      effectiveSecPerCount = estimateActionTiming({
        action: loadoutId ? { actionHrid, characterLoadoutID: loadoutId } : { actionHrid },
        actionIndex: loadoutId ? 1 : 0,
        currentActionLoadoutId: currentActions[0]?.characterLoadoutID ?? null,
        clientData, buffSources,
        characterSkills: ctx.gameData.getCharacterSkills(), characterItems: ctx.gameData.getCharacterItems(),
        characterQuests: ctx.gameData.getCharacterQuests(), characterLoadouts,
        drinkSlotsMap: ctx.gameData.getActionTypeDrinkSlots(),
        characterTalismans,
      }).effectiveSecPerCount;
    }

    const maxLimit = action && !isCombat && lookup
      ? computeMaterialLimit({
          actionDetail: action, clientData, characterItems: ctx.gameData.getCharacterItems(),
          drinkSlotsMap: ctx.gameData.getActionTypeDrinkSlots(), loadout,
          activeConsumableBuffs: buffSources.consumable?.[action.type || ""],
          characterTalismans,
        })
      : { isInfinite: true, max: Infinity, bottleneckHrid: "" };
    const bottleneck = maxLimit.bottleneckHrid && lookup ? lookup.getItemName(maxLimit.bottleneckHrid) : "";

    const sig = `${actionHrid}|${loadoutId ?? ""}|${effectiveSecPerCount.toFixed(3)}|${maxLimit.isInfinite ? "inf" : maxLimit.max}|${addMode ? 1 : 0}|${ctx.i18n.getLang()}`;
    let container = detail.querySelector<HTMLElement>(`#${QUICK_INPUTS_ID}`);
    if (container && container.dataset.mwiSig === sig) return;
    if (!container) {
      container = createEl("div", { id: QUICK_INPUTS_ID, "data-mwi-lite": "1" });
      firstSection.insertAdjacentElement("afterend", container);
    }
    container.dataset.mwiSig = sig;
    container.textContent = "";

    const applyValue = (val: number) => {
      const target = addMode ? (parsePositiveActionCount(mainInput) ?? 0) + val : val;
      setReactInputValue(mainInput, Math.max(0, Math.floor(target)), false);
    };

    const makeBtn = (extraCls: string, textContent: string, title: string, onRun: () => void, dataset?: Record<string, string>) =>
      createEl("button", {
        type: "button", className: extraCls ? `${BTN_BASE} ${extraCls}` : BTN_BASE, textContent, title, dataset,
        onClick: (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); onRun(); },
      });

    if (!isCombat && effectiveSecPerCount > 0) {
      container.appendChild(
        createEl(
          "div",
          { className: "mwi-lite-qi-row" },
          ...HOUR_PRESETS.map((h) => {
            const count = Math.max(1, Math.round((h * 3600) / effectiveSecPerCount));
            return makeBtn("mwi-lite-qi-hour", `${h}h`, `${h}h ≈ ${count.toLocaleString()} ${ctx!.i18n.t("次", "acts")} (${effectiveSecPerCount.toFixed(2)}s/${ctx!.i18n.t("次", "act")})`, () => applyValue(count));
          })
        )
      );
    }

    const { t } = ctx.i18n;
    const addTitle = addMode ? t("累加模式已开启：点击按钮累加数量", "Add Mode ON: click presets to add to current value") : t("点击开启累加模式 (+)", "Click to enable Add Mode (+)");
    const maxText = maxLimit.isInfinite ? "∞" : `Max(${formatActionCount(maxLimit.max)})`;
    const maxTitle = maxLimit.isInfinite
      ? t("设为无限次 (∞)", "Set unlimited (∞)")
      : `${t("最大可做", "Max craftable")}: ${maxLimit.max.toLocaleString()}${bottleneck ? ` · ${t("受限材料", "Bottleneck")}: ${bottleneck}` : ""}`;

    container.appendChild(
      createEl(
        "div",
        { className: "mwi-lite-qi-row" },
        makeBtn(addMode ? "mwi-lite-qi-add mwi-px-btn-green" : "mwi-lite-qi-add", "+", addTitle, () => {
          addMode = !addMode;
          ctx?.storage.set(ADD_MODE_STORAGE_KEY, addMode);
          injectOrRefresh();
        }, { active: addMode ? "1" : "0" }),
        ...COUNT_PRESETS.map(([lbl, val]) => makeBtn("", addMode ? `+${lbl}` : lbl, `${addMode ? "+" : ""}${val.toLocaleString()}`, () => applyValue(val))),
        makeBtn("mwi-lite-qi-max mwi-px-btn-gold", maxText, maxTitle, () => {
          if (!maxLimit.isInfinite) return applyValue(maxLimit.max);
          const infBtn = firstSection.querySelector<HTMLButtonElement>('button:has([aria-label="Unlimited"])');
          if (infBtn && !infBtn.disabled) infBtn.click();
          else setReactInputValue(mainInput, "∞", false);
        })
      )
    );
  };

  const scheduleRefresh = () => {
    if (refreshTimer !== null) return;
    refreshTimer = window.setTimeout(() => { refreshTimer = null; injectOrRefresh(); }, 60);
  };

  return {
    id: "planner-quick-inputs",
    nameZh: "动作快捷数量输入",
    nameEn: "Quick Input Buttons",
    descriptionZh: "在技能/战斗详情数量框下方添加快捷小时(0.5h~24h)、固定次数(1~10K)、累加(+)与最大可做(Max)按钮。",
    descriptionEn: "Adds preset hour (0.5h–24h), count (1–10K), add (+) mode, and Max craftable buttons to action details.",
    category: "planner",
    defaultEnabled: true,
    routes: ["production", "combat", "tasks"],

    init(context) {
      ctx = context;
      addMode = context.storage.get<boolean>(ADD_MODE_STORAGE_KEY, false);
      const unregStyle = context.addStyle(
        "planner-quick-inputs-css",
        `#${QUICK_INPUTS_ID}{display:flex;flex-direction:column;gap:4px;margin:4px 0 6px}
#${QUICK_INPUTS_ID} .mwi-lite-qi-row{display:flex;flex-wrap:wrap;align-items:center;gap:4px}
#${QUICK_INPUTS_ID} .mwi-lite-qi-btn{height:22px!important;min-width:26px!important;padding:0 7px!important;font-size:11px!important;line-height:20px!important;border-radius:0!important;box-shadow:0 0 0 1px #080d1a!important}
#${QUICK_INPUTS_ID} .mwi-lite-qi-hour{border-color:#60a5fa!important;color:#dbeafe!important}
#${QUICK_INPUTS_ID} .mwi-lite-qi-add[data-active="1"]{background:var(--mwi-px-btn-green)!important;border-color:var(--mwi-px-green,#4ade80)!important;color:#f0fdf4!important}
#${QUICK_INPUTS_ID} .mwi-lite-qi-max{background:var(--mwi-px-btn-gold)!important;border-color:var(--mwi-px-gold,#fde047)!important;color:#fef08a!important}`
      );
      const unsubs = [
        context.gameData.on("items_updated", scheduleRefresh),
        context.gameData.on("character_initialized", scheduleRefresh),
        context.wsBus.on("actions_updated", scheduleRefresh),
        context.wsBus.on("consumable_buffs_updated", scheduleRefresh),
      ];
      return () => {
        if (refreshTimer !== null) { window.clearTimeout(refreshTimer); refreshTimer = null; }
        unsubs.forEach((u) => u());
        unregStyle();
        document.getElementById(QUICK_INPUTS_ID)?.remove();
        ctx = null;
      };
    },

    onDom() { injectOrRefresh(); },
  };
}
