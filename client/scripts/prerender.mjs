import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { parse, parseFragment, serialize } from "parse5";
import { scanPhotos } from "./facilities/photos.mjs";
import { checkNews } from "./published-news.mjs";

function find(node, predicate) {
  if (predicate(node)) return node;
  for (const child of node.childNodes || []) {
    const match = find(child, predicate);
    if (match) return match;
  }
}
const attribute = (node, name) =>
  node.attrs?.find(attr => attr.name === name)?.value;
function setAttribute(node, name, value) {
  const existing = node.attrs.find(attr => attr.name === name);
  if (existing) existing.value = value;
  else node.attrs.push({ name, value });
}

export function renderPageHtml(template, page) {
  const document = parse(template);
  const required = predicate => {
    const node = find(document, predicate);
    if (!node)
      throw new Error(
        `Prerender template is missing required markup: ${page.pathname}`
      );
    return node;
  };
  const title = required(node => node.tagName === "title");
  title.childNodes = [
    { nodeName: "#text", value: page.title, parentNode: title },
  ];
  for (const [key, value] of [
    ["description", page.description],
    ["og:title", page.title],
    ["og:description", page.description],
    ["og:url", page.canonical],
    ["twitter:title", page.title],
    ["twitter:description", page.description],
    ["twitter:url", page.canonical],
  ]) {
    const meta = required(
      node =>
        node.tagName === "meta" &&
        (attribute(node, "name") === key || attribute(node, "property") === key)
    );
    setAttribute(meta, "content", value);
  }
  const canonical = required(
    node => node.tagName === "link" && attribute(node, "rel") === "canonical"
  );
  setAttribute(canonical, "href", page.canonical);
  setAttribute(required(node => node.tagName === "html"), "lang", page.language || "zh-TW");
  const head = canonical.parentNode;
  for (const node of parseFragment(
    '<meta property="og:locale" content="' + (page.ogLocale || "zh_TW") + '">' +
    (page.alternates || []).map(({lang,href}) =>
      '<link rel="alternate" hreflang="' + lang + '" href="' + href + '">').join("")
  ).childNodes) {
    node.parentNode = head;
    head.childNodes.push(node);
  }
  if (page.graph) {
    const graph = parseFragment('<script id="site-graph" type="application/ld+json"></script>').childNodes[0];
    graph.parentNode = head;
    graph.childNodes = [{ nodeName: "#text", parentNode: graph,
      value: JSON.stringify(page.graph).replaceAll("<", "\\u003c") }];
    head.childNodes.push(graph);
    setAttribute(required(node => attribute(node, "property") === "og:type"), "content", page.ogType);
  }
  if (page.image) {
    for (const key of ["og:image", "twitter:image"]) {
      const meta = required(node => node.tagName === "meta" &&
        (attribute(node, "name") === key || attribute(node, "property") === key));
      setAttribute(meta, "content", page.image);
    }
  }
  const robots = find(
    document,
    node => node.tagName === "meta" && attribute(node, "name") === "robots"
  );
  const robotsContent = page.indexable === false ? "noindex,follow" : "index,follow";
  if (robots) setAttribute(robots, "content", robotsContent);
  else {
    const node = parseFragment(`<meta name="robots" content="${robotsContent}">`).childNodes[0];
    node.parentNode = head;
    head.childNodes.push(node);
  }
  const root = required(node => attribute(node, "id") === "root");
  setAttribute(root, "data-page", page.pathname);
  setAttribute(root, "data-prerendered", "true");
  root.childNodes = parseFragment(page.body).childNodes;
  root.childNodes.forEach(child => {
    child.parentNode = root;
  });
  if (!find(root, node => node.tagName === "h1"))
    throw new Error(`Missing H1: ${page.pathname}`);
  return serialize(document);
}

export function publicPagesPrerender() {
  let config;
  const modules = {};
  return {
    name: "mumbao-public-pages-prerender",
    apply: "build",
    config() {
      return { css: { modules: { getJSON(file, mapping) { modules[path.basename(file)] = mapping; } } } };
    },
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      // Vite's config runner is already closed here; render in a native Node worker.
      const { stdout } = await promisify(execFile)(
        process.execPath,
        [
          path.join(config.root, "scripts", "prerender.mjs"),
          config.root,
          path.resolve(config.root, config.build.outDir),
          JSON.stringify(modules),
        ],
        { maxBuffer: 1024 * 1024 }
      );
      config.logger.info(stdout.trim());
    },
  };
}

async function prerender(root, outDir, modules) {
  const source = path.join(root, "src");
  // Resolve external dependencies before importing the in-memory server bundle.
  const result = await build({
    entryPoints: [path.join(source, "prerender.tsx")],
    bundle: true,
    write: false,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    alias: { "@": source },
    define: { "import.meta.env": "{}" },
    loader: { ".css": "empty", ".module.css": "empty" },
    plugins: [
      {
        name: "facilities-folder-photos",
        setup(build) {
          build.onLoad({ filter: /\.module\.css$/ }, args => ({
            contents: JSON.stringify(modules[path.basename(args.path)]), loader: "json",
          }));
          build.onResolve({ filter: /^virtual:facilities-photos$/ }, () => ({ path: "photos", namespace: "facilities-photos" }));
          build.onLoad({ filter: /.*/, namespace: "facilities-photos" }, () => ({
            contents: "export default " + JSON.stringify(scanPhotos(path.join(root, "public/images/public"))) + ";",
            loader: "js",
          }));
        },
      },
      {
        name: "prerender-external-packages",
        setup(build) {
          build.onResolve({ filter: /^[^./]/ }, async args => {
            if (
              args.pluginData?.resolving ||
              args.path.startsWith("@/") ||
              path.isAbsolute(args.path)
            )
              return;
            const resolved = await build.resolve(args.path, {
              resolveDir: args.resolveDir,
              kind: args.kind,
              pluginData: { resolving: true },
            });
            if (resolved.errors.length) return { errors: resolved.errors };
            return { path: pathToFileURL(resolved.path).href, external: true };
          });
        },
      },
    ],
  });
  // No SSR server/function, runtime state, or secrets are written to the output.
  const code = result.outputFiles[0].text;
  const { renderPublicPages, newsItems } = await import(
    /* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(code).toString("base64")}`
  );
  const template = await readFile(path.join(outDir, "index.html"), "utf8");
  // Private/unknown routes share a shell, not the homepage's canonical.
  const shell = parse(template);
  const head = find(shell, node => node.tagName === "head");
  head.childNodes = head.childNodes.filter(node =>
    !(node.tagName === "link" && attribute(node, "rel") === "canonical")
  );
  const robots = parseFragment('<meta name="robots" content="noindex,follow">').childNodes[0];
  robots.parentNode = head;
  head.childNodes.unshift(robots);
  await writeFile(path.join(outDir, "spa.html"), serialize(shell));
  const pages = renderPublicPages();
  const urls = pages.filter(page => page.indexable).map(page =>
    "  <url><loc>" + page.canonical + "</loc>" + page.alternates.map(({lang, href}) =>
      '<xhtml:link rel="alternate" hreflang="' + lang + '" href="' + href + '"/>').join("") + "</url>");
  await writeFile(path.join(outDir, "sitemap.xml"), [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls, "</urlset>", "",
  ].join("\n"));
  for (const page of pages) {
    const directory = path.join(outDir, page.pathname.slice(1));
    await mkdir(directory, { recursive: true });
    await writeFile(
      path.join(directory, "index.html"),
      renderPageHtml(template, page),
      "utf8"
    );
    console.log(`prerender: ${page.pathname}`);
  }
  await checkNews(outDir, newsItems, root);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  prerender(path.resolve(process.argv[2]), path.resolve(process.argv[3]), JSON.parse(process.argv[4] || "{}")).catch(
    error => {
      console.error("Prerender failed:", error.message);
      process.exitCode = 1;
    }
  );
}
