import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const index = join(root, "dist", "index.html");

/**
 * These suites assert against the built HTML in dist/, so the folder has to
 * exist before they run.
 *
 * The rule here is strict: **never rebuild over a dist/ that is already
 * correct**. An earlier version of this file deleted SITE_ORIGIN and rebuilt
 * unconditionally, which silently replaced the deployment build with a
 * root-deployed one; `npm run test` ran after `npm run build` in CI, so the
 * artifact uploaded to GitHub Pages pointed its assets at `/assets/...` instead
 * of `/<repo>/assets/...` and the live site rendered unstyled. Tests passed the
 * whole time because they only ever saw the root build they had just made.
 *
 * So: build only when dist/ is missing or does not match the configuration this
 * process was given. When the caller already produced the right output, this is
 * a no-op and the artifact is left exactly as built.
 */
export default function setup(): void {
  // The sub-path suite builds into its own directory and leaves dist/ alone.
  if (process.env.BUILD_OUT_DIR) return;

  const origin = process.env.SITE_ORIGIN?.trim();
  const base = (() => {
    if (!origin) return "";
    try {
      const path = new URL(origin).pathname.replace(/\/$/, "");
      return path === "/" ? "" : path;
    } catch {
      return "";
    }
  })();

  const expected = `${base}/assets/site.css`;

  if (existsSync(index) && readFileSync(index, "utf8").includes(`"${expected}"`)) {
    return; // dist/ already matches the requested deployment
  }

  execFileSync(process.execPath, [join(root, "scripts/build.mjs")], {
    stdio: "inherit",
    cwd: root,
    env: { ...process.env },
  });
}
