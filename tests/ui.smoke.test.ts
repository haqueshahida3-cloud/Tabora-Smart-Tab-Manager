/**
 * DOM smoke tests for the real popup and options pages.
 *
 * These load the actual shipped HTML files into jsdom and require the real
 * controllers, so they catch broken element ids, missing handlers and
 * unsanitised rendering — the class of bug pure unit tests cannot see.
 */

// @vitest-environment jsdom

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMockBrowser } from "./helpers/mockBrowser.js";
import { setBrowserForTests } from "../src/core/browser.js";
import type { TabInfo } from "../src/core/types.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function loadPage(htmlPath: string): Document {
  document.documentElement.innerHTML = readFileSync(join(root, htmlPath), "utf8");
  return document;
}

function baseTabs(): TabInfo[] {
  return [
    {
      id: 1,
      index: 0,
      windowId: 1,
      title: "Example — Home",
      url: "https://example.com/",
      active: true,
      pinned: false,
      audible: false,
      mutedInfo: { muted: false },
    },
    {
      id: 2,
      index: 1,
      windowId: 1,
      title: "Docs",
      url: "https://developer.mozilla.org/",
      active: false,
      pinned: false,
      audible: false,
      mutedInfo: { muted: false },
    },
  ];
}

/**
 * Give each test a pristine module graph and an injected browser mock.
 *
 * `vi.resetModules()` forces the controllers to re-initialise (they run
 * `init()` on import), but it also discards `browser.ts`'s injected mock.
 * So the modules are re-imported here in dependency order: browser core
 * first, then the mock helper (which reuses that core instance), and the
 * controller later picks up the same instance from the module cache.
 */
async function installMock(): Promise<ReturnType<typeof createMockBrowser>> {
  vi.resetModules();
  const browserCore = await import("../src/core/browser.js");
  const { createMockBrowser: createMock } = await import("./helpers/mockBrowser.js");
  const mock = createMock(baseTabs());
  browserCore.setBrowserForTests(mock.browser);
  return mock;
}

/**
 * Wait for the controller's promise chain to settle. The controllers do
 * real async work (browser mock -> storage -> render), so a microtask
 * flush is not enough; poll the DOM condition instead of guessing.
 */
async function waitFor(predicate: () => boolean, timeoutMs = 2000): Promise<void> {
  const start = Date.now();
  while (!predicate()) {
    if (Date.now() - start > timeoutMs) {
      throw new Error("waitFor timed out");
    }
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

const tabRows = (): number => document.querySelectorAll("#tabsList .tab-row").length;

describe("popup page", () => {
  let state: ReturnType<typeof createMockBrowser>;

  beforeEach(async () => {
    localStorage.clear();
    state = await installMock();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setBrowserForTests(null);
  });

  it("renders one row per open tab and shows the count", async () => {
    loadPage("src/popup/popup.html");
    await import("../src/popup/index.js");
    await waitFor(() => tabRows() === 2);

    expect(document.querySelector("#tabCount")?.textContent).toContain("2");
    expect(document.body.textContent).toContain("Example — Home");
  });

  it("every element id the popup references exists in the shipped HTML", async () => {
    loadPage("src/popup/popup.html");
    // A missing id throws inside init(); the controller catches and toasts,
    // so assert by requiring the module and checking the popup really ran.
    await import("../src/popup/index.js");
    await waitFor(() => tabRows() === 2);
    for (const id of [
      "tabCount",
      "themeSelect",
      "localeSelect",
      "settingsButton",
      "searchInput",
      "duplicatesBanner",
      "duplicatesText",
      "closeDuplicatesButton",
      "sessionNameInput",
      "saveSessionButton",
      "saveAllCloseButton",
      "restorePreviousButton",
      "tabsList",
      "tabsEmpty",
      "sessionsList",
      "sessionsEmpty",
      "exportButton",
      "importInput",
      "closedList",
      "closedEmpty",
      "toast",
      "versionLabel",
    ]) {
      expect(document.getElementById(id), `missing #${id}`).not.toBeNull();
    }
    expect(tabRows()).toBe(2);
  });

  it("escapes hostile tab titles instead of injecting markup", async () => {
    // Hostile page title: a favicon-less tab carrying markup.
    const hostile = state.state.tabs[1];
    if (!hostile) throw new Error("expected second mock tab");
    hostile.title = '<img src=x onerror="alert(1)">';
    loadPage("src/popup/popup.html");
    await import("../src/popup/index.js");
    await waitFor(() => tabRows() === 2);

    expect(document.querySelector("#tabsList img[src='x']")).toBeNull();
    expect(tabRows()).toBe(2);
  });

  it("filters the list live as the user types", async () => {
    loadPage("src/popup/popup.html");
    await import("../src/popup/index.js");
    await waitFor(() => tabRows() === 2);

    const search = document.getElementById("searchInput") as HTMLInputElement;
    search.value = "mozilla";
    search.dispatchEvent(new Event("input"));
    await waitFor(() => tabRows() === 1);

    const rows = document.querySelectorAll("#tabsList .tab-row");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.textContent).toContain("Docs");
  });

  it("closes a tab when its close button is clicked", async () => {
    loadPage("src/popup/popup.html");
    await import("../src/popup/index.js");
    await waitFor(() => tabRows() === 2);

    const closeButton = document.querySelector<HTMLButtonElement>(
      '#tabsList [data-action="close"][data-tab-id="2"]',
    );
    expect(closeButton).not.toBeNull();
    closeButton!.click();
    await waitFor(() => state.state.removedTabIds.length > 0);

    expect(state.state.removedTabIds.length).toBeGreaterThan(0);
    expect(state.state.tabs.some((tab) => tab.id === 2)).toBe(false);
  });

  it("shows the duplicates banner with a working one-click cleanup", async () => {
    const duplicate = baseTabs()[0];
    if (!duplicate) throw new Error("expected a base tab");
    state.state.tabs.push({ ...duplicate, id: 3, index: 2, active: false });
    loadPage("src/popup/popup.html");
    await import("../src/popup/index.js");
    await waitFor(() => tabRows() === 3);

    const banner = document.getElementById("duplicatesBanner") as HTMLElement;
    expect(banner.hidden).toBe(false);

    // Cleanup requires user confirmation; jsdom does not implement
    // window.confirm, so answer "yes" explicitly.
    const confirmSpy = vi.fn(() => true);
    vi.stubGlobal("confirm", confirmSpy);

    document.getElementById("closeDuplicatesButton")!.click();
    await waitFor(() => state.state.removedTabIds.length > 0);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });
});

describe("options page", () => {
  let state: ReturnType<typeof createMockBrowser>;

  beforeEach(async () => {
    localStorage.clear();
    state = await installMock();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setBrowserForTests(null);
  });

  it("loads current settings and persists changes", async () => {
    loadPage("src/options/options.html");
    await import("../src/options/index.js");
    await waitFor(() => (document.getElementById("themeSelect") as HTMLSelectElement).value !== "");

    const themeSelect = document.getElementById("themeSelect") as HTMLSelectElement;
    const form = document.getElementById("settingsForm") as HTMLFormElement;
    expect(themeSelect).not.toBeNull();
    expect(form).not.toBeNull();

    themeSelect.value = "dark";
    (document.getElementById("showBadgeInput") as HTMLInputElement).checked = false;
    form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
    await waitFor(() => state.state.storage["tabnest:settings"] !== undefined);

    const stored = state.state.storage["tabnest:settings"] as
      | { theme?: string; showBadge?: boolean }
      | undefined;
    expect(stored?.theme).toBe("dark");
    expect(stored?.showBadge).toBe(false);
  });
});
