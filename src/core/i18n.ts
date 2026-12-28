import { gameData } from "./game-data";
import type { I18nAPI } from "./types";

export const FALLBACK_MONSTER_NAMES_ZH: Readonly<Record<string, string>> = {
  "/monsters/frostfire_dragon": "冰火龙",
  "/monsters/evergreen_dragon": "常青龙",
  "/monsters/sky_dragon": "天空龙",
  "/monsters/elder_dragon": "远古巨龙",
  "/monsters/pegasus": "飞马座",
  "/monsters/gemini": "双子座",
  "/monsters/leo": "狮子座",
  "/monsters/taurus": "金牛座",
  "/monsters/draco": "天龙座",
  "/monsters/orion": "猎户座",
};

export const FALLBACK_TALISMAN_SKILL_PREFIX_ZH: Readonly<Record<string, string>> = {
  milking: "挤奶",
  foraging: "采摘",
  woodcutting: "伐木",
  cheesesmithing: "奶酪锻造",
  crafting: "制作",
  tailoring: "缝纫",
  cooking: "烹饪",
  brewing: "冲泡",
  alchemy: "炼金",
  enhancing: "强化",
  stamina: "耐力",
  intelligence: "智力",
  attack: "攻击",
  melee: "近战",
  defense: "防御",
  ranged: "远程",
  magic: "魔法",
  combat: "战斗",
  skilling: "专业",
  gathering: "采集",
  production: "生产",
  task: "任务",
  physical: "物理",
  healing: "治疗",
  water: "水系",
  nature: "自然",
  fire: "火系",
  elemental: "元素",
  slash: "斩击",
  stab: "穿刺",
  smash: "钝击",
};

export const FALLBACK_TALISMAN_STAT_SUFFIX_ZH: Readonly<Record<string, string>> = {
  efficiency: "效率",
  experience: "经验",
  speed: "速度",
  action_speed: "速度",
  rare_find: "稀有发现",
  essence_find: "精华发现",
  gathering_quantity: "采集数量",
  gourmet: "美食",
  artisan: "工匠",
  blessed: "祝福",
  wisdom: "智慧",
  level: "等级",
  action_level: "等级",
  damage: "伤害",
  accuracy: "精准度",
  evasion: "闪避",
  resistance: "抗性",
  amplify: "增幅",
  amplification: "增幅",
  penetration: "穿透",
  armor: "护甲",
  success: "成功",
  drop_quantity: "掉落数量",
  drop_rate: "掉落率",
  processing: "加工",
  challenge_success: "挑战成功率",
  challenge_double_progress: "挑战双倍进度",
};

export const FALLBACK_TALISMAN_MODIFIER_NAMES_ZH: Readonly<Record<string, string>> = {
  // Combat Modifiers (48 official + common HRID/slug variants)
  auto_attack_damage: "自动攻击伤害",
  ability_damage: "技能伤害",
  attack_speed: "攻击速度",
  cast_speed: "施法速度",
  ability_haste: "技能急速",
  critical_rate: "暴击率",
  crit_rate: "暴击率",
  critical_damage: "暴击伤害",
  crit_damage: "暴击伤害",
  melee_accuracy: "近战精准度",
  ranged_accuracy: "远程精准度",
  magic_accuracy: "魔法精准度",
  melee_damage: "近战伤害",
  ranged_damage: "远程伤害",
  magic_damage: "魔法伤害",
  defensive_damage: "防御伤害",
  physical_amplify: "物理增幅",
  physical_amplification: "物理增幅",
  elemental_amplify: "元素增幅",
  elemental_amplification: "元素增幅",
  healing_amplify: "治疗增幅",
  healing_amplification: "治疗增幅",
  healing_done: "治疗增幅",
  armor_penetration: "护甲穿透",
  elemental_penetration: "元素穿透",
  thorn: "荆棘",
  thorns: "荆棘",
  max_hitpoints: "最大HP",
  max_hp: "最大HP",
  max_health: "最大HP",
  max_manapoints: "最大MP",
  max_mp: "最大MP",
  max_mana: "最大MP",
  melee_evasion: "近战闪避",
  ranged_evasion: "远程闪避",
  magic_evasion: "魔法闪避",
  armor: "护甲",
  elemental_resistance: "元素抗性",
  damage_taken: "承受伤害",
  tenacity: "韧性",
  threat: "威胁",
  hp_regen: "生命恢复",
  hp_regeneration: "生命恢复",
  health_regen: "生命恢复",
  hitpoints_regen: "生命恢复",
  life_regen: "生命恢复",
  life_regeneration: "生命恢复",
  mp_regen: "法力恢复",
  mp_regeneration: "法力恢复",
  mana_regen: "法力恢复",
  manapoints_regen: "法力恢复",
  combat_drop_rate: "战斗掉落率",
  combat_rare_find: "战斗稀有发现",
  combat_experience: "战斗经验",
  stamina_experience: "耐力经验",
  intelligence_experience: "智力经验",
  attack_experience: "攻击经验",
  defense_experience: "防御经验",
  melee_experience: "近战经验",
  ranged_experience: "远程经验",
  magic_experience: "魔法经验",
  smite: "制裁",
  overkill: "过量伤害",
  echo: "回响",
  shatter: "破甲",
  fortify: "坚守",
  consistency: "稳定",

  // Skilling Modifiers (40 official)
  skilling_speed: "专业速度",
  milking_speed: "挤奶速度",
  foraging_speed: "采摘速度",
  woodcutting_speed: "伐木速度",
  cheesesmithing_speed: "奶酪锻造速度",
  crafting_speed: "制作速度",
  tailoring_speed: "缝纫速度",
  cooking_speed: "烹饪速度",
  brewing_speed: "冲泡速度",
  alchemy_speed: "炼金速度",
  enhancing_speed: "强化速度",
  skilling_efficiency: "专业效率",
  milking_efficiency: "挤奶效率",
  foraging_efficiency: "采摘效率",
  woodcutting_efficiency: "伐木效率",
  cheesesmithing_efficiency: "奶酪锻造效率",
  crafting_efficiency: "制作效率",
  tailoring_efficiency: "缝纫效率",
  cooking_efficiency: "烹饪效率",
  brewing_efficiency: "冲泡效率",
  alchemy_efficiency: "炼金效率",
  skilling_experience: "专业经验",
  milking_experience: "挤奶经验",
  foraging_experience: "采摘经验",
  woodcutting_experience: "伐木经验",
  cheesesmithing_experience: "奶酪锻造经验",
  crafting_experience: "制作经验",
  tailoring_experience: "缝纫经验",
  cooking_experience: "烹饪经验",
  brewing_experience: "冲泡经验",
  alchemy_experience: "炼金经验",
  enhancing_experience: "强化经验",
  skilling_rare_find: "专业稀有发现",
  skilling_essence_find: "专业精华发现",
  skilling_challenge_success: "专业挑战成功率",
  abundance: "丰饶",
  prosperity: "招财",
  invigoration: "振奋",
  conservation: "节用",
  epiphany: "顿悟",

  // Extra / generic stat & utility fallbacks
  essence_find: "精华发现",
  rare_find: "稀有发现",
  life_steal: "生命偷取",
  evasion: "闪避",
  accuracy: "精准度",
  damage: "伤害",
  drink_concentration: "饮品浓度",
  task_speed: "任务速度",
  task_damage: "任务伤害",
  wisdom: "智慧",
  drop_quantity: "掉落数量",
  combat_drop_quantity: "战斗掉落数量",
  drop_rate: "掉落率",
  gourmet: "美食",
  artisan: "工匠",
  blessed: "祝福",
  processing: "加工",
  gathering_quantity: "采集数量",
  efficiency: "效率",
  experience: "经验",
  speed: "速度",
  parry: "招架",
  mayhem: "混乱",
  pierce: "穿透",
  curse: "诅咒",
  weaken: "虚弱",
  fury: "狂怒",
  retaliation: "反击",
  healing_received: "受到治疗",
  enhancing_success: "强化成功",
  alchemy_success: "炼金成功",
  coinify: "点金",
  coinify_value: "点金",
  decompose: "分解",
  transmute: "转化",
  torch: "火把",
  labyrinth_torch: "火把",
  skilling_challenge_double_progress: "专业挑战双倍进度",
};

// Legacy ZH translations mapped to canonical official ZH strings so previously saved user rules never break
const LEGACY_TALISMAN_ZH_TO_CANONICAL: Readonly<Record<string, string>> = {
  "受到伤害": "承受伤害",
  "hp恢复": "生命恢复",
  "hp回复": "生命恢复",
  "生命回复": "生命恢复",
  "mp恢复": "法力恢复",
  "mp回复": "法力恢复",
  "魔法回复": "法力恢复",
  "最大生命": "最大HP",
  "最大魔法": "最大MP",
  "普攻伤害": "自动攻击伤害",
  "战斗掉率": "战斗掉落率",
  "近战命中": "近战精准度",
  "远程命中": "远程精准度",
  "魔法命中": "魔法精准度",
  "生活速度": "专业速度",
  "生活效率": "专业效率",
  "生活经验": "专业经验",
  "生活稀有发现": "专业稀有发现",
  "生活精华发现": "专业精华发现",
  "生活挑战成功": "专业挑战成功率",
  "专业挑战成功": "专业挑战成功率",
};

const CANONICAL_TO_LEGACY_ZH = (() => {
  const map = new Map<string, string[]>();
  for (const [legacy, canonical] of Object.entries(LEGACY_TALISMAN_ZH_TO_CANONICAL)) {
    const key = canonical.toLowerCase();
    const list = map.get(key) || [];
    list.push(legacy.toLowerCase());
    map.set(key, list);
  }
  return map;
})();

const SKILL_PREFIX_KEYS = Object.keys(FALLBACK_TALISMAN_SKILL_PREFIX_ZH).sort((a, b) => b.length - a.length);
const STAT_SUFFIX_KEYS = Object.keys(FALLBACK_TALISMAN_STAT_SUFFIX_ZH).sort((a, b) => b.length - a.length);
const ZH_TO_SKILL_PREFIX = Object.entries(FALLBACK_TALISMAN_SKILL_PREFIX_ZH)
  .map(([slug, zh]) => [zh, slug] as const)
  .sort((a, b) => b[0].length - a[0].length);
const ZH_TO_STAT_SUFFIX = Object.entries(FALLBACK_TALISMAN_STAT_SUFFIX_ZH)
  .map(([slug, zh]) => [zh, slug] as const)
  .sort((a, b) => b[0].length - a[0].length);

function normalizeSlug(raw: string): string {
  const tail = raw.includes("/") ? raw.slice(raw.lastIndexOf("/") + 1) : raw;
  return tail
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .toLowerCase();
}

function toCamelCase(slug: string): string {
  return slug.replace(/_([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

function toTitleCase(slug: string): string {
  return slug
    .split("_")
    .filter(Boolean)
    .map((w) => (w === "hp" || w === "mp" ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1)))
    .join(" ");
}

function buildLocaleCandidates(rawLang: unknown, baseLang: "zh" | "en"): string[] {
  const out: string[] = [];
  const add = (tag: string) => {
    const clean = tag.trim().replace(/_/g, "-");
    if (clean && !out.includes(clean)) out.push(clean);
  };
  if (typeof rawLang === "string" && rawLang.trim()) {
    const norm = rawLang.trim().replace(/_/g, "-");
    add(norm);
    const parts = norm.split("-");
    for (let i = parts.length - 1; i >= 1; i--) {
      add(parts.slice(0, i).join("-"));
    }
  }
  const isZh = baseLang === "zh" || (typeof rawLang === "string" && rawLang.toLowerCase().startsWith("zh"));
  if (isZh) {
    add("zh-CN");
    add("zh-Hans");
    add("zh");
  } else {
    add("en-US");
    add("en");
  }
  add(baseLang);
  return out;
}

function splitCompositeModifierSlug(slug: string, detail?: any): { skillSlug: string; statSlug: string } | null {
  const detailSkill =
    (typeof detail?.skillHrid === "string" && normalizeSlug(detail.skillHrid)) ||
    (typeof detail?.actionTypeHrid === "string" && normalizeSlug(detail.actionTypeHrid)) ||
    "";
  const detailBuff = typeof detail?.buffTypeHrid === "string" ? normalizeSlug(detail.buffTypeHrid) : "";

  if (detailSkill && detailBuff && detailBuff !== slug && detailSkill !== detailBuff) {
    return { skillSlug: detailSkill, statSlug: detailBuff };
  }
  if (detailSkill && slug.startsWith(`${detailSkill}_`)) {
    const rest = slug.slice(detailSkill.length + 1);
    if (rest && FALLBACK_TALISMAN_STAT_SUFFIX_ZH[rest]) {
      return { skillSlug: detailSkill, statSlug: rest };
    }
  }
  for (const prefix of SKILL_PREFIX_KEYS) {
    if (!slug.startsWith(`${prefix}_`)) continue;
    const rest = slug.slice(prefix.length + 1);
    if (rest && STAT_SUFFIX_KEYS.includes(rest)) {
      return { skillSlug: prefix, statSlug: rest };
    }
  }
  return null;
}

export function resolveTalismanModifierBilingualAliases(keyword: string): string[] {
  const rawTrimmed = String(keyword ?? "").trim();
  if (!rawTrimmed) return [];
  const trimmed = rawTrimmed.replace(/^✦\s*/, "").trim();
  if (!trimmed) return [];
  const lower = trimmed.toLowerCase();
  const terms = new Set<string>([rawTrimmed.toLowerCase(), lower]);

  // Expand legacy ZH alias -> canonical official ZH
  const canonicalZh = LEGACY_TALISMAN_ZH_TO_CANONICAL[lower];
  const zhCandidates = [trimmed];
  if (canonicalZh) {
    terms.add(canonicalZh.toLowerCase());
    zhCandidates.push(canonicalZh);
  }

  // 1. Treat input as EN/HRID/slug -> derive ZH + EN forms
  const slug = normalizeSlug(trimmed);
  if (slug && /^[a-z0-9_]+$/.test(slug)) {
    const enLabel = slug.replace(/_/g, " ");
    terms.add(enLabel);
    const directZh = FALLBACK_TALISMAN_MODIFIER_NAMES_ZH[slug];
    if (directZh) terms.add(directZh.toLowerCase());
    const comp = splitCompositeModifierSlug(slug);
    if (comp) {
      const zhSkill = FALLBACK_TALISMAN_SKILL_PREFIX_ZH[comp.skillSlug];
      const zhStat = FALLBACK_TALISMAN_STAT_SUFFIX_ZH[comp.statSlug];
      if (zhSkill && zhStat) terms.add(`${zhSkill}${zhStat}`.toLowerCase());
    }
  }

  // 2. Treat input (and canonicalized ZH) as ZH -> derive EN forms
  for (const zhCand of zhCandidates) {
    const zhLower = zhCand.toLowerCase();
    for (const [modSlug, zh] of Object.entries(FALLBACK_TALISMAN_MODIFIER_NAMES_ZH)) {
      if (zh.toLowerCase() === zhLower) {
        terms.add(modSlug.replace(/_/g, " "));
      }
    }
    for (const [zhSkill, skillSlug] of ZH_TO_SKILL_PREFIX) {
      if (!zhCand.startsWith(zhSkill) || zhCand.length <= zhSkill.length) continue;
      const restZh = zhCand.slice(zhSkill.length).trim();
      for (const [zhStat, statSlug] of ZH_TO_STAT_SUFFIX) {
        if (restZh === zhStat) {
          terms.add(`${skillSlug} ${statSlug}`.replace(/_/g, " "));
        }
      }
    }
  }

  // 3. For any canonical ZH term derived above, also attach its legacy ZH aliases
  for (const term of Array.from(terms)) {
    const legacyList = CANONICAL_TO_LEGACY_ZH.get(term);
    if (legacyList) {
      for (const legacy of legacyList) terms.add(legacy);
    }
  }

  return Array.from(terms);
}

class LiteI18n implements I18nAPI {
  private reverseItemMap: Map<string, string> | null = null;
  private reverseSourceRef: unknown = null;

  getLang = (): "zh" | "en" => {
    try {
      const lng = (localStorage.getItem("i18nextLng") || "").toLowerCase();
      if (lng.startsWith("zh")) return "zh";
      if (lng.startsWith("en")) return "en";
    } catch {}
    if ((document.documentElement?.lang || "").toLowerCase().startsWith("zh")) return "zh";
    if (location.hostname.includes("milkywayidlecn")) return "zh";
    const reactLang = gameData.getReactGameCore()?.language;
    return typeof reactLang === "string" && reactLang.toLowerCase().startsWith("zh") ? "zh" : "en";
  };

  isZh = (): boolean => this.getLang() === "zh";

  t = (zh: string, en: string): string => (this.isZh() ? zh : en);

  getName = (hrid: string, category: string): string => {
    if (!hrid) return "";
    const core = gameData.getReactGameCore();
    const i18nObj = core?.props?.i18n;
    const baseLang = this.getLang();
    const rawLang = i18nObj?.language || core?.language || baseLang;
    const langs = buildLocaleCandidates(rawLang, baseLang);
    for (const resources of [i18nObj?.store?.data, i18nObj?.options?.resources]) {
      if (!resources || typeof resources !== "object") continue;
      const resourceKeys = Object.keys(resources);
      const lowerKeyMap = new Map<string, string>();
      for (const k of resourceKeys) lowerKeyMap.set(k.toLowerCase().replace(/_/g, "-"), k);
      for (const lang of langs) {
        const resolvedKey = lang in resources ? lang : lowerKeyMap.get(lang.toLowerCase());
        if (!resolvedKey) continue;
        const bundle = resources[resolvedKey];
        const val = bundle?.translation?.[category]?.[hrid] ?? bundle?.[category]?.[hrid];
        if (typeof val === "string" && val) return val;
      }
    }
    return "";
  };

  private resolve = (hrid: string, cat: string, mapKey: string, prefix: string): string =>
    this.getName(hrid, cat) ||
    gameData.getClientData()?.[mapKey]?.[hrid]?.name ||
    hrid.replace(prefix, "").replace(/_/g, " ");

  getItemName = (h: string): string => this.resolve(h, "itemNames", "itemDetailMap", "/items/");
  getActionName = (h: string): string => this.resolve(h, "actionNames", "actionDetailMap", "/actions/");
  getSkillName = (h: string): string => this.resolve(h, "skillNames", "skillDetailMap", "/skills/");
  getMonsterName = (h: string): string =>
    this.getName(h, "monsterNames") ||
    (this.isZh() ? FALLBACK_MONSTER_NAMES_ZH[h] : "") ||
    gameData.getClientData()?.combatMonsterDetailMap?.[h]?.name ||
    gameData.getClientData()?.monsterDetailMap?.[h]?.name ||
    h.replace("/monsters/", "").replace(/_/g, " ");
  getHouseRoomName = (h: string): string => this.resolve(h, "houseRoomNames", "houseRoomDetailMap", "/house_rooms/");

  getTalismanModifierName = (hrid: string, detail?: any): string => {
    if (!hrid) return "";
    const resolvedDetail =
      detail && typeof detail === "object"
        ? detail
        : gameData.getClientData()?.talismanModifierDetailMap?.[hrid];
    const isZh = this.isZh();
    const slug = normalizeSlug(hrid);
    const nameSlug = typeof resolvedDetail?.name === "string" ? normalizeSlug(resolvedDetail.name) : "";
    const composite =
      splitCompositeModifierSlug(slug, resolvedDetail) ||
      (nameSlug && nameSlug !== slug ? splitCompositeModifierSlug(nameSlug, resolvedDetail) : null);

    // 1. Host i18next talismanModifierNames
    const directMod = this.getName(hrid, "talismanModifierNames");
    if (directMod) return directMod;

    // 2. Host i18next buffTypeNames (guard against generic suffix-only buffTypeHrid on composite modifiers)
    const buffHrid = typeof resolvedDetail?.buffTypeHrid === "string" ? resolvedDetail.buffTypeHrid : "";
    const buffSlug = buffHrid ? normalizeSlug(buffHrid) : "";
    const buffIsGenericSuffix = Boolean(composite && buffSlug && buffSlug === composite.statSlug && buffSlug !== slug);
    if (buffHrid && !buffIsGenericSuffix) {
      const fromBuffDetail = this.getName(buffHrid, "buffTypeNames");
      if (fromBuffDetail) return fromBuffDetail;
    }
    const fromBuffHrid = this.getName(hrid, "buffTypeNames") || (slug ? this.getName(`/buff_types/${slug}`, "buffTypeNames") : "");
    if (fromBuffHrid) return fromBuffHrid;

    // 3. Host i18next combatStatNames / noncombatStatNames
    const statCandidates = new Set<string>();
    for (const rawKey of [
      resolvedDetail?.combatStatKey,
      resolvedDetail?.noncombatStatKey,
      resolvedDetail?.statKey,
      ...(Array.isArray(resolvedDetail?.keys) ? resolvedDetail.keys : []),
    ]) {
      if (typeof rawKey !== "string" || !rawKey.trim()) continue;
      const k = rawKey.trim();
      const kSlug = normalizeSlug(k);
      if (composite && kSlug === composite.statSlug && kSlug !== slug) continue;
      statCandidates.add(k);
      statCandidates.add(toCamelCase(kSlug));
      statCandidates.add(kSlug);
    }
    if (slug) {
      statCandidates.add(toCamelCase(slug));
      statCandidates.add(slug);
    }
    for (const statKey of statCandidates) {
      const fromCombat = this.getName(statKey, "combatStatNames");
      if (fromCombat) return fromCombat;
      const fromNoncombat = this.getName(statKey, "noncombatStatNames");
      if (fromNoncombat) return fromNoncombat;
    }

    // 4. Composite Skill x Stat Interpolation
    if (composite) {
      const { skillSlug, statSlug } = composite;
      const skillHrid =
        (typeof resolvedDetail?.skillHrid === "string" && resolvedDetail.skillHrid) || `/skills/${skillSlug}`;
      const actionTypeHrid =
        (typeof resolvedDetail?.actionTypeHrid === "string" && resolvedDetail.actionTypeHrid) || `/action_types/${skillSlug}`;
      const skillLabel =
        this.getName(skillHrid, "skillNames") ||
        this.getName(actionTypeHrid, "actionTypeNames") ||
        (isZh ? FALLBACK_TALISMAN_SKILL_PREFIX_ZH[skillSlug] : toTitleCase(skillSlug)) ||
        "";
      const statLabel =
        (buffIsGenericSuffix && buffHrid ? this.getName(buffHrid, "buffTypeNames") : "") ||
        this.getName(`/buff_types/${statSlug}`, "buffTypeNames") ||
        this.getName(toCamelCase(statSlug), "combatStatNames") ||
        this.getName(toCamelCase(statSlug), "noncombatStatNames") ||
        (isZh ? FALLBACK_TALISMAN_STAT_SUFFIX_ZH[statSlug] : toTitleCase(statSlug)) ||
        "";
      if (skillLabel && statLabel) {
        if (isZh) return `${skillLabel}${statLabel}`;
        if (typeof resolvedDetail?.name === "string" && resolvedDetail.name.trim()) {
          return resolvedDetail.name.trim();
        }
        return `${skillLabel} ${statLabel}`;
      }
    }

    // 5. Complete compact static ZH fallback dictionary
    if (isZh) {
      const staticZh =
        FALLBACK_TALISMAN_MODIFIER_NAMES_ZH[slug] ||
        (nameSlug ? FALLBACK_TALISMAN_MODIFIER_NAMES_ZH[nameSlug] : "");
      if (staticZh) return staticZh;
    }

    // 6. Final fallback: detail.name or humanized slug
    if (typeof resolvedDetail?.name === "string" && resolvedDetail.name.trim()) {
      return resolvedDetail.name.trim();
    }
    return slug ? toTitleCase(slug) : hrid;
  };

  getItemHridByName = (name: string): string | null => {
    const target = name.trim().toLowerCase();
    if (!target) return null;
    const core = gameData.getReactGameCore();
    const resources = core?.props?.i18n?.options?.resources;
    const itemMap = gameData.getClientData()?.itemDetailMap;
    const ref = resources || itemMap;
    if (!this.reverseItemMap || this.reverseSourceRef !== ref) {
      const idx = new Map<string, string>();
      if (itemMap) {
        for (const [hrid, item] of Object.entries<any>(itemMap)) {
          if (typeof item?.name === "string") idx.set(item.name.trim().toLowerCase(), hrid);
        }
      }
      if (resources) {
        for (const lang of ["en", "zh", this.getLang(), core?.language].filter(Boolean) as string[]) {
          const names = resources[lang]?.translation?.itemNames;
          if (!names) continue;
          for (const [hrid, label] of Object.entries(names)) {
            if (typeof label === "string") idx.set(label.trim().toLowerCase(), hrid);
          }
        }
      }
      this.reverseItemMap = idx;
      this.reverseSourceRef = ref;
    }
    return this.reverseItemMap.get(target) ?? null;
  };
}

export const i18n: I18nAPI = new LiteI18n();
