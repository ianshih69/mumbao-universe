import React from "react";
import { createHash } from "node:crypto";
import { parseFragment } from "parse5";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { stayGuideText, stayGuideSections } from "@/data/stayGuide";
import { contact, contactSocialLinks, contactMapHref } from "@/data/contact";

let pages: ReturnType<typeof import("../prerender").renderPublicPages>;
beforeAll(async () => {
  vi.stubGlobal("React", React);
  const { renderPublicPages } = await import("../prerender");
  pages = renderPublicPages();
});
afterAll(() => vi.unstubAllGlobals());

function text(node: any): string {
  return node.nodeName === "#text" ? node.value : (node.childNodes || []).map(text).join("");
}
function collect(node: any, attribute: string, result: any[] = []) {
  if (node.attrs?.some((attr: any) => attr.name === attribute)) result.push(node);
  for (const child of node.childNodes || []) collect(child, attribute, result);
  return result;
}

describe("owner-approved visitor pages", () => {
  it("publishes one linked, language-specific graph per indexable page without transactions", () => {
    const titles = new Set<string>();
    for (const page of pages) {
      expect(page.graph).toBeTruthy();
      const graph = page.graph!["@graph"] as Record<string, any>[];
      const byType = (type: string) => graph.find(node => node["@type"] === type);
      const villa = byType("LodgingBusiness");
      expect(villa?.["@id"]).toBe("https://www.mumbao.tw/#villa");
      expect(byType("WebPage")).toMatchObject({url:page.canonical, inLanguage:page.language,
        isPartOf:{"@id":byType("WebSite")?.["@id"]}, publisher:{"@id":villa?.["@id"]}});
      expect(JSON.stringify(graph)).not.toMatch(/"(@type":"(FAQPage|Offer|Review)|aggregateRating|starRating|availability|price|numberOfRooms)"/);
      if (page.pathname.includes("/rooms/")) {
        const room = byType("HotelRoom");
        expect(room?.containedInPlace).toEqual({"@id":villa?.["@id"]});
        expect(room?.occupancy.maxValue).toBe(/521|530/.test(page.pathname) ? 2 : 4);
        expect(page.image).toContain("/Room/" + room?.identifier + "/");
        expect(room).not.toHaveProperty("floorLevel");
        expect(room).not.toHaveProperty("bed");
        titles.add(page.title);
      }
      if (page.pathname.includes("/news/")) {
        expect(byType("Article")?.mainEntityOfPage).toEqual({"@id":byType("WebPage")?.["@id"]});
      }
      if (page.pathname.endsWith("/privacy")) expect(page.body).toContain("Umami Cloud");
      if (page.pathname.endsWith("/stay/whole-house")) {
        expect(page.body.match(/<details\b/g)).toHaveLength(9);
        expect(page.body).toContain("15:00");
        expect(page.body).toContain("11:00");
      }
    }
    expect(titles.size).toBe(20);
  });

  it.each([
    ["", "詢問這間房的空房", "最多 2 人", "最多 4 人", "無浴缸"],
    ["/en", "Ask about this room’s availability", "Up to 2 guests", "Up to 4 guests", "no bathtub"],
    ["/ja", "この客室の空室状況を問い合わせる", "定員2名", "定員4名", "シャワーのみ"],
    ["/ko", "이 객실의 예약 가능 여부 문의", "최대 2명", "최대 4명", "욕조 없음"],
  ])("renders the room facts and one room-specific inquiry link for '%s'", (prefix, action, two, four, bath) => {
    const details = pages.filter(page => page.pathname.startsWith(prefix + "/rooms/"));
    expect(details).toHaveLength(5);
    for (const { pathname, body } of details) {
      const number = pathname.match(/room-(\d+)-/)![1];
      const page = parseFragment(body);
      const links = collect(page, "href").filter(node => text(node).trim() === action);
      expect(links).toHaveLength(1);
      expect(links[0].attrs).toContainEqual({name:"href", value:prefix + "/contact?room=S" + number});
      expect(text(page)).toContain(["521", "530"].includes(number) ? two : four);
      expect(text(page)).toContain(bath);
    }
  });

  it.each([
    ["", "詢問空房", "查看包棟住宿詳情"],
    ["/en", "Ask about availability", "Explore whole-villa stays"],
    ["/ja", "空室状況を問い合わせる", "一棟貸しの詳細を見る"],
    ["/ko", "예약 가능 여부 문의", "독채 숙박 자세히 보기"],
  ])("links to contact and the indexable villa page in locale '%s'", (prefix, inquiry, villaLabel) => {
    const get = (path: string) => pages.find(page => page.pathname === prefix + path)!;
    const links = (path: string) => collect(parseFragment(get(path).body), "href").map(node => ({
      label: text(node).trim(),
      href: node.attrs.find((attr: any) => attr.name === "href").value,
    }));
    const villa = "/stay/whole-house";
    for (const path of ["/", villa, "/news/private-event-and-production-venue"]) {
      expect(links(path)).toContainEqual({ label: inquiry, href: prefix + "/contact" });
    }
    for (const path of ["/", "/news/private-event-and-production-venue"]) {
      expect(links(path)).toContainEqual({ label: villaLabel, href: prefix + villa });
    }
    const phone = prefix
      ? { label: "+886 988-098-367", href: "tel:+886988098367" }
      : { label: "0988-098-367", href: "tel:0988098367" };
    expect(links("/contact")).toEqual(expect.arrayContaining([
      { label: contact.lineId, href: "https://lin.ee/u3JpTa6" },
      phone,
    ]));
    const page = get(villa);
    const anchors = links(villa);
    expect(anchors.filter(a => a.label === phone.label && a.href === phone.href)).toHaveLength(2);
    expect(anchors.map(a => a.href)).toEqual(expect.arrayContaining([
      "#dogs", "#children", "#rooms", "https://lin.ee/u3JpTa6",
      prefix + "/rooms/room-521-yunxin", prefix + "/rooms/room-360-senguang", prefix + "/stay-guide",
    ]));
    const items = collect(parseFragment(page.body), "id");
    const prices = (key: string) => {
      const section = items.find(n => n.attrs.some((a: any) => a.value === key));
      const list = section.childNodes.find((n: any) => n.tagName === "dl");
      return list.childNodes.map((row: any) => text(row.childNodes.find((n: any) => n.tagName === "dd")));
    };
    expect(prices("dogs")).toEqual(["NT$500", "NT$800", "NT$1,200"]);
    const free = new Map([["", "免費"], ["/en", "Free"], ["/ja", "無料"], ["/ko", "무료"]]);
    expect(prices("children")).toEqual([free.get(prefix), "NT$300", "NT$500"]);
    expect(page.body).toContain("/images/Room/S521/S521-3.webp");
    expect(page.body).toContain("/images/Room/S360/S360-1.webp");
    expect(page.image).toBe("https://www.mumbao.tw/images/Main/STime.JPG");
    expect(page.indexable).toBe(true);
    expect(page.canonical).toBe("https://www.mumbao.tw" + prefix + villa);
    expect(page.alternates).toEqual(["zh-TW", "en", "ja", "ko", "x-default"].map(lang => ({
      lang, href: "https://www.mumbao.tw" + (["zh-TW", "x-default"].includes(lang) ? "" : "/" + lang) + villa,
    })));
  });

  it("preserves the approved 2026-12-09 revision, including punctuation and emoji", () => {
    expect(createHash("sha256").update(stayGuideText).digest("hex"))
      .toBe("fcfdcd54b2b87a48fbfac757996ddd31818b532ccda0ba4ec2f68bf5d1da3935");
  });

  it("renders every original text line in order, not only the source data", () => {
    const page = pages.find(page => page.pathname === "/stay-guide")!;
    const nodes = collect(parseFragment(page.body), "data-stay-copy");
    expect(nodes.map(text)).toEqual(stayGuideText.split("\n").filter(Boolean));
    expect(stayGuideSections).toHaveLength(7);
    for (const section of stayGuideSections) {
      expect(page.body).toContain(`href="#${section.id}"`);
      expect(page.body).toContain(`id="${section.id}"`);
    }
  });

  it("includes the page-specific layout classes in initial HTML before hydration", () => {
    for (const path of ["/stay-guide", "/contact"]) {
      const body = pages.find(page => page.pathname === path)!.body;
      expect(body).toContain('class="visitor-page"');
      expect(body).toContain('<main class="visitor-main">');
      expect(body).toContain('<h1 class="visitor-title"');
    }
  });

  it("reuses only the existing three configured social images and destinations", () => {
    expect(contactSocialLinks).toEqual([
      {href:"https://lin.ee/u3JpTa6",label:"LINE",src:"/images/social/brand/line.svg"},
      {href:"https://www.instagram.com/mumbao.tw/",label:"Instagram",src:"/images/social/brand/instagram.svg"},
      {href:"https://www.facebook.com/STimeVilla",label:"Facebook",src:"/images/social/brand/facebook.svg"},
    ]);
    const body = pages.find(page => page.pathname === "/contact")!.body;
    for (const link of contactSocialLinks) {
      expect(body).toContain(`href="${link.href}"`);
      expect(body).toContain(`src="${link.src}"`);
    }
    expect(body).toContain(`href="${contact.phoneHref}"`);
    expect(body).toContain(`href="mailto:${contact.email}"`);
    expect(body).toContain(contact.address);
    expect(body).toContain(contact.lineId);
    expect(new URL(contactMapHref).searchParams.get("query")).toBe(contact.address);
    expect(body).not.toContain("03-9225650");
  });
});
