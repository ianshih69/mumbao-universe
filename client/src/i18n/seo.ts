import { rooms, getRoomBySlug } from "@/data/rooms";
import { newsItems, getNewsBySlug } from "@/data/news";
import { structuredData, siteOrigin as origin } from "./structuredData";
import { contact, internationalPhone } from "@/data/contact";
import { facilitiesPhoto, facilitiesHero } from "@/data/facilitiesGallery";
import { getPublicPageSeo, getRoomSeo } from "@/lib/publicPageSeo";
import { homeSeoTitle, homeSeoDescription } from "@/pages/Home";
import { aboutSeoTitle, aboutSeoDescription } from "@/pages/About";
import { newsSeoTitle, newsSeoDescription } from "@/pages/News";
import { wholeHouseSeoTitle, wholeHouseSeoDescription, villaPhoto } from "@/pages/WholeHouse";
import { localizedPath, locales, type Locale } from "./locale";
import { translate } from "./translate";

const landing: Record<string, [string, string]> = {
  "/": [homeSeoTitle, homeSeoDescription],
  "/about": [aboutSeoTitle, aboutSeoDescription],
  "/news": [newsSeoTitle, newsSeoDescription],
  "/stay/whole-house": [wholeHouseSeoTitle, wholeHouseSeoDescription],
};
const legal: Record<string, [string, string]> = {
  "/privacy": ["隱私權政策", "慢慢蒔光 villa｜慢寶宇宙隱私權政策，說明官網、AI 客服、訂房、購物與 Meta、LINE 等功能如何蒐集、使用及保護個人資料。"],
  "/terms": ["服務條款", "慢慢蒔光 villa｜慢寶宇宙服務條款，說明住宿資訊、AI 客服、文創商品、訂房與網站內容的使用規範。"],
  "/data-deletion": ["使用者資料刪除說明", "慢慢蒔光 villa｜慢寶宇宙使用者資料刪除申請方式，適用於 Meta、Facebook、Instagram、LINE、AI 客服、訂房與購物服務。"],
};
const utility: Record<string, string> = {
  "/booking":"線上訂房", "/booking/lookup":"訂單查詢", "/booking/manage":"訂單管理",
  "/chat":"問慢寶", "/ai-chat":"問慢寶", "/account":"會員中心", "/account/login":"會員登入",
  "/account/register":"註冊會員", "/account/forgot-password":"忘記密碼", "/account/reset-password":"重設密碼",
  "/shop":"宇宙碎品", "/cart":"購物車", "/checkout":"結帳", "/order/lookup":"商城訂單查詢",
};
export const staticPaths = [
  ...Object.keys(landing), ...Object.keys(legal), "/facilities", "/mumbao", "/rooms", "/stay-guide", "/contact",
  ...rooms.map(r => "/rooms/" + r.slug), ...newsItems.map(n => "/news/" + n.slug),
];
export function metadata(pathname: string, language: Locale) {
  const path = pathname.replace(/\/$/, "") || "/";
  const t = (source: string) => translate(source, language);
  const room = path.startsWith("/rooms/") && getRoomBySlug(path.slice(7));
  const article = path.startsWith("/news/") && getNewsBySlug(path.slice(6));
  const legacy = getPublicPageSeo(path === "/about-mumbao" ? "/mumbao" : path);
  const brand = language === "zh-TW" ? "慢慢蒔光 STime Villa" : "STime Villa";
  let title = t(legacy?.title || homeSeoTitle);
  let description = t(legacy?.description || homeSeoDescription);
  let image = "/images/Main/STime.JPG";
  if (landing[path]) {
    title = t(landing[path][0]);
    description = t(landing[path][1]);
    if (path === "/stay/whole-house") image = villaPhoto;
  } else if (room) {
    ({ title, description } = getRoomSeo(room.slug, language)!);
    image = room.image;
  } else if (article) {
    title = article.seoTitle ? t(article.seoTitle) : t(article.title) + "｜" + t(newsSeoTitle);
    description = t(article.seoDescription || article.excerpt);
    image = article.seoImage || article.image;
  } else if (legal[path]) {
    title = t(legal[path][0]) + "｜" + (language === "zh-TW" ? "慢慢蒔光 villa｜慢寶宇宙" : "STime Villa｜" + t("慢寶宇宙"));
    description = t(legal[path][1]);
  } else if (path === "/facilities") {
    title = t("宜蘭員山民宿設施｜KTV、電動麻將、烤肉與親子設備") + "｜" + brand;
    description = t("查看慢慢蒔光的歡唱空間、電動麻將桌、庭院烤肉區、親子備品與一樓孝親房。入住前請先確認烤肉需求及長輩的行動需求。");
    image = facilitiesPhoto(facilitiesHero.desktop).src;
  } else if (path === "/contact" && language !== "zh-TW") {
    description = description.replace(contact.phone, internationalPhone.phone);
  } else if (!legacy) {
    const key = utility[path] || (path.startsWith("/shop/") ? "宇宙碎品" : path.startsWith("/order-complete/") ? "訂單完成" : "找不到頁面");
    title = t(key) + "｜" + brand;
  }
  const indexable = staticPaths.includes(path);
  const url = (locale: Locale) => origin + localizedPath(path === "/about-mumbao" ? "/mumbao" : path, locale);
  const alternates = indexable ? [...locales.map(lang => ({lang, href: url(lang)})), {lang: "x-default", href: url("zh-TW")}] : [];
  const page = { title, description, language, indexable, alternates, homeDescription: t(homeSeoDescription),
    canonical: url(language), image: new URL(image, origin).href, ogType: article ? "article" : "website",
    ogLocale: { "zh-TW":"zh_TW", en:"en_US", ja:"ja_JP", ko:"ko_KR" }[language] };
  return { ...page, graph: indexable ? structuredData(page, path, room || undefined, article || undefined) : null };
}

// Run after the existing page effects, including on language-only navigation.
export function updateMetadata(path: string, language: Locale) {
  document.documentElement.lang = language;
  const head = document.head;
  const meta = (key: string, content: string) => {
    const attribute = key.includes(":") ? "property" : "name";
    const node = head.querySelector<HTMLMetaElement>('meta[' + attribute + '="' + key + '"]') || document.createElement("meta");
    node.setAttribute(attribute, key);
    node.content = content;
    if (!node.isConnected) head.append(node);
  };
  // Admin URLs can contain identifiers. Never reuse a public page's head or
  // publish a management path as a canonical, alternate or social share URL.
  if (path === "/admin") {
    document.title = "慢慢蒔光管理後台";
    meta("robots", "noindex,nofollow");
    head.querySelectorAll('link[rel="canonical"], link[hreflang], #site-graph, #news-article-json-ld, meta[property^="og:"]:not([property="og:site_name"]), meta[property^="twitter:"]:not([property="twitter:card"]), meta[name="description"]').forEach(n => n.remove());
    return;
  }
  const page = metadata(path, language);
  document.title = page.title;
  meta("description", page.description);
  meta("robots", page.indexable ? "index,follow" : "noindex,follow");
  meta("og:locale", page.ogLocale);
  meta("og:type", page.ogType);
  for (const prefix of ["og:", "twitter:"]) {
    meta(prefix+"title", page.title);
    meta(prefix+"description", page.description);
    meta(prefix+"url", page.canonical);
    meta(prefix+"image", page.image);
  }
  const canonical = head.querySelector<HTMLLinkElement>('link[rel="canonical"]') || document.createElement("link");
  canonical.rel = "canonical";
  canonical.href = page.canonical;
  if (!canonical.isConnected) head.append(canonical);
  head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(n => n.remove());
  for (const {lang, href} of page.alternates) {
    head.append(Object.assign(document.createElement("link"), {rel:"alternate", hreflang:lang, href}));
  }
  const existing = document.getElementById("site-graph");
  if (!page.graph) {
    existing?.remove();
    return;
  }
  const script = existing || document.createElement("script");
  script.id = "site-graph";
  script.setAttribute("type", "application/ld+json");
  script.textContent = JSON.stringify(page.graph);
  if (!script.isConnected) head.append(script);
}
