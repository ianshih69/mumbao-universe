import { contact, contactSocialLinks } from "@/data/contact";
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
};
type Tracker = { track: (name: EventName, fields: Omit<Click, "event">) => unknown };

export function inquiryClick(link: HTMLAnchorElement, url: URL, from: unknown): Click | null {
  const language = languageFor(url.pathname);
  const page = pages.get(unprefixed(url.pathname).replace(/\/$/, "") || "/");
  if (!page) return null;
  const href = link.href;
  let event: EventName;
  if (href === url.origin + localizedPath("/contact", language) && page !== "contact" && link.closest("main")) {
    event = "inquiry_click";
  } else if (href === line) {
    event = "line_click";
  } else if (href === contact.phoneHref || href === "tel:+886988098367") {
    event = "phone_click";
  } else return null;

  // Attribution is scoped to the contact history entry, not a persistent visitor ID.
  const source = page !== "contact" ? page :
    typeof from === "string" && ["home", "villa", "venue"].includes(from) ? from : "direct";
  const placement = link.closest("footer") ? "footer" : link.closest("main") ?
    (link.closest("nav") ? "social" : "content") : "navigation";
  return { event, language, page, source, placement };
}

export function installInquiryAnalytics(script?: HTMLScriptElement) {
  const host = window as Window & { dataLayer?: unknown[]; umami?: Tracker };
  const pending: Click[] = [];
  let loading = !!script;
  const send = ({event, ...data}: Click) => {
    try {
      // One destination per click. Do not forward the URL, query, phone or form data.
      if (host.umami?.track) {
        void Promise.resolve(host.umami.track(event, data)).catch(() => {});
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
    if (loading && !host.umami && pending.length < 20) pending.push(click);
    else send(click);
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
