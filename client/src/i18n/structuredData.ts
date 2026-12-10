import { contact, internationalPhone, socialLinks } from "@/data/contact";
import { dogStayPolicy } from "@/data/stayGuide";
import type { NewsItem } from "@/data/news";
import type { RoomDetailContent } from "@/data/rooms";
import { localizedPath, type Locale } from "./locale";
import { translate } from "./translate";

export const siteOrigin = "https://www.mumbao.tw";
const villa = siteOrigin + "/#villa";
const site = siteOrigin + "/#website";
const character = siteOrigin + "/mumbao#character";
const ref = (id: string) => ({ "@id": id });

type Page = {
  title: string;
  description: string;
  canonical: string;
  language: Locale;
  image: string;
  homeDescription: string;
};

export function structuredData(page: Page, path: string, room?: RoomDetailContent, article?: NewsItem) {
  const { canonical, title, description, language, image } = page;
  const local = (route: string) => siteOrigin + localizedPath(route, language);
  const t = (value: string) => translate(value, language);
  const webpage = canonical + "#webpage";
  const breadcrumbs = canonical + "#breadcrumb";
  const showsDogPolicy = room || ["/rooms", "/stay-guide", "/stay/whole-house"].includes(path);
  // The generic social card on utility and legal pages is not their main photograph.
  const primaryImage = room || article || ["/", "/facilities", "/stay/whole-house"].includes(path)
    ? image + "#image" : undefined;
  const mainId = room ? siteOrigin + path + "#room" : article ? canonical + "#article" :
    path === "/mumbao" ? character : villa;
  // A LodgingBusiness is already both an Organization and a Place.
  const graph: object[] = [{
    "@type": "LodgingBusiness", ...ref(villa),
    name: "慢慢蒔光 STime Villa", alternateName: "STime Villa",
    url: siteOrigin + "/", description: page.homeDescription,
    telephone: internationalPhone.phone, email: contact.email,
    identifier: "宜蘭縣民宿3148號",
    ...(showsDogPolicy && { petsAllowed: t(dogStayPolicy) }),
    logo: siteOrigin + "/images/logo.webp", image: siteOrigin + "/images/Main/STime.JPG",
    sameAs: socialLinks.filter(l => l.label === "Facebook" || l.label === "Instagram").map(l => l.href),
    address: {
      "@type": "PostalAddress", streetAddress: contact.address.replace(/^宜蘭縣員山鄉/, ""),
      addressLocality: "員山鄉", addressRegion: "宜蘭縣", addressCountry: "TW",
    },
  }, {
    "@type": "WebSite", ...ref(site), url: siteOrigin + "/", name: "慢慢蒔光 STime Villa",
    alternateName: "STime Villa", publisher: ref(villa),
  }, {
    "@type": "WebPage", ...ref(webpage), url: canonical, name: title, description,
    isPartOf: ref(site), publisher: ref(villa), inLanguage: language,
    ...(primaryImage && { primaryImageOfPage: ref(primaryImage), image: ref(primaryImage) }),
    ...(path === "/" || path === "/about" || path === "/mumbao" || room || article ?
      { mainEntity: ref(mainId) } : { about: ref(villa) }),
    ...(path !== "/" && { breadcrumb: ref(breadcrumbs) }),
    ...((room || ["/", "/about", "/rooms"].includes(path)) && { mentions: ref(character) }),
  }];
  if (primaryImage) {
    graph.push({ "@type": "ImageObject", ...ref(primaryImage), contentUrl: image, url: image });
  }
  if (room || ["/", "/about", "/mumbao", "/rooms"].includes(path)) {
    graph.push({ "@type": "Thing", ...ref(character), name: "慢寶 MUMBAO",
      alternateName: "MUMBAO", url: siteOrigin + "/mumbao",
      ...(path === "/mumbao" && { mainEntityOfPage: ref(webpage) }) });
  }
  if (path !== "/") {
    const trail = [{ name: "STime Villa", item: local("/") }];
    if (room) trail.push({ name: t("房型介紹"), item: local("/rooms") });
    if (article) trail.push({ name: t("最新消息"), item: local("/news") });
    const label = path === "/stay-guide" ? t("入住須知") : path === "/facilities" ? t("館內設施") :
      room?.name || (article ? t(article.title) : title);
    trail.push({ name: label, item: canonical });
    graph.push({
      "@type": "BreadcrumbList", ...ref(breadcrumbs),
      itemListElement: trail.map((node, i) => ({ "@type": "ListItem", position: i+1, ...node })),
    });
  }
  if (room) {
    graph.push({
      "@type": "HotelRoom", ...ref(mainId), name: room.name, description, image, url: canonical,
      identifier: room.roomNumber, containedInPlace: ref(villa), mainEntityOfPage: ref(webpage),
      occupancy: { "@type": "QuantitativeValue", maxValue: room.capacity },
      bed: { "@type": "BedDetails", numberOfBeds: room.standardDoubleBeds, typeOfBed: t("標準雙人床") },
    });
  }
  if (article) {
    graph.push({
      "@type": "Article", ...ref(mainId), url: canonical, headline: t(article.title),
      description, image, inLanguage: language, mainEntityOfPage: ref(webpage),
      author: ref(villa), publisher: ref(villa),
      // Month-only notices and exhibition months are not exact publication dates.
      ...(/^\d{4}\.\d{2}\.\d{2}$/.test(article.date) && { datePublished: article.date.replaceAll(".", "-") }),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
