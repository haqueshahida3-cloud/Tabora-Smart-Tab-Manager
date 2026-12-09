# Privacy Policy — TabNest

**Last updated:** 2026-12-09
**Extension:** TabNest — Smart Tab Manager for Firefox
**Version:** 0.1.0

## Summary

TabNest does **not** collect, transmit, sell, or share any data.

Everything TabNest knows about your tabs is stored **locally on your own
computer** using Firefox's built-in `browser.storage.local` API. Nothing
leaves your device.

## What TabNest accesses, and why

| Data | Why it is accessed | Where it goes |
|---|---|---|
| Open tab titles and URLs (`tabs`) | Show the tab list, search, and detect duplicate tabs | Stays in memory; never sent anywhere |
| Recently closed tabs (`sessions`) | Let you restore a closed tab | Stays in memory; never sent anywhere |
| Saved sessions and settings (`storage`) | Remember your named sessions, theme, language and preferences | Stored only in your local Firefox profile |

TabNest does **not** read page contents, form fields, passwords,
history, downloads, or bookmarks.

## What TabNest does NOT do

- ❌ No analytics or telemetry
- ❌ No tracking pixels, cookies, or fingerprinting
- ❌ No advertising or third-party SDKs
- ❌ No remote code, remote scripts, or dynamic `eval` of downloaded code
- ❌ No network requests to any server, ever
- ❌ No data sharing with the developer or any third party
- ❌ No account, sign-in, or cloud sync

## Data storage and deletion

- All data is stored locally under the keys `tabnest:settings`,
  `tabnest:sessions`, and `tabnest:previousSession` in
  `browser.storage.local`.
- You can delete all stored data at any time by:
  - removing saved sessions in the popup, or
  - removing the extension in `about:addons` (which clears its storage),
    or
  - using "Clear Data" for the extension in Firefox.

## Permissions justification (for Mozilla Add-ons review)

| Permission | Justification |
|---|---|
| `tabs` | Core function: list open tabs, read their title/URL, and activate, close, pin, mute, duplicate or move them. Requested only for these user-facing actions. |
| `sessions` | Core function: read the list of recently closed tabs and restore a user-selected one. |
| `storage` | Core function: persist the user's saved sessions, settings and an automatic previous-session backup locally. |
| Global keyboard commands | Optional shortcuts to open the popup, close duplicates, save a session, and restore the last closed tab. |

TabNest requests **no host permissions** and **no content scripts**, so
it cannot read or modify the content of any website.

## Children's privacy

TabNest does not collect any data from anyone, including children.

## Changes to this policy

If a future version changes how data is handled, this document will be
updated and the change noted in `CHANGELOG.md` before release.

## Contact

Questions about privacy: open an issue at
<https://github.com/haqueshahida3-cloud/Tabora-Smart-Tab-Manager/issues>.
