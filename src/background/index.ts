/**
 * TabNest background script (Firefox MV3 `background.scripts`).
 *
 * Responsibilities:
 * - Keep the tab-count badge up to date (single listener set, no leaks).
 * - Handle global keyboard commands from the manifest.
 * - Maintain an automatic "previous session" backup so the popup can
 *   offer "Restore previous session" using only Firefox APIs.
 *
 * Firefox MV3 background scripts are long-lived event pages; all listeners
 * are registered once at startup and never re-registered.
 */

import { getBrowser } from "../core/browser.js";
import { loadPreviousSession, loadSettings, savePreviousSession } from "../core/storage.js";
import { updateBadge } from "../features/badge.js";
import { restoreMostRecentClosed } from "../features/closedTabs.js";
import { countExtraCopies, duplicateTabIdsToClose, findDuplicateGroups } from "../features/duplicates.js";
import { saveCurrentSession } from "../features/sessions.js";
import { closeTabs, listTabs, snapshotTabs } from "../features/tabs.js";
import { createSession } from "../core/storage.js";
import { logInfo, logWarn } from "../core/logger.js";

let badgeRefreshQueued = false;

async function refreshBadge(): Promise<void> {
  if (badgeRefreshQueued) return;
  badgeRefreshQueued = true;
  try {
    const settings = await loadSettings();
    await updateBadge(settings.showBadge);
  } catch (error) {
    logWarn("badge refresh failed", error);
  } finally {
    badgeRefreshQueued = false;
  }
}

/** Persist the current tabs as the previous-session backup (best effort). */
async function backupCurrentTabs(reason: string): Promise<void> {
  try {
    const tabs = await listTabs();
    const snapshots = snapshotTabs(tabs);
    if (snapshots.length === 0) return;
    const existing = await loadPreviousSession();
    // Avoid overwriting a fresh backup with an identical snapshot.
    if (
      existing &&
      existing.tabs.length === snapshots.length &&
      existing.tabs.every((tab, index) => tab.url === snapshots[index]?.url)
    ) {
      return;
    }
    await savePreviousSession(createSession(`Previous session (${reason})`, snapshots));
  } catch (error) {
    logWarn("previous-session backup failed", error);
  }
}

async function handleCommand(command: string): Promise<void> {
  try {
    if (command === "close-duplicates") {
      const tabs = await listTabs();
      const groups = findDuplicateGroups(tabs);
      const ids = duplicateTabIdsToClose(groups);
      if (ids.length > 0) await closeTabs(ids);
      logInfo(`closed ${ids.length} duplicate tabs (${countExtraCopies(groups)} extra copies)`);
    } else if (command === "save-session") {
      const session = await saveCurrentSession("Quick session");
      logInfo(`saved session "${session.name}" with ${session.tabs.length} tabs`);
    } else if (command === "restore-last-closed") {
      const restored = await restoreMostRecentClosed();
      logInfo(`restore last closed: ${restored ? "restored" : "nothing to restore"}`);
    }
  } catch (error) {
    logWarn(`command "${command}" failed`, error);
  } finally {
    await refreshBadge();
  }
}

function registerListeners(): void {
  const browser = getBrowser();

  const onTabsChanged = (): void => {
    void refreshBadge();
  };
  browser.tabs.onCreated.addListener(onTabsChanged);
  browser.tabs.onUpdated.addListener(onTabsChanged);
  browser.tabs.onRemoved.addListener(onTabsChanged);
  browser.tabs.onMoved.addListener(onTabsChanged);
  browser.tabs.onActivated.addListener(onTabsChanged);

  browser.commands.onCommand.addListener((...args: unknown[]) => {
    const command = args[0];
    if (typeof command === "string") void handleCommand(command);
  });

  browser.runtime.onStartup.addListener(() => {
    void (async () => {
      await refreshBadge();
      await backupCurrentTabs("startup");
    })();
  });

  browser.runtime.onInstalled.addListener(() => {
    void (async () => {
      await refreshBadge();
      await backupCurrentTabs("install");
    })();
  });
}

async function init(): Promise<void> {
  registerListeners();
  await refreshBadge();
  await backupCurrentTabs("background-start");
  logInfo("background ready");
}

void init();
