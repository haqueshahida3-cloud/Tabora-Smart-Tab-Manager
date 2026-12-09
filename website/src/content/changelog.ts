/**
 * Release history. Mirrors the extension's own CHANGELOG.md — keep the two
 * in sync when a release ships.
 */

export interface Release {
  version: string;
  date: string;
  /** ISO date for <time datetime>. */
  iso: string;
  title: string;
  /** "stable" = released, "unreleased" = in development. */
  status: "stable" | "unreleased";
  highlights: string[];
  sections: Array<{ heading: string; items: string[] }>;
}

export const RELEASES: Release[] = [
  {
    version: "0.1.0",
    date: "9 December 2026",
    iso: "2026-12-09",
    title: "First release — core tab management",
    status: "stable",
    highlights: [
      "Every open tab in one searchable list",
      "Duplicate detection with one-click cleanup",
      "Named sessions with export and import",
      "Save all & close, with your tabs backed up first",
    ],
    sections: [
      {
        heading: "Added",
        items: [
          "Popup listing every open tab with live search by title and URL.",
          "Per-tab actions: open, close, pin or unpin, mute or unmute, duplicate, and move left or right.",
          "Duplicate detection with a banner and one-click cleanup that keeps a single copy of each URL.",
          "Named sessions: save, restore, delete, and export or import as validated JSON.",
          "Save all & close: the session is written to storage before any tab is closed.",
          "Recently closed tabs, restored through Firefox's sessions API.",
          "Automatic previous-session backup with one-click restore.",
          "Tab-count badge that can be turned off in settings.",
          "Dark, light and system themes, plus English and Bangla localisation.",
          "Options page with persisted settings.",
          "Keyboard commands (Alt+Shift+T / D / S / R) and in-popup shortcuts.",
        ],
      },
      {
        heading: "Privacy",
        items: [
          "Three permissions only: tabs, sessions and storage. No website access, no content scripts.",
          "No network requests, no analytics, no remote code.",
          "All data kept locally in Firefox's extension storage.",
        ],
      },
      {
        heading: "Notes",
        items: [
          "Firefox has no native previous-session API, so TabNest keeps its own backup.",
          "Save all & close keeps the active tab open so the window is never left empty.",
        ],
      },
    ],
  },
  {
    version: "0.2.0",
    date: "Planned",
    iso: "",
    title: "Groups, bookmarks and deeper session tools",
    status: "unreleased",
    highlights: [
      "Tab groups you can name, colour and collapse",
      "Bookmark saving from the popup",
      "Session editing and selective restore",
    ],
    sections: [],
  },
];

export const CURRENT_VERSION = "0.1.0";
