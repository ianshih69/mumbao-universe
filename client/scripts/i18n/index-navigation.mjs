// Run from the repo root: node client/scripts/i18n/index-navigation.mjs
// The origin may also be a local Vite production preview. No private data or API requests.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {XMLParser} from "fast-xml-parser";
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const canonicalOrigin = "https://www.mumbao.tw";
const origin = new URL(process.argv[2] || canonicalOrigin).origin;
const blocked = s => /(?:^|[:,\s])(?:noindex|none)(?:$|[,\s])/i.test(s);
const get = async path => {
  const response = await fetch(origin+path, {redirect:"manual", signal:AbortSignal.timeout(15000)});
  assert.equal(response.status, 200, path);
  return response;
};
const map = new XMLParser().parse(await (await get("/sitemap.xml")).text()).urlset.url;
const browser = await chromium.launch({args:["--no-proxy-server"]});
try {
  for (const {loc} of map) {
    const url = new URL(loc);
    assert.equal(url.origin,canonicalOrigin);
    const response = await get(url.pathname);
    await response.body?.cancel();
    assert(!blocked(response.headers.get("x-robots-tag") || ""),loc+" HTTP noindex");
  }
  const page = await browser.newPage({viewport:{width:1280,height:800},serviceWorkers:"block"});
  await page.route("**/*", route => {
    const request=route.request(), url=new URL(request.url());
    return url.origin===origin && request.method()==="GET" && !url.pathname.startsWith("/api/") &&
      !["font","image","media"].includes(request.resourceType()) ? route.continue() : route.abort();
  });
  const check = async (path, indexable) => {
    await page.waitForURL(origin+path);
    await page.waitForFunction(url => document.querySelector('link[rel="canonical"]')?.href===url,canonicalOrigin+path);
    const directives = await page.locator('meta[name="robots" i],meta[name="googlebot" i]').evaluateAll(ns=>ns.map(n=>n.content));
    assert(directives.length, "missing robots meta: "+path);
    assert.equal(directives.some(blocked), !indexable, path);
    if (path.endsWith("/booking")) assert(await page.locator('main input[type="password"]').isVisible(), path+" test gate missing");
  };
  const logo = page.locator('header img[src="/images/logo.webp"]');
  const language = async lang => {
    await page.locator("[data-language-switch]").click();
    await page.locator('[data-locale="'+lang+'"]').click();
  };
  await page.goto(origin+"/ja/booking");
  const initialDocument=await page.evaluate(()=>performance.timeOrigin);
  await check("/ja/booking",false);
  await logo.click(); await check("/ja/",true);
  await page.goBack(); await check("/ja/booking",false);
  await page.goForward(); await check("/ja/",true);
  await language("en"); await check("/en/",true);
  await page.locator('main a[href="/en/stay/whole-house"]').first().click(); await check("/en/stay/whole-house",true);
  await language("ko"); await check("/ko/stay/whole-house",true);
  await page.locator('header a[href="/ko/booking/lookup"]').click(); await check("/ko/booking/lookup",false);
  await language("zh-TW"); await check("/booking/lookup",false);
  await logo.click(); await check("/",true);
  await page.locator('main a[href="/rooms/room-521-yunxin"]').first().click(); await check("/rooms/room-521-yunxin",true);
  // Exercise the router without sending a login request or navigating a real admin session.
  const navigate = path => page.evaluate(next => {
    history.pushState({}, "", next);
    dispatchEvent(new PopStateEvent("popstate"));
  }, path);
  for (const path of ["/admin/shop/login", "/ja/admin/chats"]) {
    await navigate(path);
    await page.waitForFunction(()=>document.querySelector('meta[name="robots"]')?.content.includes("noindex"));
    assert.equal(await page.locator('link[rel="canonical"],link[hreflang],#site-graph').count(), 0, path);
    await navigate("/news");
    await check("/news",true);
    assert.equal(await page.locator('link[hreflang]').count(),5);
    assert.equal(await page.locator('#site-graph').count(),1);
  }
  assert.equal(await page.evaluate(()=>performance.timeOrigin),initialDocument,"expected client-side navigation, not reloads");
  console.log("PASS:",map.length,"sitemap HTTP headers; 15 SPA states, one document");
} finally {
  await browser.close();
}
