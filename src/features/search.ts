/**
 * Tab search: case-insensitive substring match over title + URL.
 * Pure functions only — the popup owns the input element.
 */

import type { TabInfo } from "../core/types.js";

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

/** True when the tab matches the query (normalized internally). */
export function matchesQuery(tab: TabInfo, query: string): boolean {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery) return true;
  const title = (tab.title ?? "").toLowerCase();
  const url = (tab.url ?? "").toLowerCase();
  return title.includes(normalizedQuery) || url.includes(normalizedQuery);
}

/** Filter tabs by query, preserving the original order. */
export function filterTabs(tabs: TabInfo[], query: string): TabInfo[] {
  const normalized = normalizeQuery(query);
  if (!normalized) return [...tabs];
  return tabs.filter((tab) => matchesQuery(tab, normalized));
}
