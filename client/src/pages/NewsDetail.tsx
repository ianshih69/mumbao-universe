/** @jsxImportSource @/i18n */
import { useEffect } from "react";
import { Link, useRoute } from "wouter";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { getNewsBySlug, type NewsItem } from "@/data/news";

const siteOrigin = "https://www.mumbao.tw";
const newsArticleJsonLdId = "news-article-json-ld";
const newsArticleSlugs = new Set([
  "mumbao-universe-goes-global",
  "private-event-and-production-venue",
  "mumbao-ip-copyright",
  "mumbao-line-stickers-coming-soon",
  "mumbao-goods-coming-soon",
  "stime-villa-website-updates",
  "mumbao-universe-starry-fashion-exhibition-2026",
]);
const unframedNewsSlugs = new Set([
  "mumbao-universe-goes-global",
  "mumbao-ip-copyright",
  "private-event-and-production-venue",
]);

function setMetaContent(selector: string, content: string) {
  let meta = document.head.querySelector<HTMLMetaElement>(selector);

  if (!meta) {
    const nameMatch = selector.match(/^meta\[name="([^"]+)"\]$/);
    const propertyMatch = selector.match(/^meta\[property="([^"]+)"\]$/);

    if (nameMatch || propertyMatch) {
      meta = document.createElement("meta");

      if (nameMatch) {
        meta.name = nameMatch[1];
      } else if (propertyMatch) {
        meta.setAttribute("property", propertyMatch[1]);
      }

      document.head.appendChild(meta);
    }
  }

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

function getAbsoluteUrl(path: string) {
  return new URL(path, `${siteOrigin}/`).href;
}

function removeNewsArticleJsonLd() {
  document.getElementById(newsArticleJsonLdId)?.remove();
}

function upsertNewsArticleJsonLd(news: NewsItem, canonicalUrl: string) {
  let script = document.getElementById(newsArticleJsonLdId) as HTMLScriptElement | null;

  if (!script) {
    script = document.createElement("script");
    script.id = newsArticleJsonLdId;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    description: news.seoDescription ?? news.excerpt,
    image: getAbsoluteUrl(news.image),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    author: {
      "@type": "Organization",
      name: "慢慢蒔光 STime Villa",
      url: `${siteOrigin}/`,
    },
    publisher: {
      "@type": "Organization",
      name: "慢慢蒔光 STime Villa",
      logo: {
        "@type": "ImageObject",
        url: `${siteOrigin}/images/logo.webp`,
      },
    },
  });
}

export default function NewsDetail() {
  const [, params] = useRoute("/news/:slug");
  const news = getNewsBySlug(params?.slug || "");

  useEffect(() => {
    if (!news?.seoImage) return;
    const imageUrl = getAbsoluteUrl(news.seoImage);
    const previous = ["og", "twitter"].map((prefix) => {
      const selector = `meta[property="${prefix}:image"]`;
      const content = document.head.querySelector<HTMLMetaElement>(selector)?.content;
      setMetaContent(selector, imageUrl);
      // A direct prerendered visit already contains this article's image.
      return { selector, content: content === imageUrl ? "/images/Hero.webp" : content };
    });
    return () => previous.forEach(({ selector, content }) => {
      if (content === undefined) removeMetaElements(selector);
      else setMetaContent(selector, content);
    });
  }, [news]);

  useEffect(() => {
    if (!news) {
      const notFoundTitle = "找不到這篇最新消息｜慢慢蒔光 STime Villa";
      const notFoundDescription = "找不到這篇最新消息。";
      document.title = notFoundTitle;
      setMetaContent("meta[name=\"description\"]", notFoundDescription);
      setMetaContent("meta[property=\"og:title\"]", notFoundTitle);
      setMetaContent("meta[property=\"og:description\"]", notFoundDescription);
      setMetaContent("meta[property=\"twitter:title\"]", notFoundTitle);
      setMetaContent("meta[property=\"twitter:description\"]", notFoundDescription);
      setRobotsNoindex();
      removeCanonicalUrl();
      removeMetaElements("meta[property=\"og:url\"]");
      removeMetaElements("meta[property=\"twitter:url\"]");
      removeNewsArticleJsonLd();
      return;
    }

    const pageTitle = news.seoTitle ?? `${news.title}｜最新消息｜慢慢蒔光 STime Villa`;
    const pageDescription = news.seoDescription ?? news.excerpt;
    const canonicalUrl = `${siteOrigin}/news/${news.slug}`;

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

    if (newsArticleSlugs.has(news.slug)) {
      upsertNewsArticleJsonLd(news, canonicalUrl);
    } else {
      removeNewsArticleJsonLd();
    }
  }, [news]);

  if (!news) {
    return (
      <div className="min-h-screen-safe bg-[#fbf8f2] font-serif text-[#3d332b] selection:bg-[#c58a54] selection:text-white">
        <Header />
        <main className="flex min-h-[70vh] items-center justify-center px-5 pt-28 md:pt-36">
          <section className="mx-auto max-w-xl text-center">
            <span className="block text-xs font-medium uppercase tracking-[0.32em] text-[#a57652]">
              LATEST NEWS
            </span>
            <h1 className="mt-5 text-3xl font-light leading-relaxed md:text-4xl">
              找不到這篇最新消息
            </h1>
            <Link
              href="/news"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium tracking-[0.08em] text-[#a57652] transition hover:text-[#c58a54]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to News / 回最新消息
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const imageFirst = news.detailLayout === "image-first";
  const unframedCover = unframedNewsSlugs.has(news.slug);
  const cover = (
    <div className={`mx-auto flex aspect-[4/3] w-full max-w-[900px] items-center justify-center overflow-hidden ${unframedCover ? "" : "rounded-[14px] bg-[#fbf7f1] p-2 shadow-[0_16px_44px_rgba(90,70,50,0.08)]"} ${imageFirst ? "" : "mt-14 md:mt-16"}`}>
      <img
        src={news.image}
        alt={news.alt}
        className={`block h-full w-full object-contain ${news.id === 8 ? "" : unframedCover ? "rounded-[4px]" : "rounded-[10px]"}`}
      />
    </div>
  );

  return (
    <div className="min-h-screen-safe bg-[#fbf8f2] font-serif text-[#3d332b] selection:bg-[#c58a54] selection:text-white">
      <Header />

      <main className="pt-28 md:pt-36">
        <article className="px-5 pb-20 pt-14 md:px-8 md:pb-28 md:pt-20">
          {imageFirst && cover}
          <header className={`mx-auto flex flex-col items-center text-center ${imageFirst ? "mt-10 max-w-3xl md:mt-14" : "max-w-5xl"}`}>
            <span className="block text-xs font-medium uppercase tracking-[0.32em] text-[#a57652]">
              LATEST NEWS
            </span>
            <div className="mt-5 flex items-center justify-center gap-4 text-xs uppercase tracking-[0.18em] text-[#9a8676]">
              <span>{news.category}</span>
              <span className="h-px w-8 bg-[#ded1c1]" />
              <span>{news.date}</span>
            </div>
            <h1 className={`mx-auto mt-6 text-center font-light text-[#3d332b] ${imageFirst ? "max-w-3xl text-[28px] leading-[1.6] tracking-normal md:text-4xl md:leading-[1.55]" : "max-w-[940px] text-[32px] leading-[1.42] tracking-wide md:text-5xl md:leading-[1.4]"}`}>
              {news.title}
            </h1>
          </header>

          {!imageFirst && cover}

          <div className={`mx-auto space-y-8 ${imageFirst ? "mt-10 max-w-2xl md:mt-12" : "mt-14 max-w-3xl md:mt-16"}`}>
            {news.detailTitle && (imageFirst ? (
              <p className="text-xl font-light leading-[1.9] text-[#a57652] md:text-2xl">
                {news.detailTitle}
              </p>
            ) : (
              <h2 className="text-2xl font-light leading-relaxed text-[#3d332b] md:text-3xl">
                {news.detailTitle}
              </h2>
            ))}
            <div className="space-y-6 text-base leading-[2.05] text-[#75685d] md:text-lg md:leading-[2.15]">
              {news.content.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            {news.highlights && (
              <section className="pt-4 md:pt-6" aria-labelledby="news-highlights">
                <h2 id="news-highlights" className="text-xl font-light leading-relaxed text-[#3d332b] md:text-2xl">
                  {news.highlights.title}
                </h2>
                <ul className={news.highlights.layout === "grid"
                  ? "mt-6 grid list-none gap-x-10 gap-y-4 text-base leading-[1.9] text-[#75685d] md:grid-cols-2 md:text-lg md:leading-[2]"
                  : "mt-5 list-disc space-y-4 pl-5 text-base leading-[2.05] text-[#75685d] marker:text-[#c78f9e] md:mt-6 md:text-lg md:leading-[2.15]"}>
                  {news.highlights.items.map((item) => (
                    <li key={item} className={news.highlights?.layout === "grid" ? "min-w-0" : "pl-1"}>{item}</li>
                  ))}
                </ul>
              </section>
            )}
            {news.postContent && (
              <div className="space-y-6 text-base leading-[2.05] text-[#75685d] md:text-lg md:leading-[2.15]">
                {news.postContent.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
            {news.infoLines && (
              <section aria-label="場地資訊" className="border-y border-[#ded1c1] py-6 md:py-7">
                <div className="space-y-2 text-base leading-relaxed text-[#75685d] md:text-lg">
                  {news.infoLines.map((line, index) => (
                    <p key={line} className={index === 0 ? "font-medium text-[#a57652]" : undefined}>{line}</p>
                  ))}
                  {news.slug === "private-event-and-production-venue" && (
                    <div className="flex flex-wrap items-center gap-x-7 gap-y-2 pt-3">
                      <Link
                        href="/stay/whole-house"
                        className="inline-flex min-h-11 items-center gap-2 text-[#76553b] underline decoration-[#c58a54]/60 underline-offset-4 transition-colors hover:text-[#3d332b]"
                      >
                        查看包棟住宿詳情
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                      </Link>
                      <Link
                        href="/contact"
                        state={{ inquiryFrom: "venue" }}
                        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-[#724d34] px-5 py-2 text-base text-white hover:bg-[#563924]"
                      >
                        詢問空房
                        <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                      </Link>
                    </div>
                  )}
                </div>
              </section>
            )}
            {news.notice && (
              <p className="border-l border-[#c78f9e] pl-5 text-[15px] leading-[2] text-[#75685d] md:pl-6 md:text-base">
                {news.notice}
              </p>
            )}
            {news.contact && (
              <p className="text-base leading-relaxed text-[#75685d] md:text-lg">
                {news.contact.text}
                <a
                  href={news.contact.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#a57652] transition hover:text-[#c58a54]"
                >
                  {news.contact.label}
                </a>
              </p>
            )}
            <Link
              href="/news"
              className="inline-flex items-center gap-2 pt-4 text-sm font-medium tracking-[0.08em] text-[#a57652] transition hover:text-[#c58a54] md:pt-6"
            >
              ← 返回最新消息
            </Link>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
