export const locales = ["zh-TW", "en", "ja", "ko"] as const;
export type Locale = (typeof locales)[number];
export const languages: Record<Locale, { name: string; short: string; menu: string }> = {
  "zh-TW": { name: "繁體中文", short: "繁中", menu: "語言選單，目前繁體中文" },
  en: { name: "English", short: "EN", menu: "Language: English" },
  ja: { name: "日本語", short: "日本語", menu: "言語：日本語" },
  ko: { name: "한국어", short: "한국어", menu: "언어: 한국어" },
};

const prefix = /^\/(en|ja|ko|zh-TW)(?=\/|$|[?#])/;
const storageKey = "stime-language";
export function languageFor(path: string): Locale {
  return (path.match(prefix)?.[1] as Locale) || "zh-TW";
}
export function unprefixed(path: string) {
  return path.replace(prefix, "") || "/";
}
export function localizedPath(path: string, locale: Locale) {
  if (!/^\/(?!\/)/.test(path) || /^\/(?:admin|api|assets|images)(?:[/?#]|$)/.test(path)) return path;
  const plain = unprefixed(path);
  return locale === "zh-TW" ? plain : "/" + locale + plain;
}
export function rememberLanguage(locale: Locale) {
  try { localStorage.setItem(storageKey, locale); } catch { /* The URL survives blocked storage. */ }
}
export function initialLanguage() {
  const { pathname, search, hash } = window.location;
  if (/^\/(?:admin|api)(?:\/|$)/.test(pathname)) return;
  if (prefix.test(pathname)) {
    rememberLanguage(languageFor(pathname));
    return;
  }
  // Never redirect a signed link, identity callback or third-party return.
  if (search || hash || /^\/(chat|account|booking\/manage|order-complete)(\/|$)/.test(pathname)) return;
  let saved: string | null = null;
  try { saved = localStorage.getItem(storageKey); } catch { return; }
  if (saved && saved !== "zh-TW" && locales.includes(saved as Locale)) {
    history.replaceState(history.state, "", localizedPath(pathname, saved as Locale));
  }
}

// The production site is static. Only the synchronous build-time React renderer
// uses this scoped default; browser language is taken from the current URL.
let rendering: Locale | undefined;
export function currentLanguage(): Locale {
  return rendering ?? (typeof window === "undefined" ? "zh-TW" : languageFor(window.location?.pathname || "/"));
}
export function inLanguage<T>(locale: Locale, render: () => T): T {
  const previous = rendering;
  rendering = locale;
  try { return render(); } finally { rendering = previous; }
}
