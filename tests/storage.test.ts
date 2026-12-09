import { afterEach, describe, expect, it } from "vitest";
import {
  createSession,
  loadPreviousSession,
  loadSessions,
  loadSettings,
  persistSessions,
  savePreviousSession,
  saveSettings,
  validateImportedSessions,
  validateSession,
  validateSessions,
  validateSettings,
} from "../src/core/storage.js";
import { DEFAULT_SETTINGS } from "../src/core/types.js";
import { installMockBrowser, uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("validateSettings", () => {
  it("returns defaults for invalid input", () => {
    expect(validateSettings(undefined)).toEqual(DEFAULT_SETTINGS);
    expect(validateSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(validateSettings("dark")).toEqual(DEFAULT_SETTINGS);
  });

  it("accepts valid settings and rejects invalid enum values", () => {
    expect(
      validateSettings({ theme: "dark", locale: "bn", showBadge: false, confirmBulkClose: false }),
    ).toEqual({ theme: "dark", locale: "bn", showBadge: false, confirmBulkClose: false });
    expect(validateSettings({ theme: "neon" }).theme).toBe("system");
    expect(validateSettings({ locale: "fr" }).locale).toBe("system");
  });
});

describe("validateSession / validateSessions", () => {
  it("accepts a well-formed session", () => {
    const session = createSession("Work", [
      { url: "https://a.com", title: "A", pinned: true, muted: false },
    ]);
    expect(validateSession(session)).toEqual(session);
  });

  it("rejects malformed sessions", () => {
    expect(validateSession(null)).toBeNull();
    expect(validateSession({ id: "", name: "x", createdAt: 1, updatedAt: 1, tabs: [] })).toBeNull();
    expect(validateSession({ id: "s1", name: "x", createdAt: 1, updatedAt: 1, tabs: [{ url: "", title: "t" }] })).toBeNull();
    expect(validateSession({ id: "s1", name: "x", createdAt: 1, updatedAt: 1, tabs: "nope" })).toBeNull();
  });

  it("filters invalid entries out of a sessions array", () => {
    const good = createSession("Good", []);
    expect(validateSessions([good, null, { bad: true }])).toEqual([good]);
    expect(validateSessions("nope")).toEqual([]);
  });
});

describe("validateImportedSessions", () => {
  it("accepts a bare array and an { sessions } wrapper", () => {
    const session = createSession("Imported", []);
    expect(validateImportedSessions([session]).valid).toBe(true);
    expect(validateImportedSessions({ sessions: [session] }).valid).toBe(true);
    expect(validateImportedSessions({ app: "tabnest", version: 1, sessions: [session] }).valid).toBe(true);
  });

  it("rejects invalid payloads", () => {
    expect(validateImportedSessions(null).valid).toBe(false);
    expect(validateImportedSessions({ sessions: "nope" }).valid).toBe(false);
    expect(validateImportedSessions([]).valid).toBe(false);
    const result = validateImportedSessions([{ bad: true }]);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

describe("storage round-trips", () => {
  it("saves and loads settings", async () => {
    installMockBrowser();
    await saveSettings({ theme: "dark", locale: "bn", showBadge: false, confirmBulkClose: false });
    await expect(loadSettings()).resolves.toEqual({
      theme: "dark",
      locale: "bn",
      showBadge: false,
      confirmBulkClose: false,
    });
  });

  it("persists and loads sessions", async () => {
    installMockBrowser();
    const session = createSession("Round-trip", [{ url: "https://a.com", title: "A", pinned: false, muted: false }]);
    await persistSessions([session]);
    await expect(loadSessions()).resolves.toEqual([session]);
  });

  it("saves and loads the previous-session backup", async () => {
    installMockBrowser();
    expect(await loadPreviousSession()).toBeNull();
    const session = createSession("Previous", [{ url: "https://a.com", title: "A", pinned: false, muted: false }]);
    await savePreviousSession(session);
    await expect(loadPreviousSession()).resolves.toEqual(session);
  });

  it("returns defaults when storage is empty", async () => {
    installMockBrowser();
    await expect(loadSettings()).resolves.toEqual(DEFAULT_SETTINGS);
    await expect(loadSessions()).resolves.toEqual([]);
  });
});
