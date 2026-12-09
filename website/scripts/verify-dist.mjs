/**
 * Verify the final, deployable output — not the build's own idea of it.
 *
 * This exists because of a real incident. `npm run test` ran after
 * `npm run build` in CI, and the test setup rebuilt `dist/` without
 * SITE_ORIGIN. The build succeeded, the tests passed, and the artifact
 * uploaded to GitHub Pages pointed every asset at `/assets/...` instead of
 * `/<repo>/assets/...`. The live site rendered as unstyled HTML and the popup
 * preview 404'd.
 *
 * The lesson: nothing verified what actually got published. So run this
 * against dist/ as the very last step before upload and fail loudly.
 *
 *   SITE_ORIGIN=https://owner.github.io/repo node scripts/verify-dist.mjs
 */

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = process.env.BUILD_OUT_DIR
  ? new URL(`file://${process.env.BUILD_OUT_DIR}`).pathname
  : join(root, "dist");

const origin = (process.env.SITE_ORIGIN || "").replace(/\/$/, "");
const basePath = (() => {
  if (!origin) return "";
  try {
    const path = new URL(origin).pathname.replace(/\/$/, "");
    return path === "/" ? "" : path;
  } catch {
    return "";
  }
})();

const failures = [];
const fail = (message) => failures.push(message);

console.log(`[verify] dist: ${dist}`);
console.log(`[verify] origin: ${origin || "(default)"}  basePath: ${basePath || "(root)"}`);

if (!existsSync(join(dist, "index.html"))) {
  console.error("[verify] dist/index.html is missing — nothing to deploy");
  process.exit(1);
}

/** Every HTML file in dist/, as a path relative to dist/. */
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (entry.endsWith(".html")) out.push(relative(dist, full));
  }
  return out;
}

const pages = walk(dist).sort();
const REQUIRED = [
  "index.html",
  "features/index.html",
  "install/index.html",
  "help/index.html",
  "faq/index.html",
  "about/index.html",
  "changelog/index.html",
  "roadmap/index.html",
  "contact/index.html",
  "privacy/index.html",
  "terms/index.html",
  "404.html",
  "preview/popup.html",
];
for (const required of REQUIRED) {
  if (!existsSync(join(dist, required))) fail(`missing page: ${required}`);
}

// ---- the core assertion: every internal URL carries the base path ----------
for (const page of pages) {
  const html = readFileSync(join(dist, page), "utf8");

  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const target = match[1];
    if (target.startsWith("//")) continue;

    if (basePath) {
      const isRoot = target === "/";
      if (isRoot) {
        fail(`${page}: "/" does not include the base path ${basePath}/`);
      } else if (!target.startsWith(`${basePath}/`)) {
        fail(`${page}: "${target}" is missing the base path ${basePath}/`);
      }
    }

    // The two paths from the incident, called out explicitly.
    if (basePath && (target.startsWith("/assets/") || target.startsWith("/preview/"))) {
      fail(
        `${page}: "${target}" points at the domain root — must be "${basePath}${target}"`,
      );
    }
  }

  // relative jumps out of the deployment would break too
  for (const match of html.matchAll(/(?:href|src)="(\.\.[^"]*)"/g)) {
    fail(`${page}: relative parent path "${match[1]}" escapes the deployment`);
  }
}

// ---- the popup preview must be reachable and self-contained ----------------
const popupPath = join(dist, "preview/popup.html");
if (existsSync(popupPath)) {
  const popup = readFileSync(popupPath, "utf8");
  for (const match of popup.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
    const target = match[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue; // external
    const resolved = target.startsWith("/")
      ? join(dist, target.slice(basePath && target.startsWith(basePath) ? basePath.length : 0))
      : join(dist, "preview", target);
    if (!existsSync(resolved)) {
      fail(`preview/popup.html: "${target}" does not resolve to a file`);
    }
  }
  if (!existsSync(join(dist, "preview/popup.css"))) fail("missing preview/popup.css");
  if (!existsSync(join(dist, "preview/demo.js"))) fail("missing preview/demo.js");
}

// ---- assets referenced by the stylesheet ----------------------------------
const cssPath = join(dist, "assets/site.css");
if (!existsSync(cssPath)) {
  fail("missing assets/site.css");
} else {
  const css = readFileSync(cssPath, "utf8");
  if (!basePath) {
    // a root deploy is allowed to reference root-relative URLs
  }
  for (const match of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    const target = match[2];
    if (/^(?:data:|https?:|\/\/)/i.test(target)) continue;
    const resolved = target.startsWith("/")
      ? join(dist, target.slice(basePath.length))
      : join(dist, "assets", target);
    if (!existsSync(resolved)) fail(`assets/site.css: url("${target}") does not resolve`);
  }
}

// ---- absolute metadata, sitemap and robots -------------------------------
if (origin) {
  const home = readFileSync(join(dist, "index.html"), "utf8");

  const canonical = home.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (canonical !== `${origin}/`) {
    fail(`canonical is "${canonical}", expected "${origin}/"`);
  }

  for (const match of home.matchAll(/<meta property="(og:[a-z:]+)" content="([^"]+)"/g)) {
    const [, property, content] = match;
    if (property === "og:image" || property === "og:url") {
      if (!content.startsWith(`${origin}/`)) {
        fail(`${property} is "${content}", expected it to start with "${origin}/"`);
      }
    }
  }

  const twitter = home.match(/<meta name="twitter:image" content="([^"]+)"/)?.[1];
  if (twitter && !twitter.startsWith(`${origin}/`)) {
    fail(`twitter:image is "${twitter}", expected it to start with "${origin}/"`);
  }

  const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (locs.length === 0) fail("sitemap.xml has no <loc> entries");
  for (const loc of locs) {
    if (!loc.startsWith(`${origin}/`)) fail(`sitemap lists "${loc}" outside "${origin}/"`);
  }

  const robots = readFileSync(join(dist, "robots.txt"), "utf8");
  const sitemapUrl = robots.match(/Sitemap:\s*(\S+)/)?.[1];
  if (sitemapUrl !== `${origin}/sitemap.xml`) {
    fail(`robots.txt sitemap is "${sitemapUrl}", expected "${origin}/sitemap.xml"`);
  }
}

// ---- result ---------------------------------------------------------------
if (failures.length > 0) {
  console.error(`\n[verify] ${failures.length} problem(s) — this build must not be deployed:`);
  for (const failure of [...new Set(failures)]) console.error("  -", failure);
  process.exit(1);
}

console.log(
  `[verify] OK — ${pages.length} pages, all internal URLs, assets, metadata,` +
    ` sitemap and robots match ${origin || "the default origin"}`,
);
