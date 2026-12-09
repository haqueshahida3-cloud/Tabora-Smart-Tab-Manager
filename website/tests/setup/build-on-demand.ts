import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * These suites assert against built HTML, so the build must run with a
 * *known* configuration rather than whatever happened to be left in dist/.
 *
 * SITE_ORIGIN is cleared so tests always see the root-deployed output;
 * base-path handling for project sites is covered by unit tests in
 * claims.test.ts, and the sub-path build is exercised by the deploy job.
 */
export default function setup(): void {
  const env = { ...process.env };
  delete env.SITE_ORIGIN;

  execFileSync(process.execPath, [join(root, "scripts/build.mjs")], {
    stdio: "inherit",
    cwd: root,
    env,
  });
}
