/**
 * Static site build.
 *
 * Pipeline:
 *   1. register the TS loader, import the page modules (each exports
 *      `render()` returning { meta, body })
 *   2. write one real HTML file per route into `dist/`
 *   3. copy public/ assets (icons, manifest, og image)
 *   4. bundle CSS and client TS with esbuild
 *   5. emit sitemap.xml, robots.txt, 404.html, .nojekyll
 *   6. audit every internal link and asset reference
 *
 * No runtime framework: the output is plain HTML/CSS/JS.
 */

import { build as esbuild } from "esbuild";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { register } from "node:module";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Output directory is overridable so tests and alternate deploys can build
// into their own folder instead of clobbering dist/.
const dist = process.env.BUILD_OUT_DIR
  ? resolve(process.env.BUILD_OUT_DIR)
  : join(root, "dist");
const origin = (process.env.SITE_ORIGIN || "https://tabnest.pages.dev").replace(/\/$/, "");
// A GitHub Pages *project* site is served from /<repo>, so links need a base.
const basePath = (() => {
  try {
    const path = new URL(origin).pathname.replace(/\/$/, "");
    return path === "/" ? "" : path;
  } catch {
    return "";
  }
})();
console.log(`[build] origin: ${origin}${basePath ? `  basePath: ${basePath}` : ""}`);

// ---- TypeScript loader so we can import the page modules directly --------
register("./ts-loader.mjs", import.meta.url);

const { PAGES } = await import(join(root, "src/pages/index.ts"));

// ---- clean ---------------------------------------------------------------
if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

// ---- 1. render pages -----------------------------------------------------
const written = [];

for (const page of PAGES) {
  const { meta, body } = page.render();
  const outDir = page.path === "" ? dist : join(dist, page.path);
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, page.path === "" ? "index.html" : "index.html");
  writeFileSync(file, body, "utf8");
  written.push({ path: page.path, file, meta });
}

// ---- 1b. flat files (404) ------------------------------------------------
const { render: renderNotFound } = await import(join(root, "src/pages/404.ts"));
{
  const notFound = renderNotFound();
  writeFileSync(join(dist, "404.html"), notFound.body, "utf8");
  written.push({ path: "404.html", file: join(dist, "404.html"), meta: notFound.meta });
}

// ---- 2. public assets ----------------------------------------------------
const publicDir = join(root, "public");
if (existsSync(publicDir)) cpSync(publicDir, dist, { recursive: true });

// ---- 3. CSS + client JS --------------------------------------------------
const cssDir = join(dist, "assets");
mkdirSync(cssDir, { recursive: true });

await esbuild({
  entryPoints: [join(root, "src/styles/site.css")],
  outfile: join(cssDir, "site.css"),
  bundle: true,
  minify: true,
  target: ["firefox109", "chrome110", "safari16"],
  logLevel: "warning",
  external: ["/assets/*", "*.png", "*.woff2"],
});

await esbuild({
  entryPoints: [join(root, "src/client/main.ts")],
  outfile: join(cssDir, "site.js"),
  bundle: true,
  minify: true,
  format: "iife",
  target: ["firefox109", "chrome110", "safari16"],
  logLevel: "warning",
});

// ---- 4. sitemap + robots -------------------------------------------------
const indexable = written.filter((page) => !page.meta.noindex);
const urlFor = (path) => (path === "" ? `${origin}/` : `${origin}/${path}`);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable
  .map(
    (page) => `  <url>
    <loc>${urlFor(page.path)}</loc>
    <lastmod>${page.meta.lastmod ?? "2026-12-09"}</lastmod>
    <changefreq>${page.meta.changefreq ?? "monthly"}</changefreq>
    <priority>${page.meta.priority ?? "0.7"}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
writeFileSync(join(dist, "sitemap.xml"), sitemap, "utf8");

writeFileSync(
  join(dist, "robots.txt"),
  `User-agent: *
Allow: /
Disallow: /404.html

Sitemap: ${origin}/sitemap.xml
`,
  "utf8",
);

// GitHub Pages: don't run Jekyll (keeps paths literal and speeds builds).
//
// The Actions-based deploy (actions/upload-pages-artifact) publishes through
// the Pages API, which never runs Jekyll, so no marker file is needed there;
// that uploader also strips dotfiles by default. The marker is emitted for
// branch-based Pages and for any static host that expects it.
writeFileSync(join(dist, ".nojekyll"), "", "utf8");

// Cloudflare Pages honours _headers. Applied only for deploy builds so the
// local preview server is unaffected.
if (process.argv.includes("--deploy")) {
  writeFileSync(
    join(dist, "_headers"),
    [
      "/*",
      "  X-Content-Type-Options: nosniff",
      "  X-Frame-Options: SAMEORIGIN",
      "  Referrer-Policy: strict-origin-when-cross-origin",
      "  Permissions-Policy: geolocation=(), microphone=(), camera=()",
      "",
      "/assets/*",
      "  Cache-Control: public, max-age=31536000, immutable",
      "",
      "/*.png",
      "  Cache-Control: public, max-age=604800",
      "",
    ].join("\n"),
    "utf8",
  );
  console.log("[build] wrote _headers (Cloudflare Pages)");
}

// ---- 5. audit links ------------------------------------------------------
const htmlFiles = written.map((page) => page.file);
const problems = [];

// Strip the deploy base path so "/repo/assets/x.css" resolves to dist/assets/x.css
const stripBase = (urlPath) =>
  basePath && urlPath.startsWith(`${basePath}/`)
    ? urlPath.slice(basePath.length)
    : urlPath;

const exists = (urlPath) => {
  const clean = decodeURI(stripBase(urlPath.split("#")[0].split("?")[0]));
  if (clean === "" || clean === "/") return existsSync(join(dist, "index.html"));
  const candidates = [
    join(dist, clean),
    join(dist, clean, "index.html"),
    join(dist, clean.replace(/^\//, "")),
  ];
  return candidates.some((candidate) => existsSync(candidate));
};

const routeExists = (urlPath) => {
  const clean = stripBase(urlPath).replace(/^\/|\/$/g, "");
  return written.some((page) => page.path.replace(/\/$/, "") === clean);
};

for (const file of htmlFiles) {
  const content = readFileSync(file, "utf8");

  // internal hrefs
  for (const match of content.matchAll(/href="(\/[^"]*)"/g)) {
    const target = match[1];
    if (target.startsWith("//")) continue;
    if (target === "/" ) {
      if (!existsSync(join(dist, "index.html"))) problems.push(`${file}: ${target}`);
      continue;
    }
    const pathOnly = target.split("#")[0];
    // Routes end in "/" (directory index); anything else is a real file.
    if (pathOnly.endsWith("/")) {
      if (!routeExists(pathOnly)) problems.push(`${file}: not a built route -> ${target}`);
    } else if (!exists(pathOnly)) {
      problems.push(`${file}: missing file -> ${target}`);
    }
  }

  // local src references (skip protocol-relative/external/data)
  for (const match of content.matchAll(/src="(\/[^"]*)"/g)) {
    const target = stripBase(match[1].split("#")[0]);
    if (!existsSync(join(dist, target))) problems.push(`${file}: missing src -> ${target}`);
  }
}

// Every site-root URL must actually carry the deploy base path. The audit above
// strips the base before resolving, which is correct for file lookups but blind
// to a *missing* base — exactly the bug that shipped an unstyled site.
//
// This assertion is what would have caught it: with basePath set here but not in
// the HTML, the build now fails instead of publishing.
const EXPECTED_PREFIXES = ["assets/", "preview/"];
for (const file of htmlFiles) {
  const content = readFileSync(file, "utf8");
  for (const match of content.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const target = match[1];
    if (target.startsWith("//")) continue;
    if (basePath) {
      if (target !== `${basePath}/` && !target.startsWith(`${basePath}/`)) {
        problems.push(
          `${file}: "${target}" is missing the deploy base path "${basePath}"`,
        );
      }
    }
    // A project-site build must never emit bare root asset paths.
    for (const prefix of EXPECTED_PREFIXES) {
      if (basePath && target.startsWith(`/${prefix}`)) {
        problems.push(
          `${file}: "${target}" points at the domain root instead of "${basePath}/${prefix}"`,
        );
      }
    }
  }
}

// robots.txt and the sitemap must describe the deployment too.
// Only real page URLs are checked: the sitemap's xmlns is a schema identifier,
// not something a browser or crawler fetches.
for (const meta of ["robots.txt", "sitemap.xml"]) {
  const file = join(dist, meta);
  if (!existsSync(file)) continue;
  const content = readFileSync(file, "utf8");
  const absolute = [
    ...content.matchAll(/Sitemap:\s*(https?:\/\/[^\s]+)/g),
    ...content.matchAll(/<loc>\s*(https?:\/\/[^\s<]+)\s*<\/loc>/g),
  ].map((m) => m[1]);
  for (const found of absolute) {
    if (basePath && !found.startsWith(`${origin}/`)) {
      problems.push(`${meta}: URL outside the deployment -> ${found}`);
    }
  }
}

// anchors must resolve within the same page
for (const page of written) {
  const content = readFileSync(page.file, "utf8");
  const ids = new Set([...content.matchAll(/id="([^"]+)"/g)].map((match) => match[1]));
  for (const match of content.matchAll(/href="#([^"]+)"/g)) {
    if (!ids.has(match[1])) problems.push(`${page.file}: broken anchor #${match[1]}`);
  }
}

if (problems.length > 0) {
  console.error(`\n[build] ${problems.length} broken reference(s):`);
  for (const problem of [...new Set(problems)]) console.error("  -", problem);
  process.exitCode = 1;
} else {
  console.log(`[build] ${written.length} pages, links OK`);
}

const cssSize = readFileSync(join(cssDir, "site.css")).length;
const jsSize = readFileSync(join(cssDir, "site.js")).length;
console.log(
  `[build] assets: site.css ${(cssSize / 1024).toFixed(1)} kB, site.js ${(jsSize / 1024).toFixed(1)} kB`,
);
console.log(`[build] output: ${dist}`);
