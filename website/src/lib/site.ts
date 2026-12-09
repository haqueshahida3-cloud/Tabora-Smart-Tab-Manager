/**
 * Shared site data: identity, navigation, links.
 *
 * Single source of truth for every page — URLs, contact address and
 * navigation live here so no link can drift between pages.
 */

export const SITE = {
  name: "TabNest",
  tagline: "A calmer way to manage Firefox tabs",
  shortDescription:
    "TabNest is a privacy-first tab manager for Mozilla Firefox. Search, deduplicate, pin and save your tabs into named sessions — everything stored locally on your device.",
  longDescription:
    "TabNest is a Firefox extension that keeps your browsing under control. It shows every open tab in one place, searches them by title or URL, finds duplicate tabs, and lets you fold tabs into named sessions you can restore later.",
  origin: "https://tabnest.pages.dev",
  email: "requirepart@gmail.com",
  github: "https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager",
  githubIssues:
    "https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager/issues",
  amoListing: null as string | null,
  version: "0.1.0",
  lastUpdated: "2026-12-09",
} as const;

/**
 * Hosting origin (scheme + host, optionally a custom domain). Overridable
 * at build time with `SITE_ORIGIN=... npm run build` so canonical URLs,
 * Open Graph tags, sitemap.xml and robots.txt match the real deployment.
 *
 * For GitHub Pages the site lives under a sub-path, so pass the full base,
 * e.g. `SITE_ORIGIN=https://user.github.io/repo`.
 */
export function siteOrigin(): string {
  const fromEnv = process.env.SITE_ORIGIN;
  return ((fromEnv && fromEnv.trim()) || SITE.origin).replace(/\/$/, "");
}

/**
 * Only override links when the deploy genuinely lives under a sub-path.
 *
 * A GitHub Pages *user/org* site (`user.github.io`) is served from "/", so
 * its absolute URLs already work as-is and rewriting them would be wrong.
 * A *project* site (`user.github.io/repo`) needs the prefix.
 */
export function useBasePath(): boolean {
  try {
    return new URL(siteOrigin()).pathname.replace(/\/$/, "") !== "";
  } catch {
    return false;
  }
}

/** URL prefix for every asset and internal link ("" or "/repo"). */
export function basePath(): string {
  if (!useBasePath()) return "";
  return new URL(siteOrigin()).pathname.replace(/\/$/, "");
}

/** Prefix a site-root-relative path (e.g. "/assets/x.css") with the base. */
/**
 * Resolve any href a component is given: external URLs, mailto/tel links and
 * in-page anchors pass through, internal paths get the deploy base path.
 */
export function linkTarget(target: string): string {
  if (/^(?:[a-z][a-z0-9+.-]*:|#)/i.test(target)) return target;
  return href(target);
}

export function asset(path: string): string {
  return `${basePath()}/${path.replace(/^\/+/, "")}`;
}

export interface NavItem {
  /** Path relative to the site root, e.g. "features/" or "" for home. */
  path: string;
  label: string;
  /** Shown in the footer's primary column. */
  inFooter?: boolean;
}

/**
 * Primary navigation. Every content page appears here so no page is
 * unreachable from the header; the footer repeats these plus the legal
 * pages. Labels are kept short to fit one row on desktop.
 */
export const NAV: NavItem[] = [
  { path: "", label: "Home" },
  { path: "features/", label: "Features" },
  { path: "install/", label: "Install" },
  { path: "faq/", label: "FAQ" },
  { path: "help/", label: "Help" },
  { path: "roadmap/", label: "Roadmap" },
  { path: "changelog/", label: "Changelog" },
  { path: "about/", label: "About" },
  { path: "contact/", label: "Contact" },
];

export const FOOTER_LINKS: Array<{ heading: string; links: NavItem[] }> = [
  {
    heading: "Product",
    links: [
      { path: "features/", label: "Features" },
      { path: "install/", label: "Installation guide" },
      { path: "changelog/", label: "Changelog" },
      { path: "roadmap/", label: "Roadmap" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { path: "help/", label: "Help & troubleshooting" },
      { path: "faq/", label: "FAQ" },
      { path: "about/", label: "About TabNest" },
      { path: "contact/", label: "Contact & support" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { path: "privacy/", label: "Privacy policy" },
      { path: "terms/", label: "Terms of service" },
    ],
  },
];

/** Absolute URL for a site path ("" -> origin + "/"). */
export function absoluteUrl(path: string, origin = siteOrigin()): string {
  const clean = path.replace(/^\/+/, "");
  return `${origin}/${clean}`;
}

/**
 * Href for an internal path, including the deploy base path when needed.
 * Paths ending in "/" are routes; paths with a file extension are files and
 * keep their exact name.
 */
export function href(path: string): string {
  const clean = path.replace(/^\/+/, "");
  if (clean === "") return useBasePath() ? `${basePath()}/` : "/";
  return `${basePath()}/${clean}`;
}

/**
 * Rewrite root-relative links inside trusted content strings (FAQ answers,
 * changelog notes) so they respect the deploy base path.
 *
 * Content files keep readable root-relative markup; this converts them at
 * render time. Only called on trusted, hand-written content.
 */
export function rewriteContentLinks(content: string): string {
  if (!useBasePath()) return content;
  const PREFIX = 'href="';
  return content.replace(
    new RegExp(`${PREFIX}\\/([a-zA-Z0-9._/-]*)`, "g"),
    (_match, path: string) => `${PREFIX}${href(path)}`,
  );
}
