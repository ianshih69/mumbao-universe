// node client/scripts/audit-public-seo.mjs client/dist [audit.json]
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { parse } from "parse5";
import { XMLParser } from "fast-xml-parser";

const dist = path.resolve(process.argv[2] || "client/dist");
const base = "https://www.mumbao.tw";
const read = file => fs.readFileSync(path.join(dist,file),"utf8");
const entries = new XMLParser({ignoreAttributes:false}).parse(read("sitemap.xml")).urlset.url;
const urls = new Set(entries.map(e => e.loc));
const issues = [];
const check = (condition, url, reason) => { if (!condition) issues.push([url, reason]); };
const attr = (node, key) => node?.attrs?.find(a => a.name === key)?.value;
const content = n => n?.value ?? (n?.childNodes || []).map(content).join("");
function* walk(n) {
  if (!n) return;
  yield n;
  for (const child of n.childNodes ?? []) yield* walk(child);
}
const external = new Set(), assets = new Set();
const pages = entries.map(entry => {
  const url = entry.loc;
  const route = new URL(url).pathname;
  const nodes = [...walk(parse(read(path.join(route, "index.html"))))];
  const all = name => nodes.filter(n=>n.tagName === name);
  const head = (key, field="name") => attr(all("meta").find(n=>attr(n,field)===key),"content");
  const lang = attr(all("html")[0],"lang");
  const title = content(all("title")[0]);
  const description = head("description");
  const canonical = all("link").filter(n=>attr(n,"rel")==="canonical");
  const alts = all("link").filter(n=>attr(n,"hreflang"));
  const bare = route.replace(/^\/(en|ja|ko)(?=\/)/,"");
  const ids = nodes.map(n=>attr(n,"id")).filter(Boolean);
  check(new Set(ids).size === ids.length, route, "duplicate element id");
  const root = nodes.find(n=>attr(n,"id")==="root");
  const body = content(all("main")[0] || root).replace(/\s+/g," ").trim();
  const headings = nodes.filter(n=>/^h[1-3]$/.test(n.tagName)).map(n=>[n.tagName,content(n).trim()]);
  check(!!title && !!description && body.length>30 && attr(root,"data-page")===route, route,"empty metadata or shell");
  check(head("robots")==="index,follow" && canonical.length===1 && attr(canonical[0],"href")===url, route,"canonical/robots");
  for (const node of all("meta")) {
    const target = attr(node, "name")?.toLowerCase();
    if (target !== "robots" && target !== "googlebot") continue;
    check(!/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(attr(node, "content") || ""), route, "conflicting " + target);
  }
  check(!/^\/(?:admin|account|booking|order|checkout|cart|api)(?:\/|$)/.test(bare),route,"private route in sitemap");
  check(lang===(route.match(/^\/(en|ja|ko)\//)?.[1]||"zh-TW"), route,"language");
  check(headings.filter(([tag])=>tag==="h1").length===1 && headings.every(([,s])=>s),route,"heading");
  check(!headings.some(([tag],i)=>tag==="h3" && !headings.slice(0,i).some(([t])=>t==="h2")),route,"missing h2 before h3");
  check(alts.length===5 && entry["xhtml:link"]?.length===5,route,"alternate count");
  for (const l of ["zh-TW","en","ja","ko","x-default"]) {
    const target = base + (["zh-TW","x-default"].includes(l) ? "" : "/"+l) + bare;
    check(urls.has(target) && alts.some(n=>attr(n,"hreflang")===l&&attr(n,"href")===target) &&
      entry["xhtml:link"]?.some(n=>n["@_hreflang"]===l&&n["@_href"]===target),route,"alternate "+l);
  }
  const links = all("a").map(n=>attr(n,"href")).filter(Boolean).map(h=>new URL(h,url));
  for (const l of links) if (l.origin!==base && /^https?:/.test(l.protocol)) external.add(l.href);
  const images = all("img");
  check(images.every(n=>attr(n,"alt")!==undefined),route,"missing alt");
  for(const src of [...images.map(n=>attr(n,"src")),head("og:image","property")].filter(Boolean)){
    const loc = new URL(src,url);
    if(loc.origin===base) assets.add(loc.pathname);
  }
  const scripts = all("script").filter(n=>attr(n,"type")==="application/ld+json");
  const graph = scripts.flatMap(n=>{const d=JSON.parse(content(n));return d["@graph"] || [d]});
  const types = graph.map(n=>n["@type"]);
  const page = graph.find(n=>n["@type"]==="WebPage");
  const entity = graph.find(n=>n["@type"]==="LodgingBusiness");
  const nodeIds = graph.map(n=>n["@id"]);
  check(scripts.length===1 && page?.url===url && page.name===title && page.description===description &&
    page.inLanguage===lang && entity?.["@id"]===base+"/#villa" && types.includes("WebSite") &&
    new Set(nodeIds).size===graph.length,route,"graph");
  const validateRefs = item => {
    if(!item||typeof item!=="object") return;
    if(item["@id"])check(nodeIds.includes(item["@id"]),route,"unknown reference "+item["@id"]);
    Object.values(item).forEach(validateRefs);
  };
  validateRefs(graph);
  if (bare!=="/") check(types.includes("BreadcrumbList"),route,"breadcrumb");
  if (bare.startsWith("/rooms/")) check(types.includes("HotelRoom"),route,"room");
  if (bare.startsWith("/news/")) check(types.includes("Article"),route,"article");
  return {route, lang, title, description, headings, canonical:attr(canonical[0],"href"), ids,
    bodyHash:createHash("sha256").update(body).digest("hex"), characters:body.length,types,
    images:images.length, emptyAlt:images.filter(n=>attr(n,"alt")==="").length,
    links:[...new Set(links.filter(l=>l.origin===base).map(l=>l.pathname+l.hash))]};
});
const byPath = new Map(pages.map(p=>[p.route,p]));
const publicRooms = ["360-senguang", "521-yunxin", "530-nuanjin", "666-anhe", "888-xinghuo"].map(id=>"/rooms/room-"+id);
for (const prefix of ["", "/en", "/ja", "/ko"]) {
  const rooms = pages.map(p=>p.route).filter(p=>p.startsWith(prefix+"/rooms/")).sort();
  check(JSON.stringify(rooms)===JSON.stringify(publicRooms.map(r=>prefix+r)), prefix || "/", "public room roster");
}
const shell = [...walk(parse(read("spa.html")))];
check(shell.some(n=>n.tagName==="meta" && attr(n,"name")?.toLowerCase()==="robots" &&
  (attr(n,"content") || "").split(/[\s,]+/).some(token=>["noindex","none"].includes(token.toLowerCase()))),
  "/spa.html","non-public shell must retain noindex");
check(!shell.some(n=>n.tagName==="link" && attr(n,"rel")==="canonical"),
  "/spa.html","non-public shell must not claim a public canonical");
const auxiliary = new Set();
const reachable = new Set(["/","/en/","/ko/","/ja/"]);
for (const route of reachable) for (const link of byPath.get(route)?.links || []) {
  const [dest] = link.split("#");
  if (byPath.has(dest)) reachable.add(dest);
}
for (const p of pages) {
  check(reachable.has(p.route), p.route, "orphan");
  for (const link of p.links) {
    const [dest, fragment] = link.split("#");
    if (!byPath.has(dest)) auxiliary.add(dest);
    else if (fragment) check(byPath.get(dest).ids.includes(decodeURIComponent(fragment)),p.route,"anchor "+link);
  }
  for(const k of ["bodyHash","title","description"]) check(!pages.some(q=>q!==p&&q[k]===p[k]),p.route,"duplicate "+k);
}
for (const src of assets) check(fs.existsSync(path.join(dist,decodeURIComponent(src))),src,"asset");
check(urls.size===entries.length && pages.length>0,"sitemap","duplicates");
const report = {pages, assets:[...assets], auxiliary:[...auxiliary], external:[...external], issues};
if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(report,null,2));
console.log({pages:pages.length, assets:assets.size, auxiliary:[...auxiliary], external:external.size,
  failures:issues.reduce((a,[,s])=>{a[s]=(a[s]||0)+1;return a}, {})});
if(issues.length)process.exitCode=1;
