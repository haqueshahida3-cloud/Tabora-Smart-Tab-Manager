/**
 * Centralized Firefox WebExtensions API access.
 *
 * TabNest targets Mozilla Firefox only, so this module talks to the
 * `browser` namespace (never `chrome`). All other modules must go through
 * {@link getBrowser} instead of touching globals directly, which keeps the
 * API surface auditable and makes unit testing possible via injection.
 */

import type { ClosedTabInfo, TabInfo } from "./types.js";

export interface BrowserTabsApi {
  query(queryInfo: Record<string, unknown>): Promise<TabInfo[]>;
  get(tabId: number): Promise<TabInfo>;
  create(createProperties: {
    url?: string;
    active?: boolean;
    pinned?: boolean;
    index?: number;
    windowId?: number;
  }): Promise<TabInfo>;
  update(tabId: number, updateProperties: Record<string, unknown>): Promise<TabInfo>;
  remove(tabIds: number | number[]): Promise<void>;
  move(tabId: number, moveProperties: { index: number; windowId?: number }): Promise<TabInfo>;
  duplicate(tabId: number): Promise<TabInfo>;
  onCreated: BrowserEvent;
  onUpdated: BrowserEvent;
  onRemoved: BrowserEvent;
  onMoved: BrowserEvent;
  onActivated: BrowserEvent;
}

export interface BrowserEvent {
  addListener(callback: (...args: unknown[]) => void): void;
  removeListener(callback: (...args: unknown[]) => void): void;
  hasListener(callback: (...args: unknown[]) => void): boolean;
}

export interface BrowserSessionsApi {
  getRecentlyClosed(options?: { maxResults?: number }): Promise<ClosedTabInfo[]>;
  restore(sessionId?: number): Promise<unknown>;
}

export interface BrowserStorageLocalApi {
  get(keys?: string | string[] | Record<string, unknown> | null): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(keys: string | string[]): Promise<void>;
  clear(): Promise<void>;
  onChanged: BrowserEvent;
}

export interface BrowserStorageApi {
  local: BrowserStorageLocalApi;
}

export interface BrowserI18nApi {
  getMessage(messageName: string, substitutions?: string | string[]): string;
  getUILanguage(): string;
  detectLanguage(text: string): Promise<{ languages: Array<{ language: string; percentage: number }> }>;
}

export interface BrowserActionApi {
  setBadgeText(details: { text: string; tabId?: number }): Promise<void>;
  setBadgeBackgroundColor(details: { color: string; tabId?: number }): Promise<void>;
  setTitle(details: { title: string; tabId?: number }): Promise<void>;
  onClicked: BrowserEvent;
}

export interface BrowserRuntimeApi {
  getManifest(): { version: string; name: string };
  openOptionsPage(): Promise<void>;
  onStartup: BrowserEvent;
  onInstalled: BrowserEvent;
  sendMessage(message: unknown): Promise<unknown>;
  onMessage: BrowserEvent;
}

export interface BrowserWindowsApi {
  getAll(getInfo?: Record<string, unknown>): Promise<Array<{ id: number; focused: boolean }>>;
  getCurrent(getInfo?: Record<string, unknown>): Promise<{ id: number; focused: boolean }>;
  update(windowId: number, updateInfo: Record<string, unknown>): Promise<unknown>;
}

export interface BrowserCommandsApi {
  onCommand: BrowserEvent;
}

export interface BrowserApi {
  tabs: BrowserTabsApi;
  sessions: BrowserSessionsApi;
  storage: BrowserStorageApi;
  i18n: BrowserI18nApi;
  action: BrowserActionApi;
  runtime: BrowserRuntimeApi;
  windows: BrowserWindowsApi;
  commands: BrowserCommandsApi;
}

let injectedBrowser: BrowserApi | null = null;

/** Inject a mock browser instance (used by tests only). */
export function setBrowserForTests(mock: BrowserApi | null): void {
  injectedBrowser = mock;
}

/** Return the Firefox `browser` API object, or throw a clear error. */
export function getBrowser(): BrowserApi {
  if (injectedBrowser) return injectedBrowser;
  const candidate = (globalThis as unknown as { browser?: BrowserApi }).browser;
  if (!candidate) {
    throw new Error(
      "TabNest requires the Firefox `browser` API. Make sure the extension runs inside Firefox.",
    );
  }
  return candidate;
}

/** True when running inside a Firefox extension context. */
export function isBrowserAvailable(): boolean {
  if (injectedBrowser) return true;
  return Boolean((globalThis as unknown as { browser?: BrowserApi }).browser);
}

/** True for URLs Firefox forbids extensions from managing (about:, view-source:, etc.). */
export function isRestrictedUrl(url: string | undefined): boolean {
  if (!url) return true;
  const lower = url.toLowerCase();
  return (
    lower.startsWith("about:") ||
    lower.startsWith("view-source:") ||
    lower.startsWith("moz-extension:") ||
    lower.startsWith("chrome:") ||
    lower.startsWith("data:") ||
    lower.startsWith("javascript:")
  );
}
