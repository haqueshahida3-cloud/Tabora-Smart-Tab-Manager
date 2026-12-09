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
 * Hosting origin. Overridable at build time with
 * `SITE_ORIGIN=https://example.com npm run build` so canonical URLs,
 * Open Graph tags, sitemap.xml and robots.txt always match the real
 * deployment instead of a placeholder.
 */
export function siteOrigin(): string {
  const fromEnv = process.env.SITE_ORIGIN;
  return (fromEnv && fromEnv.trim()) || SITE.origin;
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

/** Site-root-relative href for a nav path. */
export function href(path: string): string {
  return path === "" ? "/" : `/${path.replace(/^\/+/, "")}`;
}
