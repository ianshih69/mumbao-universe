import { contact, contactSocialLinks, internationalPhone, roomInquiryLinks } from "@/data/contact";
import { getRoomBySlug, roomContactPath, roomFromSearch } from "@/data/rooms";
import { languageFor, localizedPath, unprefixed } from "@/i18n/locale";

const pages = new Map([
  ["/", "home"],
  ["/stay/whole-house", "villa"],
  ["/news/private-event-and-production-venue", "venue"],
  ["/contact", "contact"],
]);
const line = contactSocialLinks.find(link => link.label === "LINE")?.href;
type EventName = "inquiry_click" | "line_click" | "phone_click";
type Click = {
  event: EventName;
  language: string;
  page: string;
  source: string;
  placement: string;
  room?: string;
};
type TrackerSite = { website: string; hostname: string };
type Tracker = { track: (build: (site: TrackerSite) => object) => unknown };

export function inquiryClick(link: HTMLAnchorElement, url: URL, from: unknown): Click | null {
  const language = languageFor(url.pathname);
  const path = unprefixed(url.pathname).replace(/\/$/, "") || "/";
  const detail = path.startsWith("/rooms/") ? getRoomBySlug(path.slice("/rooms/".length)) : undefined;
  const page = detail ? "room" : pages.get(path);
  if (!page) return null;
  const room = page === "contact" ? roomFromSearch(url.search) : detail;
  const destination = detail ? roomContactPath(detail) : "/contact";
  const href = link.href;
  let event: EventName;
  if (href === url.origin + localizedPath(destination, language) && page !== "contact" && link.closest("main")) {
    event = "inquiry_click";
  } else if (href === line || (room && page === "contact" && href === roomInquiryLinks(room, language).line)) {
    event = "line_click";
  } else if (href === contact.phoneHref || href === internationalPhone.phoneHref) {
    event = "phone_click";
  } else return null;

  // Attribution is scoped to the contact history entry, not a persistent visitor ID.
  const source = room ? "room" : page !== "contact" ? page :
    typeof from === "string" && ["home", "villa", "venue"].includes(from) ? from : "direct";
  const placement = detail && event === "inquiry_click" ? "room_summary" :
    link.closest("footer") ? "footer" : link.closest("main") ?
    (link.closest("nav") ? "social" : "content") : "navigation";
  return { event, language, page, source, placement, ...(room && { room: room.roomNumber }) };
}

export function installInquiryAnalytics(script?: HTMLScriptElement) {
  const host = window as Window & { dataLayer?: unknown[]; umami?: Tracker };
  // Keep the test label through SPA navigation, never persist it or send the fragment.
  const tag = location.hash === "#inquiry-qa" ? "inquiry-qa" : "live";
  type Pending = { click: Click; path: string };
  const pending: Pending[] = [];
  let loading = !!script;
  const send = ({ click: {event, ...data}, path }: Pending) => {
    try {
      // Use the validated click-time path, not the SDK's URL, referrer or page title.
      if (host.umami?.track) {
        void Promise.resolve(host.umami.track(({ website, hostname }) => ({
          website, hostname, url: path, name: event, tag, data: { ...data, traffic: tag },
        }))).catch(() => {});
      } else {
        (host.dataLayer ??= []).push({event, ...data});
      }
    } catch { /* Analytics must never block a link. */ }
  };
  const flush = () => {
    loading = false;
    pending.splice(0).forEach(send);
  };
  script?.addEventListener("load", flush, { once: true });
  script?.addEventListener("error", flush, { once: true });
  const handle = (e: MouseEvent) => {
    if (e.button !== 0 || !(e.target instanceof Element)) return;
    const link = e.target.closest<HTMLAnchorElement>("a[href]");
    if (!link) return;
    const click = inquiryClick(link, new URL(location.href), history.state?.inquiryFrom);
    if (!click) return;
    const item = { click, path: location.pathname };
    if (loading && !host.umami && pending.length < 20) pending.push(item);
    else send(item);
  };
  // Capture before wouter changes the path. Keyboard and touch also synthesize one click.
  const options = { capture: true };
  document.addEventListener("click", handle, options);
  return () => {
    document.removeEventListener("click", handle, options);
    script?.removeEventListener("load", flush);
    script?.removeEventListener("error", flush);
  };
}
