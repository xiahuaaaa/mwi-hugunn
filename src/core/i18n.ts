import { gameData } from "./game-data";
import type { I18nAPI } from "./types";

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
    const lang = core?.language || this.getLang();
    const val = core?.props?.i18n?.options?.resources?.[lang]?.translation?.[category]?.[hrid];
    return typeof val === "string" ? val : "";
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
    gameData.getClientData()?.combatMonsterDetailMap?.[h]?.name ||
    gameData.getClientData()?.monsterDetailMap?.[h]?.name ||
    h.replace("/monsters/", "").replace(/_/g, " ");
  getHouseRoomName = (h: string): string => this.resolve(h, "houseRoomNames", "houseRoomDetailMap", "/house_rooms/");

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
