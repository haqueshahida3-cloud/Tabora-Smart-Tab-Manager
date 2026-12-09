/**
 * Centralized storage service.
 *
 * All user data lives in `browser.storage.local` (never synced, never
 * remote). Every read is validated and every write is a full-object
 * replacement so a failed write can never leave half-saved state behind.
 */

import { getBrowser } from "./browser.js";
import {
  DEFAULT_SETTINGS,
  type SavedSession,
  type TabNestSettings,
} from "./types.js";
import { generateId } from "./utils.js";

export const STORAGE_KEYS = {
  settings: "tabnest:settings",
  sessions: "tabnest:sessions",
  previousSession: "tabnest:previousSession",
} as const;

const MAX_SESSION_NAME_LENGTH = 120;
const MAX_SESSION_TABS = 2000;
const MAX_URL_LENGTH = 8192;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function validateSettings(raw: unknown): TabNestSettings {
  if (!isRecord(raw)) return { ...DEFAULT_SETTINGS };
  const theme =
    raw.theme === "dark" || raw.theme === "light" || raw.theme === "system"
      ? raw.theme
      : DEFAULT_SETTINGS.theme;
  const locale =
    raw.locale === "en" || raw.locale === "bn" || raw.locale === "system"
      ? raw.locale
      : DEFAULT_SETTINGS.locale;
  return {
    theme,
    locale,
    showBadge: typeof raw.showBadge === "boolean" ? raw.showBadge : DEFAULT_SETTINGS.showBadge,
    confirmBulkClose:
      typeof raw.confirmBulkClose === "boolean"
        ? raw.confirmBulkClose
        : DEFAULT_SETTINGS.confirmBulkClose,
  };
}

export function validateSession(raw: unknown): SavedSession | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || raw.id.length === 0) return null;
  if (typeof raw.name !== "string" || raw.name.trim().length === 0) return null;
  if (typeof raw.createdAt !== "number" || !Number.isFinite(raw.createdAt)) return null;
  if (typeof raw.updatedAt !== "number" || !Number.isFinite(raw.updatedAt)) return null;
  if (!Array.isArray(raw.tabs)) return null;
  if (raw.tabs.length > MAX_SESSION_TABS) return null;

  const tabs: SavedSession["tabs"] = [];
  for (const entry of raw.tabs) {
    if (!isRecord(entry)) return null;
    if (typeof entry.url !== "string" || entry.url.length === 0) return null;
    if (entry.url.length > MAX_URL_LENGTH) return null;
    if (typeof entry.title !== "string") return null;
    tabs.push({
      url: entry.url,
      title: entry.title.slice(0, 512),
      favIconUrl: typeof entry.favIconUrl === "string" ? entry.favIconUrl : undefined,
      pinned: entry.pinned === true,
      muted: entry.muted === true,
    });
  }

  return {
    id: raw.id,
    name: raw.name.trim().slice(0, MAX_SESSION_NAME_LENGTH),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    tabs,
  };
}

export function validateSessions(raw: unknown): SavedSession[] {
  if (!Array.isArray(raw)) return [];
  const sessions: SavedSession[] = [];
  for (const entry of raw) {
    const session = validateSession(entry);
    if (session) sessions.push(session);
  }
  return sessions;
}

/**
 * Validate data imported from a JSON file (export format).
 * Accepts either a bare array of sessions or `{ sessions: [...] }`.
 */
export function validateImportedSessions(raw: unknown): {
  valid: boolean;
  sessions: SavedSession[];
  errors: string[];
} {
  const errors: string[] = [];
  let candidate: unknown = raw;
  if (isRecord(raw) && Array.isArray(raw.sessions)) {
    candidate = raw.sessions;
  }
  if (!Array.isArray(candidate)) {
    return { valid: false, sessions: [], errors: ["Root value must be an array of sessions."] };
  }
  const sessions: SavedSession[] = [];
  candidate.forEach((entry, index) => {
    const session = validateSession(entry);
    if (session) {
      sessions.push(session);
    } else {
      errors.push(`Session at index ${index} is invalid.`);
    }
  });
  return { valid: errors.length === 0 && sessions.length > 0, sessions, errors };
}

export async function loadSettings(): Promise<TabNestSettings> {
  const browser = getBrowser();
  const stored = await browser.storage.local.get(STORAGE_KEYS.settings);
  return validateSettings(stored[STORAGE_KEYS.settings]);
}

export async function saveSettings(settings: TabNestSettings): Promise<TabNestSettings> {
  const browser = getBrowser();
  const validated = validateSettings(settings);
  await browser.storage.local.set({ [STORAGE_KEYS.settings]: validated });
  return validated;
}

export async function loadSessions(): Promise<SavedSession[]> {
  const browser = getBrowser();
  const stored = await browser.storage.local.get(STORAGE_KEYS.sessions);
  return validateSessions(stored[STORAGE_KEYS.sessions]);
}

export async function persistSessions(sessions: SavedSession[]): Promise<void> {
  const browser = getBrowser();
  const validated = validateSessions(sessions);
  await browser.storage.local.set({ [STORAGE_KEYS.sessions]: validated });
}

export function createSession(name: string, tabs: SavedSession["tabs"]): SavedSession {
  const now = Date.now();
  return {
    id: generateId("session"),
    name: name.trim().slice(0, MAX_SESSION_NAME_LENGTH) || "Untitled session",
    createdAt: now,
    updatedAt: now,
    tabs: tabs.map((tab) => ({
      url: tab.url,
      title: tab.title.slice(0, 512),
      favIconUrl: tab.favIconUrl,
      pinned: tab.pinned === true,
      muted: tab.muted === true,
    })),
  };
}

export async function loadPreviousSession(): Promise<SavedSession | null> {
  const browser = getBrowser();
  const stored = await browser.storage.local.get(STORAGE_KEYS.previousSession);
  const raw = stored[STORAGE_KEYS.previousSession];
  if (raw === undefined || raw === null) return null;
  return validateSession(raw);
}

export async function savePreviousSession(session: SavedSession): Promise<void> {
  const browser = getBrowser();
  const validated = validateSession(session);
  if (!validated) return;
  await browser.storage.local.set({ [STORAGE_KEYS.previousSession]: validated });
}
