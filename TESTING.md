# Testing

## Strategy

- **Unit tests (Vitest, Node):** every feature module is tested against
  an in-memory mock of the Firefox `browser` API (`tests/helpers/
  mockBrowser.ts`). No network, no real Firefox needed.
- **Static checks:** `tsc --noEmit` (strict) and ESLint must pass.
- **Extension validation:** `web-ext lint` (Mozilla's validator) must
  report **0 errors**.
- **Manual Firefox testing:** load `dist/manifest.json` via
  `about:debugging` and exercise every feature. (Not performed in the
  CI/sandbox environment — no Firefox binary available. This is a known
  limitation; see below.)

## How to run

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run validate
```

## Test coverage by feature

| Area | Test file | What is covered |
|---|---|---|
| Search | `tests/search.test.ts` | Normalization, title/URL match, Bangla, empty query |
| Duplicates | `tests/duplicates.test.ts` | Grouping, extra-copy counting, ids to close, restricted pages |
| Tabs | `tests/tabs.test.ts` | List, activate, close, pin, mute, duplicate, move, snapshots, restore, restricted-page refusal |
| Sessions | `tests/sessions.test.ts` | Save, restore, delete, save-all-and-close, export/import, invalid import rejection |
| Storage | `tests/storage.test.ts` | Settings/session validation, import validation, round-trips |
| Closed tabs | `tests/closedTabs.test.ts` | Listing order, restore by id, restore most recent |
| Badge | `tests/badge.test.ts` | Show/clear tab count |
| i18n | `tests/i18n.test.ts` | Locale resolution, EN/BN translation, placeholder substitution |
| Theme | `tests/theme.test.ts` | Dark/light/system resolution |
| Shortcuts | `tests/shortcuts.test.ts` | Focus-search and close-focused detection |
| Browser wrapper | `tests/browser.test.ts` | Injection, restricted-URL detection |
| HTML escaping | `tests/utils.test.ts` | XSS-safe escaping of titles/URLs injected into `innerHTML` |
| Popup UI (DOM) | `tests/ui.smoke.test.ts` | Real popup HTML loaded in jsdom: rendering, element ids, live search, close button, duplicates cleanup, hostile-title escaping |
| Options UI (DOM) | `tests/ui.smoke.test.ts` | Real options HTML: loads settings, persists changes to storage |
| Background script | `tests/background.test.ts` | Startup, badge, previous-session backup, exactly one listener per event, all commands, unknown command safety |

## Actual results (Phase 1, 2026-12-09)

Recorded from real runs in the development environment:

| Check | Command | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | ✅ Pass (no errors) |
| Lint | `npm run lint` | ✅ Pass (**0 errors, 0 warnings**) |
| Tests | `npm run test` | ✅ **71/71 passed** across 14 files |
| Build | `npm run build` | ✅ Pass (`dist/` produced) |
| Manifest validation | `npm run validate` (`web-ext lint`) | ✅ **0 errors, 0 notices, 4 warnings** |
| Package | `npm run package` | ✅ `artifacts/tabnest-0.1.0.zip` (45 KB, 22 files, no source maps) |

### Automated vs manual coverage

Automated tests load the **real shipped HTML** and run the **real
controllers** in jsdom, plus the real background script — so widget
wiring, element ids, escaping and listener registration are verified.
What automated tests still cannot cover: actual Firefox chrome UI
rendering, the native `sessions`/`tabs` implementation and the AMO
review process. Those require the manual checklist in DEVELOPMENT.md.

### Static analysis scope

`npm run lint` covers `src/`, `tests/` and `scripts/`. All `console`
access is confined to `src/core/logger.ts`, which is the one module
allowed to use it (enforced by an ESLint override); informational traces
are gated behind a compile-time constant so release builds stay quiet.

### Validation warnings (accepted, documented)

1. `MISSING_DATA_COLLECTION_PERMISSIONS` — TabNest collects no data.
   The `data_collection_permissions` key requires Firefox 140+ while
   TabNest targets 109+, so it is omitted; the declaration is made in
   the AMO submission form instead.
2. `UNSAFE_VAR_ASSIGNMENT` (×3) — the popup renders tab/session rows
   with `innerHTML`, but every dynamic value (titles, URLs, names) is
   passed through `escapeHtml()` first, so no unsanitized HTML reaches
   the DOM. This is a generic linter heuristic, not a vulnerability.

### Known limitations

- **Manual Firefox GUI testing was not performed** in the build
  environment (no Firefox binary available). Automated tests,
  typecheck, lint and `web-ext lint` were all run and passed. Manual
  verification steps are listed in DEVELOPMENT.md and should be run
  before AMO submission.
- AMO approval is pending Mozilla review; no approval is claimed here.
