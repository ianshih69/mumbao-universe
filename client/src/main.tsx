import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { initialLanguage, currentLanguage } from "./i18n/locale";
import { installInquiryAnalytics } from "./lib/inquiryAnalytics";
import "./index.css";
import "./i18n/typography.css";

const analyticsEndpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT?.trim();
const analyticsWebsiteId = import.meta.env.VITE_ANALYTICS_WEBSITE_ID?.trim();
// Accept the exact tracker URL from Umami, or the existing site's /umami proxy.
const trackerUrl = import.meta.env.VITE_UMAMI_SCRIPT_URL?.trim() ||
  (analyticsEndpoint && `${analyticsEndpoint.replace(/\/$/, "")}/umami`);

const script = trackerUrl && analyticsWebsiteId
  ? Array.from(document.scripts).find(s => s.dataset.websiteId === analyticsWebsiteId) ?? document.createElement("script")
  : undefined;
const stopTracking = installInquiryAnalytics(script);
if (import.meta.hot) import.meta.hot.dispose(stopTracking);
if (script && !script.isConnected) {
  script.defer = true;
  script.src = trackerUrl;
  script.referrerPolicy = "no-referrer";
  script.dataset.autoTrack = "false";
  script.dataset.websiteId = analyticsWebsiteId;
  document.head.appendChild(script);
}

initialLanguage();
document.documentElement.lang = currentLanguage();
const root = document.getElementById("root")!;
const normalize = (value: string) => value.replace(/\/$/, "");
if (root.dataset.prerendered === "true" &&
    normalize(root.dataset.page ?? "/") === normalize(window.location.pathname) &&
    !(window.location.pathname.endsWith("/news") && window.location.search)) {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
