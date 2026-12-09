import { afterEach, describe, expect, it } from "vitest";
import {
  activateTab,
  closeTab,
  closeTabs,
  duplicateTab,
  listTabs,
  moveTab,
  restoreSnapshots,
  setMuted,
  setPinned,
  snapshotTabs,
  RestrictedPageError,
} from "../src/features/tabs.js";
import { installMockBrowser, makeTab, uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("tabs service", () => {
  it("lists tabs sorted by index", async () => {
    installMockBrowser([
      makeTab({ id: 2, index: 1, url: "https://b.com" }),
      makeTab({ id: 1, index: 0, url: "https://a.com" }),
    ]);
    const tabs = await listTabs();
    expect(tabs.map((tab) => tab.id)).toEqual([1, 2]);
  });

  it("activates a tab and focuses its window", async () => {
    const { state } = installMockBrowser([
      makeTab({ id: 1, index: 0, active: false }),
      makeTab({ id: 2, index: 1, active: true }),
    ]);
    await activateTab(1);
    expect(state.updatedTabs).toContainEqual({ tabId: 1, props: { active: true } });
  });

  it("closes a single tab and multiple tabs", async () => {
    const { state } = installMockBrowser([
      makeTab({ id: 1, index: 0 }),
      makeTab({ id: 2, index: 1 }),
      makeTab({ id: 3, index: 2 }),
    ]);
    await closeTab(1);
    await closeTabs([2, 3]);
    expect(state.removedTabIds).toEqual([1, [2, 3]]);
    expect(state.tabs).toHaveLength(0);
  });

  it("pins and unpins tabs", async () => {
    const { state } = installMockBrowser([makeTab({ id: 1, index: 0, pinned: false })]);
    await setPinned(1, true);
    expect(state.tabs[0]?.pinned).toBe(true);
    await setPinned(1, false);
    expect(state.tabs[0]?.pinned).toBe(false);
  });

  it("mutes and unmutes tabs", async () => {
    const { state } = installMockBrowser([makeTab({ id: 1, index: 0 })]);
    await setMuted(1, true);
    expect(state.tabs[0]?.mutedInfo?.muted).toBe(true);
    await setMuted(1, false);
    expect(state.tabs[0]?.mutedInfo?.muted).toBe(false);
  });

  it("refuses to pin/mute/duplicate restricted pages", async () => {
    installMockBrowser([makeTab({ id: 1, index: 0, url: "about:blank" })]);
    await expect(setPinned(1, true)).rejects.toBeInstanceOf(RestrictedPageError);
    await expect(setMuted(1, true)).rejects.toBeInstanceOf(RestrictedPageError);
    await expect(duplicateTab(1)).rejects.toBeInstanceOf(RestrictedPageError);
  });

  it("duplicates a tab", async () => {
    const { state } = installMockBrowser([makeTab({ id: 1, index: 0, url: "https://a.com" })]);
    const copy = await duplicateTab(1);
    expect(state.duplicatedTabIds).toEqual([1]);
    expect(copy.url).toBe("https://a.com");
    expect(state.tabs).toHaveLength(2);
  });

  it("moves a tab left and right", async () => {
    const { state } = installMockBrowser([
      makeTab({ id: 1, index: 0 }),
      makeTab({ id: 2, index: 1 }),
      makeTab({ id: 3, index: 2 }),
    ]);
    const newIndex = await moveTab(2, "left");
    expect(newIndex).toBe(0);
    expect(state.tabs.map((tab) => tab.id)).toEqual([2, 1, 3]);
    await moveTab(2, "right");
    expect(state.tabs.map((tab) => tab.id)).toEqual([1, 2, 3]);
  });

  it("snapshots tabs, skipping restricted pages", () => {
    const snapshots = snapshotTabs([
      makeTab({ id: 1, index: 0, url: "https://a.com", title: "A", pinned: true }),
      makeTab({ id: 2, index: 1, url: "about:blank", title: "Blank" }),
    ]);
    expect(snapshots).toHaveLength(1);
    expect(snapshots[0]).toEqual({
      url: "https://a.com",
      title: "A",
      favIconUrl: undefined,
      pinned: true,
      muted: false,
    });
  });

  it("restores snapshots, skipping restricted URLs", async () => {
    const { state } = installMockBrowser([]);
    const opened = await restoreSnapshots([
      { url: "https://a.com", title: "A", pinned: false, muted: false },
      { url: "about:blank", title: "Blank", pinned: false, muted: false },
      { url: "https://b.com", title: "B", pinned: true, muted: false },
    ]);
    expect(opened).toBe(2);
    expect(state.createdTabs.map((tab) => tab.url)).toEqual(["https://a.com", "https://b.com"]);
    expect(state.createdTabs[1]?.pinned).toBe(true);
  });
});
