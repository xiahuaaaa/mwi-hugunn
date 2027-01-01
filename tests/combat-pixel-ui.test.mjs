import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { build } from "esbuild";

async function importTsModule(relPath) {
  const result = await build({
    entryPoints: [path.resolve(process.cwd(), relPath)],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    target: "es2022",
  });
  const code = result.outputFiles[0].text;
  return import(`data:text/javascript;base64,${Buffer.from(code, "utf8").toString("base64")}`);
}

const uiMod = await importTsModule("src/features/combat/combat-pixel-ui.ts");

const SPRITE_URL = "/static/media/items_sprite.9c39e2ec.svg";

function createMockI18n(zh = true) {
  const itemNames = {
    "/items/ancient_dragon_eye": zh ? "远古巨龙之眼" : "Ancient Dragon Eye",
    "/items/large_treasure_chest": zh ? "大宝箱" : "Large Treasure Chest",
    "/items/venom_powder": zh ? "剧毒粉尘" : "Venom Powder",
    "/items/armor_piercing_spike": zh ? "破甲之刺" : "Armor Piercing Spike",
    "/items/dragon_hide": zh ? "龙皮" : "Dragon Hide",
    "/items/dragon_scale": zh ? "龙鳞" : "Dragon Scale",
    "/items/apple_gummy": zh ? "苹果软糖" : "Apple Gummy",
    "/items/super_attack_coffee": zh ? "超级攻击咖啡" : "Super Attack Coffee",
  };
  return {
    isZh: () => zh,
    t: (z, e) => (zh ? z : e),
    getItemName: (hrid) => itemNames[hrid] || hrid,
    getSkillName: (hrid) => (hrid === "/skills/melee" ? (zh ? "近战" : "Melee") : hrid),
    getActionName: (hrid) => hrid,
    getMonsterName: (hrid) => hrid,
    getName: (hrid) => hrid,
  };
}

function createMockAnalysis(overrides = {}) {
  return {
    characterId: 1001,
    name: "Hero",
    priceMode: "bid_net",
    durationSec: 3600,
    runCount: 120,
    completedRuns: 119,
    eph: 119,
    currentIncome: 12_500_000,
    expectation: 10_000_000,
    variance: 4e12,
    stddev: 2_000_000,
    hourlyIncome: 12_500_000,
    dailyIncome: 300_000_000,
    dailyExpectation: 240_000_000,
    dailyStddev: 48_000_000,
    foodDailyCost: 5_000_000,
    currentProfit: 12_300_000,
    profitExpectation: 9_800_000,
    dailyProfit: 295_000_000,
    dailyProfitExpectation: 235_000_000,
    luck: 0.78,
    luckColor: "#4ade80",
    topSkillHrid: "/skills/melee",
    topSkillXp: 250_000,
    topSkillXpPerHour: 250_000,
    totalXp: 500_000,
    totalXpPerHour: 500_000,
    skillExpEntries: [{ skillHrid: "/skills/melee", xp: 250_000, xpPerHour: 250_000 }],
    lootItems: [
      { itemHrid: "/items/ancient_dragon_eye", count: 1, enhancementLevel: 0, unitPrice: 8_000_000, totalPrice: 8_000_000, expectedCount: 0.3, rarity: 0.01 },
      { itemHrid: "/items/large_treasure_chest", count: 4, enhancementLevel: 0, unitPrice: 500_000, totalPrice: 2_000_000, expectedCount: 3.5, rarity: 0.1 },
      { itemHrid: "/items/venom_powder", count: 25, enhancementLevel: 0, unitPrice: 40_000, totalPrice: 1_000_000, expectedCount: 22, rarity: 0.5 },
      { itemHrid: "/items/dragon_hide", count: 60, enhancementLevel: 0, unitPrice: 25_000, totalPrice: 1_500_000, expectedCount: 55, rarity: 0.8 },
    ],
    consumables: [
      { itemHrid: "/items/apple_gummy", remainingCount: 3200, askPrice: 1500, dailyCount: 1200, dailyCost: 1_800_000 },
      { itemHrid: "/items/super_attack_coffee", remainingCount: 450, askPrice: 8000, dailyCount: 400, dailyCost: 3_200_000 },
    ],
    aura: null,
    deathCount: 0,
    hasMapModel: true,
    ...overrides,
  };
}

describe("Combat Detail Modal — Native Item Icons", () => {
  it("extracts sprite symbolId cleanly from valid /items/* HRIDs and rejects invalid inputs", () => {
    assert.equal(uiMod.resolveItemSpriteSymbol("/items/dragon_hide"), "dragon_hide");
    assert.equal(uiMod.resolveItemSpriteSymbol("/items/ancient_dragon_eye"), "ancient_dragon_eye");
    assert.equal(uiMod.resolveItemSpriteSymbol("  /items/large_treasure_chest  "), "large_treasure_chest");
    assert.equal(uiMod.resolveItemSpriteSymbol("/items/"), null);
    assert.equal(uiMod.resolveItemSpriteSymbol(""), null);
    assert.equal(uiMod.resolveItemSpriteSymbol("dragon_hide"), null);
    assert.equal(uiMod.resolveItemSpriteSymbol("/skills/melee"), null);
    assert.equal(uiMod.resolveItemSpriteSymbol("/items/bad/nested"), null);
    assert.equal(uiMod.resolveItemSpriteSymbol('/items/bad"quote'), null);
    assert.equal(uiMod.resolveItemSpriteSymbol(null), null);
  });

  it("renders crisp inline SVG <use> icon markup and falls back to empty string gracefully", () => {
    const html = uiMod.renderItemIconHtml("/items/dragon_hide", SPRITE_URL);
    assert.ok(html.includes('<svg class="mwi-combat-item-icon" width="16" height="16"'));
    assert.ok(html.includes(`<use href="${SPRITE_URL}#dragon_hide"></use>`));

    const lgHtml = uiMod.renderItemIconHtml("/items/ancient_dragon_eye", `${SPRITE_URL}#ignored`, 20);
    assert.ok(lgHtml.includes('width="20" height="20"'));
    assert.ok(lgHtml.includes(`<use href="${SPRITE_URL}#ancient_dragon_eye"></use>`));

    // Graceful fallback when spriteUrl or itemHrid is missing/invalid
    assert.equal(uiMod.renderItemIconHtml("/items/dragon_hide", null), "");
    assert.equal(uiMod.renderItemIconHtml("/items/dragon_hide", ""), "");
    assert.equal(uiMod.renderItemIconHtml("", SPRITE_URL), "");
    assert.equal(uiMod.renderItemIconHtml("/skills/melee", SPRITE_URL), "");
  });

  it("renders item icons in Overview tab (solo >3 drops, solo <=3 featured drops, and party cards) with fallback", () => {
    const i18n = createMockI18n(true);
    const stat = createMockAnalysis();

    // Solo >3 drops with sprite URL
    const soloHtml = uiMod.renderModalOverviewHtml({ analyses: [stat], primary: stat, i18n, itemSpriteUrl: SPRITE_URL });
    assert.ok(soloHtml.includes(`<use href="${SPRITE_URL}#ancient_dragon_eye"></use>`));
    assert.ok(soloHtml.includes(`<use href="${SPRITE_URL}#large_treasure_chest"></use>`));
    assert.ok(soloHtml.includes(`<use href="${SPRITE_URL}#dragon_hide"></use>`));
    assert.ok(soloHtml.includes("远古巨龙之眼"));

    // Solo >3 drops without sprite URL -> plain text without broken <use>
    const soloFallbackHtml = uiMod.renderModalOverviewHtml({ analyses: [stat], primary: stat, i18n, itemSpriteUrl: null });
    assert.ok(!soloFallbackHtml.includes("<use "));
    assert.ok(soloFallbackHtml.includes("远古巨龙之眼"));

    // Solo <=3 featured drops with sprite URL uses native icon; without sprite URL falls back to pixel SVG
    const fewStat = createMockAnalysis({ lootItems: stat.lootItems.slice(0, 2) });
    const fewNativeHtml = uiMod.renderModalOverviewHtml({ analyses: [fewStat], primary: fewStat, i18n, itemSpriteUrl: SPRITE_URL });
    assert.ok(fewNativeHtml.includes(`<use href="${SPRITE_URL}#ancient_dragon_eye"></use>`));
    const fewFallbackHtml = uiMod.renderModalOverviewHtml({ analyses: [fewStat], primary: fewStat, i18n, itemSpriteUrl: null });
    assert.ok(!fewFallbackHtml.includes("<use "));
    assert.ok(fewFallbackHtml.includes('shape-rendering="crispEdges"'));

    // Party overview renders item icons in member drop rows
    const mate = createMockAnalysis({ characterId: 1002, name: "Ally" });
    const partyHtml = uiMod.renderModalOverviewHtml({ analyses: [stat, mate], primary: stat, i18n, itemSpriteUrl: SPRITE_URL });
    assert.ok(partyHtml.includes(`<use href="${SPRITE_URL}#venom_powder"></use>`));
  });

  it("renders item icons for both drops and consumables in Drops & Consumables tab with fallback", () => {
    const i18n = createMockI18n(true);
    const stat = createMockAnalysis();

    const detailsHtml = uiMod.renderModalDetailsHtml({
      analyses: [stat],
      activeStat: stat,
      selectedPlayerKey: String(stat.characterId),
      i18n,
      itemSpriteUrl: SPRITE_URL,
    });
    assert.ok(detailsHtml.includes(`<use href="${SPRITE_URL}#ancient_dragon_eye"></use>`));
    assert.ok(detailsHtml.includes(`<use href="${SPRITE_URL}#dragon_hide"></use>`));
    assert.ok(detailsHtml.includes(`<use href="${SPRITE_URL}#apple_gummy"></use>`));
    assert.ok(detailsHtml.includes(`<use href="${SPRITE_URL}#super_attack_coffee"></use>`));
    assert.ok(detailsHtml.includes("mwi-combat-item-cell"));

    const fallbackHtml = uiMod.renderModalDetailsHtml({
      analyses: [stat],
      activeStat: stat,
      selectedPlayerKey: String(stat.characterId),
      i18n,
      itemSpriteUrl: null,
    });
    assert.ok(!fallbackHtml.includes("<use "));
    assert.ok(fallbackHtml.includes("远古巨龙之眼"));
    assert.ok(fallbackHtml.includes("苹果软糖"));
  });

  it("applies tabular-nums to the combat loot bar for steady numeric width across wave updates", () => {
    const css = uiMod.getCombatPixelStyles({
      counterId: "mwi-lite-combat-counter",
      lootBarId: "mwi-lite-combat-loot-bar",
      modalId: "mwi-lite-combat-modal",
    });
    assert.match(css, /#mwi-lite-combat-loot-bar\s*\{[^}]*font-variant-numeric:\s*tabular-nums;/);
  });
});
