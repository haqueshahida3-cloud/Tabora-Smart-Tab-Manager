/**
 * TabNest build script (Firefox extension).
 *
 * Bundles TypeScript entries with esbuild into `dist/` and copies static
 * assets (manifest, locales, icons, HTML/CSS). No remote code, no
 * external requests — the output is a self-contained extension folder.
 *
 * Usage:
 *   node scripts/build.mjs            # production build (no source maps)
 *   node scripts/build.mjs --watch    # rebuild on change
 *   node scripts/build.mjs --sourcemap# include source maps for debugging
 */

import * as esbuild from "esbuild";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const watch = process.argv.includes("--watch");
// Source maps are useful while developing but are not shipped to AMO.
const sourcemap = process.argv.includes("--sourcemap");

const entries = [
  { entry: "src/background/index.ts", outfile: "background/background.js" },
  { entry: "src/popup/index.ts", outfile: "popup/popup.js" },
  { entry: "src/options/index.ts", outfile: "options/options.js" },
];

function copyStatic() {
  cpSync(join(root, "manifest.json"), join(dist, "manifest.json"));
  cpSync(join(root, "_locales"), join(dist, "_locales"), { recursive: true });
  cpSync(join(root, "icons"), join(dist, "icons"), { recursive: true });
  cpSync(join(root, "src/popup/popup.html"), join(dist, "popup/popup.html"));
  cpSync(join(root, "src/popup/popup.css"), join(dist, "popup/popup.css"));
  cpSync(join(root, "src/options/options.html"), join(dist, "options/options.html"));
  cpSync(join(root, "src/options/options.css"), join(dist, "options/options.css"));
}

async function build() {
  if (existsSync(dist)) rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist, { recursive: true });

  const contexts = [];
  for (const { entry, outfile } of entries) {
    const context = await esbuild.context({
      entryPoints: [join(root, entry)],
      outfile: join(dist, outfile),
      bundle: true,
      format: "esm",
      platform: "browser",
      target: ["firefox109"],
      minify: false,
      sourcemap,
      logLevel: "info",
      legalComments: "none",
    });
    contexts.push(context);
  }

  if (watch) {
    for (const context of contexts) await context.watch();
    copyStatic();
    console.log("[build] watching for changes…");
    // Re-copy static assets when they change.
    const { watch: fsWatch } = await import("node:fs");
    for (const file of [
      "manifest.json",
      "src/popup/popup.html",
      "src/popup/popup.css",
      "src/options/options.html",
      "src/options/options.css",
    ]) {
      fsWatch(join(root, file), () => copyStatic());
    }
    fsWatch(join(root, "_locales"), { recursive: true }, () => copyStatic());
    return;
  }

  for (const context of contexts) {
    await context.rebuild();
    await context.dispose();
  }
  copyStatic();
  console.log("[build] done → dist/");
}

build().catch((error) => {
  console.error("[build] failed", error);
  process.exit(1);
});
