import { afterEach, expect, it, vi } from "vitest";
import { inquiryClick, installInquiryAnalytics } from "./inquiryAnalytics";
import { roomInquiryLinks } from "@/data/contact";
import { rooms, roomFromSearch } from "@/data/rooms";
import { locales, localizedPath } from "@/i18n/locale";

const site = "https://www.mumbao.tw";
const url = new URL(site + "/ja/contact?line_id=PRIVATE#SECRET");
const link = (href: string, container = "main") => ({
  href, closest: (selector: string) => selector === container ? {} : null,
}) as unknown as HTMLAnchorElement;

afterEach(() => vi.unstubAllGlobals());

it.each(locales)("attributes each room through the localized contact link in %s", language => {
  for (const { slug, roomNumber } of rooms) {
    const detail = new URL(site + localizedPath("/rooms/" + slug, language));
    const target = new URL(site + localizedPath("/contact?room=" + roomNumber, language));
    const context = { room: roomNumber, source: "room", language };
    expect(inquiryClick(link(target.href), detail, null)).toEqual({
      ...context, event: "inquiry_click", page: "room", placement: "room_summary",
    });
    expect(inquiryClick(link(target.href + "0"), detail, null)).toBeNull();
    const { line, email } = roomInquiryLinks(roomFromSearch(target.search)!, language);
    expect(decodeURIComponent(line)).toContain(roomNumber);
    expect(decodeURIComponent(email)).toContain(roomNumber);
    expect(inquiryClick(link(line), target, "villa")).toEqual({
      ...context, event: "line_click", page: "contact", placement: "content",
    });
    expect(inquiryClick(link("tel:+886988098367"), target, null)).toMatchObject({
      ...context, event: "phone_click",
    });
  }
});

it.each(["?room=PRIVATE", "?room=S520", "?room=S360&room=S521", ""])("does not echo untrusted room values: %s", search => {
  expect(roomFromSearch(search)).toBeUndefined();
  const detail = new URL(site + "/rooms/unknown");
  expect(inquiryClick(link(site + "/contact" + search), detail, null)).toBeNull();
  expect(inquiryClick(link("tel:0988098367"), new URL(site + "/contact" + search), "room"))
    .toEqual({ event: "phone_click", language: "zh-TW", source: "direct", page: "contact", placement: "content" });
});

it("limits attribution to the intended public routes and CTA, without raw referrers", () => {
  expect(inquiryClick(link("tel:0988098367"), url, "PRIVATE")).toEqual({
    event: "phone_click", page: "contact", language: "ja", source: "direct", placement: "content",
  });
  const home = new URL(site + "/ja/");
  expect(inquiryClick(link(site + "/ja/contact", "footer"), home, null)).toBeNull();
  expect(inquiryClick(link(site + "/en/contact"), home, null)).toBeNull();
  expect(inquiryClick(link("https://lin.ee/u3JpTa6"), new URL(site + "/admin/chats"), null)).toBeNull();
  expect(inquiryClick(link("https://lin.ee/other"), url, null)).toBeNull();
});

it.each([
  ["load", "#SECRET", "live"],
  ["load", "#inquiry-qa", "inquiry-qa"],
  ["error", "#SECRET", "live"],
])("delivers once during script %s with initial fragment %s", (result, hash, tag) => {
  const host: {umami?: {track: ReturnType<typeof vi.fn>}; dataLayer: unknown[]} = { dataLayer: [] };
  const doc = new EventTarget();
  const script = new EventTarget() as HTMLScriptElement;
  const anchor = link("https://lin.ee/u3JpTa6");
  class Icon { closest() { return anchor; } }
  vi.stubGlobal("window", host);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("Element", Icon);
  vi.stubGlobal("history", {state: {inquiryFrom:"villa"}});
  const entry = new URL(url);
  entry.hash = hash;
  vi.stubGlobal("location", entry);
  const click = () => {
    const event = Object.defineProperties(new Event("click"), {target:{value:new Icon()}, button:{value:0}});
    doc.dispatchEvent(event);
  };
  const dispose = installInquiryAnalytics(script);
  click();
  entry.hash = "";
  expect(host.dataLayer).toHaveLength(0);
  const track = vi.fn();
  if (result === "load") host.umami = { track };
  script.dispatchEvent(new Event(result));
  click();
  dispose();
  click();
  const data = {page:"contact",source:"villa",language:"ja",placement:"content"};
  if (result === "load") {
    expect(track).toHaveBeenCalledTimes(2);
    for (const [build] of track.mock.calls) {
      const defaults = {website:"test", hostname:"www.mumbao.tw", url:url.href, title:"PRIVATE", referrer:"SECRET"};
      expect(build(defaults)).toEqual({
        website:"test", hostname:"www.mumbao.tw", url:"/ja/contact", name:"line_click",
        tag, data: { ...data, traffic: tag },
      });
    }
    expect(host.dataLayer).toHaveLength(0);
  } else {
    expect(host.dataLayer).toEqual(Array(2).fill({event:"line_click",...data}));
    expect(track).not.toHaveBeenCalled();
  }
});
