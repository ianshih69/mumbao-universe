/** @jsxImportSource @/i18n */
import { dogStayPolicy, roomCapacityPolicy, sharedBedPolicy } from "@/data/stayGuide";
import { useEffect } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, ArrowRight, Bed, ShowerHead, Users, Tv, Armchair } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getRoomBySlug, roomContactPath, type RoomDetailContent } from "@/data/rooms";
import { getRoomSeo } from "@/lib/publicPageSeo";
import { RoomGallery } from "@/components/rooms/RoomGallery";
import { s521Gallery } from "@/data/s521Gallery";
import { s888Gallery } from "@/data/s888Gallery";
import { s360Gallery } from "@/data/s360Gallery";
import { s530Gallery } from "@/data/s530Gallery";
import { s666Gallery } from "@/data/s666Gallery";

const sharedNotice = [
  "房型設備、入住人數、床型與實際配置，請以訂房頁與現場安排為準。",
  "慢慢蒔光每一間房都有不同主題與氛圍，實際開放房型將依訂房狀況與包棟安排為準。",
];

const zodiacIconScale: Record<string, number> = {
  Gemini: 1.8,
  Aquarius: 1.1,
  Scorpio: 1.45,
  Pisces: 1.35,
  Taurus: 1.2,
  Cancer: 1.12,
  Capricorn: 1.05,
  Virgo: 1.15,
  Sagittarius: 1.12,
  Aries: 1.1,
  Leo: 1.05,
  Libra: 1.1,
};

function getZodiacIconScale(src: string) {
  const match = Object.keys(zodiacIconScale).find((key) => src.includes(`/${key}`));
  return match ? zodiacIconScale[match] : 1;
}

function hasZodiacPair(
  icons: Array<{ src: string }> | undefined,
  first: string,
  second: string,
) {
  if (!icons) return false;

  return icons.some((icon) => icon.src.includes(`/${first}`))
    && icons.some((icon) => icon.src.includes(`/${second}`));
}

function setMetaContent(selector: string, content: string) {
  const meta = document.head.querySelector<HTMLMetaElement>(selector);

  if (meta) {
    meta.content = content;
  }
}

function setCanonicalUrl(url: string) {
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }

  canonical.href = url;
}

function removeMetaElements(selector: string) {
  document.head.querySelectorAll<HTMLMetaElement>(selector).forEach((meta) => {
    meta.remove();
  });
}

function removeCanonicalUrl() {
  document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]').forEach((canonical) => {
    canonical.remove();
  });
}

function setRobotsNoindex() {
  const robotsMeta = Array.from(
    document.head.querySelectorAll<HTMLMetaElement>('meta[name="robots"]'),
  );
  let primaryRobotsMeta = robotsMeta[0];

  if (!primaryRobotsMeta) {
    primaryRobotsMeta = document.createElement("meta");
    primaryRobotsMeta.name = "robots";
    document.head.appendChild(primaryRobotsMeta);
  }

  primaryRobotsMeta.content = "noindex,follow";
  robotsMeta.slice(1).forEach((meta) => meta.remove());
}

function removeNewsArticleJsonLd() {
  document.getElementById("news-article-json-ld")?.remove();
}

function RoomSummary({ room }: { room: RoomDetailContent }) {
  const facts = [
    { icon: Users, text: room.capacity === 2 ? "最多 2 人" : "最多 4 人" },
    { icon: Bed, text: room.bedsInPhotos === 1 ? "實拍：1 張床" : "實拍：2 張床" },
    { icon: Armchair, text: room.feature },
    { icon: ShowerHead, text: "獨立衛浴，設淋浴、無浴缸" },
    { icon: Tv, text: "冷暖氣、電視、免費 Wi-Fi、熱水壺" },
  ];
  return (
    <section aria-label="客房規格" className="room-facts mx-auto flex w-full max-w-xl flex-col gap-4 lg:max-w-sm lg:gap-5">
      <ul className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-y border-[#dfd4c8] py-4 text-[15px] leading-6 text-[#584638] sm:text-base lg:gap-y-4 lg:py-6">
        {facts.map(({ icon: Icon, text }, index) => (
          <li key={text} className={`flex items-start gap-2.5 ${index > 1 ? "col-span-2" : ""}`}>
            <Icon aria-hidden="true" size={19} strokeWidth={1.5} className="mt-0.5 shrink-0 text-[#976b47]" />
            <span>{text}</span>
          </li>
        ))}
      </ul>
      <Link href={roomContactPath(room)} className="flex min-h-12 items-center justify-center gap-3 rounded-md bg-[#795138] px-4 py-3 text-center font-medium text-[#fffaf2] transition-colors hover:bg-[#633f2a]">
        詢問這間房的空房 <ArrowRight aria-hidden="true" size={18} className="shrink-0" />
      </Link>
    </section>
  );
}

export default function RoomDetail() {
  const [, params] = useRoute("/rooms/:slug");
  const room = getRoomBySlug(params?.slug || "");
  const gallery = room?.slug === "room-521-yunxin" ? s521Gallery
    : room?.slug === "room-888-xinghuo" ? s888Gallery
    : room?.slug === "room-360-senguang" ? s360Gallery
    : room?.slug === "room-530-nuanjin" ? s530Gallery
    : room?.slug === "room-666-anhe" ? s666Gallery : undefined;

  useEffect(() => {
    removeNewsArticleJsonLd();

    if (!room) {
      const notFoundTitle = "找不到這間房型｜慢慢蒔光 STime Villa";
      document.title = notFoundTitle;
      setMetaContent("meta[name=\"description\"]", "找不到這間房型。");
      setRobotsNoindex();
      removeCanonicalUrl();
      removeMetaElements("meta[property=\"og:url\"]");
      removeMetaElements("meta[property=\"twitter:url\"]");
      return;
    }

    const {
      title: pageTitle,
      description: pageDescription,
      canonical: canonicalUrl,
    } = getRoomSeo(room.slug)!;

    document.title = pageTitle;
    setMetaContent("meta[name=\"description\"]", pageDescription);
    setMetaContent("meta[property=\"og:url\"]", canonicalUrl);
    setMetaContent("meta[property=\"og:title\"]", pageTitle);
    setMetaContent("meta[property=\"og:description\"]", pageDescription);
    setMetaContent("meta[property=\"twitter:url\"]", canonicalUrl);
    setMetaContent("meta[property=\"twitter:title\"]", pageTitle);
    setMetaContent("meta[property=\"twitter:description\"]", pageDescription);
    setCanonicalUrl(canonicalUrl);
    removeMetaElements("meta[name=\"robots\"]");
  }, [room]);

  if (!room) {
    return (
      <div className="min-h-screen-safe bg-[#fbf8f2] font-serif text-[#3d332b] selection:bg-[#c58a54] selection:text-white">
        <Header />
        <main className="flex min-h-[70vh] items-center justify-center px-6 pt-28 md:pt-36">
          <section className="mx-auto max-w-xl text-center">
            <span className="block text-xs font-medium uppercase tracking-[0.32em] text-[#a57652]">
              ROOM
            </span>
            <h1 className="mt-5 text-3xl font-light leading-relaxed md:text-4xl">
              找不到這間房型
            </h1>
            <a
              href="/#rooms"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium tracking-[0.08em] text-[#a57652] transition hover:text-[#c58a54]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back / 回房型介紹
            </a>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen-safe bg-[#fbf8f2] font-serif text-[#3d332b] selection:bg-[#c58a54] selection:text-white">
      <Header />

      <main className="px-5 pb-20 pt-28 md:px-8 md:pb-28 md:pt-36">
        <article className="mx-auto max-w-6xl">
          <div className="room-overview">
            <header className="mx-auto max-w-4xl text-center lg:self-end">
              <span className="block text-xs font-medium uppercase tracking-[0.34em] text-[#a57652]">
                ROOM {room.roomNumber}
              </span>
              <h1 className="mt-2 flex flex-wrap items-center justify-center gap-y-2 text-3xl font-light leading-tight text-[#3d332b] md:mt-4 md:text-4xl">
                {room.zodiacIcons && room.zodiacIcons.length > 0 && (
                  <span
                    className={`mr-3.5 inline-flex items-center overflow-visible md:mr-4 ${
                      hasZodiacPair(room.zodiacIcons, "Gemini", "Aquarius")
                        ? "gap-[18px] md:gap-6"
                        : hasZodiacPair(room.zodiacIcons, "Scorpio", "Pisces")
                        ? "gap-[18px] md:gap-6"
                        : "gap-3.5 md:gap-4"
                    }`}
                  >
                    {room.zodiacIcons.map((icon) => (
                      <img
                        key={icon.src}
                        src={icon.src}
                        alt={icon.alt}
                        className="h-[clamp(46px,5.5vw,76px)] w-[clamp(46px,5.5vw,76px)] shrink-0 object-contain"
                        style={{
                          transform: `scale(${getZodiacIconScale(icon.src)})`,
                          transformOrigin: "center",
                        }}
                        loading="lazy"
                      />
                    ))}
                  </span>
                )}
                <span>{room.name}</span>
              </h1>
              <p className="mx-auto mt-2 max-w-3xl text-base leading-7 text-[#75685d] md:text-lg">
                {room.subtitle}
              </p>
            </header>

            <RoomSummary room={room} />
            {gallery ? (
              <RoomGallery key={room.slug} images={gallery} roomName={room.name}
                lightboxTheme={room.slug === "room-521-yunxin" ? "dark" : "cream"} />
            ) : <div className="mx-auto mt-12 flex aspect-[4/3] w-full max-w-[920px] items-center justify-center overflow-hidden rounded-[14px] bg-[#fbf7f1] shadow-[0_16px_44px_rgba(90,70,50,0.08)] md:mt-16">
              <img
                src={room.image}
                alt={room.alt}
                className="block h-full w-full object-cover object-center"
              />
            </div>}

          </div>

          <div className="mx-auto mt-14 max-w-3xl space-y-9 md:mt-16">
            <div className="space-y-6 text-base leading-[2.05] text-[#75685d] md:text-lg md:leading-[2.15]">
              {room.intro.map((paragraph) => (
                <p className="whitespace-pre-line" key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {(room.sectionTitle || room.sectionContent.length > 0) && (
              <section className="space-y-4 border-t border-[#ded1c1] pt-8">
                {room.sectionTitle && (
                  <h2 className="text-sm font-medium tracking-[0.18em] text-[#3d332b]">
                    {room.sectionTitle}
                  </h2>
                )}
                {room.sectionContent.length > 0 && (
                  <div className="space-y-4 text-base leading-[2.05] text-[#75685d] md:text-lg md:leading-[2.15]">
                    {room.sectionContent.map((paragraph) => (
                      <p className="whitespace-pre-line" key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                )}
              </section>
            )}

            {(room.suitableTitle || room.suitableContent.length > 0) && (
              <section className="space-y-4 border-t border-[#ded1c1] pt-8">
                {room.suitableTitle && (
                  <h2 className="text-sm font-medium tracking-[0.18em] text-[#3d332b]">
                    {room.suitableTitle}
                  </h2>
                )}
                {room.suitableContent.length > 0 && (
                  <div className="space-y-4 text-base leading-[2.05] text-[#75685d] md:text-lg md:leading-[2.15]">
                    {room.suitableContent.map((paragraph) => (
                      <p className="whitespace-pre-line" key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                )}
              </section>
            )}

            {room.closing && (
              <p className="whitespace-pre-line border-t border-[#ded1c1] pt-8 text-base leading-[2.05] text-[#75685d] md:text-lg md:leading-[2.15]">
                {room.closing}
              </p>
            )}

            <section className="space-y-3 rounded-[12px] bg-white/55 p-5 text-sm leading-[2] text-[#7f7064] md:p-6 md:text-base">
              <p>{roomCapacityPolicy}</p>
              <p>{sharedBedPolicy}</p>
              <p>{dogStayPolicy}</p>
              {(!gallery || room.slug === "room-666-anhe") && sharedNotice.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>

            <a
              href="/#rooms"
              className="inline-flex items-center gap-2 pt-2 text-sm font-medium tracking-[0.08em] text-[#a57652] transition hover:text-[#c58a54] md:pt-4"
            >
              <ArrowLeft className="h-4 w-4" />
              Back / 回房型介紹
            </a>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
