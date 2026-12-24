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
  const { getLang, isZh, t } = i18n;
  assert.equal(getLang(), "zh");
  assert.equal(isZh(), true);
  assert.equal(t("中文", "English"), "中文");

  globalThis.localStorage = { getItem: () => "en" };
  assert.equal(getLang(), "en");
  assert.equal(isZh(), false);
  assert.equal(t("中文", "English"), "English");
});

test("escapeHtml escapes HTML meta characters", async () => {
  const { escapeHtml } = await importTsModule("src/core/dom-utils.ts");
  assert.equal(escapeHtml(`<img src="x" onerror='alert(1)'>&`), "&lt;img src=&quot;x&quot; onerror=&#39;alert(1)&#39;&gt;&amp;");
});
