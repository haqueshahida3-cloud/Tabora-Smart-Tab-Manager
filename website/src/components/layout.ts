/**
 * Page shell: <head>, header, footer, theme bootstrap and page assembly.
 *
 * Every page is fully server-rendered static HTML, so content is
 * available without JavaScript (SEO + no-JS users). JavaScript only adds
 * progressive enhancements: theme toggle, mobile nav, FAQ search,
 * copy button, contact form validation and reveal animations.
 */

import { html, raw, renderToString, type HtmlValue } from "../lib/html.js";
import { FOOTER_LINKS, NAV, SITE, absoluteUrl, asset, href } from "../lib/site.js";
import { icons } from "./icons.js";

export interface PageMeta {
  /** Path relative to site root, e.g. "features/" or "" for home. */
  path: string;
  title: string;
  description: string;
  /** Optional short page label for breadcrumbs/eyebrow. */
  section?: string;
  /** Keep out of search engines (e.g. 404). */
  noindex?: boolean;
  /** Structured data blocks (JSON-LD objects). */
  jsonLd?: Array<Record<string, unknown>>;
  /** Sitemap hints. */
  priority?: string;
  changefreq?: string;
  lastmod?: string;
}

/**
 * Runs before first paint: applies the saved theme or the OS preference so
 * there is no flash of the wrong theme. Kept inline and tiny on purpose —
 * a separate request here would defeat its purpose.
 */
const THEME_BOOTSTRAP = `(function(){try{var k="tabnest-theme",s=localStorage.getItem(k),m=window.matchMedia("(prefers-color-scheme: light)").matches,t=s==="light"||s==="dark"?s:(m?"light":"dark");document.documentElement.setAttribute("data-theme",t);}catch(e){document.documentElement.setAttribute("data-theme","dark");}})();`;

function head(meta: PageMeta): string {
  const origin = absoluteUrl(meta.path);
  const ogImage = absoluteUrl("og-image.png");
  const title =
    meta.path === "" ? `${SITE.name} — ${SITE.tagline}` : `${meta.title} — ${SITE.name}`;

  const jsonLd = (meta.jsonLd ?? [])
    .map(
      (block) =>
        `<script type="application/ld+json">${JSON.stringify(block).replace(
          /</g,
          "\\u003c",
        )}</script>`,
    )
    .join("\n    ");

  return `<!doctype html>
<html lang="en" data-theme="dark">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeAttr(title)}</title>
    <meta name="description" content="${escapeAttr(meta.description)}" />
    <link rel="canonical" href="${escapeAttr(origin)}" />
    <meta name="theme-color" content="#0a0a12" media="(prefers-color-scheme: dark)" />
    <meta name="theme-color" content="#fbfbfe" media="(prefers-color-scheme: light)" />
    <meta name="color-scheme" content="dark light" />
    ${meta.noindex ? '<meta name="robots" content="noindex, follow" />' : '<meta name="robots" content="index, follow" />'}
    <meta name="author" content="TabNest" />

    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE.name}" />
    <meta property="og:title" content="${escapeAttr(title)}" />
    <meta property="og:description" content="${escapeAttr(meta.description)}" />
    <meta property="og:url" content="${escapeAttr(origin)}" />
    <meta property="og:image" content="${escapeAttr(ogImage)}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${SITE.name} — ${escapeAttr(SITE.tagline)}" />
    <meta property="og:locale" content="en_US" />

    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(title)}" />
    <meta name="twitter:description" content="${escapeAttr(meta.description)}" />
    <meta name="twitter:image" content="${escapeAttr(ogImage)}" />

    <link rel="icon" href="${asset("favicon.ico")}" sizes="32x32" />
    <link rel="icon" href="${asset("icon.svg")}" type="image/svg+xml" />
    <link rel="apple-touch-icon" href="${asset("apple-touch-icon.png")}" />
    <link rel="manifest" href="${asset("site.webmanifest")}" />

    <link rel="preload" href="${asset("assets/site.css")}" as="style" />
    <link rel="stylesheet" href="${asset("assets/site.css")}" />
    <script>${THEME_BOOTSTRAP}</script>
    ${jsonLd}
  </head>`;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function header(currentPath: string): HtmlValue {
  const navLinks = NAV.map(
    (item) => html`<a
      href="${href(item.path)}"
      ${item.path === currentPath ? raw('aria-current="page"') : null}>${item.label}</a
    >`,
  );

  // On the home page the logo *is* the home link in the markup; mark the
  // nav entry too so assistive tech announces the current page.
  const onHome = currentPath === "";

  return html`<a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header">
      <div class="container site-header__inner">
        <a class="brand" href="${href("")}" ${onHome ? raw('aria-current="page"') : null}>
          <span class="brand__mark" aria-hidden="true">${icons.logo(19)}</span>
          <span>TabNest</span>
        </a>

        <nav class="site-nav" id="siteNav" aria-label="Main">
          ${joinFragments(navLinks)}
        </nav>

        <div class="header-actions">
          <button
            type="button"
            class="icon-btn"
            id="themeToggle"
            aria-label="Switch to light theme"
            aria-pressed="false"
            title="Toggle theme"
          >
            <span data-theme-icon="dark" hidden>${icons.moon(18)}</span>
            <span data-theme-icon="light" hidden>${icons.sun(18)}</span>
          </button>
          <a class="btn btn--primary btn--sm" href="${href("install/")}">Get TabNest</a>
          <button
            type="button"
            class="icon-btn nav-toggle"
            id="navToggle"
            aria-expanded="false"
            aria-controls="siteNav"
            aria-label="Open menu"
          >
            <span data-nav-icon="closed">${icons.menu(18)}</span>
            <span data-nav-icon="open" hidden>${icons.close(18)}</span>
          </button>
        </div>
      </div>
    </header>`;
}

function joinFragments(parts: HtmlValue[]): HtmlValue {
  return raw(
    parts
      .map((part) => {
        if (part === null || part === undefined || part === false) return "";
        if (typeof part === "string") return part;
        if (typeof part === "number") return String(part);
        return (part as { value: string }).value;
      })
      .join(""),
  );
}

function footer(currentPath: string): HtmlValue {
  const columns = FOOTER_LINKS.map(
    (column) => html`<div>
      <h2 class="footer__heading">${column.heading}</h2>
      <ul class="footer__list">
        ${joinFragments(
          column.links.map(
            (link) => html`<li>
              <a
                href="${href(link.path)}"
                ${link.path === currentPath ? raw('aria-current="page"') : null}
                >${link.label}</a
              >
            </li>`,
          ),
        )}
      </ul>
    </div>`,
  );

  return html`<footer class="site-footer">
    <div class="container">
      <div class="footer__grid">
        <div class="footer__brand">
          <a class="brand" href="${href("")}">
            <span class="brand__mark" aria-hidden="true">${icons.logo(19)}</span>
            <span>TabNest</span>
          </a>
          <p class="small">
            A privacy-first tab manager for Mozilla Firefox. Your tabs, sessions and settings
            stay on your device.
          </p>
          <ul class="badge-row">
            <li><span class="badge">Firefox 109+</span></li>
            <li><span class="badge">No tracking</span></li>
            <li><span class="badge">MIT licensed</span></li>
          </ul>
        </div>
        ${joinFragments(columns)}
      </div>

      <div class="footer__bottom">
        <p>
          &copy; 2026 TabNest contributors. Not affiliated with or endorsed by Mozilla.
          Firefox is a trademark of the Mozilla Foundation.
        </p>
        <p>
          <a href="mailto:${SITE.email}">${SITE.email}</a>
          &middot;
          <a href="${SITE.github}" rel="noopener">Source code</a>
        </p>
      </div>
    </div>
  </footer>`;
}

export interface PageContent {
  meta: PageMeta;
  /** Page body markup, rendered inside <main>. */
  body: HtmlValue;
  /** Optional extra scripts/styles for this page. */
  scripts?: string[];
}

/** Assemble a complete HTML document. */
export function renderPage(page: PageContent): string {
  const scripts = page.scripts ?? [];

  const doc = html`${raw(head(page.meta))}
  <body>
    ${header(page.meta.path)}
    <main id="main">
      ${page.body}
    </main>
    ${footer(page.meta.path)}
    <script src="${asset("assets/site.js")}" defer></script>
    ${joinFragments(scripts.map((src) => html`<script src="${asset(src)}" defer></script>`))}
  </body>
</html>`;

  return renderToString(doc);
}
