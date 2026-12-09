// Run from repo root after a client build. Pass a preview origin as argv[2]
// and its share query on stdin. No analytics, telephone or LINE traffic is sent.
import {createRequire} from "node:module";
import {readFileSync, mkdirSync, existsSync} from "node:fs";
import assert from "node:assert/strict";
const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE || "playwright-core");
const live = process.argv[2];
const origin = live || "http://127.0.0.1:4198";
const query = live ? readFileSync(0,"utf8").trim() : "";
const browser = await chromium.launch({args:["--no-proxy-server"]});
const villa = "/stay/whole-house", venue = "/news/private-event-and-production-venue";
const languages = ["zh-TW","en","ja","ko"];
const labels = ["詢問空房","Ask about availability","空室状況を問い合わせる","예약 가능 여부 문의"];
const line = 'a[href="https://lin.ee/u3JpTa6"]';
const totals = {inquiry_click:0, line_click:0, phone_click:0};
const out = "dist/" + (live ? "preview" : "local");
mkdirSync(out,{recursive:true});
let passed=0;
async function test(i,width) {
  const lang=languages[i], prefix=i?"/"+lang:"", mobile=width===390;
  const phone=i?'a[href="tel:+886988098367"]':'a[href="tel:0988098367"]';
  const ctx=await browser.newContext({viewport:{width,height:mobile?844:960},isMobile:mobile,hasTouch:mobile,reducedMotion:"reduce",serviceWorkers:"block"});
  const page=await ctx.newPage(), errors=[];
  page.setDefaultTimeout(8000);
  page.on("pageerror",e=>errors.push(e.name));
  await ctx.route("**/*",r=>{
    const req=r.request(), u=new URL(req.url());
    if(req.method()!=="GET" || u.origin!==origin || u.pathname.startsWith("/api/") || ["font","media"].includes(req.resourceType())) return r.abort();
    if(live) return r.continue();
    let path="client/dist"+decodeURIComponent(u.pathname);
    if(req.resourceType()==="document") path=existsSync(path+"/index.html")?path+"/index.html":"client/dist/spa.html";
    return existsSync(path)?r.fulfill({path}):r.abort();
  });
  await page.addInitScript(()=>{
    document.addEventListener("click",e=>{
      if(e.target.closest('a[href^="tel:"],a[href^="https://lin.ee/"]')) e.preventDefault();
    },true);
  });
  const main=page.getByRole("main");
  const path=p=>prefix+p;
  const load=async p=>{
    const r=await page.goto(origin+path(p)+query,{waitUntil:"domcontentloaded",timeout:30000});
    assert.equal(r.status(),200);
    await page.locator("main h1").first().waitFor();
    await page.waitForFunction(()=>document.querySelector('link[rel="canonical"]') && document.readyState!=="loading");
    assert.equal(new URL(page.url()).pathname,path(p));
    assert.equal(await page.locator("html").getAttribute("lang"),lang);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"horizontal overflow");
  };
  const events=()=>page.evaluate(()=>(window.dataLayer||[]).filter(x=>["inquiry_click","line_click","phone_click"].includes(x.event)));
  const click=async(link,event,current,source,placement="content",keyboard=false)=>{
    const n=(await events()).length;
    await link.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}));
    if(keyboard) await link.press("Enter");
    else if(mobile) await link.tap();
    else await link.click();
    if(event==="inquiry_click") await page.waitForURL(u=>u.pathname===path("/contact"));
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
    const log=await events();
    assert.equal(log.length,n+1,event+" count");
    assert.deepEqual(log[n],{event,language:lang,page:current,source,placement});
    totals[event]++;
  };
  const snap=async s=>page.screenshot({path:out+"/"+lang+"-"+width+"-"+s+".png"});
  let stage="";
  try{
    for(const [route,source] of [[villa,"villa"],["/","home"],[venue,"venue"]]){
      stage=source;
      await load(route);
      assert.equal((await events()).length,0);
      if(route===villa){
        const hero=main.locator("section img").first();
        await hero.evaluate(img=>img.decode());
        await snap("hero");
        for(const id of ["dogs","children","rooms"]){
          await main.locator('a[href="#'+id+'"]').click();
          const section=page.locator("#"+id);
          await page.waitForFunction(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.top>=65&&r.top<150},id);
          if(id==="rooms"){
            const photos=section.locator("figure img");
            assert.equal(await photos.count(),2);
            await photos.evaluateAll(els=>Promise.all(els.map(e=>e.decode())));
          }
          await page.waitForTimeout(150);
          if(id!=="children") await snap(id);
        }
        assert.equal((await events()).length,0);
        await click(main.locator(line).first().locator("svg"),"line_click",source,source,"social");
        await click(main.locator(phone).first(),"phone_click",source,source,"social");
        await click(main.locator(line).last(),"line_click",source,source);
        await click(main.locator(phone).last(),"phone_click",source,source);
      }
      if(route===venue) await click(main.locator(line),"line_click",source,source);
      const entry=main.getByRole("link",{name:labels[i],exact:true});
      assert.equal(await entry.getAttribute("href"),path("/contact"));
      await click(entry,"inquiry_click",source,source,"content",!mobile&&route===venue);
      stage=source+" to contact";
      await page.waitForFunction(()=>window.scrollY<3);
      assert.equal(await main.locator('a[href="mailto:service@mumbao.tw"]').count(),1);
      assert.equal((await main.locator(phone).innerText()).trim(),i?"+886 988-098-367":"0988-098-367");
      for(const el of [main.locator(line).last(),main.locator(phone)]){
        const b=await el.boundingBox();
        assert.ok(b&&b.y>=0&&b.y+b.height<=page.viewportSize().height,"contact below fold");
      }
      await click(main.locator("nav "+line+" img"),"line_click","contact",source,"social");
      await click(main.locator(line).last(),"line_click","contact",source);
      await click(main.locator(phone),"phone_click","contact",source,"content",!mobile);
      if(route===villa){
        await click(page.locator("footer "+line+" img"),"line_click","contact",source,"footer");
        await click(page.locator('footer a[href^="tel:"]'),"phone_click","contact",source,"footer");
      }else{
        await page.goBack();
        await page.waitForURL(u=>u.pathname===path(route));
        await main.locator('a[href="'+path(villa)+'"]').click();
        await page.waitForURL(u=>u.pathname===path(villa));
        await click(main.getByRole("link",{name:labels[i],exact:true}),"inquiry_click","villa","villa");
        await click(main.locator(phone),"phone_click","contact","villa");
      }
    }
    stage="booking";
    await load("/booking");
    await main.locator('input[type="password"]').waitFor();
    assert.match(await main.innerText(),/線上訂房系統建置中|Online booking is under development|オンライン予約システム準備中|온라인 예약 시스템 준비 중/);
    assert.deepEqual(errors,[]);
    passed++;
    console.log("PASS",lang,width);
  }catch(e){
    console.log("FAIL",lang,width,stage,e.message.replaceAll(query||"XXXXX","").slice(0,280));
    await snap("failed");
  }finally{await ctx.close()}
}
const jobs=languages.flatMap((_,i)=>[390,1440].map(w=>[i,w]));
try{
  await Promise.all([1,2].map(async()=>{while(jobs.length)await test(...jobs.shift())}));
}finally{await browser.close()}
console.log({passed,totals});
assert.equal(passed,8);
assert.deepEqual(totals,{inquiry_click:40,line_click:80,phone_click:64});
