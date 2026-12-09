# TabNest website

The official website for TabNest — a static site with **no runtime dependencies**.

- **Source:** plain TypeScript modules that render HTML strings; a small esbuild-bundled CSS/JS layer.
- **Output:** pre-rendered HTML, one real file per route (`dist/`), so every page is indexable and works without JavaScript.
- **Zero third-party requests:** no fonts, CDNs, analytics or trackers.

## Quick start

```bash
cd website
npm install
npm run build      # → dist/
npm run serve      # → http://localhost:4173
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run build` | Render all pages, bundle CSS/JS, emit sitemap, robots, 404, and audit every internal link |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint |
| `npm run test` | Vitest: page structure, accessibility, client behaviour, **claim verification** and sub-path deploys |
| `npm run verify` | **Checks the finished `dist/`** — every internal URL, asset, metadata tag, sitemap and robots entry must match `SITE_ORIGIN`. Run this immediately before deploying. |
| `npm run build:pages` | `build --deploy` then `verify`; what CI builds |
| `npm run serve` | Serve `dist/` with directory-index + 404 behaviour |
| `npm run check` | typecheck → lint → build → test → **verify** |

### Why `verify` exists

`dist/` is what gets deployed, and a build can be correct while the folder that
is uploaded is not. That happened: `npm run test` ran after `npm run build` in
CI, and the test setup rebuilt `dist/` without `SITE_ORIGIN`. Build green, tests
green, and GitHub Pages served the site unstyled because every asset pointed at
`/assets/...` while the site lived at `/<repo>/`. The embedded popup preview
404'd for the same reason.

Two rules keep it from recurring:

1. `tests/setup/build-on-demand.ts` **never rebuilds a `dist/` that already
   matches** the requested origin — so a test run cannot replace a deployable
   artifact with a different one.
2. `scripts/verify-dist.mjs` inspects the finished folder as the last gate
   before upload, and the deploy job re-checks the **live site** after
   publishing: it fetches the CSS, JS, icons and popup preview and asserts each
   returns 200 and that the served HTML references the stylesheet under the base
   path, not at the domain root.

## Architecture

```
src/
  lib/
    site.ts        Site identity, navigation, footer links, absolute URLs
    html.ts        Tiny escaping-by-default HTML builder
  components/
    layout.ts      <head>, header, footer, page shell
    icons.ts       Inline SVG icon set
    sections.ts    Shared section blocks (hero, features, CTA)
  pages/           One module per route, each exporting render()
  content/         FAQ, changelog and roadmap data (typed)
  styles/site.css  Design tokens + components, dark & light
  client/main.ts   Progressive enhancements (theme, nav, FAQ search, form)
public/            Static assets: icons, OG image, manifest, popup preview
scripts/
  build.mjs        Render + bundle + sitemap + link audit
  ts-loader.mjs    Node loader hook so build can import .ts directly
  make-assets.py   Generates favicons, app icons and the OG image
  serve.mjs        Local preview server
tests/             Vitest suites
```

### How content safety works

`html` is a tagged template that **escapes every interpolated value** unless it is
explicitly wrapped in `raw()`. User-visible strings (FAQ text, tab names, changelog
entries) are therefore escaped by default, and only hand-written markup is trusted.

### Why the privacy policy can be trusted

`tests/claims.test.ts` reads the **extension's** `src/` and `manifest.json` and fails
if the website's claims stop being true — for example if a `fetch(` call appears in the
extension, if a fourth permission is added, or if storage moves away from
`storage.local`. The policy is therefore tested against the code, not just written
once and forgotten.

## Deployment

### Cloudflare Pages (recommended)

1. Push the repository to GitHub.
2. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository and configure:
   - **Root directory:** `website`
   - **Build command:** `npm install && npm run build:deploy`
   - **Build output directory:** `dist`
   - **Environment variable:** `SITE_ORIGIN` = `https://<your-project>.pages.dev`
     (or your custom domain) so canonical URLs, Open Graph tags and `sitemap.xml`
     use the real address.
4. Deploy. Add a custom domain under **Custom domains** if you have one.

`build:deploy` passes `SITE_ORIGIN` through and writes `_headers` so the site is
served with sensible caching and security headers.

### GitHub Pages

A workflow is included at `.github/workflows/website.yml`.

**One-time setup (repository admin) — required before the first deploy:**

1. **Settings → Pages → Build and deployment → Source:** *GitHub Actions*.

This step cannot be automated. Creating a Pages site is a repository-administration
operation, and the Actions `GITHUB_TOKEN` can never perform it — no `permissions:`
entry grants it, and `actions/configure-pages` with `enablement: true` only works with
a personal access token. Until Pages is enabled, the deploy job fails with
`Failed to create deployment (status: 404)`.

The workflow checks this up front and reports it as a plain instruction rather than a
bare 404, so a failure at that step means "Pages is not enabled yet", not "the build
is broken".

After that:

2. Push to `main` (touching `website/**`) — the workflow builds and publishes `dist/`.
3. Leave `SITE_ORIGIN` unset and the workflow derives
   `https://<owner>.github.io/<repo>` automatically. Set the repository variable
   `SITE_ORIGIN` (Settings → Secrets and variables → Actions → Variables) only to
   override it, e.g. for a custom domain or a user/organisation site.

#### Sub-path deployments

A project site is served from `https://<owner>.github.io/<repo>/`, not from the domain
root. `SITE_ORIGIN` therefore carries that path, and the build derives a base path from
it: internal links, assets, the webmanifest, canonical URLs, Open Graph tags and
`sitemap.xml` all include it. A user/organisation site (`https://<owner>.github.io`)
has a root path, so no prefix is applied and nothing changes.

`tests/subpath.test.ts` builds the site with a project-site origin and asserts that
every emitted link stays inside the base path and resolves on disk, so this cannot
silently regress.

Because all output is plain files with directory indexes (`/faq/index.html`), the site
works on GitHub Pages without any rewrite rules. `.nojekyll` is emitted for branch-based
Pages and other static hosts; the Actions-based deploy publishes through the Pages API,
which does not run Jekyll, and the Pages artifact uploader strips dotfiles by default —
so the marker is not required there.

### Any static host

Upload the contents of `website/dist/` — no server-side runtime is required.

## Local preview of the extension UI

`public/preview/` contains a copy of the extension's real popup markup and stylesheet,
driven by `preview/demo.js` with fixed demo tabs. It is a **preview**: no browser APIs
are called, and every button shows a message saying it only works inside the extension.
It exists so visitors can see the real interface without a screenshot; keep its row
markup in sync with `src/popup/index.ts` when the popup changes.
