import { afterEach, describe, expect, it } from "vitest";
import {
  deleteSession,
  exportSessionsJson,
  importSessionsJson,
  listSavedSessions,
  restoreSession,
  saveAllAndClose,
  saveCurrentSession,
} from "../src/features/sessions.js";
import { createSession } from "../src/core/storage.js";
import { installMockBrowser, makeTab, uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("sessions", () => {
  it("saves the current tabs as a named session", async () => {
    installMockBrowser([
      makeTab({ id: 1, index: 0, url: "https://a.com", title: "A" }),
      makeTab({ id: 2, index: 1, url: "https://b.com", title: "B" }),
    ]);
    const session = await saveCurrentSession("My session");
    expect(session.name).toBe("My session");
    expect(session.tabs.map((tab) => tab.url)).toEqual(["https://a.com", "https://b.com"]);
    const saved = await listSavedSessions();
    expect(saved).toHaveLength(1);
    expect(saved[0]?.id).toBe(session.id);
  });

  it("restores a saved session by opening its tabs", async () => {
    const { state } = installMockBrowser([]);
    const session = createSession("Restore me", [
      { url: "https://a.com", title: "A", pinned: false, muted: false },
      { url: "https://b.com", title: "B", pinned: false, muted: false },
    ]);
    // Persist directly so restore has something to find.
    const { persistSessions } = await import("../src/core/storage.js");
    await persistSessions([session]);
    const opened = await restoreSession(session.id);
    expect(opened).toBe(2);
    expect(state.createdTabs.map((tab) => tab.url)).toEqual(["https://a.com", "https://b.com"]);
  });

  it("throws when restoring or deleting an unknown session", async () => {
    installMockBrowser([]);
    await expect(restoreSession("missing")).rejects.toThrow();
    await expect(deleteSession("missing")).rejects.toThrow();
  });

  it("deletes a saved session", async () => {
    installMockBrowser([makeTab({ id: 1, index: 0, url: "https://a.com" })]);
    const session = await saveCurrentSession("To delete");
    await deleteSession(session.id);
    await expect(listSavedSessions()).resolves.toEqual([]);
  });

  it("saves all tabs and closes them (keeps the active tab open)", async () => {
    const { state } = installMockBrowser([
      makeTab({ id: 1, index: 0, url: "https://a.com", active: true }),
      makeTab({ id: 2, index: 1, url: "https://b.com", active: false }),
    ]);
    const session = await saveAllAndClose("Everything");
    expect(session.tabs).toHaveLength(2);
    // Active tab stays open so the window is never emptied.
    expect(state.tabs.map((tab) => tab.id)).toEqual([1]);
    const saved = await listSavedSessions();
    expect(saved).toHaveLength(1);
  });

  it("exports sessions as JSON and imports them back", async () => {
    installMockBrowser([makeTab({ id: 1, index: 0, url: "https://a.com" })]);
    await saveCurrentSession("Exportable");
    const sessions = await listSavedSessions();
    const json = exportSessionsJson(sessions);
    expect(JSON.parse(json).sessions).toHaveLength(1);

    // Fresh browser state, then import.
    uninstallMockBrowser();
    installMockBrowser([]);
    const result = await importSessionsJson(json);
    expect(result.imported).toBe(1);
    expect(result.errors).toEqual([]);
    await expect(listSavedSessions()).resolves.toHaveLength(1);
  });

  it("rejects invalid import data without touching storage", async () => {
    installMockBrowser([]);
    const result = await importSessionsJson("{ not json");
    expect(result.imported).toBe(0);
    expect(result.errors.length).toBeGreaterThan(0);
    await expect(listSavedSessions()).resolves.toEqual([]);
  });
});
