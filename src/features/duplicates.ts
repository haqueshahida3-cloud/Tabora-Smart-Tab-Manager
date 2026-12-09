/**
 * Duplicate-tab detection.
 *
 * Two tabs are duplicates when they share the exact same URL. The first
 * tab (lowest index) in each group is kept; the rest are "extra" copies.
 * Restricted pages (about:, etc.) are ignored — they have no stable URL
 * identity worth deduplicating.
 */

import { isRestrictedUrl } from "../core/browser.js";
import type { DuplicateGroup, TabInfo } from "../core/types.js";

export function findDuplicateGroups(tabs: TabInfo[]): DuplicateGroup[] {
  const byUrl = new Map<string, TabInfo[]>();
  for (const tab of tabs) {
    const url = tab.url ?? "";
    if (!url || isRestrictedUrl(url)) continue;
    const group = byUrl.get(url);
    if (group) group.push(tab);
    else byUrl.set(url, [tab]);
  }
  const groups: DuplicateGroup[] = [];
  for (const [url, groupTabs] of byUrl) {
    if (groupTabs.length > 1) {
      groups.push({
        url,
        tabs: [...groupTabs].sort((a, b) => a.index - b.index),
      });
    }
  }
  return groups.sort((a, b) => a.url.localeCompare(b.url));
}

/** Total number of extra copies across all groups. */
export function countExtraCopies(groups: DuplicateGroup[]): number {
  return groups.reduce((sum, group) => sum + Math.max(0, group.tabs.length - 1), 0);
}

/** IDs of tabs to close to remove duplicates (keeps the first copy of each URL). */
export function duplicateTabIdsToClose(groups: DuplicateGroup[]): number[] {
  const ids: number[] = [];
  for (const group of groups) {
    for (const tab of group.tabs.slice(1)) ids.push(tab.id);
  }
  return ids;
}

export function hasDuplicates(tabs: TabInfo[]): boolean {
  return findDuplicateGroups(tabs).length > 0;
}
