/** @jsxImportSource @/i18n */
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ChevronDown, Globe, X, LogOut, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCustomerAuth } from "@/contexts/CustomerAuthContext";
import { getCustomerLoginHref } from "@/lib/shop/customerAuthClient";
import { logoutToHome } from "@/lib/shop/logout";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
  SheetTitle,
} from "@/components/ui/sheet";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { asArray, asBoolean, asString, fetchSiteGlobalContent } from "@/lib/site/siteContentApi";
import { withFacilitiesNavigation } from "@/lib/site/facilitiesNavigation";
import { currentLanguage, languages, localizedPath, rememberLanguage, type Locale } from "@/i18n/locale";

type MenuItem = {
  label: string;
  href: string;
  internal: boolean;
  sort_order?: number;
};

function resolveMenuItemHref(label: string, href: string) {
  if (
    label === "認識慢寶" &&
    /^\/(?:(?:zh-TW|en|ja|ko)\/)?about-mumbao$/.test(href)
  ) {
    return "/mumbao";
  }

  return href;
}

export function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [cmsMenuItems, setCmsMenuItems] = useState<MenuItem[] | null>(null);
  const [location, setLocation] = useLocation();
  const { isAuthenticated, isLoading, user, signOut } = useCustomerAuth();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogoClick = () => {
    if (location === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setLocation("/");
      window.scrollTo(0, 0);
    }
  };

  const fallbackMenuItems: MenuItem[] = [
    { label: "關於我們", href: "/about", internal: true },
    { label: "最新消息", href: "/#news", internal: false },
    { label: "認識慢寶", href: "/mumbao", internal: true },
    { label: "房型介紹", href: "/#rooms", internal: false },
    { label: "線上訂房", href: "/booking", internal: true },
    { label: "宇宙碎品", href: "/shop", internal: true },
    { label: "媒體報導", href: "/#news", internal: false },
    { label: "入住須知", href: "/stay-guide", internal: true },
    { label: "聯絡我們", href: "/contact", internal: true },
  ];
  const resolvedItems = withFacilitiesNavigation(cmsMenuItems?.length ? cmsMenuItems : fallbackMenuItems)
    .map((item) => {
      const original = fallbackMenuItems.find((entry) => entry.label === item.label);
      return original ? { ...item, href: original.href, internal: original.internal } : item;
    });
  const itemFor = (label: string) => resolvedItems.find(item => item.label === label)
    || withFacilitiesNavigation(fallbackMenuItems).find(item => item.label === label)!;
  const menuItems = ["關於我們", "房型介紹", "館內設施", "入住須知", "線上訂房", "聯絡我們"].map(itemFor);
  const secondaryItems = ["最新消息", "宇宙碎品"].map(itemFor);

  useEffect(() => {
    let isCurrent = true;

    fetchSiteGlobalContent()
      .then((content) => {
        if (!isCurrent) return;
        const navigation = content.sections["global.navigation"]?.content;
        const nextItems = asArray<Record<string, unknown>>(navigation?.items)
          .filter((item) => asBoolean(item.is_visible, true))
          .map((item) => {
            const label = asString(item.label, "");
            const href = resolveMenuItemHref(label, asString(item.href, "/"));
            return {
              label,
              href,
              internal: typeof item.internal === "boolean" ? item.internal : href.startsWith("/"),
              sort_order: Number(item.sort_order || 0),
            };
          })
          .filter((item) => item.label && item.href)
          .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0))
          .slice(0, 12);
        setCmsMenuItems(nextItems.length ? nextItems : null);
      })
      .catch(() => {
        if (isCurrent) setCmsMenuItems(null);
      });

    return () => {
      isCurrent = false;
    };
  }, []);

  const language = currentLanguage();
  function changeLanguage(next: Locale) {
    rememberLanguage(next);
    if (next === language) return;
    const url = localizedPath(location, next) + window.location.search + window.location.hash;
    setLocation("~" + url);
  }
  const hasCoverPhoto = ["/", "/stay/whole-house", "/facilities"].includes(location);
  const useDarkControls = isScrolled || !hasCoverPhoto;
  const authLinkClass = cn(
    "inline-flex h-9 items-center justify-center px-3 text-sm font-medium underline-offset-4 transition-colors aria-[current=page]:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
    useDarkControls
      ? "text-[#8b6f5b] hover:text-[#765d4a]"
      : "text-white hover:text-white/75"
  );
  const hamburgerLineClass = cn(
    "block h-[1.5px] w-6 rounded-full transition-colors duration-200",
    useDarkControls
      ? "bg-[#8b6f5b]/90 group-hover:bg-[#C58A54] group-active:bg-[#C58A54]"
      : "bg-[rgba(255,255,255,0.88)] group-hover:bg-[#C58A54] group-active:bg-[#C58A54]"
  );
  const menuLinkClass =
    "font-serif text-[24px] font-normal leading-none tracking-[0.08em] text-[#3D332B] transition duration-[230ms] ease-out hover:translate-x-1 hover:text-[#C58A54] motion-safe:animate-[mumbao-menu-item-in_300ms_ease-out_both] md:text-[28px]";
  const memberLinkClass =
    "inline-flex items-center gap-2.5 text-left font-serif text-[18px] font-normal leading-none tracking-[0.06em] text-[rgba(61,51,43,0.78)] underline-offset-4 transition duration-[230ms] ease-out hover:translate-x-1 hover:text-[#C58A54] aria-[current=page]:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current md:text-[20px]";
  const customerLoginHref = getCustomerLoginHref();

  const isMenuItemActive = (item: MenuItem) => {
    if (!item.internal) return false;
    const path = item.href.split("#")[0];
    if (!path || path === "/") return location === path;
    return location === path || location.startsWith(`${path}/`);
  };

  const handleCustomerSignOut = async () => {
    await logoutToHome(signOut);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-in-out",
        isScrolled
          ? "bg-white/90 backdrop-blur-md py-4 shadow-sm"
          : "bg-transparent py-6"
      )}
    >
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between">
        {/* Left: Menu + Menu Image */}
        <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="開啟導覽選單"
              className={cn(
                "group flex min-h-11 items-center gap-4 bg-transparent p-0 transition-opacity duration-200",
                isMenuOpen && "pointer-events-none opacity-0"
              )}
            >
              <span className="flex h-11 w-11 flex-col items-center justify-center gap-[5.5px] rounded-full">
                <span className={hamburgerLineClass} />
                <span className={hamburgerLineClass} />
                <span className={hamburgerLineClass} />
              </span>
              <img
                src="/images/menu.webp"
                alt="Menu"
                className="h-12 md:h-16 object-contain"
              />
            </button>
          </SheetTrigger>
          <SheetContent
            aria-describedby={undefined}
            side="left"
            overlayClassName="!z-[99] !bg-[rgba(28,22,18,0.48)] backdrop-blur-[2px] data-[state=open]:duration-[260ms] data-[state=closed]:duration-[240ms]"
            className="!z-[100] !w-[84vw] !max-w-[420px] gap-0 border-r border-[rgba(120,95,70,0.12)] !bg-[rgba(248,243,235,0.92)] p-0 !shadow-[18px_0_60px_rgba(60,45,32,0.16)] backdrop-blur-[18px] data-[state=open]:duration-[300ms] data-[state=closed]:duration-[260ms] sm:!w-[360px] sm:!max-w-[420px] md:!w-[400px] lg:!w-[420px]"
          >
            <SheetTitle asChild>
              <VisuallyHidden>Navigation Menu</VisuallyHidden>
            </SheetTitle>
            <SheetClose
              aria-label="關閉導覽選單"
              className="group absolute right-5 top-6 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(120,95,70,0.18)] bg-[rgba(255,250,242,0.72)] text-[#3D332B] transition duration-200 hover:bg-[#fff0df] hover:text-[#C58A54]"
            >
              <X className="h-5 w-5 transition-transform duration-200 group-hover:rotate-90" />
            </SheetClose>
            <div className="flex h-full min-h-0 flex-col overflow-y-auto px-8 pb-10 pt-24 sm:px-12 sm:pt-28 md:px-14 md:pt-[116px]">
              <nav className="flex flex-1 flex-col [&>div]:shrink-0">
                <div className="flex flex-col gap-8">
                  {menuItems.map((item, index) => {
                    const className = cn(
                      menuLinkClass,
                      isMenuItemActive(item) && "!text-[#B77C4B]"
                    );

                    if (item.label === "關於我們") {
                      return (
                        <div key={item.label}>
                          <div className="flex items-center gap-3">
                            <SheetClose asChild>
                              <Link href={item.href} aria-current={isMenuItemActive(item) ? "page" : undefined} className={className} style={{ animationDelay: `${80 + index * 30}ms` }}>
                                {item.label}
                              </Link>
                            </SheetClose>
                            <button
                              type="button"
                              aria-label="展開認識慢寶"
                              aria-expanded={isAboutOpen}
                              aria-controls="about-submenu"
                              className="flex h-6 w-8 items-center justify-center rounded-full text-[#3D332B] hover:bg-[#fff0df] focus-visible:outline-2 focus-visible:outline-offset-2"
                              onClick={() => setIsAboutOpen(!isAboutOpen)}
                            >
                              <ChevronDown className={cn("h-4 w-4", isAboutOpen && "rotate-180")} />
                            </button>
                          </div>
                          <div id="about-submenu" hidden={!isAboutOpen} className="pl-5 pt-5">
                            <SheetClose asChild>
                              <Link href="/mumbao" className={memberLinkClass}>認識慢寶</Link>
                            </SheetClose>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <SheetClose asChild key={item.label}>
                        {item.internal ? (
                          <Link
                            href={item.href}
                            aria-current={isMenuItemActive(item) ? "page" : undefined}
                            className={className}
                            style={{ animationDelay: `${80 + index * 30}ms` }}
                          >
                            {item.label}
                          </Link>
                        ) : (
                          <a
                            href={item.href}
                            className={className}
                            style={{ animationDelay: `${80 + index * 30}ms` }}
                          >
                            {item.label}
                          </a>
                        )}
                      </SheetClose>
                    );
                  })}
                </div>
                <div className="mt-10 flex flex-wrap gap-x-6 gap-y-1 border-t border-[rgba(120,95,70,0.16)] pt-5" aria-label="更多內容">
                  {secondaryItems.map(item => (
                    <SheetClose asChild key={item.label}>
                      <a href={item.href} className={cn(memberLinkClass, "min-h-11 !text-base")}>
                        {item.label}
                      </a>
                    </SheetClose>
                  ))}
                </div>
                <div className="mt-5 space-y-5 border-t border-[rgba(120,95,70,0.16)] pt-7">
                  <SheetClose asChild>
                    <Link href="/booking/lookup" aria-current={location === "/booking/lookup" ? "page" : undefined} className={memberLinkClass}>
                      訂單查詢
                    </Link>
                  </SheetClose>
                  {isLoading ? (
                    <p className="text-sm text-[rgba(61,51,43,0.58)]">會員狀態確認中...</p>
                  ) : isAuthenticated ? (
                    <div className="flex flex-col gap-5">
                      <SheetClose asChild>
                        <Link
                          href="/account"
                          className={memberLinkClass}
                        >
                          <UserRound className="h-4 w-4" />
                          會員中心
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <button
                          className={memberLinkClass}
                          type="button"
                          onClick={() => void handleCustomerSignOut()}
                        >
                          <LogOut className="h-4 w-4" />
                          登出
                        </button>
                      </SheetClose>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-5">
                      <SheetClose asChild>
                        <Link
                          href={customerLoginHref}
                          aria-current={location === "/account/login" ? "page" : undefined}
                          className={memberLinkClass}
                        >
                          登入
                        </Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link
                          href="/account/register"
                          aria-current={location === "/account/register" ? "page" : undefined}
                          className={memberLinkClass}
                        >
                          註冊
                        </Link>
                      </SheetClose>
                    </div>
                  )}
                </div>
              </nav>
            </div>
          </SheetContent>
        </Sheet>

        {/* Center: Logo */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
          onClick={handleLogoClick}
        >
          <img
            src="/images/logo.webp"
            alt="STime Villa Logo"
            className="h-12 md:h-20 lg:h-24 object-contain group-hover:opacity-80 transition-opacity"
          />
        </div>

        {/* Right: Actions */}
        <div
          className={cn(
            "flex items-center gap-4 md:gap-6",
            // The 768px container cap cannot fit all signed-in tools beside the logo.
            isAuthenticated && "min-[60rem]:max-lg:absolute min-[60rem]:max-lg:right-8 min-[60rem]:max-lg:top-1/2 min-[60rem]:max-lg:-translate-y-1/2 min-[60rem]:max-lg:gap-4"
          )}
        >
          <div className={cn("hidden items-center gap-2", isAuthenticated ? "min-[60rem]:flex" : "md:flex", language !== "zh-TW" && "max-lg:!hidden")}>
            <Link href="/booking/lookup" aria-current={location === "/booking/lookup" ? "page" : undefined} className={authLinkClass}>
              訂單查詢
            </Link>
            {!isLoading &&
              (isAuthenticated ? (
                <>
                  <Link
                    href="/account"
                    className={authLinkClass}
                    title={user?.email || "會員中心"}
                  >
                    <UserRound className="mr-1 h-4 w-4" />
                    會員中心
                  </Link>
                  <button
                    className={authLinkClass}
                    type="button"
                    onClick={() => void handleCustomerSignOut()}
                  >
                    登出
                  </button>
                </>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" className={authLinkClass} aria-label="會員選單">
                      <UserRound className="h-5 w-5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-white/95 backdrop-blur-xl border-none shadow-lg min-w-[150px]">
                    <DropdownMenuItem asChild>
                      <Link href={customerLoginHref} aria-current={location === "/account/login" ? "page" : undefined}>登入</Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/account/register" aria-current={location === "/account/register" ? "page" : undefined}>註冊</Link>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ))}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={languages[language].menu}
                data-language-switch
                className={cn(
                  "flex items-center gap-1 rounded-full px-2 py-1 text-sm font-medium tracking-wider cursor-pointer transition-colors",
                  useDarkControls
                    ? "text-[#8b6f5b] hover:bg-[#f3eadf]"
                    : "text-white hover:bg-white/15"
                )}
              >
                <Globe className="w-4 h-4 mr-1" />
                <span translate="no">{languages[language].short}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white/95 backdrop-blur-xl border-none shadow-lg min-w-[150px]">
              {(["zh-TW", "ja", "ko", "en"] as const).map((lang) => (
                <DropdownMenuItem
                  key={lang}
                  lang={lang}
                  data-locale={lang}
                  onSelect={() => changeLanguage(lang)}
                  aria-current={lang === language ? "true" : undefined}
                  translate="no"
                  className="font-serif text-primary hover:text-[#E8A0BF] hover:bg-black/5 cursor-pointer py-3 px-4 text-sm tracking-wide"
                >
                  {languages[lang].name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
