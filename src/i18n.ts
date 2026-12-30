// walletview's own texts, so it is complete on its own. English is always
// there; every other language is a file of its own under ./locales, loaded when it is chosen, so a
// page only downloads the language it shows. t() is synchronous:
// await initLocale() (the browser's language) or setLocale() before creating anything.
// Adding a language: ./locales/<code>.ts and one line in LOADERS.
import en from "./locales/en";

export type Dict = Record<string, string>;

const LOADERS: Record<string, () => Promise<{ default: Dict }>> = {
  fr: () => import("./locales/fr"),
  de: () => import("./locales/de"),
  es: () => import("./locales/es"),
  pt: () => import("./locales/pt"),
  ru: () => import("./locales/ru"),
  zh: () => import("./locales/zh"),
  ja: () => import("./locales/ja"),
  it: () => import("./locales/it"),
  pl: () => import("./locales/pl"),
  ko: () => import("./locales/ko"),
  tr: () => import("./locales/tr"),
  nl: () => import("./locales/nl"),
  sv: () => import("./locales/sv"),
  nb: () => import("./locales/nb"),
  da: () => import("./locales/da"),
  uk: () => import("./locales/uk"),
  cs: () => import("./locales/cs"),
  sk: () => import("./locales/sk"),
  bg: () => import("./locales/bg"),
  sr: () => import("./locales/sr"),
  hr: () => import("./locales/hr"),
  hu: () => import("./locales/hu"),
  ro: () => import("./locales/ro"),
  el: () => import("./locales/el"),
  fi: () => import("./locales/fi"),
  vi: () => import("./locales/vi"),
  id: () => import("./locales/id"),
  he: () => import("./locales/he"),
  ar: () => import("./locales/ar"),
  fa: () => import("./locales/fa"),
  "zh-TW": () => import("./locales/zh-TW"),
};

const loaded: Record<string, Dict> = { en };
let forced: string | null = null;

/** Loads a language and uses it for the cards created from now on; null goes back to the browser's. */
export async function setLocale(code: string | null): Promise<void> {
  forced = code;
  await initLocale();
}

/** Loads the browser's language. Await it, or setLocale(), before creating a view: until then the texts are English. */
export async function initLocale(): Promise<void> {
  const base = baseLocale();
  if (loaded[base]) return;
  try {
    loaded[base] = (await LOADERS[base]!()).default;
  } catch {
    // English stands in
  }
}

export function preferredLanguages(): string[] {
  if (forced) return [forced];
  if (typeof navigator === "undefined") return ["en"];
  const list = navigator.languages?.length ? [...navigator.languages] : [navigator.language || "en"];
  return list;
}

function baseLocale(): string {
  for (const l of preferredLanguages()) {
    const base = localeOf(l);
    if (base === "en" || LOADERS[base]) return base;
  }
  return "en";
}

export function translator(overrides?: Dict): (key: string, vars?: Record<string, string | number>) => string {
  const dict = { ...en, ...loaded[baseLocale()], ...overrides };
  return (key, vars) => {
    let s = dict[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
}

/** Dictionary code for a language tag: zh-TW/HK/MO/Hant is Traditional Chinese, no/nn Bokmål, iw Hebrew, in Indonesian. */
function localeOf(tag: string): string {
  const parts = tag.toLowerCase().split("-");
  const base = parts[0]!;
  if (base === "zh" && parts.some((p) => p === "tw" || p === "hk" || p === "mo" || p === "hant")) return "zh-TW";
  if (base === "no" || base === "nn") return "nb";
  if (base === "in") return "id";
  return base === "iw" ? "he" : base;
}
