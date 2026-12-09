/**
 * Structural, accessibility and content tests over the built HTML.
 *
 * These run against `dist/`, so they assert what a visitor actually
 * receives rather than what the templates intended. Run `npm run build`
 * first (the `check` script does).
 */

import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

/**
 * Base path of the build under test, derived from the same SITE_ORIGIN the
 * build used. Tests must not assume a root deploy: on a GitHub Pages project
 * site every internal URL carries "/<repo>". Hard-coding "/faq/" here is what
 * let a root-deployed build pass as if it were the deployable one.
 */
const BASE = (() => {
  const origin = process.env.SITE_ORIGIN?.trim();
  if (!origin) return "";
  try {
    const path = new URL(origin).pathname.replace(/\/$/, "");
    return path === "/" ? "" : path;
  } catch {
    return "";
  }
})();

/** Absolute internal URL for a site path, e.g. url("/faq/") -> "/repo/faq/". */
function url(path: string): string {
  if (path === "/" || path === "") return BASE === "" ? "/" : `${BASE}/`;
  return `${BASE}${path}`;
}

interface PageCase {
  name: string;
  file: string;
  /** Expected canonical path. */
  canonicalPath: string;
  titleIncludes: string;
}

const PAGES: PageCase[] = [
  { name: "home", file: "index.html", canonicalPath: "/", titleIncludes: "TabNest" },
  { name: "features", file: "features/index.html", canonicalPath: "/features/", titleIncludes: "Features" },
  { name: "install", file: "install/index.html", canonicalPath: "/install/", titleIncludes: "Install" },
  { name: "help", file: "help/index.html", canonicalPath: "/help/", titleIncludes: "Help" },
  { name: "faq", file: "faq/index.html", canonicalPath: "/faq/", titleIncludes: "FAQ" },
  { name: "about", file: "about/index.html", canonicalPath: "/about/", titleIncludes: "About" },
  { name: "changelog", file: "changelog/index.html", canonicalPath: "/changelog/", titleIncludes: "Changelog" },
  { name: "roadmap", file: "roadmap/index.html", canonicalPath: "/roadmap/", titleIncludes: "Roadmap" },
  { name: "contact", file: "contact/index.html", canonicalPath: "/contact/", titleIncludes: "Contact" },
  { name: "privacy", file: "privacy/index.html", canonicalPath: "/privacy/", titleIncludes: "Privacy" },
  { name: "terms", file: "terms/index.html", canonicalPath: "/terms/", titleIncludes: "Terms" },
  { name: "404", file: "404.html", canonicalPath: "/404.html", titleIncludes: "not found" },
];

function load(file: string): Document {
  const html = readFileSync(join(dist, file), "utf8");
  return new JSDOM(html).window.document;
}

describe("every built page", () => {
  it.each(PAGES)("$name renders a complete document", ({ file, canonicalPath, titleIncludes }) => {
    expect(existsSync(join(dist, file)), `${file} was not built`).toBe(true);
    const doc = load(file);

    // document basics
    expect(doc.documentElement.getAttribute("lang")).toBe("en");
    expect(doc.title.toLowerCase()).toContain(titleIncludes.toLowerCase());
    const description = doc.querySelector('meta[name="description"]');
    expect(description?.getAttribute("content")?.length ?? 0).toBeGreaterThan(50);

    // canonical + social
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toMatch(
      new RegExp(`${canonicalPath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`),
    );
    expect(doc.querySelector('meta[property="og:title"]')).not.toBeNull();
    expect(doc.querySelector('meta[property="og:image"]')).not.toBeNull();
    expect(doc.querySelector('meta[name="twitter:card"]')).not.toBeNull();

    // landmarks: exactly one header/nav/main/footer + a skip link
    expect(doc.querySelectorAll("header.site-header")).toHaveLength(1);
    expect(doc.querySelectorAll("nav[aria-label='Main']")).toHaveLength(1);
    expect(doc.querySelectorAll("main#main")).toHaveLength(1);
    expect(doc.querySelectorAll("footer.site-footer")).toHaveLength(1);
    expect(doc.querySelector(".skip-link")?.getAttribute("href")).toBe("#main");

    // single h1, and it comes before any h2
    const h1s = doc.querySelectorAll("h1");
    expect(h1s).toHaveLength(1);
    const headings = Array.from(doc.querySelectorAll("h1, h2, h3"));
    expect(headings[0]?.tagName).toBe("H1");

    // no heading levels are skipped
    const levels = headings.map((heading) => Number(heading.tagName.slice(1)));
    for (let i = 1; i < levels.length; i += 1) {
      expect(
        (levels[i] as number) - (levels[i - 1] as number),
        `heading jump ${levels[i - 1]} → ${levels[i]} in ${file}`,
      ).toBeLessThanOrEqual(1);
    }
  });

  it.each(PAGES)("$name has no placeholder or dead links", ({ file }) => {
    const doc = load(file);
    const html = doc.documentElement.outerHTML;

    // no placeholder artefacts shipped
    expect(html).not.toMatch(/href="#"(\s|>)/);
    expect(html.toLowerCase()).not.toContain("lorem ipsum");
    expect(html).not.toContain("TODO");
    expect(html).not.toMatch(/\bundefined\b/);
    expect(html).not.toContain("[object Object]");

    // every anchor has an accessible name and a target
    for (const anchor of Array.from(doc.querySelectorAll("a"))) {
      const text = (anchor.textContent ?? "").trim();
      const label = anchor.getAttribute("aria-label") ?? "";
      const hasImageAlt = Boolean(anchor.querySelector("img[alt]:not([alt=''])"));
      expect(
        text.length > 0 || label.length > 0 || hasImageAlt,
        `empty link in ${file}: ${anchor.outerHTML.slice(0, 90)}`,
      ).toBe(true);

      const href = anchor.getAttribute("href") ?? "";
      expect(href.length, `anchor without href in ${file}`).toBeGreaterThan(0);
      expect(href.startsWith("javascript:"), `javascript: link in ${file}`).toBe(false);
    }
  });

  it.each(PAGES)("$name labels every form control", ({ file }) => {
    const doc = load(file);
    for (const control of Array.from(
      doc.querySelectorAll("input, textarea, select"),
    )) {
      const id = control.getAttribute("id");
      const hasLabel = id ? Boolean(doc.querySelector(`label[for="${id}"]`)) : false;
      const hasAria =
        control.hasAttribute("aria-label") || control.hasAttribute("aria-labelledby");
      expect(hasLabel || hasAria, `unlabelled ${control.tagName} in ${file}`).toBe(true);
    }
  });

  it.each(PAGES)("$name images all have alt text", ({ file }) => {
    const doc = load(file);
    for (const img of Array.from(doc.querySelectorAll("img"))) {
      expect(img.hasAttribute("alt"), `img without alt in ${file}`).toBe(true);
    }
  });
});

describe("content integrity", () => {
  it("navigation is identical on every page and points at real routes", () => {
    const navSets = PAGES.map((page) => {
      const doc = load(page.file);
      return Array.from(doc.querySelectorAll("nav[aria-label='Main'] a")).map(
        (anchor) => anchor.getAttribute("href"),
      );
    });

    for (const set of navSets) {
      expect(set).toEqual(navSets[0]);
    }

    const routes = new Set([
      "install/",
      "features/",
      "about/",
      "faq/",
      "changelog/",
      "roadmap/",
      "help/",
      "contact/",
    ]);
    for (const href of navSets[0] ?? []) {
      // Strip the deploy base path before comparing against built routes.
      const withoutBase =
        BASE && (href ?? "").startsWith(`${BASE}/`) ? (href ?? "").slice(BASE.length) : href ?? "";
      const clean = withoutBase.replace(/^\/|\/$/g, "");
      expect(clean === "" || routes.has(`${clean}/`), `nav link ${href} has no page`).toBe(true);
    }
  });

  it("marks the current page for assistive technology", () => {
    for (const page of PAGES) {
      if (page.name === "404") continue;
      const doc = load(page.file);
      const current = doc.querySelectorAll('[aria-current="page"]');

      if (page.canonicalPath === "/") {
        // On the home page the brand logo is the home link.
        const brand = doc.querySelector(".site-header .brand");
        expect(brand?.getAttribute("aria-current")).toBe("page");
      } else {
        // Every non-home page is reachable from the header nav or the footer;
        // wherever it is, that link must be marked as current.
        const inNav = doc.querySelectorAll('nav[aria-label="Main"] a[aria-current="page"]');
        const inFooter = doc.querySelectorAll(
          'footer.site-footer a[aria-current="page"]',
        );
        expect(
          inNav.length + inFooter.length,
          `no aria-current on ${page.name}`,
        ).toBeGreaterThan(0);
      }
      expect(current.length).toBeGreaterThan(0);
    }
  });

  it("footer links to every required legal and support page", () => {
    const doc = load("index.html");
    const footer = doc.querySelector("footer.site-footer")?.textContent ?? "";
    expect(footer).toContain("privacy");
    expect(footer.toLowerCase()).toContain("terms");
    expect(footer).toContain("requirepart@gmail.com");

    const hrefs = Array.from(doc.querySelectorAll("footer.site-footer a")).map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).toContain(url("/privacy/"));
    expect(hrefs).toContain(url("/terms/"));
  });

  it("exposes the support email as a real mailto link", () => {
    const doc = load("contact/index.html");
    const mailto = Array.from(doc.querySelectorAll("a")).filter((a) =>
      (a.getAttribute("href") ?? "").startsWith("mailto:requirepart@gmail.com"),
    );
    expect(mailto.length).toBeGreaterThan(0);
  });

  it("the contact form is honest about having no backend", () => {
    const doc = load("contact/index.html");
    const form = doc.querySelector("#contactForm") as HTMLFormElement | null;
    expect(form).not.toBeNull();
    // A form that POSTs anywhere would be a broken promise.
    expect(form?.hasAttribute("action")).toBe(false);
    expect(form?.getAttribute("method")).toBeNull();

    // required fields exist
    for (const name of ["name", "email", "subject", "message"]) {
      expect(doc.querySelector(`[name="${name}"]`), `missing field ${name}`).not.toBeNull();
    }

    const text = doc.body.textContent?.toLowerCase() ?? "";
    expect(text).toContain("no backend");
    expect(text).toContain("nothing is sent from this page");
  });

  it("privacy policy covers local storage, network and deletion", () => {
    const doc = load("privacy/index.html");
    const text = (doc.body.textContent ?? "").toLowerCase();

    for (const phrase of [
      "local",
      "storage",
      "nothing leaves your device",
      "no analytics",
      "no cookies",
      "exporting",
      "uninstall",
      "last updated",
    ]) {
      expect(text, `privacy policy is missing "${phrase}"`).toContain(phrase);
    }

    // it must name the three permissions
    for (const permission of ["tabs", "sessions", "storage"]) {
      expect(text).toContain(permission);
    }

    // and must not claim approval or certification it does not have
    expect(text).not.toContain("gdpr certified");
    expect(text).not.toContain("iso 27001");
  });

  it("terms cover the required clauses and invent no legal identity", () => {
    const doc = load("terms/index.html");
    const text = (doc.body.textContent ?? "").toLowerCase();

    for (const phrase of [
      "acceptable use",
      "your responsibilities",
      "software limitations",
      "intellectual property",
      "disclaimer of warranty",
      "limitation of liability",
      "updates and changes",
    ]) {
      expect(text, `terms are missing "${phrase}"`).toContain(phrase);
    }

    // No invented company registration / address / VAT number.
    expect(text).not.toMatch(/registered (company|office)/);
    expect(text).not.toMatch(/vat\s*(no|number)/i);
    expect(text).not.toMatch(/inc\.|ltd\.|gmbh|llc/);
    expect(text).toContain("not a registered");
  });

  it("rings no false claims about AMO publication", () => {
    const doc = load("install/index.html");
    const text = (doc.body.textContent ?? "").toLowerCase();
    expect(text).toContain("has not yet been published");
    expect(text).not.toContain("available now on addons.mozilla.org");
  });

  it("FAQ questions are present and rendered as expandable details", () => {
    const doc = load("faq/index.html");
    const items = doc.querySelectorAll("details.faq-item");
    expect(items.length).toBeGreaterThanOrEqual(18);
    for (const item of Array.from(items)) {
      expect(item.querySelector("summary")?.textContent?.trim().length).toBeGreaterThan(5);
      expect(item.querySelector(".faq-answer")?.textContent?.trim().length).toBeGreaterThan(20);
    }
  });

  it("home page links to installation and shows the download call to action", () => {
    const doc = load("index.html");
    const ctas = Array.from(doc.querySelectorAll(`a[href="${url("/install/")}"]`));
    expect(ctas.length).toBeGreaterThanOrEqual(2);
    expect(doc.body.textContent).toContain("Get TabNest for Firefox");
  });

  it("sitemap lists every indexable page and excludes the 404", () => {
    const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
    for (const page of PAGES.filter((entry) => entry.name !== "404")) {
      const path = page.canonicalPath;
      expect(sitemap, `sitemap missing ${path}`).toContain(path);
    }
    expect(sitemap).not.toContain("404.html");
  });

  it("robots.txt points at the sitemap and allows crawling", () => {
    const robots = readFileSync(join(dist, "robots.txt"), "utf8");
    expect(robots).toContain("Sitemap:");
    expect(robots).toContain("sitemap.xml");
    expect(robots).toContain("Allow: /");
  });

  it("404 page is noindex and offers a way back", () => {
    const doc = load("404.html");
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute("content")).toContain("noindex");
    expect(doc.querySelector(`a[href="${url("/")}"]`)).not.toBeNull();
  });
});
