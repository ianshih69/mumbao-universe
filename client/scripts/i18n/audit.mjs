// Run after inventory.mjs and a production build. Optional input: public CMS/product export only.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {parse} from "parse5";
import {XMLParser, XMLValidator} from "fast-xml-parser";
import ts from "typescript";
const root=fileURLToPath(new URL("../../../",import.meta.url));
const source=path.join(root,"client/src/i18n");
const dist=path.resolve(root,process.argv.includes("--client")?"client/dist":"dist/public");
const read=file=>fs.readFileSync(file,"utf8");
const json=file=>JSON.parse(read(path.join(source,file)));
const loc=json("catalog/locations.json");
const locales=["zh-TW","en","ja","ko"];
const messages=new Map(), failures=[], numerals=[], counts={}, conflicts=[];
const check=(ok,...context)=>{if(!ok) failures.push(context)};
const slots=s=>(s.match(/\{\d+\}/g)||[]).sort().join();
const important=s=>(s.replaceAll("％","%").match(/(?:NT\$\d+(?:,\d{3})*|\b\d\d:\d\d|\d+(?:\.\d+)?%|S\d{3}\b|0\d{3}-\d{3}-\d{3}|@417rqiuu)/g)||[]).sort();
for(const file of fs.readdirSync(path.join(source,"messages")).filter(x=>x.endsWith(".json"))){
  const keys=json("messages/"+file);
  const syntax=ts.parseJsonText(file,read(path.join(source,"messages",file)));
  check(syntax.statements[0].expression.properties.length===Object.keys(keys).length,"duplicate",file);
  counts[file]=Object.keys(keys).length;
  for(const [key,values] of Object.entries(keys)){
    check(Array.isArray(values)&&values.length===3,"columns",file,key);
    if(messages.has(key)&&JSON.stringify(messages.get(key))!==JSON.stringify(values)) conflicts.push({file,key});
    messages.set(key,values);
    for(const [i,value] of values.entries()){
      const lang=locales[i+1];
      check(typeof value==="string"&&value.trim().length&&!/undefined|\uFFFD/.test(value),"blank",file,key,lang);
      check(slots(key)===slots(value),"slots",file,key,lang);
      const tokens=important(key);
      const translated=important(value);
      // Languages use different number words, abbreviated months and discount notation.
      for(const token of tokens) check(translated.includes(token),"fact",file,key,lang,token);
      if(key.includes("95 折")||key.includes("95折"))check(/(?<!\d)5[%％]/.test(value),"discount",key,lang);
      const numbers=t=>(t.match(/\d+/g)||[]).sort().join();
      if(numbers(key)!==numbers(value))numerals.push({file,key,lang,value});
    }
  }
}
const missing=Object.keys(loc).filter(k=>!messages.has(k)).map(key=>({key,locations:loc[key]}));
check(!conflicts.length,"different translations for same key",conflicts);
check(!missing.length,"missing",missing);
const exportIndex=process.argv.indexOf("--public-export");
const pending=[];
if(exportIndex!==-1){
  const data=JSON.parse(read(process.argv[exportIndex+1]));
  const inspect=(key,text)=>{if(typeof text==="string"&&/\p{Script=Han}/u.test(text)&&!messages.has(text.trim()))pending.push({key,text})};
  for(const p of data.products||[]){
    for(const field of ["name","subtitle","description","category"])inspect(p.slug+"."+field,p[field]);
    for(const v of p.variants||[])for(const field of ["variant_name","variant_option"])inspect(p.slug+"."+field,v[field]);
  }
  for(const [key,value] of Object.entries(data.publicLabels||{}))inspect(key,value);
}
const sitemap=read(path.join(dist,"sitemap.xml"));
check(XMLValidator.validate(sitemap)===true,"invalid sitemap XML");
const entries=new XMLParser({ignoreAttributes:false}).parse(sitemap).urlset.url;
const urls=entries.map(entry=>entry.loc);
check(read(path.join(dist,"spa.html")).includes('name="robots" content="noindex,follow"'),"non-public routes");
const prev=Array.from(read(path.join(root,"client/public/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
check(prev.every(u=>urls.includes(u))&&new Set(urls).size===urls.length,"sitemap");
const pages=[];
function* nodes(node){yield node;for(const c of node.childNodes||[])yield* nodes(c);}
const attr=(n,k)=>n?.attrs?.find(a=>a.name===k)?.value;
const content=n=>n?Array.from(nodes(n)).filter(n=>n.nodeName==="#text").map(n=>n.value).join(" ").trim():"";
for(const file of fs.readdirSync(dist,{recursive:true}).map(f=>f.replaceAll("\\","/")).filter(f=>/(^|\/)index\.html$/.test(f))){
  const route="/"+file.replace(/index\.html$/,"").replace(/\/$/,"");
  const lang=locales.find(l=>route.startsWith("/"+l+"/")||route==="/"+l)||"zh-TW";
  const plain=route.replace(/^\/(en|ko|ja)\b/,"")||"/";
  const url=l=>"https://www.mumbao.tw"+(l==="zh-TW"?"":"/"+l)+plain;
  const all=Array.from(nodes(parse(read(path.join(dist,file)))));
  const byTag=t=>all.filter(n=>n.tagName===t);
  const meta=k=>attr(byTag("meta").find(n=>attr(n,"property")===k||attr(n,"name")===k),"content");
  const title=content(byTag("title")[0]),description=meta("description");
  const body=content(byTag("main")[0]);
  const entry=entries.find(item=>item.loc===url(lang));
  const indexable=meta("robots")==="index,follow";
  check(attr(byTag("html")[0],"lang")===lang&&body.length>24&&content(byTag("h1")[0]),"html",route);
  check(!/undefined|\{\d+\}|\uFFFD/.test(body+" "+title+" "+description),"render",route);
  check(!/夜間噪音（宜蘭縣法規）|宜蘭縣民宿經營管理及管制事項|發展觀光條例|50,000/.test(plain==="/stay-guide"?body:""),"withdrawn",route);
  const canonical=byTag("link").filter(n=>attr(n,"rel")==="canonical");
  check(canonical.length===1&&attr(canonical[0],"href")===url(lang),"canonical",route);
  check(Boolean(title&&description)&&meta("og:title")===title&&meta("og:description")===description&&meta("og:url")===url(lang)&&meta("og:locale")?.startsWith(lang.slice(0,2))&&meta("og:image")?.startsWith("https://"),"meta",route);
  check(entry&&indexable&&byTag("meta").filter(n=>attr(n,"name")==="robots").length===1,"index",route);
  for(const other of [...locales,"x-default"]){
    const href=url(other==="x-default"?"zh-TW":other);
    check(urls.includes(href)&&byTag("link").some(n=>attr(n,"rel")==="alternate"&&attr(n,"hreflang")===other&&attr(n,"href")===href),"alternate",route,other);
    check(entry?.["xhtml:link"]?.some(n=>n["@_rel"]==="alternate"&&n["@_hreflang"]===other&&n["@_href"]===href),"sitemap alternate",route,other);
  }
  pages.push({route,lang,indexable,title,description,characters:body.length});
}
check(pages.filter(p=>p.indexable).length===urls.length&&urls.length>=prev.length*4,"count");
const report={counts,unique:messages.size,inventory:Object.keys(loc).length,missing,pending,conflicts,numerals,urls:urls.length,pages,failures};
fs.mkdirSync(path.join(root,"docs/i18n"),{recursive:true});
fs.writeFileSync(path.join(root,"docs/i18n/audit.json"),JSON.stringify(report,null,2)+"\n");
console.log({entries:report.unique,inventory:report.inventory,missing:missing.length,conflicts:conflicts.length,numeralReview:numerals.length,pending:pending.length,urls:urls.length,html:pages.length,failures:failures.length});
for(const [code,file,key,lang,value] of failures.slice(0,12))console.error(code,String(file).slice(0,65),String(key).slice(0,34),lang,value);
if(failures.length||pending.length)process.exitCode=1;
