# Development guide

## Prerequisites

- Node.js 20+ and npm
- Mozilla Firefox 109+ (for manual testing)

## Setup

```bash
npm install
```

## Commands

| Command | What it does |
|---|---|
| `npm run typecheck` | `tsc --noEmit` (strict mode) |
| `npm run lint` | ESLint over the whole repo |
| `npm run test` | Vitest unit tests (one-shot) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run build` | Bundle to `dist/` (esbuild) |
| `npm run build:watch` | Rebuild on change |
| `npm run validate` | `web-ext lint --source-dir=dist` |
| `npm run package` | Build + `web-ext build` → `artifacts/tabnest-*.zip` |
| `npm run clean` | Remove `dist/` |

## Architecture

```
manifest.json            Firefox MV3 manifest (source of truth)
_locales/en|bn/          Firefox i18n catalogs
src/
  core/
    browser.ts           Centralized `browser` API wrapper + types.
                         ALL browser access goes through here.
    storage.ts           Storage service + validation (settings,
                         sessions, previous-session backup).
    i18n.ts              Locale resolution + t() + data-i18n binding.
    theme.ts             Dark/light/system resolution + application.
    types.ts             Domain types (no browser globals).
    utils.ts             Pure helpers (ids, escaping, formatting).
    logger.ts            Single sanctioned console wrapper (quiet by
                         default; all other modules log through it).
  features/
    tabs.ts              Tab CRUD + snapshots + restore.
    search.ts            Title/URL filtering (pure).
    duplicates.ts        Duplicate grouping (pure).
    sessions.ts          Save/restore/delete/export/import sessions.
    closedTabs.ts        Recently closed via `sessions` API.
    badge.ts             Toolbar badge.
    shortcuts.ts         In-popup shortcut helpers.
  background/index.ts    Badge updates, commands, previous-session backup.
  popup/index.ts         Popup controller (render + events).
  popup/popup.html/css   Popup markup + premium theme styles.
  options/index.ts       Options page controller.
  options/options.html/css
tests/                   Vitest suites + in-memory browser mock.
scripts/build.mjs        esbuild bundler + static asset copier.
dist/                    Build output (git-ignored).
artifacts/               Packaged ZIPs (git-ignored, built on demand).
```

### Rules for contributors

1. **Firefox only.** Use the `browser` namespace; never `chrome`.
2. **Go through `src/core/browser.ts`.** No direct `globalThis.browser`
   access elsewhere, so the API surface stays auditable and testable.
3. **Validate everything** that comes from storage or file import
   (`validateSession`, `validateSettings`, `validateImportedSessions`).
4. **Persist before destroying.** Bulk close always saves first.
5. **No remote code, no tracking.** Bundled code only.
6. **Every feature gets tests** in `tests/` before it is considered done.
7. **Register listeners once** and remove them on unload (no leaks).

## Manual testing in Firefox

1. `npm run build`
2. `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…**
   → pick `dist/manifest.json`.
3. Exercise each feature from the README table and check the popup,
   badge, themes, both languages, and the options page.

## Release checklist

1. Bump `version` in `manifest.json` and `package.json`.
2. Update `CHANGELOG.md`.
3. `npm run typecheck && npm run lint && npm run test && npm run build && npm run validate`
4. `npm run package` → upload `artifacts/tabnest-*.zip` to AMO.
