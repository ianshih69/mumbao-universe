/** @jsxImportSource @/i18n */
import { useEffect, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown, MessageCircle, Phone } from "lucide-react";
import { contactPhone, contactSocialLinks } from "@/data/contact";
import { thumbnailSources } from "@/lib/thumbnailSources";
import { s360Gallery } from "@/data/s360Gallery";
import { s521Gallery } from "@/data/s521Gallery";
import { bookingGuestRules } from "@/lib/bookings/bookingGuestRules.js";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { dogStayPolicy, sharedBedPolicy, villaCapacityPolicy } from "@/data/stayGuide";

export const wholeHouseSeoTitle =
  "宜蘭員山包棟民宿｜親子住宿、攜犬費用與房型實拍｜慢慢蒔光 STime Villa";
export const wholeHouseSeoDescription =
  "在慢慢蒔光 STime Villa 看包棟房間實拍、狗狗體重收費級距與不佔床兒童費用。了解宜蘭員山的歡唱、烤肉、麻將與停車安排，透過官方 LINE 或電話詢問空房。";
export const villaPhoto = "/images/Main/STime.JPG";
const officialLineUrl = contactSocialLinks.find(link => link.label === "LINE")!.href;

const roomGallery = [
  { photo: s521Gallery[0], name: "雲心 S521", layout: "一張床，窗邊留有休憩空間。", slug: "room-521-yunxin" },
  { photo: s360Gallery[0], name: "畫雲 S360", layout: "兩張床並排，床側設有梳妝台。", slug: "room-360-senguang" },
];

const dogWeights = ["10 公斤（含）以下", "超過 10 至 20 公斤（含）", "超過 20 公斤"];
const fees = [
  {
    title: "攜犬費用",
    unit: "每隻每晚",
    rows: bookingGuestRules.dogFeeTiers.map((tier, i) => ({ label: dogWeights[i], price: tier.unitPrice })),
    note: "例如一隻 25 公斤的狗，每晚 NT$1,200，續住也按每晚原額計費。每棟另收可退還的寵物押金 NT$3,000；狗狗不上床、不上沙發。",
  },
  {
    title: "不佔床兒童",
    unit: "每位兒童每晚",
    rows: [
      { label: "0～3 歲，前 2 位", price: 0 },
      { label: "0～3 歲，第 3 位起", price: bookingGuestRules.infantFeeUnitPrice },
      { label: "4～12 歲", price: bookingGuestRules.childFeeUnitPrice },
    ],
    note: "不佔床也請登記，並告知每位孩子的年齡。",
  },
];

const sharedMoments = [
  {
    title: "KTV",
    image: "/images/public/04-ktv/ktv-1.webp",
    alt: "慢慢蒔光多人包棟歡唱設備",
    description:
      "吃完飯後不用急著散場，一起唱歌、聊天，把晚上的時間繼續留給彼此。",
  },
  {
    title: "麻將",
    image: "/images/public/05-mahjong/mahjong-1.webp",
    alt: "慢慢蒔光多人包棟麻將空間",
    description: "想坐下來輕鬆玩幾圈，也有適合大家一起使用的麻將空間。",
  },
  {
    title: "烤肉",
    image: "/images/public/pub-1.webp",
    alt: "慢慢蒔光共用餐桌與廚房",
    description:
      "如有烤肉需求，請於入住前提前告知；實際使用方式依場地、設備與當日規範確認，也可事先詢問食材代訂。",
  },
  {
    title: "公共空間",
    image: "/images/public/00-cover/living-01.webp",
    alt: "慢慢蒔光包棟住宿共享公共空間",
    description:
      "不只是回房睡覺。客廳、餐廳與公共空間，才是一群人旅行真正一起待得最久的地方。",
  },
];

const dogFeatures = ["大型犬可入住", "可提供基本狗狗備品", "入住前需確認寵物規範"];

const familyNeeds = [
  {
    title: "嬰幼兒",
    description: "館內有嬰兒床、澡盆及奶瓶消毒鍋。若帶寶寶同行，詢房時即可告訴我們需要哪些用品；指定日期能否借用，仍需確認。",
  },
  {
    title: "孩子",
    description: sharedBedPolicy,
  },
  {
    title: "長輩",
    description:
      "館內有一樓住宿空間，可依實際需求優先協助安排給長輩或行動較不方便的旅人。目前館內未設置完整無障礙設施，如有行動需求請於訂房前先告知。",
  },
];

const smallGroupAnswer = "可以。平日想和家人或朋友一起住，可先告訴管家日期、人數，以及需要幾張床。大家可以在客廳團聚，回房欣賞慢寶的星座藝術。適用日期、開放客房與費用，請依這次詢房回覆確認。";
const faqs = [
  {
    question: "慢慢蒔光適合幾人包棟？",
    answer:
      "標準床位可供 18 位旅客使用。若需加床，請先向管家確認可接待人數與安排。" + "\n" + villaCapacityPolicy,
  },
  {
    question: "有 KTV 嗎？",
    answer: "有提供歡唱設備，包棟入住期間可依館內使用方式使用。",
  },
  {
    question: "可以烤肉嗎？",
    answer:
      "如有烤肉需求，請於入住前提前告知。實際使用方式依場地、設備與當日規範確認，也可事先詢問食材代訂。",
  },
  {
    question: "有麻將嗎？",
    answer: "有提供適合多人一起使用的麻將空間。",
  },
  {
    question: "可以帶狗狗入住嗎？",
    answer: dogStayPolicy,
  },
  {
    question: "可以停幾台車？",
    answer: "館內停車空間一般車輛約可停放 8 台，實際仍依車型與當日停放方式為準。",
  },
  {
    question: "不佔床兒童如何計費？",
    answer: sharedBedPolicy,
  },
  {
    question: "帶小孩或長輩一起入住適合嗎？",
    answer:
      "可以。若有嬰幼兒或長輩同行，可於訂房前先告知實際需求，我們會依現有房間與備品狀況協助確認。",
  },
  {
    question: "入住與退房時間？",
    answer:
      "入住時間為 15:00～18:00，退房時間為 11:00 前。若預計較晚抵達，請提前告知。",
  },
];

function removeNewsArticleJsonLd() {
  document.getElementById("news-article-json-ld")?.remove();
}

function WholeHouseImage({
  src,
  alt,
  className = "",
  loading = "lazy",
}: {
  src: string;
  alt: string;
  className?: string;
  loading?: "eager" | "lazy";
}) {
  return (
    <div className={`overflow-hidden bg-[#eee4d8] ${className}`}>
      <img
        src={src}
        {...thumbnailSources(src, "(min-width: 768px) 540px, 100vw")}
        alt={alt}
        loading={loading}
        decoding="async"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

function SectionIntro({
  eyebrow,
  title,
  children,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <header
      className={`space-y-5 ${
        align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl text-left"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-[0.34em] text-[#a57652]">
        {eyebrow}
      </p>
      <h2 className="font-serif text-[32px] font-light leading-[1.35] text-[#3d332b] md:text-[42px]">
        {title}
      </h2>
      <div className="space-y-4 text-base leading-[2.05] text-[#75685d] md:text-[17px] md:leading-[2.15]">
        {children}
      </div>
    </header>
  );
}

export default function WholeHouse() {
  const { phone, phoneHref } = contactPhone();
  useEffect(removeNewsArticleJsonLd, []);

  return (
    <div className="min-h-screen-safe bg-[#fbf8f2] font-serif text-[#3d332b] selection:bg-[#c58a54] selection:text-white">
      <Header />

      <main>
        <section className="relative flex min-h-[450px] items-end overflow-hidden bg-[#2f2924] px-5 pb-10 pt-32 text-white md:min-h-[62vh] md:px-8 md:pb-16">
          <img src={villaPhoto} alt="慢慢蒔光宜蘭員山多人包棟住宿" fetchPriority="high"
            srcSet={`/images/thumbs/STime-1280.webp 1280w, ${villaPhoto} 1733w`}
            sizes="(max-width: 767px) max(100vw, 610px), 100vw"
            className="absolute inset-0 h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/30" />
          <div className="relative mx-auto w-full max-w-6xl">
            <p className="text-xs font-medium tracking-[0.24em] text-white/90">STIME VILLA · YILAN</p>
            <h1 className="mt-4 max-w-3xl text-[36px] font-light leading-tight md:text-6xl">
              宜蘭多人包棟
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed md:text-lg">
              和家人、朋友與狗狗，在員山一起住下來。
            </p>
            <Link href="/contact" state={{ inquiryFrom: "villa" }}
              className="mt-6 inline-flex min-h-12 max-w-full items-center gap-4 rounded-md bg-[#fffaf2] px-6 py-3 font-medium text-[#513a29] transition-colors hover:bg-white">
              詢問空房 <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
            </Link>
          </div>
        </section>

        <nav aria-label="包棟住宿資訊" className="border-b border-[#e4d6c5] bg-[#fffdf8]">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-center px-3 py-2 text-sm text-[#76553b] lg:flex-row lg:gap-x-10 lg:py-3 lg:text-base [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:gap-2 [&_a:hover]:underline">
            <div className="flex items-center gap-5 sm:gap-10">
              <a href="#dogs">攜犬費用</a>
              <a href="#children">兒童費用</a>
              <a href="#rooms">房間實拍</a>
            </div>
            <div className="flex items-center gap-6 sm:gap-10">
              <a href={officialLineUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={17} aria-hidden="true" />官方 LINE
              </a>
              <a href={phoneHref}><Phone size={16} aria-hidden="true" />{phone}</a>
            </div>
          </div>
        </nav>

        <section className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-20">
          <div className="grid gap-10 md:grid-cols-2 md:gap-16">
            {fees.map(({ title, unit, rows, note }, i) => (
              <div key={title} id={i === 0 ? "dogs" : "children"} className="scroll-mt-32">
                <h2 className="text-2xl font-light md:text-3xl">{title}</h2>
                <p className="mt-2 text-sm text-[#76553b]">{unit}</p>
                <dl className="my-4 divide-y divide-[#e4d6c5] border-y border-[#e4d6c5]">
                  {rows.map(({label, price}) => (
                    <div key={label} className="flex items-baseline gap-3 py-3 md:justify-between">
                      <dt>{label}</dt>
                      <dd className="shrink-0 font-medium tabular-nums text-[#704a2e] max-md:order-first max-md:min-w-20">
                        {price ? "NT$" + price.toLocaleString("en-US") : "免費"}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="text-sm leading-7 text-[#75685d]">{note}</p>
              </div>
            ))}
          </div>
          <Link href="/stay-guide" className="mt-6 inline-flex min-h-11 items-center gap-2 text-[#76553b] underline underline-offset-4">
            查看入住須知 <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>

        <section id="rooms" className="scroll-mt-20 bg-[#f6efe6] px-5 py-14 md:px-8 md:py-20">
          <div className="mx-auto max-w-6xl">
            <SectionIntro eyebrow="STAY TOGETHER" title="包棟房間怎麼安排？" align="left">
              <p>標準床位可供 18 位旅客使用。若需加床，請先向管家確認可接待人數與安排。</p>
              <p>以下是館內實拍。包棟不等於每間房都會開放，請告訴我們入住日期、佔床人數及同行孩子的年齡，讓管家確認開房與床位安排。</p>
            </SectionIntro>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {roomGallery.map(({ photo, name, layout, slug }) => (
                <Link key={slug} href={"/rooms/" + slug} className="group block">
                  <figure>
                    <WholeHouseImage src={photo.src} alt={photo.alt} className="aspect-[4/3] rounded-lg" />
                    <figcaption className="mt-4">
                      <span className="flex items-center gap-3 text-xl">{name}<ArrowRight aria-hidden="true" className="size-4 text-[#76553b] transition-transform group-hover:translate-x-1" /></span>
                      <span className="mt-2 block leading-7 text-[#69594e]">{layout}</span>
                    </figcaption>
                  </figure>
                </Link>
              ))}
            </div>
            <Link href="/rooms" className="mt-8 inline-flex min-h-11 items-center gap-2 text-[#76553b] underline underline-offset-4">
              查看主題房型 <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="px-5 py-20 md:px-8 md:py-28">
          <SectionIntro eyebrow="SHARED MOMENTS" title="住在一起，晚上也不用急著散場">
            <h3 className="text-lg font-medium">平日小團包棟</h3>
            <p>{smallGroupAnswer}</p>
            <Link href="/contact" state={{ inquiryFrom: "villa" }} className="inline-flex min-h-11 items-center gap-2 text-[#76553b] underline underline-offset-4">
              詢問平日小團的住宿安排 <ArrowRight aria-hidden="true" size={16} />
            </Link>
            <p>
              回到慢慢蒔光，可以唱歌、聊天、打幾圈麻將，也可以一起準備一頓烤肉，不用再趕著去下一個地方。
            </p>
            <Link href="/facilities" className="inline-flex min-h-11 items-center gap-2 text-[#76553b] underline underline-offset-4">
              查看館內設施與照片 <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </SectionIntro>

          <div className="mx-auto mt-14 grid max-w-6xl gap-8 md:grid-cols-2 lg:gap-10">
            {sharedMoments.map((item) => (
              <article key={item.title} className="group">
                <WholeHouseImage
                  src={item.image}
                  alt={item.alt}
                  className="aspect-[4/3] rounded-[12px] shadow-[0_18px_48px_rgba(90,70,50,0.08)]"
                />
                <div className="mt-6 space-y-3">
                  <h3 className="font-serif text-[26px] font-light text-[#3d332b]">
                    {item.title}
                  </h3>
                  <p className="text-base leading-[2] text-[#75685d]">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#fffdf8] px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.58fr_0.42fr] lg:items-center lg:gap-16">
            <WholeHouseImage
              src="/images/public/11-dog/dog-1.webp"
              alt="慢慢蒔光狗狗入住用品"
              className="order-1 aspect-[4/3] rounded-[14px] shadow-[0_22px_64px_rgba(90,70,50,0.09)] lg:order-none"
            />
            <div className="order-2 space-y-8 lg:order-none">
              <SectionIntro eyebrow="DOG FRIENDLY STAY" title="狗狗也可以一起來" align="left">
                <p>{dogStayPolicy}</p>
                <p>
                  請遵守館內寵物入住規範，讓人與狗狗都能舒服地享受這段旅程。
                </p>
                <p>
                  館內可提供寵物圍籬、食碗、水碗與睡墊，實際依現場數量為準；狗狗慣用用品建議自行攜帶。
                </p>
              </SectionIntro>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {dogFeatures.map((feature) => (
                  <p
                    key={feature}
                    className="border-l border-[#d9c8b7] bg-[#fbf7f1] px-4 py-3 text-sm leading-7 text-[#6f6258]"
                  >
                    {feature}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.46fr_0.54fr] lg:items-center lg:gap-16">
            <div className="space-y-10">
              <SectionIntro
                eyebrow="FAMILY STAY"
                title={
                  <>
                    <span className="md:block">一家人一起來，</span>
                    <span className="md:block">也能慢慢住</span>
                  </>
                }
                align="left"
              >
                <p>多人旅行裡，常常不只有大人。</p>
                <p>
                  帶著孩子、嬰幼兒或長輩同行時，房間位置、空間動線與住宿備品，都會影響整趟旅行的舒服程度。
                </p>
              </SectionIntro>
              <div className="space-y-5">
                {familyNeeds.map((item) => (
                  <article key={item.title} className="border-t border-[#dfd1c0] pt-5">
                    <h3 className="text-lg font-light tracking-[0.08em] text-[#3d332b]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-base leading-[1.95] text-[#75685d]">
                      {item.description}
                    </p>
                  </article>
                ))}
                <Link href="/facilities" className="inline-flex min-h-11 items-center gap-2 text-[#76553b] underline underline-offset-4">
                  查看親子與長輩住宿設施 <ArrowRight aria-hidden="true" size={16} />
                </Link>
              </div>
            </div>
            <WholeHouseImage
              src="/images/public/07-child/child-1.webp"
              alt="慢慢蒔光窗邊的兒童玩具推車"
              className="aspect-[4/5] rounded-[14px] shadow-[0_22px_64px_rgba(90,70,50,0.09)] lg:aspect-[5/6]"
            />
          </div>
        </section>

        <section className="bg-[#f6efe6] px-5 py-20 md:px-8 md:py-28">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.52fr_0.48fr] lg:items-center lg:gap-16">
            <WholeHouseImage
              src="/images/Main/STime-mobile.JPG"
              alt="慢慢蒔光建築外觀與前院"
              className="aspect-[4/3] rounded-[14px] shadow-[0_22px_64px_rgba(90,70,50,0.08)]"
            />
            <SectionIntro
              eyebrow="PARKING"
              title={
                <>
                  <span className="md:block">大家一起開車來，</span>
                  <span className="md:block">也不用分散停車</span>
                </>
              }
              align="left"
            >
              <p>慢慢蒔光備有館內停車空間，一般車輛約可停放 8 台。</p>
              <p>
                實際停車數量仍會依車型與當日停放方式略有不同，若同行車輛較多，可以在入住前先和我們確認。
              </p>
            </SectionIntro>
          </div>
        </section>

        <section className="px-5 py-20 md:px-8 md:py-28">
          <SectionIntro eyebrow="FAQ" title="包棟常見問題">
            <p>先整理幾個多人同行最常確認的問題，方便出發前慢慢對齊。</p>
          </SectionIntro>

          <div className="mx-auto mt-10 max-w-4xl divide-y divide-[#e1d3c2] border-y border-[#e1d3c2]">
            {faqs.map(item => (
              <details key={item.question} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-base leading-8 text-[#3d332b] hover:text-[#9b704e] md:text-lg [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <ChevronDown className="size-4 shrink-0 text-[#a57652] transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="whitespace-pre-line pb-7 text-base leading-[2] text-[#75685d]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="relative overflow-hidden px-5 py-24 text-white md:px-8 md:py-32">
          <img
            src="/images/public/pub-2.webp"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-[#2f2924]/65" />
          <div className="relative z-10 mx-auto max-w-4xl text-center">
            <p className="font-serif text-[36px] font-light leading-[1.38] md:text-[56px]">
              人都約好了，
              <span className="block">剩下的交給慢慢蒔光。</span>
            </p>
            <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line text-base leading-[2] text-white/84 md:text-lg">
              {`想確認日期、入住人數或住宿安排，
歡迎透過官方 LINE 與我們聯繫。`}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a href={officialLineUrl} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#fffaf2] px-5 py-3 text-[#513a29] hover:bg-white">
                <MessageCircle size={18} aria-hidden="true" />官方 LINE
              </a>
              <a href={phoneHref} className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white px-5 py-3 hover:bg-white/15">
                <Phone size={17} aria-hidden="true" />{phone}
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
