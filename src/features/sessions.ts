/**
 * Named sessions: save / restore / delete / export / import.
 *
 * Safety rules:
 * - Saving snapshots tabs first, then writes — a failed snapshot never
 *   overwrites existing sessions.
 * - "Save all & close" persists the session BEFORE closing any tab.
 * - Imported data is fully validated before it touches storage.
 */

import {
  createSession,
  loadSessions,
  persistSessions,
  validateImportedSessions,
} from "../core/storage.js";
import type { SavedSession, TabSnapshot } from "../core/types.js";
import { listTabs, restoreSnapshots, snapshotTabs, closeTabs } from "./tabs.js";

export async function saveCurrentSession(name: string): Promise<SavedSession> {
  const tabs = await listTabs();
  const snapshots = snapshotTabs(tabs);
  const sessions = await loadSessions();
  const session = createSession(name, snapshots);
  await persistSessions([...sessions, session]);
  return session;
}

export async function listSavedSessions(): Promise<SavedSession[]> {
  const sessions = await loadSessions();
  return [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function restoreSession(sessionId: string): Promise<number> {
  const sessions = await loadSessions();
  const session = sessions.find((entry) => entry.id === sessionId);
  if (!session) throw new Error(`Session not found: ${sessionId}`);
  return restoreSnapshots(session.tabs);
}

export async function deleteSession(sessionId: string): Promise<void> {
  const sessions = await loadSessions();
  const next = sessions.filter((entry) => entry.id !== sessionId);
  if (next.length === sessions.length) throw new Error(`Session not found: ${sessionId}`);
  await persistSessions(next);
}

/**
 * Save every open tab as a session, then close them.
 * The session is persisted first; if persisting fails, nothing is closed.
 */
export async function saveAllAndClose(name: string): Promise<SavedSession> {
  const tabs = await listTabs();
  const snapshots = snapshotTabs(tabs);
  const sessions = await loadSessions();
  const session = createSession(name, snapshots);
  await persistSessions([...sessions, session]);
  const closableIds = tabs
    .filter((tab) => tab.url && !tab.url.startsWith("about:"))
    .map((tab) => tab.id);
  // Keep at least the active tab open if everything would be closed,
  // so the browser window is never left empty by the extension.
  if (closableIds.length > 0) {
    const active = tabs.find((tab) => tab.active);
    const idsToClose =
      active && closableIds.length === tabs.length
        ? closableIds.filter((id) => id !== active.id)
        : closableIds;
    if (idsToClose.length > 0) await closeTabs(idsToClose);
  }
  return session;
}

export function exportSessionsJson(sessions: SavedSession[]): string {
  return JSON.stringify({ app: "tabnest", version: 1, sessions }, null, 2);
}

export async function importSessionsJson(json: string): Promise<{ imported: number; errors: string[] }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { imported: 0, errors: ["File is not valid JSON."] };
  }
  const result = validateImportedSessions(parsed);
  if (!result.valid) {
    return { imported: 0, errors: result.errors.length > 0 ? result.errors : ["No valid sessions found."] };
  }
  const existing = await loadSessions();
  const existingIds = new Set(existing.map((session) => session.id));
  const fresh = result.sessions.filter((session) => !existingIds.has(session.id));
  await persistSessions([...existing, ...fresh]);
  return { imported: fresh.length, errors: [] };
}

export type { TabSnapshot };
