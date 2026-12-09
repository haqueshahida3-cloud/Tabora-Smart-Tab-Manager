/**
 * Recently closed tabs via the Firefox `sessions` API.
 */

import { getBrowser } from "../core/browser.js";
import type { RecentlyClosedTab } from "../core/types.js";

export async function listRecentlyClosed(maxResults = 10): Promise<RecentlyClosedTab[]> {
  const browser = getBrowser();
  const closed = await browser.sessions.getRecentlyClosed({ maxResults });
  return closed
    .filter((entry) => entry?.tab?.url)
    .map((entry) => ({
      id: entry.tab.id,
      title: entry.tab.title ?? entry.tab.url,
      url: entry.tab.url,
      favIconUrl: entry.tab.favIconUrl,
      lastModified: entry.lastModified ?? Date.now(),
    }))
    .sort((a, b) => b.lastModified - a.lastModified);
}

export async function restoreClosedTab(sessionId: number): Promise<void> {
  const browser = getBrowser();
  await browser.sessions.restore(sessionId);
}

export async function restoreMostRecentClosed(): Promise<boolean> {
  const closed = await listRecentlyClosed(1);
  const latest = closed[0];
  if (!latest) return false;
  await restoreClosedTab(latest.id);
  return true;
}
