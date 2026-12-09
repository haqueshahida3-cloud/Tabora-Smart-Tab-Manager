import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const dist = join(root, "dist");

/**
 * These suites assert against built HTML. Build it on demand so a clean
 * checkout can run `npm test` without a preceding manual build.
 */
export default function setup(): void {
  if (!existsSync(join(dist, "index.html"))) {
    execFileSync(process.execPath, [join(root, "scripts/build.mjs")], {
      stdio: "inherit",
      cwd: root,
    });
  }
}
