import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import App from "./App";
import { inLanguage, locales, localizedPath } from "./i18n/locale";
import { staticPaths, metadata } from "./i18n/seo";
export { newsItems } from "./data/news";

export function renderPublicPages() {
  return locales.flatMap(language => staticPaths.map(path => inLanguage(language, () => {
    const pathname = localizedPath(path, language);
    return {
      pathname,
      ...metadata(path, language),
      body: renderToString(<Router ssrPath={pathname}><App /></Router>),
    };
  })));
}
