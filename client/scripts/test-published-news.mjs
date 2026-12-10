// Integration tests for the deploy gate; run after a production build.
import test from "node:test";
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkNews, languages, prefix } from "./published-news.mjs";

const root = fileURLToPath(new URL("../",import.meta.url));
const dist = path.join(root,"dist");
const {articles} = JSON.parse(await readFile(path.join(root,"scripts/published-news.json"),"utf8"));
const slug = articles[0].slug;
test("approved archive survives build; incomplete builds are rejected",async t => {
  const out = await mkdtemp(path.join(os.tmpdir(),"stime-news-integrity-"));
  try {
    for (const lang of languages) await cp(path.join(dist,prefix(lang),"news"),path.join(out,prefix(lang),"news"),{recursive:true});
    await mkdir(path.join(out,"images"),{recursive:true});
    await cp(path.join(dist,"images/News"),path.join(out,"images/News"),{recursive:true});
    await cp(path.join(dist,"sitemap.xml"),path.join(out,"sitemap.xml"));
    await checkNews(out,articles,root);
    await t.test("dropped article",async () => assert.rejects(checkNews(out,articles.slice(1),root),/inventory/));
    for (const [name,file,change,expected] of [
      ["missing card","en/news/index.html",h => h.replace('href="/en/news/'+slug+'"','href="/en/news/omitted"'),/archive cards/],
      ["missing Japanese sitemap entry","sitemap.xml",h => h.replace('<loc>https://www.mumbao.tw/ja/news/'+slug+'</loc>',""),/sitemap URL/],
      ["changed Korean article","ko/news/"+slug+"/index.html",h => h.replace("</article>","<p>Missing translation</p></article>"),/article text/],
      ["withdrawn photo",articles[0].image,() => Buffer.alloc(0),/: photo/],
      ["public page marked noindex","news/"+slug+"/index.html",h => h.replace('name="robots" content="index,follow"','name="robots" content="noindex,follow"'),/noindex/],
      ["wrong alternate","ja/news/"+slug+"/index.html",h => h.replace('hreflang="x-default"','hreflang="xx"'),/x-default/],
    ]) await t.test(name, async () => {
      const f=path.join(out,file), previous=await readFile(f);
      try {
        const edited=change(previous.toString("utf8"));
        assert.notDeepEqual(previous,Buffer.from(edited));
        await writeFile(f,edited);
        await assert.rejects(checkNews(out,articles,root),expected);
      } finally { await writeFile(f,previous); }
    });
  } finally { await rm(out,{recursive:true,force:true}); }
});
