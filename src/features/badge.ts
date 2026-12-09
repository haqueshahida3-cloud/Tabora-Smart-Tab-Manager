/**
 * Toolbar badge showing the open-tab count.
 */

import { getBrowser } from "../core/browser.js";

export async function updateBadge(showBadge: boolean): Promise<number> {
  const browser = getBrowser();
  const tabs = await browser.tabs.query({});
  const count = tabs.length;
  if (showBadge) {
    await browser.action.setBadgeText({ text: String(count) });
    await browser.action.setBadgeBackgroundColor({ color: "#2563eb" });
  } else {
    await browser.action.setBadgeText({ text: "" });
  }
  return count;
}
