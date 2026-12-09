import { getRoomBySlug } from "@/data/rooms";
import type { Locale } from "@/i18n/locale";
import { translate } from "@/i18n/translate";
import { getNewsBySlug } from "@/data/news";
import { stayGuideTitle, stayGuideIntroduction } from "@/data/stayGuide";
import { contact } from "@/data/contact";

const origin = "https://www.mumbao.tw";

export const stayGuideSeo = {
  title: stayGuideTitle,
  description: stayGuideIntroduction,
  canonical: `${origin}/stay-guide`,
};

export const contactSeo = {
  title: "聯絡我們｜慢慢蒔光 STime Villa",
  description: `慢慢蒔光 STime Villa｜官方 LINE ${contact.lineId}｜${contact.phone}｜${contact.email}｜${contact.address}`,
  canonical: `${origin}/contact`,
};

export const mumbaoSeo = {
  title: "認識慢寶｜MUMBAO",
  description:
    "認識慢寶 MUMBAO，來自宇宙的療癒之光，用慢的哲學陪伴旅人放慢腳步，回到自己。",
  canonical: `${origin}/mumbao`,
};

export const roomsSeo = {
  title: "房型介紹｜十二星座主題房・宜蘭員山｜慢慢蒔光 STime Villa",
  description:
    "慢慢蒔光 STime Villa 位於宜蘭員山，五間公開主題房以慢寶宇宙與十二星座為靈感，透過雙星守護、房號與藝術空間，延伸包棟住宿的療癒體驗。",
  canonical: `${origin}/rooms`,
};

// Use the same capacity and visible features as the room summary. Photos
// establish a layout, not an approved bed size, floor or availability.
export function getRoomSeo(slug: string, language: Locale = "zh-TW") {
  const room = getRoomBySlug(slug);
  if (!room) return undefined;
  const { name, capacity: n } = room;
  const stars = translate(room.subtitle, language);
  const feature = translate(room.feature, language);
  const copy = {
    "zh-TW": [
      `${name}｜宜蘭員山 ${n} 人房・${stars}｜慢慢蒔光 STime Villa`,
      `慢慢蒔光 ${name} 以${stars}為主題，最多入住 ${n} 人。房內有${feature}、獨立淋浴衛浴與冷暖氣。查看房間實拍，向管家詢問入住日期與空房。`,
    ],
    en: [
      `${name} | ${stars} room for ${n} in Yilan | STime Villa`,
      `Explore ${name} at STime Villa in Yuanshan, Yilan. ${feature}, a private shower, heating and air conditioning. Sleeps up to ${n}. View photos and ask about dates.`,
    ],
    ja: [
      `${name}｜宜蘭・員山の${n}名様用客室（${stars}）｜STime Villa`,
      `宜蘭・員山のSTime Villaで、${stars}をテーマにした「${name}」をご紹介します。定員${n}名。${feature}、専用シャワー、冷暖房を備えています。客室写真をご覧のうえ、空室状況をお問い合わせください。`,
    ],
    ko: [
      `${name} | 이란 위안산 ${n}인 객실 · ${stars} | STime Villa`,
      `이란 위안산 STime Villa의 ${stars} 테마 객실 ${name}. 최대 ${n}명까지 머무실 수 있습니다. ${feature}, 전용 샤워 시설과 냉난방을 갖추고 있습니다. 객실 사진을 보고 원하시는 날짜를 문의해 주세요.`,
    ],
  }[language];
  return { title: copy[0], description: copy[1], canonical: `${origin}/rooms/${slug}` };
}

// Older News routes retain their existing SEO.
export const prerenderPaths = [
  "/mumbao",
  "/rooms",
  "/rooms/room-360-senguang",
  "/rooms/room-530-nuanjin",
  "/rooms/room-666-anhe",
  "/rooms/room-888-xinghuo",
  "/news/mumbao-universe-goes-global",
  "/stay-guide",
  "/contact",
] as const;

export function getPublicPageSeo(pathname: string) {
  if (pathname === "/stay-guide") return stayGuideSeo;
  if (pathname === "/contact") return contactSeo;
  if (pathname === "/news/mumbao-universe-goes-global") {
    const news = getNewsBySlug("mumbao-universe-goes-global")!;
    return {
      title: news.seoTitle!,
      description: news.seoDescription!,
      canonical: `${origin}/news/${news.slug}`,
      image: `${origin}${news.seoImage}`,
    };
  }
  if (pathname === "/mumbao") return mumbaoSeo;
  if (pathname === "/rooms") return roomsSeo;
  if (pathname.startsWith("/rooms/")) return getRoomSeo(pathname.slice(7));
  return undefined;
}
