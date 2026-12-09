/**
 * Minimal Node module loader hooks so the build can `import()` the
 * TypeScript page modules directly — no separate compile step.
 *
 * Two hooks:
 *   resolve — lets TypeScript-style `./foo.js` specifiers find `./foo.ts`,
 *             which is how the sources import each other
 *   load    — hands `.ts` files to esbuild's transform (already a dev dep)
 */

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

let esbuild = null;

async function transform(source, url) {
  if (!esbuild) esbuild = await import("esbuild");
  const result = await esbuild.transform(source, {
    loader: "ts",
    format: "esm",
    target: "node20",
    sourcefile: fileURLToPath(url),
  });
  return result.code;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.endsWith(".js") && (specifier.startsWith(".") || specifier.startsWith("file:"))) {
    const url = new URL(specifier, context.parentURL);
    const tsUrl = new URL(url.href.replace(/\.js$/, ".ts"));
    if (existsSync(fileURLToPath(tsUrl)) && !existsSync(fileURLToPath(url))) {
      return { url: tsUrl.href, shortCircuit: true, format: "module" };
    }
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (!url.endsWith(".ts")) return nextLoad(url, context);

  const source = readFileSync(fileURLToPath(url), "utf8");
  const code = await transform(source, url);
  return { format: "module", source: code, shortCircuit: true };
}

export { pathToFileURL };
