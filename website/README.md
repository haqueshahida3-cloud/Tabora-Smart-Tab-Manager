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
| `npm run test` | Vitest: page structure, accessibility, client behaviour, and **claim verification** |
| `npm run serve` | Serve `dist/` with directory-index + 404 behaviour |
| `npm run check` | typecheck → lint → test → build |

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

A workflow is included at `.github/workflows/website.yml`. To enable it:

1. **Settings → Pages → Build and deployment → Source:** *GitHub Actions*.
2. Push to `main` — the workflow builds `website/` and publishes `dist/`.
3. Set the repository variable `SITE_ORIGIN` (Settings → Secrets and variables →
   Actions → Variables) to `https://<user>.github.io/<repo>` so absolute URLs are correct.

Because all output is plain files with directory indexes (`/faq/index.html`), the site
works on GitHub Pages without any rewrite rules. `.nojekyll` is emitted automatically.

### Any static host

Upload the contents of `website/dist/` — no server-side runtime is required.

## Local preview of the extension UI

`public/preview/` contains a copy of the extension's real popup markup and stylesheet,
driven by `preview/demo.js` with fixed demo tabs. It is a **preview**: no browser APIs
are called, and every button shows a message saying it only works inside the extension.
It exists so visitors can see the real interface without a screenshot; keep its row
markup in sync with `src/popup/index.ts` when the popup changes.
