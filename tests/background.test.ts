/**
 * Background script smoke tests.
 *
 * The background script runs its own `init()` on import, so these tests
 * prove that it starts cleanly, registers exactly one listener per event
 * (no duplicate listeners across reloads) and performs its startup work:
 * a badge update plus a previous-session backup.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";
import { createMockBrowser } from "./helpers/mockBrowser.js";
import type { TabInfo } from "../src/core/types.js";

function tab(id: number, url: string, active = false): TabInfo {
  return {
    id,
    index: id - 1,
    windowId: 1,
    title: `Tab ${id}`,
    url,
    active,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
  };
}

async function startBackground(
  tabs: TabInfo[],
): Promise<{ mock: ReturnType<typeof createMockBrowser>; browserCore: typeof import("../src/core/browser.js") }> {
  vi.resetModules();
  const browserCore = await import("../src/core/browser.js");
  const { createMockBrowser: createMock } = await import("./helpers/mockBrowser.js");
  const mock = createMock(tabs);
  browserCore.setBrowserForTests(mock.browser);
  await import("../src/background/index.js");
  await new Promise((resolve) => setTimeout(resolve, 30));
  return { mock, browserCore };
}

type ListenerEvent = { listeners: Array<(...args: unknown[]) => void> };

function listenerCount(event: unknown): number {
  return (event as ListenerEvent).listeners.length;
}

describe("background script", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("starts, sets the badge and registers exactly one listener per event", async () => {
    const { mock } = await startBackground([
      tab(1, "https://example.com/", true),
      tab(2, "https://example.org/"),
    ]);

    const browser = mock.browser;
    expect(mock.state.badgeText).toBe("2");

    // One listener each — duplicate registration would leak and double-fire.
    expect(listenerCount(browser.tabs.onCreated)).toBe(1);
    expect(listenerCount(browser.tabs.onUpdated)).toBe(1);
    expect(listenerCount(browser.tabs.onRemoved)).toBe(1);
    expect(listenerCount(browser.tabs.onMoved)).toBe(1);
    expect(listenerCount(browser.tabs.onActivated)).toBe(1);
    expect(listenerCount(browser.commands.onCommand)).toBe(1);
    expect(listenerCount(browser.runtime.onStartup)).toBe(1);
    expect(listenerCount(browser.runtime.onInstalled)).toBe(1);
  });

  it("saves a previous-session backup at startup", async () => {
    const { mock } = await startBackground([
      tab(1, "https://example.com/", true),
      tab(2, "https://example.org/"),
    ]);

    const backup = mock.state.storage["tabnest:previousSession"] as
      | { tabs: Array<{ url: string }> }
      | undefined;
    expect(backup).toBeDefined();
    expect(backup?.tabs.map((entry) => entry.url)).toEqual([
      "https://example.com/",
      "https://example.org/",
    ]);
  });

  it("updates the badge when a tab is closed", async () => {
    const { mock } = await startBackground([
      tab(1, "https://example.com/", true),
      tab(2, "https://example.org/"),
      tab(3, "https://example.net/"),
    ]);
    expect(mock.state.badgeText).toBe("3");

    mock.state.tabs.splice(0, 1);
    const browser = mock.browser;
    (browser.tabs.onRemoved as unknown as ListenerEvent).listeners.forEach((listener) =>
      listener(1, { windowId: 1, isWindowClosing: false }),
    );
    await new Promise((resolve) => setTimeout(resolve, 30));

    expect(mock.state.badgeText).toBe("2");
  });

  it("closes duplicates when the command fires", async () => {
    const { mock } = await startBackground([
      tab(1, "https://example.com/", true),
      tab(2, "https://example.com/"),
      tab(3, "https://example.org/"),
    ]);

    const browser = mock.browser;
    (browser.commands.onCommand as unknown as ListenerEvent).listeners.forEach((listener) =>
      listener("close-duplicates"),
    );
    await new Promise((resolve) => setTimeout(resolve, 30));

    // One copy of the duplicated URL must be closed.
    expect(mock.state.removedTabIds.length).toBeGreaterThan(0);
    expect(mock.state.tabs.filter((entry) => entry.url === "https://example.com/").length).toBe(1);
  });

  it("saves a session when the save command fires", async () => {
    const { mock } = await startBackground([tab(1, "https://example.com/", true)]);

    const browser = mock.browser;
    (browser.commands.onCommand as unknown as ListenerEvent).listeners.forEach((listener) =>
      listener("save-session"),
    );
    await new Promise((resolve) => setTimeout(resolve, 30));

    const sessions = mock.state.storage["tabnest:sessions"] as
      | Array<{ name: string; tabs: unknown[] }>
      | undefined;
    expect(sessions?.length).toBe(1);
    expect(sessions?.[0]?.tabs.length).toBe(1);
  });

  it("never crashes on an unknown command", async () => {
    const { mock } = await startBackground([tab(1, "https://example.com/", true)]);

    const browser = mock.browser;
    expect(() => {
      (browser.commands.onCommand as unknown as ListenerEvent).listeners.forEach((listener) =>
        listener("definitely-not-a-command"),
      );
    }).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 30));

    // Badge refresh still ran; nothing was closed.
    expect(mock.state.removedTabIds.length).toBe(0);
  });
});
