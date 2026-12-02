import { createEl, walkReactFiber } from "../../core/dom-utils";
import { DOM_SCOPE, type FeatureModule, type KernelContext } from "../../core/types";

const MENU_SEL = '[class*="QueuedActions_queuedActionsEditMenu"]';
const ROW_SEL = '[class*="QueuedActions_action__"][data-action-id]';
const NEXT_ATTR = "data-mwi-lite-queue-next";

function createNextIcon(refSvg: SVGElement): SVGElement {
  const icon = refSvg.cloneNode(false) as SVGElement;
  icon.setAttribute("aria-label", "next");
  icon.setAttribute("viewBox", "0 0 20 20");
  icon.removeAttribute("fill");
  icon.innerHTML = '<path d="M0 1.5h20M0 5.5h20" stroke="#FEFEFE" stroke-width="3"/><path d="M10 9 0 19h20L10 9Z" fill="#FEFEFE"/>';
  return icon;
}

function readVerifiedQueueState(menuEl: Element) {
  const owner = walkReactFiber(
    menuEl,
    (f) => {
      const inst = f.stateNode, p = inst?.props;
      return inst && p && Array.isArray(p.characterActions) && typeof p.moveCharacterActionHandler === "function" ? inst : null;
    },
    48
  );
  const actions: any[] | undefined = owner?.props?.characterActions;
  if (!owner || !Array.isArray(actions) || actions.length < 2) return null;

  const currentId = Number(actions[0]?.id);
  if (!Number.isSafeInteger(currentId) || currentId <= 0) return null;
  const pendingIds = actions.slice(1).filter((a) => !a?.partyID).map((a) => Number(a?.id));
  if (pendingIds.some((id) => !Number.isSafeInteger(id) || id <= 0)) return null;

  const rows = Array.from(menuEl.querySelectorAll(ROW_SEL)).filter((r) => r.closest(MENU_SEL) === menuEl);
  if (rows.length !== pendingIds.length || rows.some((r, i) => Number(r.getAttribute("data-action-id")) !== pendingIds[i])) return null;
  return { owner, currentId, pendingIds, rows };
}

export function createQueueNextModule(): FeatureModule {
  let ctx: KernelContext | null = null;
  let unregStyle: (() => void) | null = null;
  let unregWs: (() => void) | null = null;
  let pendingLock: { targetId: number; timer: number } | null = null;

  const clearLock = () => {
    if (!pendingLock) return;
    clearTimeout(pendingLock.timer);
    pendingLock = null;
  };

  const syncMenu = () => {
    if (!ctx) return;
    const menu = document.querySelector(MENU_SEL);
    if (!menu) return clearLock();
    const snap = readVerifiedQueueState(menu);
    if (!snap) return;

    if (pendingLock && (snap.currentId === pendingLock.targetId || !snap.pendingIds.includes(pendingLock.targetId) || snap.pendingIds[0] === pendingLock.targetId)) {
      clearLock();
    }

    snap.rows.forEach((row, index) => {
      const actionId = snap.pendingIds[index];
      const topBtn = Array.from(row.querySelectorAll("button")).find((b) => !b.hasAttribute(NEXT_ATTR) && b.querySelector('svg[aria-label="top"]'));
      const topIcon = topBtn?.querySelector<SVGElement>('svg[aria-label="top"]');
      if (!topBtn || !topIcon) return;

      let nextBtn = row.querySelector<HTMLButtonElement>(`button[${NEXT_ATTR}]`);
      if (!nextBtn) {
        nextBtn = createEl(
          "button",
          {
            type: "button",
            className: `${topBtn.className} mwi-px-btn`,
            "data-mwi-lite": "1",
            onClick: (ev: MouseEvent) => {
              ev.preventDefault();
              ev.stopPropagation();
              if (!ev.isTrusted || pendingLock) return;
              const latest = readVerifiedQueueState(menu);
              const targetId = Number(nextBtn!.getAttribute(NEXT_ATTR));
              if (!latest || latest.pendingIds.indexOf(targetId) <= 0) return;
              pendingLock = { targetId, timer: window.setTimeout(() => { clearLock(); syncMenu(); }, 3000) };
              syncMenu();
              try {
                Reflect.apply(latest.owner.props.moveCharacterActionHandler, latest.owner, [targetId, 0]);
              } catch {
                clearLock();
                syncMenu();
              }
            },
          },
          createNextIcon(topIcon)
        );
        topBtn.parentNode?.insertBefore(nextBtn, topBtn.nextSibling);
      }

      nextBtn.setAttribute(NEXT_ATTR, String(actionId));
      const isAlreadyNext = index === 0;
      nextBtn.disabled = isAlreadyNext || pendingLock !== null;
      const tip = isAlreadyNext
        ? ctx!.i18n.t("当前已是下一项动作", "Already next in queue")
        : ctx!.i18n.t("设为下一项（排在当前动作之后）", "Set as Next action");
      if (nextBtn.title !== tip) {
        nextBtn.title = tip;
        nextBtn.setAttribute("aria-label", tip);
      }
    });
  };

  return {
    id: "planner-queue-next",
    nameZh: "队列设为下一步",
    nameEn: "Queue: Set as Next",
    descriptionZh: "在排队编辑菜单注入「设为下一项」按钮，1:1 安全触发原生移动逻辑不打断当前动作",
    descriptionEn: "Add a 'Set as Next' button in queue edit menu (1:1 human click -> native queue move)",
    category: "planner",
    defaultEnabled: true,
    domScope: DOM_SCOPE.MODAL,

    init(context) {
      ctx = context;
      unregStyle = ctx.addStyle(
        "planner-queue-next",
        `[${NEXT_ATTR}]{position:relative;min-width:26px;border-radius:0!important;border:1px solid var(--mwi-px-border,#8eb1ff)!important;background:var(--mwi-px-btn-bg)!important;box-shadow:var(--mwi-px-shadow-btn)!important;color:#f8fafc!important;font-family:var(--mwi-px-mono,monospace)!important;font-weight:700!important}
[${NEXT_ATTR}]:disabled{cursor:default;opacity:.4;filter:saturate(.35)}`
      );
      unregWs = ctx.wsBus.on("actions_updated", syncMenu);
      return () => {
        clearLock();
        unregWs?.();
        unregWs = null;
        unregStyle?.();
        unregStyle = null;
        document.querySelectorAll(`button[${NEXT_ATTR}]`).forEach((b) => b.remove());
        ctx = null;
      };
    },

    onDom() { syncMenu(); },
  };
}
