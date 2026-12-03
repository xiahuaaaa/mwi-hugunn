import { domScheduler } from "./dom-scheduler";
import { createEl } from "./dom-utils";
import { i18n } from "./i18n";
import { getHugunnIconSvg } from "./pixel-theme";
import { registry } from "./registry";
import { addStyle } from "./storage";
import { DOM_SCOPE, type FeatureCategory } from "./types";
import { HUGUNN_VERSION } from "./version";

declare const GM_registerMenuCommand: ((name: string, fn: () => void) => void) | undefined;

const SETTINGS_BTN_ID = "mwi-lite-settings-btn";
const SETTINGS_MODAL_ID = "mwi-lite-settings-modal";

const CATEGORY_LABELS: Record<FeatureCategory, [string, string]> = {
  market: ["市场与经济", "Market & Economy"],
  planner: ["规划与队列", "Planner & Queue"],
  combat: ["战斗与迷宫", "Combat & Labyrinth"],
};

export function mountSettingsUI(isWorkerActiveFn: () => boolean): void {
  addStyle(
    "settings-ui",
    `
    #${SETTINGS_BTN_ID} { margin-left: 8px; gap: 5px; user-select: none; }
    #${SETTINGS_BTN_ID}.mwi-lite-floating { position: fixed; right: 14px; bottom: 14px; z-index: 9500; box-shadow: 0 0 0 2px #070b16, 0 4px 12px rgba(0,0,0,0.6); }
    #${SETTINGS_MODAL_ID} { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
    #${SETTINGS_MODAL_ID} .mwi-lite-card { width: min(640px, 92vw); max-height: 82vh; display: flex; flex-direction: column; overflow: hidden; }
    #${SETTINGS_MODAL_ID} .mwi-lite-title { display: inline-flex; align-items: center; gap: 7px; font-size: 15px; font-weight: 800; color: #fff; text-shadow: 2px 2px 0 #070b16; }
    #${SETTINGS_MODAL_ID} .mwi-lite-status { font-size: 11.5px; color: var(--mwi-px-sub); margin-top: 2px; font-family: var(--mwi-px-mono); }
    #${SETTINGS_MODAL_ID} .mwi-lite-body { padding: 12px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
    #${SETTINGS_MODAL_ID} .mwi-lite-group-title { font-size: 11.5px; font-weight: 800; color: var(--mwi-px-gold); margin-bottom: 6px; padding-bottom: 3px; border-bottom: 1px dashed #2b3f7d; }
    #${SETTINGS_MODAL_ID} .mwi-lite-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 10px; background: var(--mwi-px-card-bg); border: 1px solid #2b3f7d; margin-bottom: 5px; cursor: pointer; }
    #${SETTINGS_MODAL_ID} .mwi-lite-row:hover { border-color: var(--mwi-px-border); }
    #${SETTINGS_MODAL_ID} .mwi-lite-row-name { font-size: 13px; font-weight: 700; color: #f8fafc; }
    #${SETTINGS_MODAL_ID} .mwi-lite-row-desc { font-size: 11px; color: var(--mwi-px-sub); margin-top: 2px; line-height: 1.35; }
    #${SETTINGS_MODAL_ID} input[type="checkbox"] { width: 16px; height: 16px; accent-color: #4ade80; flex-shrink: 0; cursor: pointer; }
    #${SETTINGS_MODAL_ID} .mwi-lite-credits { margin-top: 4px; padding: 8px 11px; background: #091024; border: 1px solid var(--mwi-px-border-inner); font-size: 10.5px; line-height: 1.5; color: var(--mwi-px-muted); }
    #${SETTINGS_MODAL_ID} .mwi-lite-credits b { color: var(--mwi-px-sub); }
    `
  );

  const renderModal = (): HTMLElement => {
    let modal = document.getElementById(SETTINGS_MODAL_ID);
    if (!modal) {
      modal = createEl("div", { id: SETTINGS_MODAL_ID, className: "mwi-px-modal-bg", "data-mwi-lite": "1" });
      modal.addEventListener("click", (ev) => {
        if (ev.target === modal) modal?.classList.remove("open");
      });
      document.body.appendChild(modal);
    }

    const items = registry.list();
    const enabledCount = items.filter((i) => i.enabled).length;
    const workerTxt = isWorkerActiveFn()
      ? i18n.t("迷宫 Worker 运行中 (1 线程)", "Labyrinth Worker Active (1 thread)")
      : i18n.t("迷宫 Worker 休眠 (0 线程)", "Labyrinth Worker Idle (0 threads)");

    const groupsHtml = (["market", "planner", "combat"] as FeatureCategory[])
      .map((cat) => {
        const list = items.filter((x) => x.module.category === cat);
        if (!list.length) return "";
        const [zhCat, enCat] = CATEGORY_LABELS[cat];
        const rowsHtml = list
          .map(
            ({ module, enabled }) =>
              `<label class="mwi-lite-row"><div><div class="mwi-lite-row-name">${i18n.t(module.nameZh, module.nameEn)}</div><div class="mwi-lite-row-desc">${i18n.t(module.descriptionZh, module.descriptionEn)}</div></div><input type="checkbox" data-mwi-lite-toggle="${module.id}" ${enabled ? "checked" : ""} /></label>`
          )
          .join("");
        return `<div><div class="mwi-lite-group-title">${i18n.t(zhCat, enCat)}</div>${rowsHtml}</div>`;
      })
      .join("");

    modal.innerHTML = `
      <div class="mwi-lite-card mwi-px-panel">
        <div class="mwi-lite-header mwi-px-head">
          <div>
            <div class="mwi-lite-title">${getHugunnIconSvg(18)}<span>MWI · Hugunn v${HUGUNN_VERSION}</span></div>
            <div class="mwi-lite-status">${i18n.t(`已启用 ${enabledCount}/${items.length} 模块`, `${enabledCount}/${items.length} modules enabled`)} · ${i18n.t("当前路由", "Route")}: <b>${domScheduler.getActiveRoute()}</b> · ${workerTxt}</div>
          </div>
          <button type="button" class="mwi-lite-close mwi-px-btn mwi-px-btn-red">${i18n.t("关闭", "Close")}</button>
        </div>
        <div class="mwi-lite-body">
          ${groupsHtml}
          <div class="mwi-lite-credits">
            <b>${i18n.t("致谢与上游原作者 (CC-BY-NC-SA-4.0 / MIT)：", "Credits & Upstream Authors (CC-BY-NC-SA-4.0 / MIT):")}</b><br/>
            ${i18n.t(
              "迷宫胜率引擎：dakonglong (@dakonlong3, #566829) & shykai (MWICombatSimulatorTest)；经济/净资产/强化/规划算法：Toolasha (Celasha) & MWITools (bot7420, shykai, DrDucky, Frotty, Truth_Light 等)；市场快捷/排序：Foreversunny (#577171)、adudu；交易量显示：baozhi、perfectpure & Q7 行情 API；掉落运气统计：Weierstras (#536205)；动作与任务参考：zqzhang1996 (MWI_Toolkit)。",
              "Labyrinth Clear Rate: dakonglong (@dakonlong3, #566829) & shykai (MWICombatSimulatorTest); Economy/Networth/Enhancing/Planner: Toolasha (Celasha) & MWITools (bot7420, shykai, DrDucky, Frotty, Truth_Light, et al.); Market Shortcuts/Sort: Foreversunny (#577171), adudu; Market Volume: baozhi, perfectpure & Q7 Market API; Loot Luck Stats: Weierstras (#536205); Task/Action helpers: zqzhang1996 (MWI_Toolkit)."
            )}
          </div>
        </div>
      </div>`;

    modal.querySelector(".mwi-lite-close")?.addEventListener("click", () => modal?.classList.remove("open"));
    modal.querySelectorAll<HTMLInputElement>("input[data-mwi-lite-toggle]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-mwi-lite-toggle");
        if (id) {
          registry.setEnabled(id, cb.checked);
          renderModal();
        }
      });
    });
    return modal;
  };

  const openSettings = () => renderModal().classList.add("open");

  if (typeof GM_registerMenuCommand === "function") {
    try {
      GM_registerMenuCommand("✦ MWI · Hugunn 设置 / Settings", openSettings);
    } catch {}
  }

  const ensureButton = () => {
    if (!document.body) return;
    let btn = document.getElementById(SETTINGS_BTN_ID) as HTMLButtonElement | null;
    if (
      btn &&
      btn.isConnected &&
      !btn.classList.contains("mwi-lite-floating") &&
      btn.previousElementSibling?.matches('[class*="Header_totalLevel"]')
    ) {
      return;
    }
    const headerTarget =
      document.querySelector('[class*="Header_totalLevel"]') ||
      document.querySelector('[class*="Header_info"]') ||
      document.querySelector('[class*="Header_header"]');

    if (!btn) {
      btn = createEl("button", {
        id: SETTINGS_BTN_ID,
        type: "button",
        className: "mwi-px-btn",
        "data-mwi-lite": "1",
        title: i18n.t("打开 MWI · Hugunn 设置", "Open MWI · Hugunn Settings"),
        innerHTML: `${getHugunnIconSvg(15)}<span>Hugunn</span>`,
        onClick: openSettings,
      });
    }

    if (headerTarget?.parentElement) {
      btn.classList.remove("mwi-lite-floating");
      if (btn.parentElement !== headerTarget.parentElement || btn.previousElementSibling !== headerTarget) {
        headerTarget.parentElement.insertBefore(btn, headerTarget.nextSibling);
      }
    } else if (!btn.isConnected) {
      btn.classList.add("mwi-lite-floating");
      document.body.appendChild(btn);
    }
  };

  domScheduler.registerDomHandler("core-settings-btn", undefined, ensureButton, DOM_SCOPE.HEADER);
}
