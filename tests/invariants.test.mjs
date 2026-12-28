import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";

async function importTsModule(entryPoint) {
  const result = await build({
    entryPoints: [entryPoint],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    target: "es2022",
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, "utf8").toString("base64")}`;
  return import(dataUrl);
}

test("findReactFiber & walkReactFiber survive MWI Object.keys/getOwnPropertyNames monkey-patch", async () => {
  const { findReactFiber, walkReactFiber } = await importTsModule("src/core/dom-utils.ts");

  const parentFiber = { stateNode: { handleGoToMarketplace: () => "ok" }, return: null };
  const childFiber = { stateNode: null, return: parentFiber };
  const fakeEl = { __reactFiber$test123: childFiber, tagName: "DIV" };

  const origKeys = Object.keys;
  const origOwnNames = Object.getOwnPropertyNames;
  Object.keys = (obj) => origKeys(obj).filter((k) => !k.startsWith("__react"));
  Object.getOwnPropertyNames = (obj) => origOwnNames(obj).filter((k) => !k.startsWith("__react"));

  try {
    assert.deepEqual(Object.keys(fakeEl), ["tagName"]);
    assert.deepEqual(Object.getOwnPropertyNames(fakeEl), ["tagName"]);
    assert.equal(findReactFiber(fakeEl), childFiber);
    const handler = walkReactFiber(fakeEl, (f) => f?.stateNode?.handleGoToMarketplace);
    assert.equal(typeof handler, "function");
    assert.equal(handler(), "ok");
  } finally {
    Object.keys = origKeys;
    Object.getOwnPropertyNames = origOwnNames;
  }
});

test("i18n methods remain self-bound when destructured", async () => {
  globalThis.localStorage = { getItem: () => "zh-CN" };
  globalThis.document = { documentElement: { lang: "zh" }, querySelector: () => null };
  globalThis.location = { hostname: "www.milkywayidle.com" };

  const { i18n } = await importTsModule("src/core/i18n.ts");
  const { getLang, isZh, t, getTalismanModifierName } = i18n;
  assert.equal(getLang(), "zh");
  assert.equal(isZh(), true);
  assert.equal(t("中文", "English"), "中文");
  assert.equal(getTalismanModifierName("/talisman_modifiers/cooking_efficiency", { name: "Cooking Efficiency" }), "烹饪效率");

  globalThis.localStorage = { getItem: () => "en" };
  assert.equal(getLang(), "en");
  assert.equal(isZh(), false);
  assert.equal(t("中文", "English"), "English");
  assert.equal(getTalismanModifierName("/talisman_modifiers/cooking_efficiency", { name: "Cooking Efficiency" }), "Cooking Efficiency");
});

test("escapeHtml escapes HTML meta characters", async () => {
  const { escapeHtml } = await importTsModule("src/core/dom-utils.ts");
  assert.equal(escapeHtml(`<img src="x" onerror='alert(1)'>&`), "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;");
});

test("findReactFiber & walkReactFiber prefer React committed current tree over stale double-buffered alternate", async () => {
  const { findReactFiber, walkReactFiber } = await importTsModule("src/core/dom-utils.ts");

  const fiberRoot = { current: null };
  const rootA = { stateNode: fiberRoot, return: null };
  const rootB = { stateNode: fiberRoot, return: null };
  rootA.alternate = rootB;
  rootB.alternate = rootA;

  const taskCompA = { memoizedProps: { characterQuest: { id: 1, actionHrid: "/actions/cooking/strawberry_cake" } }, return: rootA };
  const taskCompB = { memoizedProps: { characterQuest: { id: 2, actionHrid: "/actions/tailoring/enchanted_gloves" } }, return: rootB };
  taskCompA.alternate = taskCompB;
  taskCompB.alternate = taskCompA;

  const hostA = { stateNode: null, return: taskCompA };
  const hostB = { stateNode: null, return: taskCompB };
  hostA.alternate = hostB;
  hostB.alternate = hostA;

  // DOM node keeps pointing at hostA from initial mount even after React commits tree B.
  const cardEl = { __reactFiber$doublebuf: hostA, tagName: "DIV" };

  fiberRoot.current = rootA;
  assert.equal(findReactFiber(cardEl), hostA);
  assert.equal(
    walkReactFiber(cardEl, (f) => f.memoizedProps?.characterQuest?.actionHrid),
    "/actions/cooking/strawberry_cake"
  );

  // After React reroll/reuse commit switches FiberRoot.current to rootB, findReactFiber must switch to hostB.
  fiberRoot.current = rootB;
  assert.equal(findReactFiber(cardEl), hostB);
  assert.equal(
    walkReactFiber(cardEl, (f) => f.memoizedProps?.characterQuest?.actionHrid),
    "/actions/tailoring/enchanted_gloves"
  );

  // Switching back on the next commit follows rootA again.
  fiberRoot.current = rootA;
  assert.equal(findReactFiber(cardEl), hostA);
});
