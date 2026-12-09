/**
 * Claim-verification tests.
 *
 * The privacy policy and the homepage make factual statements about what
 * the extension does. These tests read the extension's own source and fail
 * if the website's claims stop being true — so the policy cannot silently
 * drift from the code.
 */

import { beforeAll, describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const websiteRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = join(websiteRoot, "..");
const extensionSrc = join(repoRoot, "src");
const manifestPath = join(repoRoot, "manifest.json");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

function extensionSources(): Array<{ file: string; code: string }> {
  return walk(extensionSrc)
    .filter((file) => file.endsWith(".ts"))
    .map((file) => ({ file: file.replace(repoRoot + "/", ""), code: readFileSync(file, "utf8") }));
}

describe("privacy claims match the extension source", () => {
  it("the extension really has no networking code", () => {
    const offenders: string[] = [];

    for (const { file, code } of extensionSources()) {
      // Strip comments so a comment mentioning fetch() is not a failure.
      const stripped = code
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(^|[^:])\/\/.*$/gm, "$1");

      for (const pattern of [
        /\bfetch\s*\(/,
        /\bXMLHttpRequest\b/,
        /\bWebSocket\b/,
        /\bsendBeacon\b/,
        /\bEventSource\b/,
        /\bimportScripts\s*\(/,
        /\beval\s*\(/,
        /\bnew\s+Function\s*\(/,
      ]) {
        if (pattern.test(stripped)) offenders.push(`${file}: ${pattern}`);
      }
    }

    expect(offenders, `networking/eval found: ${offenders.join(", ")}`).toEqual([]);
  });

  it("requests exactly the three documented permissions", () => {
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      permissions?: string[];
      host_permissions?: string[];
      optional_permissions?: string[];
      content_scripts?: unknown[];
      externally_connectable?: unknown;
    };

    expect(manifest.permissions).toEqual(["tabs", "sessions", "storage"]);
    // The privacy policy promises no website access of any kind.
    expect(manifest.host_permissions ?? []).toEqual([]);
    expect(manifest.optional_permissions ?? []).toEqual([]);
    expect(manifest.content_scripts ?? []).toEqual([]);
  });

  it("stores only under the documented keys, in storage.local", () => {
    const storage = readFileSync(join(extensionSrc, "core/storage.ts"), "utf8");

    for (const key of ["tabnest:settings", "tabnest:sessions", "tabnest:previousSession"]) {
      expect(storage, `missing storage key ${key}`).toContain(key);
    }

    // No other storage area may be used.
    const otherAreas = [...storage.matchAll(/storage\.(?!local\b)([a-zA-Z]+)/g)].map(
      (match) => match[1],
    );
    expect(otherAreas, `unexpected storage areas: ${otherAreas.join(", ")}`).toEqual([]);
  });

  it("the extension does not touch history, bookmarks or cookies", () => {
    const offenders: string[] = [];
    for (const { file, code } of extensionSources()) {
      for (const pattern of [/\bhistory\.\w/, /\bbookmarks\.\w/, /\bcookies\.\w/, /\bwebRequest\b/]) {
        if (pattern.test(code)) offenders.push(`${file}: ${pattern}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("website claims match the policy pages", () => {
  it("privacy policy states the same permission set as the manifest", () => {
    const policy = readFileSync(join(websiteRoot, "src/pages/privacy.ts"), "utf8");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
      permissions: string[];
    };

    for (const permission of manifest.permissions) {
      expect(policy, `policy does not mention ${permission}`).toContain(permission);
    }
  });

  it("the site never claims AMO approval", () => {
    const pages = walk(join(websiteRoot, "src/pages"))
      .filter((file) => file.endsWith(".ts"))
      .map((file) => readFileSync(file, "utf8"))
      .join("\n");

    const lowered = pages.toLowerCase();
    for (const forbidden of [
      "amo approved",
      "approved by mozilla",
      "mozilla approved",
      "featured by mozilla",
      "trusted by",
      "10,000 users",
      "1,000,000 users",
    ]) {
      expect(lowered, `unsupported claim: "${forbidden}"`).not.toContain(forbidden);
    }
  });

  it("documents how to verify the claims", () => {
    const about = readFileSync(join(websiteRoot, "src/pages/about.ts"), "utf8");
    expect(about).toContain("grep");
    expect(about).toContain("fetch");
    expect(about).toContain("manifest.json");
  });
});

describe("content data integrity", () => {
  it("FAQ ids are unique and categories are all used", async () => {
    const { FAQ, FAQ_CATEGORIES } = await import("../src/content/faq.js");

    const ids = FAQ.map((entry) => entry.id);
    expect(new Set(ids).size, "duplicate FAQ ids").toBe(ids.length);

    for (const category of FAQ_CATEGORIES) {
      expect(
        FAQ.some((entry) => entry.category === category),
        `category "${category}" has no questions`,
      ).toBe(true);
    }

    for (const entry of FAQ) {
      expect(entry.question.length).toBeGreaterThan(8);
      expect(entry.answer.length).toBeGreaterThan(30);
    }
  });

  it("changelog versions descend and match the site version", async () => {
    const { RELEASES, CURRENT_VERSION } = await import("../src/content/changelog.js");

    expect(RELEASES[0]?.version).toBe(CURRENT_VERSION);

    const parse = (version: string): number[] =>
      version.split(".").map((part) => Number(part));
    for (let i = 1; i < RELEASES.length; i += 1) {
      const previous = parse(RELEASES[i - 1]!.version);
      const current = parse(RELEASES[i]!.version);
      expect(
        current[0]! > previous[0]! ||
          (current[0] === previous[0] && current[1]! > previous[1]!),
        `releases out of order: ${RELEASES[i - 1]!.version} then ${RELEASES[i]!.version}`,
      ).toBe(true);
    }
  });

  it("roadmap has exactly one shipped phase and it is first", async () => {
    const { PHASES } = await import("../src/content/roadmap.js");
    expect(PHASES[0]?.status).toBe("shipped");
    expect(PHASES.filter((phase) => phase.status === "shipped")).toHaveLength(1);
    expect(PHASES.map((phase) => phase.number)).toEqual([1, 2, 3, 4]);
    // shipped phases must not contain unchecked items
    for (const item of PHASES[0]!.items) {
      expect(item.done, `phase 1 item not marked done: ${item.label}`).toBe(true);
    }
  });

  it("site metadata stays within SEO limits", async () => {
    const { SITE } = await import("../src/lib/site.js");
    expect(SITE.email).toBe("requirepart@gmail.com");
    expect(SITE.version).toBe("0.1.0");
    expect(SITE.shortDescription.length).toBeLessThanOrEqual(200);
    expect(SITE.lastUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("repository hygiene", () => {
  it("the website does not modify the extension", () => {
    // The website must live in its own directory and import nothing from
    // the extension's source tree.
    const websiteSources = walk(join(websiteRoot, "src"))
      .filter((file) => file.endsWith(".ts"))
      .map((file) => ({ file, code: readFileSync(file, "utf8") }));

    for (const { file, code } of websiteSources) {
      const imports = [...code.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]!);
      for (const specifier of imports) {
        expect(
          specifier.includes("../../src/") || specifier.startsWith("../../src"),
          `website imports extension code: ${file} -> ${specifier}`,
        ).toBe(false);
      }
    }
  });

  it("the extension's own tests still exist untouched", () => {
    for (const file of [
      "src/core/browser.ts",
      "src/core/storage.ts",
      "src/features/tabs.ts",
      "src/features/sessions.ts",
      "manifest.json",
      "tests/sessions.test.ts",
    ]) {
      expect(existsSync(join(repoRoot, file)), `missing extension file ${file}`).toBe(true);
    }
  });
});

type SiteModule = typeof import("../src/lib/site.js");

describe("deploy base path", () => {
  let site: SiteModule;

  beforeAll(async () => {
    site = await import("../src/lib/site.js");
  });

  /**
   * A GitHub Pages project site is served from /<repo>, so root-relative
   * links like "/assets/site.css" would 404. These tests pin the behaviour
   * that made the first deploy fail.
   */
  // siteOrigin() reads the environment on every call, so each case pins it.
  // The module is imported once (ESM caches it) and the env is swapped around
  // each assertion.
  function withOrigin(run: (site: SiteModule) => void, origin: string | undefined): void {
    const previous = process.env.SITE_ORIGIN;
    if (origin === undefined) delete process.env.SITE_ORIGIN;
    else process.env.SITE_ORIGIN = origin;
    try {
      run(site);
    } finally {
      if (previous === undefined) delete process.env.SITE_ORIGIN;
      else process.env.SITE_ORIGIN = previous;
    }
  }

  it("a root deploy needs no prefix", () => {
    // User/organisation site: served from "/", so links stay as they are.
    withOrigin((site) => {
      expect(site.useBasePath()).toBe(false);
      expect(site.basePath()).toBe("");
      expect(site.href("faq/")).toBe("/faq/");
      expect(site.asset("assets/site.css")).toBe("/assets/site.css");
    }, "https://owner.github.io");
  });

  it("a project deploy is prefixed with the repository path", () => {
    withOrigin((site) => {
      expect(site.useBasePath()).toBe(true);
      expect(site.basePath()).toBe("/repo");
      expect(site.href("faq/")).toBe("/repo/faq/");
      expect(site.href("")).toBe("/repo/");
      expect(site.asset("assets/site.css")).toBe("/repo/assets/site.css");
      // absolute URLs carry the path too, so canonical/OG match the real URL
      expect(site.absoluteUrl("faq/")).toBe("https://owner.github.io/repo/faq/");
    }, "https://owner.github.io/repo");
  });

  it("a trailing slash on the origin does not double up", () => {
    withOrigin((site) => {
      expect(site.basePath()).toBe("/repo");
      expect(site.asset("favicon.ico")).toBe("/repo/favicon.ico");
    }, "https://owner.github.io/repo/");
  });

  it("external links, mailto and anchors pass through untouched", () => {
    withOrigin((site) => {
      for (const target of [
        "https://github.com/x/y",
        "mailto:a@b.c",
        "tel:+123",
        "#main",
      ]) {
        expect(site.linkTarget(target)).toBe(target);
      }
      expect(site.linkTarget("faq/")).toBe("/repo/faq/");
    }, "https://owner.github.io/repo");
  });

  it("the build script supports a sub-path deploy", () => {
    const build = readFileSync(join(websiteRoot, "scripts/build.mjs"), "utf8");
    // The base path must be derived from SITE_ORIGIN and applied to the audit.
    expect(build).toContain("basePath");
    expect(build).toContain("SITE_ORIGIN");
    expect(build).toContain("stripBase");
  });

  it("no page hard-codes a root-relative link", () => {
    const offenders: string[] = [];
    for (const file of walk(join(websiteRoot, "src"))) {
      if (!file.endsWith(".ts")) continue;
      // Content data files are string-based and rewritten at render time.
      if (file.includes("/content/")) continue;
      // Skip this test file's own illustrative string literals.
      if (file.endsWith("claims.test.ts")) continue;
      const code = readFileSync(file, "utf8");
      for (const match of code.matchAll(/(?:href|src)="(\/[^"$][^"]*)"/g)) {
        offenders.push(`${file.replace(websiteRoot + "/", "")}: ${match[1]}`);
      }
    }
    expect(offenders, `hard-coded root-relative links: ${offenders.join(", ")}`).toEqual([]);
  });

  it("content link rewriting respects the base path", () => {
    const input = '<a href="/faq/">FAQ</a> and <a href="https://x.dev/">external</a>';
    withOrigin((site) => {
      expect(site.rewriteContentLinks(input)).toBe(input);
    }, "https://owner.github.io");
    withOrigin((site) => {
      const out = site.rewriteContentLinks(input);
      expect(out).toContain('href="/repo/faq/"');
      expect(out).toContain('href="https://x.dev/"');
    }, "https://owner.github.io/repo");
  });
});
