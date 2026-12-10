import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "parse5";

export const digest = data => createHash("sha256").update(data).digest("hex");
const origin = "https://www.mumbao.tw";
export const languages = ["zh-TW", "en", "ja", "ko"];
export const prefix = lang => lang === "zh-TW" ? "" : "/" + lang;
const attr = (node, name) => node?.attrs?.find(a => a.name === name)?.value;
const nodes = (root, tag) => [...(root.tagName === tag ? [root] : []), ...(root.childNodes || []).flatMap(c => nodes(c, tag))];
const text = n => n.nodeName === "#text" ? n.value : (n.childNodes || []).map(text).join("");
const clean = s => s.replace(/\s+/gu, " ").trim();

// Freeze guest-visible content and link targets, not presentation markup.
export function snapshot(article) {
  const blocks = [];
  function visit(node) {
    if (["h1","h2","p","li"].includes(node.tagName)) blocks.push([node.tagName,clean(text(node))]);
    if (node.tagName === "img") blocks.push(["img",attr(node,"src"),attr(node,"alt")]);
    if (node.tagName === "a") blocks.push(["a",clean(text(node)),attr(node,"href")]);
    for (const child of node.childNodes || []) visit(child);
  }
  visit(article);
  return {
    textAndLinks: digest(JSON.stringify(blocks)),
    photos: nodes(article,"img").map(n => attr(n,"src")),
  };
}

export function inspectDetail(html, url) {
  const dom = parse(html);
  const articles = nodes(dom, "article");
  assert.equal(articles.length, 1, url + ": missing or duplicate article");
  const article = articles[0];
  assert.equal(nodes(article, "h1").length, 1, url);
  const links = nodes(dom, "link");
  const metas = nodes(dom, "meta");
  assert.equal(attr(links.find(n => attr(n,"rel") === "canonical"),"href"), url, url + ": canonical");
  assert.ok(clean(text(nodes(dom,"title")[0])), url + ": title");
  assert.ok(metas.some(n => attr(n,"name") === "description" && attr(n,"content")?.trim()), url + ": description");
  assert.ok(!metas.some(n => ["robots","googlebot"].includes(attr(n,"name")) && /noindex|none/i.test(attr(n,"content"))), url + ": noindex");
  const suffix = new URL(url).pathname.replace(/^\/(en|ja|ko)\//, "/");
  const alts = links.filter(n => attr(n,"rel") === "alternate" && attr(n,"hreflang"));
  assert.equal(alts.length, languages.length + 1, url + ": hreflang count");
  for (const lang of [...languages, "x-default"])
    assert.equal(attr(alts.find(n => attr(n,"hreflang") === lang),"href"),origin + prefix(lang === "x-default" ? "zh-TW" : lang) + suffix, url + ": " + lang);
  const graph = nodes(dom,"script").filter(n => attr(n,"type") === "application/ld+json").flatMap(n => JSON.parse(text(n))["@graph"] || []);
  assert.ok(graph.some(n => n["@type"] === "Article" && n.url === url && n.headline === clean(text(nodes(article,"h1")[0]))),url + ": Article");
  return snapshot(article);
}

export async function checkNews(out, items, root) {
  const baseline = JSON.parse(await readFile(path.join(root,"scripts/published-news.json"),"utf8"));
  const records = baseline.articles;
  const sorted = [...records].sort((a,b) => b.date.localeCompare(a.date));
  assert.equal(items.length, records.length,"Published inventory changed: review editorial evidence and update the baseline");
  assert.equal(new Set(records.map(x => x.id)).size, records.length, "duplicate ID");
  assert.equal(new Set(records.map(x => x.slug)).size, records.length, "duplicate slug");
  const xml = await readFile(path.join(out,"sitemap.xml"),"utf8");
  const config = JSON.parse(await readFile(path.join(root,"vercel.json"),"utf8"));
  for (const row of records) {
    const {id, slug, title, date, image, photos} = row;
    const item = items.find(x => x.id === id);
    assert.ok(item, slug + ": ID");
    for (const [key,value] of Object.entries({slug,title,date,image})) assert.equal(item[key],value,slug + ": " + key);
    for (const photo of photos)
      assert.equal(digest(await readFile(path.join(out,photo.src))),photo.sha256,slug + ": photo");
  }
  for (const lang of languages) {
    const base = prefix(lang) + "/news";
    const index = parse(await readFile(path.join(out,base,"index.html"),"utf8"));
    assert.deepEqual(nodes(index,"article").map(n => attr(n.parentNode,"href")),sorted.map(r => base + "/" + r.slug),base + ": archive cards missing, duplicated or out of order");
    const route = config.rewrites.find(r => r.destination === (lang === "zh-TW" ? "/news" : "/:lang/news") + "/:slug/index.html");
    const allowed = route?.source.match(/:slug\(([^)]+)\)/)?.[1].split("|") || [];
    for (const row of records) {
      const pathname = base + "/" + row.slug, url = origin + pathname;
      assert.ok(allowed.includes(row.slug), pathname + ": missing production rewrite");
      assert.equal(xml.split("<loc>" + url + "</loc>").length,2,pathname + ": missing or duplicate sitemap URL");
      const result = inspectDetail(await readFile(path.join(out,pathname,"index.html"),"utf8"),url);
      assert.deepEqual(result.photos,row.photos.map(p => p.src),pathname + ": article photo order");
      assert.equal(result.textAndLinks,row.content[lang],pathname + ": article text or links differ from approved publication");
    }
  }
  console.log("Published news verified: " + records.length + " articles x " + languages.length + " languages.");
}
