/**
 * Sub-path deployment tests.
 *
 * A GitHub Pages *project* site is served from /<repo>/, and the first
 * deploy attempt after enabling Pages would have shown a completely
 * unstyled page because every asset was requested from the domain root.
 * These tests build the site with a project-site origin and verify the
 * output, so that regression cannot come back.
 */

import { afterAll, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Build into a private directory: the other suites read dist/, and building
// the sub-path variant over it would race with them.
const out = join(root, ".tmp-subpath-dist");
const ORIGIN = "https://example-owner.github.io/example-repo";
const BASE = "/example-repo";

let built = false;

function buildWithBase(): void {
  if (built) return;
  rmSync(out, { recursive: true, force: true });
  execFileSync(process.execPath, [join(root, "scripts/build.mjs")], {
    cwd: root,
    env: { ...process.env, SITE_ORIGIN: ORIGIN, BUILD_OUT_DIR: out },
    stdio: "pipe",
  });
  built = true;
}

afterAll(() => {
  rmSync(out, { recursive: true, force: true });
});

describe("sub-path deployment", () => {
  it("every internal link and asset is prefixed with the base path", () => {
    buildWithBase();
    const pages = ["index.html", "features/index.html", "privacy/index.html", "404.html"];
    const problems: string[] = [];

    for (const page of pages) {
      const file = join(out, page);
      expect(existsSync(file), `${page} missing`).toBe(true);
      const doc = new JSDOM(readFileSync(file, "utf8")).window.document;

      for (const element of Array.from(doc.querySelectorAll("[href], [src]"))) {
        const value = element.getAttribute("href") ?? element.getAttribute("src") ?? "";
        if (!value.startsWith("/")) continue; // external, mailto, anchors
        if (value.startsWith("//")) continue;

        if (!value.startsWith(`${BASE}/`)) {
          problems.push(`${page}: "${value}" is not under ${BASE}/`);
          continue;
        }

        // and the target must exist on disk once the base is stripped
        const relative = (value.slice(BASE.length + 1).split("#")[0] ?? "") as string;
        if (relative === "" || relative.endsWith("/")) {
          const candidate = join(out, relative, "index.html");
          if (!existsSync(candidate)) problems.push(`${page}: "${value}" has no page`);
        } else if (!existsSync(join(out, relative))) {
          problems.push(`${page}: "${value}" has no file`);
        }
      }
    }

    expect(problems, problems.join("\n")).toEqual([]);
  }, 60_000);

  it("canonical URLs, sitemap and robots all use the deployment origin", () => {
    buildWithBase();

    const home = readFileSync(join(out, "index.html"), "utf8");
    expect(home).toContain(`<link rel="canonical" href="${ORIGIN}/" />`);
    expect(home).toContain(`content="${ORIGIN}/`);

    const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
    expect(sitemap).toContain(`<loc>${ORIGIN}/</loc>`);
    expect(sitemap).toContain(`<loc>${ORIGIN}/faq/</loc>`);

    const robots = readFileSync(join(out, "robots.txt"), "utf8");
    expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  }, 60_000);

  it("links inside content strings are rewritten too", () => {
    buildWithBase();

    // FAQ answers contain internal links in their source strings.
    const faq = readFileSync(join(out, "faq/index.html"), "utf8");
    expect(faq).not.toMatch(/href="\/(faq|install|contact|roadmap)\//);
    expect(faq).toContain(`${BASE}/install/`);
  }, 60_000);
});

describe("the deployable artifact", () => {
  /**
   * Regression guard for a real incident: `npm run test` ran after
   * `npm run build` in CI, and the test setup rebuilt dist/ without
   * SITE_ORIGIN. Build green, tests green, and GitHub Pages served an
   * unstyled page because every asset pointed at "/assets/...".
   *
   * These pin the two protections that stop it happening again.
   */
  it("the test setup does not rebuild a dist/ that is already correct", () => {
    const setup = readFileSync(join(root, "tests/setup/build-on-demand.ts"), "utf8");
    // It must inspect the existing output and return early.
    expect(setup).toContain("expected");
    expect(setup).toMatch(/return;/);
    // and it must never delete SITE_ORIGIN to force a root build
    expect(setup).not.toMatch(/delete\s+env\.SITE_ORIGIN/);
  });

  it("verify-dist refuses a build whose URLs lack the base path", () => {
    // Build a correct project-site artifact, then corrupt one URL the way the
    // incident did and confirm the verifier rejects it.
    buildWithBase();
    const page = join(out, "index.html");
    const original = readFileSync(page, "utf8");
    expect(original).toContain(`${BASE}/assets/site.css`);

    writeFileSync(
      page,
      original.replace(`"${BASE}/assets/site.css"`, '"/assets/site.css"'),
      "utf8",
    );

    const result = spawnSync(process.execPath, [join(root, "scripts/verify-dist.mjs")], {
      cwd: root,
      env: { ...process.env, SITE_ORIGIN: ORIGIN, BUILD_OUT_DIR: out },
      encoding: "utf8",
    });

    expect(result.status, "verify-dist should reject a root-relative asset").toBe(1);
    expect(result.stderr).toContain(`${BASE}/assets/site.css`);

    writeFileSync(page, original, "utf8"); // restore for any later assertion
  }, 60_000);

  it("the popup preview loads nothing that is not shipped", () => {
    buildWithBase();
    const popup = join(out, "preview/popup.html");
    const html = readFileSync(popup, "utf8");

    for (const match of html.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
      const target = match[1] ?? "";
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) continue;
      const resolved = target.startsWith("/")
        ? join(out, target.slice(BASE.length))
        : join(out, "preview", target);
      expect(existsSync(resolved), `preview references missing file "${target}"`).toBe(true);
    }
  }, 60_000);
});
