import {afterEach, describe, expect, it, vi} from "vitest";
import {currentLanguage, initialLanguage, inLanguage, languageFor, localizedPath, locales} from "./locale";
import {formatMessage, localizedProps, translate} from "./translate";
import {getSafeAccountReturnTo} from "@/lib/shop/customerAuthClient";
import {addCartItem, readCartItems} from "@/lib/shop/cartStore";
import type {ShopVariant, ShopProduct} from "@/lib/shop/types";
import {stayGuideText} from "@/data/stayGuide";

afterEach(()=>vi.unstubAllGlobals());

describe("public language routing",()=>{
  it.each(locales)("does not double-prefix public links in %s", locale=>{
    const link = localizedPath("/en/news?page=2#article",locale);
    expect(link).toBe((locale==="zh-TW"?"":"/"+locale)+"/news?page=2#article");
    expect(languageFor(link)).toBe(locale);
    for(const href of ["/admin","/admin/chats","/api/shop","/images/logo.webp","//example.com","https://example.com","#contact","mailto:a@example.com"]) {
      expect(localizedPath(href,locale)).toBe(href);
    }
    expect(getSafeAccountReturnTo(link)).toBe("/news?page=2#article");
  });
  it.each(["/en/admin/chats","/ja/account/login","/ko//evil.example","/ja/account/reset-password","/ko/../admin"])("rejects unsafe post-login paths %s",url=>{
    expect(getSafeAccountReturnTo(url)).toBe("/");
  });
  it.each(["/admin/chats","/account/login","/booking/manage","/chat","/order-complete/order"])("does not rewrite auth, admin or callbacks: %s",pathname=>{
    vi.stubGlobal("window",{location:{pathname}});
    vi.stubGlobal("localStorage",{getItem:()=> "ja"});
    const replaceState=vi.fn();
    vi.stubGlobal("history",{replaceState});
    initialLanguage();
    expect(replaceState).not.toHaveBeenCalled();
  });
  it("keeps a direct locale URL when browser storage is blocked",()=>{
    vi.stubGlobal("window",{location:{pathname:"/ko/about"}});
    vi.stubGlobal("localStorage",{setItem(){throw Error("unavailable")}});
    initialLanguage();
    expect(currentLanguage()).toBe("ko");
  });
});

describe("public copy and customer data",()=>{
  it.each(["en","ja","ko"] as const)("preserves source and monetary boundaries: %s",locale=>{
    const lines=stayGuideText.split("\n").filter(Boolean);
    expect(lines).toHaveLength(52);
    const translated=lines.map(t=>translate(t,locale));
    expect(translated.every((t,i)=>!!t.trim()&&t!==lines[i])).toBe(true);
    const refunds=translated.filter((_,i)=>lines[i].includes("日取消："));
    expect(refunds.map(t=>t.match(/\d+(?=[％%])/)?.[0])).toEqual(["70","50","40","30","20"]);
    for(const token of ["15:00","18:00","11:00","NT$1,000","NT$6,000","NT$800","NT$300","NT$500","NT$1,200","NT$10,000"]){
      expect(translated.join("\n").split(token).length).toBe(stayGuideText.split(token).length);
    }
    expect(translated.join("\n")).not.toContain("50,000");
    expect(translate("寵物押金",locale)).not.toBe(translate("訂金",locale));
    expect(translate("尚未審核的新商品名稱",locale)).toBe("尚未審核的新商品名稱");
  });
  it("translates surrounding labels, not names, search terms, ref values or IDs",()=>{
    inLanguage("en",()=>{
      const props={children:"早餐",translate:"no",id:"慢寶",value:"聯絡我們",placeholder:"早餐"};
      expect(localizedProps("input",props)).toEqual({...props,placeholder:"Breakfast"});
      expect(formatMessage("/ 搜尋「{0}」","杯墊")).toContain("杯墊");
      expect(translate("應付訂金 30%")).toContain("30%");
      expect(translate("日曆優惠（95%）")).toContain("95% of the base price");
    });
    expect(currentLanguage()).toBe("zh-TW");
  });
  it("keeps the last known quantity bound across language changes and repeated clicks",()=>{
    let saved="[]";
    vi.stubGlobal("window",{localStorage:{getItem:()=>saved,setItem:(_:string,v:string)=>{saved=v}}});
    const product={id:"1",slug:"example",name:"杯墊"} as ShopProduct;
    const option={id:"2",variant_name:"杯墊單入",inventory:3,price:100} as ShopVariant;
    expect(inLanguage("en",()=>addCartItem(product,option,2))).toBe(true);
    expect(inLanguage("ko",()=>addCartItem(product,option,2))).toBe(false);
    expect(readCartItems()[0]).toMatchObject({name:"杯墊",quantity:2,price:100,inventory:3});
  });
});
