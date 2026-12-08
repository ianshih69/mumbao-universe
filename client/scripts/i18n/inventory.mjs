import ts from "typescript";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../src/", import.meta.url));
const domains = {
  guide: /^(data\/(contact|stayGuide)|pages\/(StayGuide|Contact|Terms|Privacy|DataDeletion)|components\/legal)/,
  villa: /^(data\/(rooms|about|facilities|s\d+)|pages\/(Rooms|RoomDetail|About|Facilities|WholeHouse)|components\/rooms)/,
  editorial: /^(data\/news|pages\/(News|Mumbao|Home)|components\/sections\/(News|Hero|BookingCTA|Rooms|About))/,
  booking: /^(pages\/Booking\.|components\/bookings\/(BookingDatePicker|RoomPriceOptions)|lib\/bookings\/(booking|guestBase))/,
  member: /^(pages\/(Customer|ForgotPassword|ResetPassword|BookingLookup|BookingManage)|contexts\/Customer|lib\/shop\/(customer|logout))/,
  store: /^(pages\/(Cart|Checkout|Order|Product|Shop)|components\/shop|lib\/shop)/,
  shell: /^(components\/(layout|ai\/(MumbaoChatLauncher|ChatTestGate)|ErrorBoundary)|pages\/(AiChat|Chat|NotFound)|lib\/(publicPageSeo|site))/,
};
const catalog = Object.fromEntries(Object.keys(domains).map(key=>[key,new Set()]));
const locations = {};
for (const entry of fs.readdirSync(root,{recursive:true}).sort()) {
  const file=entry.replaceAll("\\","/");
  if (!/\.[jt]sx?$/.test(file) || /\.(test|spec|d)\.[jt]sx?$/.test(file) || /\/(Admin|__fixtures__)/.test(file)) continue;
  const domain=Object.keys(domains).find(key=>domains[key].test(file));
  if(!domain) continue;
  const src=ts.createSourceFile(file,fs.readFileSync(path.join(root,file),"utf8"),ts.ScriptTarget.Latest,true);
  function add(raw,node) {
    const text=raw.trim();
    if (!/\p{Script=Han}/u.test(text) || /^[/#]/.test(text)) return;
    catalog[domain].add(text);
    (locations[text]??=[]).push(file+":"+(src.getLineAndCharacterOfPosition(node.getStart(src)).line+1));
  }
  function visit(node) {
    if(ts.isJsxText(node))add(node.text.replace(/\s*\r?\n\s*/g," "),node);
    if(ts.isStringLiteralLike(node)){
      if(file==="data/stayGuide.ts")node.text.split("\n").forEach(line=>add(line,node));
      else add(node.text,node);
    }
    if(ts.isTemplateExpression(node))add(node.head.text+node.templateSpans.map((span,i)=>"{"+i+"}"+span.literal.text).join(""),node);
    ts.forEachChild(node,visit);
  }
  visit(src);
}
const out=path.join(root,"i18n/catalog");
fs.mkdirSync(out,{recursive:true});
for(const [key,set] of Object.entries(catalog)){
  fs.writeFileSync(path.join(out,key+".json"),JSON.stringify([...set],null,2)+"\n");
  console.log(key,set.size);
}
fs.writeFileSync(path.join(out,"locations.json"),JSON.stringify(locations,null,2)+"\n");
