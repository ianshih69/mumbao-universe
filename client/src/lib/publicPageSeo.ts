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

export function getRoomSeo(slug: string, language: Locale = "zh-TW") {
  const room = getRoomBySlug(slug);
  if (!room) return undefined;
  const { name, capacity: n } = room;
  const stars = translate(room.subtitle, language);
  const beds = room.standardDoubleBeds;
  const copy = {
    "zh-TW": [
      `${name}｜宜蘭員山 ${n} 人房・${stars}｜慢慢蒔光 STime Villa`,
      `慢慢蒔光 ${name} 是以${stars}為主題的${n === 2 ? "雙人房" : "四人房"}，設有 ${beds} 張標準雙人床。欣賞客房實拍與星座故事，向管家詢問空房。`,
    ],
    en: [
      `${name} | ${stars} room for ${n} in Yilan | STime Villa`,
      `Discover ${name} at STime Villa in Yuanshan, Yilan. This ${stars} room sleeps ${n} in ${beds === 1 ? "one standard double bed" : "two standard double beds"}. Browse photos, read the story and ask about availability.`,
    ],
    ja: [
      `${name}｜宜蘭・員山の${n}名様用客室（${stars}）｜STime Villa`,
      `宜蘭・員山のSTime Villa「${name}」は、${stars}をテーマにした${n}名様用の客室です。標準ダブルベッドを${beds}台ご用意しています。客室の写真と星座の物語をご覧のうえ、空室状況をお問い合わせください。`,
    ],
    ko: [
      `${name} | 이란 위안산 ${n}인 객실 · ${stars} | STime Villa`,
      `이란 위안산 STime Villa의 ${name} 객실은 ${stars} 테마의 ${n}인실로, 스탠다드 더블베드 ${beds}개가 마련되어 있습니다. 객실 사진과 별자리 이야기를 둘러보고 원하시는 날짜의 예약 가능 여부를 문의해 주세요.`,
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
