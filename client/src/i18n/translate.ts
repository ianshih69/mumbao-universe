import {currentLanguage, localizedPath, type Locale} from "./locale";
import shell from "./messages/shell.json";
import guide from "./messages/guide.json";
import member from "./messages/member.json";
import booking from "./messages/booking.json";
import store from "./messages/store.json";
import editorial from "./messages/editorial.json";
import villa from "./messages/villa.json";
import products from "./messages/products.json";
import meta from "./messages/meta.json";
import dates from "./messages/dates.json";
import photos from "./messages/photos.json";

const messages = new Map<string, string[]>();
for (const resource of [guide, member, booking, store, editorial, villa, shell, products, meta, dates, photos]) {
  for (const [source, translations] of Object.entries(resource)) {
    messages.set(source, translations);
  }
}
const languageColumn = { en: 0, ja: 1, ko: 2 } as const;
const variables = /\{(\d+)\}/g;
// Interpolate user-provided search terms literally, even when they match a message key.
export function formatMessage(template: string, ...args: (string | number)[]) {
  return translate(template).replace(variables, (_, i) => String(args[Number(i)] ?? ""));
}
const templates = Array.from(messages).filter(([key]) => key.includes("{0}"))
  .sort((a,b) => b[0].length - a[0].length)
  .map(([source, values]) => {
    const literals = source.split(/\{\d+\}/).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return { values, pattern: new RegExp("^" + literals.join("([^{}\\n]{1,120}?)") + "$", "u") };
  });

export function translate(value: string, locale: Locale = currentLanguage(), matchTemplates = true): string {
  if (locale === "zh-TW" || !value) return value;
  const source = value.trim();
  const index = languageColumn[locale];
  let result = messages.get(source)?.[index];
  if (!result && matchTemplates && source.length < 480 && /[一-龥]/.test(source)) {
    for (const {pattern,values} of templates) {
      const matches = pattern.exec(source);
      if (!matches) continue;
      result = values[index]?.replace(variables, (_, position) =>
        translate(matches[Number(position)+1] ?? "", locale, false));
      break;
    }
  }
  if (!result && source.includes("\n")) {
    return value.split("\n").map(line => translate(line, locale, false)).join("\n");
  }
  return result ? value.replace(source, () => result!) : value;
}

// Only public view components opt into this JSX adapter. Localize displayed
// strings before React renders them, never edit DOM, form values, IDs or API data.
export function localizedProps(type: unknown, props: unknown) {
  const locale = currentLanguage();
  if (locale === "zh-TW" || !props || typeof props !== "object") return props;
  const input = props as Record<string, unknown>;
  let output = input;
  function set(name: string, next: unknown) {
    if (input[name] === next) return;
    if (output === input) output = {...input};
    output[name] = next;
  }
  for (const key of ["alt","title","aria-label","aria-description","placeholder"]) {
    const value = input[key];
    if (typeof value === "string") set(key, translate(value, locale));
  }
  if (type === "a" && typeof input.href === "string") set("href", localizedPath(input.href, locale));
  if (type !== "textarea" && type !== "script" && type !== "style" && input.translate !== "no") {
    const text = (v: unknown) => typeof v === "string" ? translate(v, locale) : v;
    const children = input.children;
    if (Array.isArray(children)) {
      if (children.some(v=>typeof v === "string")) set("children", children.map(text));
    } else if (typeof children === "string") set("children", text(children));
  }
  return output;
}
