/**
 * In-memory mock of the Firefox `browser` API for unit tests.
 * Mirrors the subset of the API TabNest uses — no network, no DOM.
 */

import { setBrowserForTests, type BrowserApi, type BrowserEvent } from "../../src/core/browser.js";
import type { ClosedTabInfo, TabInfo } from "../../src/core/types.js";

export type MockTab = TabInfo;

export interface MockState {
  tabs: MockTab[];
  storage: Record<string, unknown>;
  recentlyClosed: ClosedTabInfo[];
  badgeText: string;
  badgeColor: string;
  createdTabs: Array<{ url?: string; active?: boolean; pinned?: boolean }>;
  removedTabIds: Array<number | number[]>;
  updatedTabs: Array<{ tabId: number; props: Record<string, unknown> }>;
  movedTabs: Array<{ tabId: number; index: number }>;
  duplicatedTabIds: number[];
  restoredSessionIds: number[];
  nextTabId: number;
}

function createEvent(): BrowserEvent & { listeners: Array<(...args: unknown[]) => void> } {
  const listeners: Array<(...args: unknown[]) => void> = [];
  return {
    listeners,
    addListener(callback: (...args: unknown[]) => void): void {
      listeners.push(callback);
    },
    removeListener(callback: (...args: unknown[]) => void): void {
      const index = listeners.indexOf(callback);
      if (index >= 0) listeners.splice(index, 1);
    },
    hasListener(callback: (...args: unknown[]) => void): boolean {
      return listeners.includes(callback);
    },
  };
}

export function createMockBrowser(initialTabs: MockTab[] = []): { browser: BrowserApi; state: MockState } {
  const state: MockState = {
    tabs: initialTabs.map((tab, index) => ({ ...tab, index: tab.index ?? index })),
    storage: {},
    recentlyClosed: [],
    badgeText: "",
    badgeColor: "",
    createdTabs: [],
    removedTabIds: [],
    updatedTabs: [],
    movedTabs: [],
    duplicatedTabIds: [],
    restoredSessionIds: [],
    nextTabId: Math.max(0, ...initialTabs.map((tab) => tab.id)) + 1,
  };

  const browser: BrowserApi = {
    tabs: {
      async query(): Promise<TabInfo[]> {
        return state.tabs.map((tab) => ({ ...tab }));
      },
      async get(tabId: number): Promise<TabInfo> {
        const tab = state.tabs.find((entry) => entry.id === tabId);
        if (!tab) throw new Error(`No tab with id: ${tabId}`);
        return { ...tab };
      },
      async create(props: { url?: string; active?: boolean; pinned?: boolean }): Promise<TabInfo> {
        const tab: MockTab = {
          id: state.nextTabId++,
          windowId: 1,
          index: state.tabs.length,
          title: props.url ?? "",
          url: props.url ?? "about:blank",
          pinned: props.pinned ?? false,
          audible: false,
          mutedInfo: { muted: false },
          active: props.active ?? false,
        };
        state.tabs.push(tab);
        state.createdTabs.push({ url: props.url, active: props.active, pinned: props.pinned });
        return { ...tab };
      },
      async update(tabId: number, props: Record<string, unknown>): Promise<TabInfo> {
        const tab = state.tabs.find((entry) => entry.id === tabId);
        if (!tab) throw new Error(`No tab with id: ${tabId}`);
        state.updatedTabs.push({ tabId, props });
        if (typeof props.pinned === "boolean") tab.pinned = props.pinned;
        if (typeof props.muted === "boolean") tab.mutedInfo = { muted: props.muted };
        if (typeof props.active === "boolean" && props.active) {
          for (const entry of state.tabs) entry.active = entry.id === tabId;
          tab.active = true;
        }
        return { ...tab };
      },
      async remove(tabIds: number | number[]): Promise<void> {
        state.removedTabIds.push(tabIds);
        const ids = Array.isArray(tabIds) ? tabIds : [tabIds];
        state.tabs = state.tabs.filter((tab) => !ids.includes(tab.id));
        state.tabs.forEach((tab, index) => {
          tab.index = index;
        });
      },
      async move(tabId: number, props: { index: number }): Promise<TabInfo> {
        const tab = state.tabs.find((entry) => entry.id === tabId);
        if (!tab) throw new Error(`No tab with id: ${tabId}`);
        state.movedTabs.push({ tabId, index: props.index });
        state.tabs = state.tabs.filter((entry) => entry.id !== tabId);
        const clamped = Math.max(0, Math.min(props.index, state.tabs.length));
        state.tabs.splice(clamped, 0, tab);
        state.tabs.forEach((entry, index) => {
          entry.index = index;
        });
        return { ...tab, index: clamped };
      },
      async duplicate(tabId: number): Promise<TabInfo> {
        const tab = state.tabs.find((entry) => entry.id === tabId);
        if (!tab) throw new Error(`No tab with id: ${tabId}`);
        state.duplicatedTabIds.push(tabId);
        const copy: MockTab = {
          ...tab,
          id: state.nextTabId++,
          index: tab.index + 1,
          active: false,
        };
        state.tabs.splice(tab.index + 1, 0, copy);
        state.tabs.forEach((entry, index) => {
          entry.index = index;
        });
        return { ...copy };
      },
      onCreated: createEvent(),
      onUpdated: createEvent(),
      onRemoved: createEvent(),
      onMoved: createEvent(),
      onActivated: createEvent(),
    },
    sessions: {
      async getRecentlyClosed(): Promise<ClosedTabInfo[]> {
        return state.recentlyClosed.map((entry) => ({ ...entry, tab: { ...entry.tab } }));
      },
      async restore(sessionId?: number): Promise<unknown> {
        if (typeof sessionId === "number") state.restoredSessionIds.push(sessionId);
        return {};
      },
    },
    storage: {
      local: {
        async get(keys?: string | string[] | Record<string, unknown> | null): Promise<Record<string, unknown>> {
          if (keys === undefined || keys === null) return { ...state.storage };
          if (typeof keys === "string") {
            return keys in state.storage ? { [keys]: state.storage[keys] } : {};
          }
          if (Array.isArray(keys)) {
            const result: Record<string, unknown> = {};
            for (const key of keys) if (key in state.storage) result[key] = state.storage[key];
            return result;
          }
          const result: Record<string, unknown> = {};
          for (const [key, fallback] of Object.entries(keys)) {
            result[key] = key in state.storage ? state.storage[key] : fallback;
          }
          return result;
        },
        async set(items: Record<string, unknown>): Promise<void> {
          Object.assign(state.storage, items);
        },
        async remove(keys: string | string[]): Promise<void> {
          for (const key of Array.isArray(keys) ? keys : [keys]) delete state.storage[key];
        },
        async clear(): Promise<void> {
          for (const key of Object.keys(state.storage)) delete state.storage[key];
        },
        onChanged: createEvent(),
      },
    },
    i18n: {
      getMessage(messageName: string): string {
        return messageName;
      },
      getUILanguage(): string {
        return "en";
      },
      async detectLanguage(): Promise<{ languages: Array<{ language: string; percentage: number }> }> {
        return { languages: [{ language: "en", percentage: 100 }] };
      },
    },
    action: {
      async setBadgeText(details: { text: string }): Promise<void> {
        state.badgeText = details.text;
      },
      async setBadgeBackgroundColor(details: { color: string }): Promise<void> {
        state.badgeColor = details.color;
      },
      async setTitle(): Promise<void> {},
      onClicked: createEvent(),
    },
    runtime: {
      getManifest(): { version: string; name: string } {
        return { version: "0.1.0", name: "TabNest" };
      },
      async openOptionsPage(): Promise<void> {},
      onStartup: createEvent(),
      onInstalled: createEvent(),
      async sendMessage(): Promise<unknown> {
        return undefined;
      },
      onMessage: createEvent(),
    },
    windows: {
      async getAll(): Promise<Array<{ id: number; focused: boolean }>> {
        return [{ id: 1, focused: true }];
      },
      async getCurrent(): Promise<{ id: number; focused: boolean }> {
        return { id: 1, focused: true };
      },
      async update(): Promise<unknown> {
        return {};
      },
    },
    commands: {
      onCommand: createEvent(),
    },
  };

  return { browser, state };
}

export function installMockBrowser(initialTabs: MockTab[] = []): { browser: BrowserApi; state: MockState } {
  const mock = createMockBrowser(initialTabs);
  setBrowserForTests(mock.browser);
  return mock;
}

export function uninstallMockBrowser(): void {
  setBrowserForTests(null);
}

export function makeTab(partial: Partial<MockTab> & { id: number }): MockTab {
  return {
    windowId: 1,
    index: 0,
    title: `Tab ${partial.id}`,
    url: `https://example.com/${partial.id}`,
    pinned: false,
    audible: false,
    mutedInfo: { muted: false },
    active: false,
    ...partial,
  };
}
