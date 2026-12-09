/**
 * Tab operations service.
 *
 * Every mutation goes through the centralized browser wrapper and is
 * guarded: restricted pages are refused with a typed error instead of
 * throwing, so the UI can show a friendly message.
 */

import { getBrowser, isRestrictedUrl } from "../core/browser.js";
import type { TabInfo, TabSnapshot } from "../core/types.js";

export class RestrictedPageError extends Error {
  constructor(url?: string) {
    super(url ? `Restricted page cannot be managed: ${url}` : "Restricted page cannot be managed");
    this.name = "RestrictedPageError";
  }
}

export async function listTabs(): Promise<TabInfo[]> {
  const browser = getBrowser();
  const tabs = await browser.tabs.query({});
  return [...tabs].sort((a, b) => a.index - b.index);
}

export async function activateTab(tabId: number): Promise<void> {
  const browser = getBrowser();
  const tab = await browser.tabs.get(tabId);
  await browser.tabs.update(tabId, { active: true });
  if (typeof tab.windowId === "number") {
    await browser.windows.update(tab.windowId, { focused: true });
  }
}

export async function closeTab(tabId: number): Promise<void> {
  const browser = getBrowser();
  await browser.tabs.remove(tabId);
}

export async function closeTabs(tabIds: number[]): Promise<void> {
  if (tabIds.length === 0) return;
  const browser = getBrowser();
  await browser.tabs.remove(tabIds);
}

export async function setPinned(tabId: number, pinned: boolean): Promise<void> {
  const browser = getBrowser();
  const tab = await browser.tabs.get(tabId);
  if (isRestrictedUrl(tab.url)) throw new RestrictedPageError(tab.url);
  await browser.tabs.update(tabId, { pinned });
}

export async function setMuted(tabId: number, muted: boolean): Promise<void> {
  const browser = getBrowser();
  const tab = await browser.tabs.get(tabId);
  if (isRestrictedUrl(tab.url)) throw new RestrictedPageError(tab.url);
  await browser.tabs.update(tabId, { muted });
}

export async function duplicateTab(tabId: number): Promise<TabInfo> {
  const browser = getBrowser();
  const tab = await browser.tabs.get(tabId);
  if (isRestrictedUrl(tab.url)) throw new RestrictedPageError(tab.url);
  return browser.tabs.duplicate(tabId);
}

/** Move a tab one position left/right within its window. Returns the new index. */
export async function moveTab(tabId: number, direction: "left" | "right"): Promise<number> {
  const browser = getBrowser();
  const tab = await browser.tabs.get(tabId);
  const delta = direction === "left" ? -1 : 1;
  const targetIndex = Math.max(0, tab.index + delta);
  const moved = await browser.tabs.move(tabId, { index: targetIndex, windowId: tab.windowId });
  return moved.index;
}

export function toSnapshot(tab: TabInfo): TabSnapshot {
  return {
    url: tab.url ?? "",
    title: tab.title ?? "",
    favIconUrl: tab.favIconUrl,
    pinned: tab.pinned === true,
    muted: tab.mutedInfo?.muted === true,
  };
}

/** Snapshot every tab that is safe to restore later (skips restricted pages). */
export function snapshotTabs(tabs: TabInfo[]): TabSnapshot[] {
  return tabs
    .filter((tab) => tab.url && !isRestrictedUrl(tab.url))
    .map(toSnapshot);
}

/**
 * Restore a list of snapshots by opening each URL in a new tab.
 * Returns how many tabs were opened. Restricted URLs are skipped so a
 * corrupted session can never open browser-internal pages.
 */
export async function restoreSnapshots(snapshots: TabSnapshot[]): Promise<number> {
  const browser = getBrowser();
  let opened = 0;
  for (const snapshot of snapshots) {
    if (!snapshot.url || isRestrictedUrl(snapshot.url)) continue;
    try {
      const created = await browser.tabs.create({
        url: snapshot.url,
        active: opened === 0,
        pinned: snapshot.pinned === true,
      });
      if (snapshot.muted === true) {
        try {
          await browser.tabs.update(created.id, { muted: true });
        } catch {
          // Muting is best-effort; the tab is still restored.
        }
      }
      opened += 1;
    } catch {
      // Skip tabs that fail to open (e.g. invalid URL) and keep going.
    }
  }
  return opened;
}
