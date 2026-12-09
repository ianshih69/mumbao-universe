/** @jsxImportSource @/i18n */
import { useEffect } from "react";
import { Link, useSearch } from "wouter";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { newsItems } from "@/data/news";

export const newsSeoTitle = "最新消息｜慢慢蒔光 STime Villa";
export const newsSeoDescription =
  "慢慢蒔光 STime Villa 最新消息，分享慢寶 MUMBAO 原創 IP、LINE 貼圖、文創商品、官網更新與品牌動態。";
const newsCanonicalUrl = "https://www.mumbao.tw/news";
const newsItemsPerPage = 6;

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

function removeNewsArticleJsonLd() {
  document.getElementById("news-article-json-ld")?.remove();
}

function getNewsTimeValue(date: string) {
  const [year, month] = date.split(".").map((value) => Number.parseInt(value, 10));

  if (!Number.isFinite(year) || !Number.isFinite(month)) {
    return 0;
  }

  return year * 100 + month;
}

function getCurrentPage(pageCount: number, searchValue: string) {
  const query = searchValue.startsWith("?") ? searchValue.slice(1) : searchValue;
  const search = new URLSearchParams(query);
  const page = Number.parseInt(search.get("page") || "1", 10);
  const safePage = Number.isFinite(page) ? page : 1;

  return Math.min(Math.max(safePage, 1), pageCount);
}

function getNewsPageHref(page: number) {
  return page <= 1 ? "/news" : `/news?page=${page}`;
}

export default function NewsPage() {
  const search = useSearch();

  useEffect(() => {
    document.title = newsSeoTitle;
    setMetaContent('meta[name="description"]', newsSeoDescription);
    setMetaContent('meta[property="og:url"]', newsCanonicalUrl);
    setMetaContent('meta[property="og:title"]', newsSeoTitle);
    setMetaContent('meta[property="og:description"]', newsSeoDescription);
    setMetaContent('meta[property="twitter:url"]', newsCanonicalUrl);
    setMetaContent('meta[property="twitter:title"]', newsSeoTitle);
    setMetaContent('meta[property="twitter:description"]', newsSeoDescription);
    setCanonicalUrl(newsCanonicalUrl);
    removeMetaElements('meta[name="robots"]');
    removeNewsArticleJsonLd();
  }, []);

  const sortedNewsItems = newsItems
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const featuredDiff = Number(Boolean(b.item.featured)) - Number(Boolean(a.item.featured));
      const dateDiff = getNewsTimeValue(b.item.date) - getNewsTimeValue(a.item.date);

      return featuredDiff || dateDiff || a.index - b.index;
    })
    .map(({ item }) => item);
  const pageCount = Math.max(1, Math.ceil(sortedNewsItems.length / newsItemsPerPage));
  const currentPage = getCurrentPage(pageCount, search);
  const pageStart = (currentPage - 1) * newsItemsPerPage;
  const paginatedNewsItems = sortedNewsItems.slice(pageStart, pageStart + newsItemsPerPage);

  return (
    <div className="min-h-screen-safe bg-[#fbf8f2] font-serif text-[#3d332b] selection:bg-[#c58a54] selection:text-white">
      <Header />

      <main className="pt-28 md:pt-36">
        <section className="px-5 pb-20 pt-16 md:px-8 md:pb-28 md:pt-20">
          <div className="mx-auto max-w-5xl text-center">
            <span className="block text-xs font-medium uppercase tracking-[0.32em] text-[#a57652]">
              LATEST NEWS
            </span>
            <h1 className="mt-4 text-4xl font-light tracking-wide text-[#3d332b] md:text-5xl">
              最新消息
            </h1>
          </div>

          <div className="mx-auto mt-16 grid max-w-6xl grid-cols-1 gap-10 md:grid-cols-2 lg:gap-12">
            {paginatedNewsItems.map((item) => (
              <Link
                key={item.id}
                href={`/news/${item.slug}`}
                className="group block"
              >
                <article className="h-full overflow-hidden rounded-[12px] bg-[#fffdf8] shadow-[0_18px_50px_rgba(90,70,50,0.08)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_22px_60px_rgba(90,70,50,0.12)]">
                  <div className="bg-[#efe7dc] p-2">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="block h-auto w-full object-contain transition duration-700"
                      loading="lazy"
                    />
                  </div>
                  <div className="space-y-5 px-6 py-7 md:px-8 md:py-8">
                    <div className="flex items-center gap-4 text-xs uppercase tracking-[0.18em] text-[#9a8676]">
                      <span>{item.date}</span>
                      <span className="h-px w-8 bg-[#ded1c1]" />
                      <span>{item.category}</span>
                    </div>
                    <h2 className="text-2xl font-light leading-relaxed text-[#3d332b] md:text-[1.7rem]">
                      {item.title}
                    </h2>
                    <p className="text-base leading-8 text-[#75685d]">
                      {item.excerpt}
                    </p>
                    <span className="inline-flex items-center gap-2 text-sm font-medium tracking-[0.08em] text-[#a57652] transition group-hover:text-[#c58a54]">
                      Read More / 閱讀更多
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </span>
                  </div>
                </article>
              </Link>
            ))}
          </div>

          {currentPage === 1 && sortedNewsItems.length > newsItemsPerPage && (
            <section className="mx-auto mt-12 max-w-6xl border-t border-[#ded1c1] pt-6">
              <h2 className="mb-3 text-lg">更多消息</h2>
              {sortedNewsItems.slice(newsItemsPerPage).map(item => (
                <Link key={item.slug} href={`/news/${item.slug}`}
                  className="block py-3 text-[#76553b] underline underline-offset-4">
                  {item.title}
                </Link>
              ))}
            </section>
          )}
          <nav
            aria-label="最新消息分頁"
            className="mx-auto mt-12 flex max-w-6xl items-center justify-center gap-6 text-[13px] uppercase tracking-[0.18em] text-[#8a7667] md:mt-14 md:text-sm"
          >
            {pageCount > 1 && (
              currentPage > 1 ? (
                <Link
                  href={getNewsPageHref(currentPage - 1)}
                  className="transition hover:text-[#B77C4B]"
                >
                  ← 上一頁
                </Link>
              ) : (
                <span className="cursor-not-allowed text-[#b9aa9d]">← 上一頁</span>
              )
            )}

            <span aria-current="page" className="text-[#6f6258]">
              {currentPage} / {pageCount}
            </span>

            {pageCount > 1 && (
              currentPage < pageCount ? (
                <Link
                  href={getNewsPageHref(currentPage + 1)}
                  className="transition hover:text-[#B77C4B]"
                >
                  下一頁 →
                </Link>
              ) : (
                <span className="cursor-not-allowed text-[#b9aa9d]">下一頁 →</span>
              )
            )}
          </nav>

          <div className="mx-auto mt-7 flex max-w-6xl justify-center md:mt-8">
            <a
              href="/#news"
              className="inline-flex items-center text-[13px] font-medium tracking-[0.08em] text-[#a57652] transition hover:-translate-x-0.5 hover:text-[#c58a54] md:text-sm"
            >
              ← 返回首頁
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
