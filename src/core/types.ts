/**
 * Shared domain types for TabNest (Phase 1).
 * Kept free of any browser globals so they can be unit-tested in Node.
 */

export type ThemePreference = "dark" | "light" | "system";
export type LocalePreference = "en" | "bn" | "system";

export interface TabNestSettings {
  theme: ThemePreference;
  locale: LocalePreference;
  showBadge: boolean;
  confirmBulkClose: boolean;
}

export const DEFAULT_SETTINGS: TabNestSettings = {
  theme: "system",
  locale: "system",
  showBadge: true,
  confirmBulkClose: true,
};

/** Minimal snapshot of a tab, safe to persist in storage. */
export interface TabSnapshot {
  url: string;
  title: string;
  favIconUrl?: string;
  pinned: boolean;
  muted: boolean;
}

export interface SavedSession {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  tabs: TabSnapshot[];
}

/** Shape of a tab as returned by the Firefox `tabs` API (subset we use). */
export interface TabInfo {
  id: number;
  windowId: number;
  index: number;
  title: string;
  url: string;
  favIconUrl?: string;
  pinned: boolean;
  audible: boolean;
  mutedInfo?: { muted: boolean };
  active: boolean;
  discarded?: boolean;
}

/** Shape returned by `sessions.getRecentlyClosed` (subset we use). */
export interface ClosedTabInfo {
  tab: {
    id: number;
    title: string;
    url: string;
    favIconUrl?: string;
  };
  lastModified: number;
}

export interface RecentlyClosedTab {
  id: number;
  title: string;
  url: string;
  favIconUrl?: string;
  lastModified: number;
}

export type TabAction =
  | "close"
  | "pin"
  | "unpin"
  | "mute"
  | "unmute"
  | "duplicate"
  | "moveLeft"
  | "moveRight"
  | "activate";

export interface DuplicateGroup {
  url: string;
  tabs: TabInfo[];
}

/** Result of validating imported sessions data. */
export interface ImportValidationResult {
  valid: boolean;
  sessions: SavedSession[];
  errors: string[];
}
