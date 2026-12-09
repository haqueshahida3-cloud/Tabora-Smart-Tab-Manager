import { afterEach, describe, expect, it } from "vitest";
import {
  listRecentlyClosed,
  restoreClosedTab,
  restoreMostRecentClosed,
} from "../src/features/closedTabs.js";
import { installMockBrowser, uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("closed tabs", () => {
  it("lists recently closed tabs, newest first", async () => {
    const { state } = installMockBrowser([]);
    state.recentlyClosed = [
      { tab: { id: 10, title: "Old", url: "https://old.com" }, lastModified: 1000 },
      { tab: { id: 11, title: "New", url: "https://new.com" }, lastModified: 2000 },
    ];
    const closed = await listRecentlyClosed();
    expect(closed.map((tab) => tab.id)).toEqual([11, 10]);
    expect(closed[0]?.title).toBe("New");
  });

  it("restores a closed tab by session id", async () => {
    const { state } = installMockBrowser([]);
    await restoreClosedTab(42);
    expect(state.restoredSessionIds).toEqual([42]);
  });

  it("restores the most recent closed tab, or reports false when empty", async () => {
    const { state } = installMockBrowser([]);
    await expect(restoreMostRecentClosed()).resolves.toBe(false);
    state.recentlyClosed = [
      { tab: { id: 7, title: "Latest", url: "https://latest.com" }, lastModified: 3000 },
    ];
    await expect(restoreMostRecentClosed()).resolves.toBe(true);
    expect(state.restoredSessionIds).toEqual([7]);
  });
});
