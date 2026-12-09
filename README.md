# TabNest — Smart Tab Manager for Firefox

TabNest is a professional, production-ready tab manager extension built **exclusively for Mozilla Firefox**. It helps you search, organize, deduplicate and save your open tabs — with a modern popup, dark/light/system themes, and English + Bangla localization.

> **Phase 1 (this release):** core tab management. Groups, tab suspension, reading list, notes, reminders, focus mode, dashboard and side panel arrive in later phases (see [Roadmap](#roadmap)).

## Features (Phase 1)

- **All open tabs** in a fast, keyboard-navigable popup list
- **Search** tabs by title and URL (`Ctrl+K` to focus)
- **Per-tab actions:** go to, close, pin/unpin, mute/unmute, duplicate, move left/right
- **Duplicate detection:** banner shows how many duplicate tabs exist; close them in one click (keeps one copy of each URL)
- **Named sessions:** save the current tabs, restore them later, delete them, export/import as JSON
- **Save all & close:** persists a session *before* closing any tab (with confirmation), so nothing is ever lost
- **Recently closed tabs:** list and restore via the Firefox `sessions` API
- **Restore previous session:** an automatic backup of your tabs is kept so you can restore them on demand
- **Tab count badge** on the toolbar button (toggleable in Settings)
- **Themes:** Dark, Light and System (follows your OS)
- **Languages:** English and Bangla (`_locales`), with an in-app override
- **Keyboard shortcuts** (global commands + in-popup navigation)
- **Accessible & responsive:** ARIA labels, visible focus, reduced-motion support

## Requirements

- Mozilla Firefox **109 or newer** (desktop)
- No other browsers are supported (Chrome, Edge, Opera, Safari are out of scope by design)

## Install (development build)

1. Build the extension:
   ```bash
   npm install
   npm run build
   ```
2. In Firefox, open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** → select `dist/manifest.json`.
3. Click the TabNest toolbar button to open the popup.

To create the submission-ready package:

```bash
npm run package   # → artifacts/tabnest-0.1.0.zip
```

## Usage

| Action | How |
|---|---|
| Open TabNest | Click the toolbar button, or press `Alt+Shift+T` |
| Search tabs | Type in the search box, or press `Ctrl+K` |
| Navigate the list | `↑` / `↓`, then `Enter` to go to a tab |
| Close focused tab | `Ctrl+W` |
| Close duplicates | Banner button, or `Alt+Shift+D` |
| Save a session | Type a name → **Save session**, or `Alt+Shift+S` |
| Restore last closed tab | **Recently closed** list, or `Alt+Shift+R` |
| Save all & close | **Save all & close** (asks first, saves first) |
| Settings | Gear icon → theme, language, badge, bulk-close confirmation |

## Permissions (minimal)

| Permission | Why |
|---|---|
| `tabs` | List, activate, close, pin, mute, duplicate and move tabs (tab titles/URLs) |
| `sessions` | List and restore recently closed tabs |
| `storage` | Save sessions, settings and the previous-session backup locally |

No host permissions, no tracking, no analytics, no remote code. All data stays in `browser.storage.local`. See [PRIVACY.md](PRIVACY.md).

## Development

```bash
npm run typecheck   # TypeScript strict check
npm run lint        # ESLint
npm run test        # Vitest tests (71 tests, 14 files)
npm run build       # Build to dist/
npm run validate    # web-ext lint (Mozilla's validator)
npm run package     # Build + ZIP for AMO
```

See [DEVELOPMENT.md](DEVELOPMENT.md) for architecture and [TESTING.md](TESTING.md) for test details and actual results.

## Mozilla Add-ons (AMO) submission

1. Run `npm run package` to produce `artifacts/tabnest-0.1.0.zip`.
2. Go to [addons.mozilla.org/developers](https://addons.mozilla.org/developers) → **Submit Add-on** → upload the ZIP.
3. Fill in the listing: name **TabNest**, category *Productivity*, and the permissions justifications from [PRIVACY.md](PRIVACY.md).
4. Declare **no data collection** (TabNest collects nothing) and submit for review.
5. AMO approval is granted by Mozilla after review — this repository does not claim approval before that happens.

## Roadmap

- **Phase 1 — Core tab management** ✅ (this release)
- **Phase 2 — Groups, bookmarks, sessions and advanced organization**
- **Phase 3 — Tab suspension, reading list, notes, reminders and focus mode**
- **Phase 4 — Dashboard, side panel, advanced settings and remaining features**

Each phase starts only after explicit approval. See [CHANGELOG.md](CHANGELOG.md).

## License

MIT — see [LICENSE](LICENSE).
