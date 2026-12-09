# Changelog

All notable changes to TabNest are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] — 2026-12-09

### Phase 1: Core tab management

#### Added

- Firefox-only Manifest V3 extension (`browser_specific_settings.gecko`,
  `strict_min_version` 109) with TypeScript strict mode and a modular
  architecture (`src/core`, `src/features`, `src/background`,
  `src/popup`, `src/options`).
- Modern popup UI: all open tabs, live search by title/URL, per-tab
  actions (activate, close, pin/unpin, mute/unmute, duplicate, move
  left/right), duplicate banner with one-click cleanup.
- Named sessions: save, restore, delete, export/import JSON (fully
  validated), plus "Save all & close" which persists before closing.
- Recently closed tabs via `browser.sessions`, and an automatic
  previous-session backup with one-click restore.
- Tab-count badge, Dark/Light/System themes, English + Bangla
  localization via `_locales` with an in-app language override.
- Global keyboard commands (`Alt+Shift+T/D/S/R`) and in-popup shortcuts
  (`Ctrl+K`, arrows, `Enter`, `Ctrl+W`, `Esc`).
- Options page with real settings (theme, language, badge, bulk-close
  confirmation) — no placeholder controls.
- 71 automated tests (Vitest, 14 files): unit tests for search,
  duplicates, tabs, sessions, storage validation, closed tabs, badge,
  i18n, theme, shortcuts, the browser wrapper and HTML escaping, plus
  DOM smoke tests that load the real popup/options HTML in jsdom and a
  background-script suite that proves startup, listener registration
  (exactly one per event, no leaks) and command handling work.
- Documentation: README, DEVELOPMENT, TESTING, PRIVACY, CHANGELOG.
- AMO-ready ZIP packaging via `web-ext` (`npm run package`).

#### Security / privacy

- Minimal permissions (`tabs`, `sessions`, `storage`); no host
  permissions, no tracking, no analytics, no remote code.
- All user data stored locally in `browser.storage.local`.
- Tab titles, URLs and session names are HTML-escaped before rendering,
  so hostile page titles cannot inject markup into the popup.
- Restricted pages (`about:`, `view-source:`, etc.) are refused safely;
  imported session data is validated before it touches storage.

### Known limitations (Phase 1)

- Session names, tab titles and URLs are HTML-escaped before rendering
  (covered by regression tests, including a hostile-title case).
- Firefox does not expose a native "restore previous session" API, so
  TabNest keeps its own automatic backup and restores from that.
- "Save all & close" keeps the active tab open so the window is never
  left empty.
- Manual testing in a real Firefox GUI was not performed in the build
  environment (no Firefox binary available); automated tests and
  `web-ext lint` validation were run and passed. See TESTING.md.

## [Unreleased]

- Phase 2 (planned, requires approval): groups, bookmarks, advanced
  session organization.
