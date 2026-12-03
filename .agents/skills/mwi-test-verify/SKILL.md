---
name: mwi-test-verify
description: >-
  Run real click and state-transition end-to-end verification of MWI · Hugunn
  on https://test.milkywayidle.com in an isolated ego-browser taskSpace without
  touching live accounts. Use before releasing any change to src/core/, React
  Fiber integrations, or interactive UI modules.
---

# MWI Test-Server Real E2E Verification Runbook

## Guardrails
- Always use a fresh isolated `taskSpace("hugunn-verify-...")` and close it with `await task.finish({ keep: [] })` in a `finally` block.
- Never claim or operate the user's live `milkywayidle.com` tab (`spaceId: 0`).
- Never treat `errors.length === 0` + DOM mounted as passing; broken React Fiber or host lookups fail silently. Always click real controls and assert actual before/after state transitions.
- Never waive a failed assertion or script typo by reading source code; fix the script or product bug and re-run until every live assertion passes.

## Clean Injection Protocol (Avoid Tampermonkey State Pollution)
1. Open `https://test.milkywayidle.com/characterSelect`, click the test character (`addu`), and wait for `[class*="GamePage_"]`.
2. If an older Tampermonkey instance exists (`#mwi-lite-settings-btn`):
   - Open `#mwi-lite-settings-modal`, collect all `input[data-mwi-lite-toggle]` IDs first, then re-query each checkbox by ID per click (each toggle calls `renderModal()` and replaces `modal.innerHTML`).
   - Remove `[data-mwi-lite]` nodes and delete `window.__MWI_LITE_BOOTSTRAPPED__`, `window.__MWI_HUGUNN__`, `window.__MWI_LITE_SUITE__`.
3. Install a clean in-memory `GM_getValue / GM_setValue / GM_deleteValue / GM_addStyle` shim so prior Tampermonkey storage cannot silently disable modules, `eval` the built `dist/mwi-hugunn.user.js`, and explicitly enable any default-off modules under test (such as `market-list-nav` or `planner-task-auto-n1`) via `#mwi-lite-settings-modal`.

## Mandatory Click & State-Transition Assertions
1. **React Fiber sanity**: confirm `Reflect.ownKeys(gamePageEl)` finds `__reactFiber$*` and `stateNode.handleGoToMarketplace` is a function (never probe with `Object.keys` / `Object.getOwnPropertyNames`, which MWI patches on `Element` to hide `__react*`).
2. **Market interactive chain** (open `市场 -> 商品列表 -> 装备`, mouse-click a real equipment tile):
   - Assert `#mwi-lite-market-shortcuts-bar` and `#mwi-lite-enh-jump-bar` (`6` buttons) are mounted.
   - Click `10` -> assert `enh === "+10"`, OrderBook is visible, and `button[data-level="10"]` has `is-active`.
   - Click `7` -> assert `enh === "+7"` and `button[data-level="7"]` has `is-active`.
   - Click `0` -> assert `enh === "+0"` and `button[data-level="0"]` has `is-active`.
   - Mouse-click `#mwi-lite-market-list-nav button[data-dir="next"]` -> assert `itemHrid` changes and `.mwi-lite-mln-pos` advances (`1/N -> 2/N`).
   - Click a previous recent item in `#mwi-lite-market-shortcuts-bar` -> assert the detail view jumps back to that item and enhancement level.
3. **Other affected interactive modules**: for any change under `planner` or `combat`, click the real UI entry points on `tasks`, `production`, `combat`, or `labyrinth` and assert observable DOM/state changes (e.g., reroll-lock modal opens & toggles persist, networth popover & calculator tab render, labyrinth control mounts with `isWorkerActive() === false`).
4. **Live dispose check**: toggle all 23 modules off one-by-one in `#mwi-lite-settings-modal`; assert `enabledAfter === 0`, zero leaked feature `[data-mwi-lite]` nodes/styles, and `errors.length === 0`.
