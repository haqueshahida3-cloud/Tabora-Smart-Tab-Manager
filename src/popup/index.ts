/**
 * TabNest popup controller (Phase 1).
 *
 * Renders open tabs, search, duplicates, sessions and recently closed
 * tabs. All strings come from the i18n service; all browser access goes
 * through the centralized wrapper. Event listeners are registered once
 * and removed on unload to prevent leaks.
 */

import { getBrowser } from "../core/browser.js";
import { applyI18n, initLocale, t } from "../core/i18n.js";
import { applyTheme, watchSystemTheme } from "../core/theme.js";
import {
  loadPreviousSession,
  loadSettings,
  saveSettings,
} from "../core/storage.js";
import type { LocalePreference, ThemePreference } from "../core/types.js";
import { updateBadge } from "../features/badge.js";
import {
  listRecentlyClosed,
  restoreClosedTab,
} from "../features/closedTabs.js";
import {
  countExtraCopies,
  duplicateTabIdsToClose,
  findDuplicateGroups,
} from "../features/duplicates.js";
import { filterTabs } from "../features/search.js";
import {
  deleteSession,
  exportSessionsJson,
  importSessionsJson,
  listSavedSessions,
  restoreSession,
  saveAllAndClose,
  saveCurrentSession,
} from "../features/sessions.js";
import {
  activateTab,
  closeTab,
  closeTabs,
  duplicateTab,
  listTabs,
  moveTab,
  restoreSnapshots,
  setMuted,
  setPinned,
  RestrictedPageError,
} from "../features/tabs.js";
import { displayHost, escapeHtml, formatDateTime } from "../core/utils.js";
import { logWarn } from "../core/logger.js";

interface PopupElements {
  tabCount: HTMLElement;
  themeSelect: HTMLSelectElement;
  localeSelect: HTMLSelectElement;
  settingsButton: HTMLButtonElement;
  searchInput: HTMLInputElement;
  duplicatesBanner: HTMLElement;
  duplicatesText: HTMLElement;
  closeDuplicatesButton: HTMLButtonElement;
  sessionNameInput: HTMLInputElement;
  saveSessionButton: HTMLButtonElement;
  saveAllCloseButton: HTMLButtonElement;
  restorePreviousButton: HTMLButtonElement;
  tabsList: HTMLElement;
  tabsEmpty: HTMLElement;
  sessionsList: HTMLElement;
  sessionsEmpty: HTMLElement;
  exportButton: HTMLButtonElement;
  importInput: HTMLInputElement;
  closedList: HTMLElement;
  closedEmpty: HTMLElement;
  toast: HTMLElement;
  versionLabel: HTMLElement;
}

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing popup element: #${id}`);
  return element as T;
}

function getElements(): PopupElements {
  return {
    tabCount: requireElement("tabCount"),
    themeSelect: requireElement<HTMLSelectElement>("themeSelect"),
    localeSelect: requireElement<HTMLSelectElement>("localeSelect"),
    settingsButton: requireElement<HTMLButtonElement>("settingsButton"),
    searchInput: requireElement<HTMLInputElement>("searchInput"),
    duplicatesBanner: requireElement("duplicatesBanner"),
    duplicatesText: requireElement("duplicatesText"),
    closeDuplicatesButton: requireElement<HTMLButtonElement>("closeDuplicatesButton"),
    sessionNameInput: requireElement<HTMLInputElement>("sessionNameInput"),
    saveSessionButton: requireElement<HTMLButtonElement>("saveSessionButton"),
    saveAllCloseButton: requireElement<HTMLButtonElement>("saveAllCloseButton"),
    restorePreviousButton: requireElement<HTMLButtonElement>("restorePreviousButton"),
    tabsList: requireElement("tabsList"),
    tabsEmpty: requireElement("tabsEmpty"),
    sessionsList: requireElement("sessionsList"),
    sessionsEmpty: requireElement("sessionsEmpty"),
    exportButton: requireElement<HTMLButtonElement>("exportButton"),
    importInput: requireElement<HTMLInputElement>("importInput"),
    closedList: requireElement("closedList"),
    closedEmpty: requireElement("closedEmpty"),
    toast: requireElement("toast"),
    versionLabel: requireElement("versionLabel"),
  };
}

let els: PopupElements;
let currentTheme: ThemePreference = "system";
let currentLocale: LocalePreference = "system";
let confirmBulkClose = true;
let focusedTabId: number | null = null;
let toastTimer: number | null = null;
let unwatchTheme: (() => void) | null = null;

function showToast(message: string): void {
  els.toast.textContent = message;
  els.toast.hidden = false;
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
    toastTimer = null;
  }, 2600);
}

function showError(error: unknown): void {
  if (error instanceof RestrictedPageError) {
    showToast(t("errorRestrictedPage"));
  } else {
    logWarn("popup error", error);
    showToast(t("errorGeneric"));
  }
}

function faviconHtml(favIconUrl: string | undefined, _title: string): string {
  if (favIconUrl) {
    return `<img class="tab-favicon" src="${escapeHtml(favIconUrl)}" alt="" width="16" height="16" loading="lazy" />`;
  }
  return `<span class="tab-favicon" aria-hidden="true">📄</span>`;
}

async function renderTabs(): Promise<void> {
  const tabs = await listTabs();
  const query = els.searchInput.value;
  const visible = filterTabs(tabs, query);

  els.tabCount.textContent = t(tabs.length === 1 ? "tabCountOne" : "tabCount", [String(tabs.length)]);
  document.title = `TabNest — ${tabs.length}`;

  // Duplicates banner (always based on the full tab list, not the filter).
  const groups = findDuplicateGroups(tabs);
  const extra = countExtraCopies(groups);
  if (extra > 0) {
    els.duplicatesBanner.hidden = false;
    els.duplicatesText.textContent = t(extra === 1 ? "duplicatesFoundOne" : "duplicatesFound", [String(extra)]);
  } else {
    els.duplicatesBanner.hidden = true;
  }

  if (visible.length === 0) {
    els.tabsList.innerHTML = "";
    els.tabsEmpty.hidden = false;
    els.tabsEmpty.textContent = tabs.length === 0 ? t("noTabs") : t("noResults");
    return;
  }
  els.tabsEmpty.hidden = true;

  els.tabsList.innerHTML = visible
    .map((tab) => {
      const muted = tab.mutedInfo?.muted === true;
      const badges: string[] = [];
      if (tab.pinned) badges.push(`<span class="badge">${escapeHtml(t("pinned"))}</span>`);
      if (muted) badges.push(`<span class="badge">${escapeHtml(t("muted"))}</span>`);
      const pinLabel = tab.pinned ? t("unpinTab") : t("pinTab");
      const muteLabel = muted ? t("unmuteTab") : t("muteTab");
      const isFocused = focusedTabId === tab.id ? " is-focused" : "";
      const isActive = tab.active ? " is-active" : "";
      return `<li class="tab-row${isActive}${isFocused}" role="option" aria-selected="${tab.active ? "true" : "false"}" tabindex="0" data-tab-id="${tab.id}" data-action="activate" aria-label="${escapeHtml(t("activateTab"))}: ${escapeHtml(tab.title || tab.url)}">
        ${faviconHtml(tab.favIconUrl, tab.title)}
        <span class="tab-main">
          <span class="tab-title">${escapeHtml(tab.title || tab.url)}</span>
          <span class="tab-url">${escapeHtml(displayHost(tab.url))}</span>
        </span>
        <span class="tab-badges">${badges.join("")}</span>
        <span class="tab-actions">
          <button type="button" class="tab-action" data-action="pin" data-tab-id="${tab.id}" title="${escapeHtml(pinLabel)}" aria-label="${escapeHtml(pinLabel)}">${tab.pinned ? "📌" : "📍"}</button>
          <button type="button" class="tab-action" data-action="mute" data-tab-id="${tab.id}" title="${escapeHtml(muteLabel)}" aria-label="${escapeHtml(muteLabel)}">${muted ? "🔊" : "🔇"}</button>
          <button type="button" class="tab-action" data-action="duplicate" data-tab-id="${tab.id}" title="${escapeHtml(t("duplicateTab"))}" aria-label="${escapeHtml(t("duplicateTab"))}">⧉</button>
          <button type="button" class="tab-action" data-action="moveLeft" data-tab-id="${tab.id}" title="${escapeHtml(t("moveLeft"))}" aria-label="${escapeHtml(t("moveLeft"))}">←</button>
          <button type="button" class="tab-action" data-action="moveRight" data-tab-id="${tab.id}" title="${escapeHtml(t("moveRight"))}" aria-label="${escapeHtml(t("moveRight"))}">→</button>
          <button type="button" class="tab-action is-danger" data-action="close" data-tab-id="${tab.id}" title="${escapeHtml(t("closeTab"))}" aria-label="${escapeHtml(t("closeTab"))}">✕</button>
        </span>
      </li>`;
    })
    .join("");
}

async function renderSessions(): Promise<void> {
  const sessions = await listSavedSessions();
  els.sessionsEmpty.hidden = sessions.length > 0;
  els.sessionsList.innerHTML = sessions
    .map(
      (session) => `<li class="session-row">
        <span class="session-main">
          <span class="session-name">${escapeHtml(session.name)}</span>
          <span class="session-meta">${session.tabs.length} · ${escapeHtml(formatDateTime(session.updatedAt))}</span>
        </span>
        <button type="button" class="button button-small" data-session-action="restore" data-session-id="${escapeHtml(session.id)}">${escapeHtml(t("restore"))}</button>
        <button type="button" class="button button-small button-ghost" data-session-action="delete" data-session-id="${escapeHtml(session.id)}">${escapeHtml(t("delete"))}</button>
      </li>`,
    )
    .join("");
}

async function renderClosed(): Promise<void> {
  const closed = await listRecentlyClosed(10);
  els.closedEmpty.hidden = closed.length > 0;
  els.closedList.innerHTML = closed
    .map(
      (tab) => `<li class="closed-row">
        ${faviconHtml(tab.favIconUrl, tab.title)}
        <span class="closed-main">
          <span class="closed-title">${escapeHtml(tab.title)}</span>
          <span class="closed-url">${escapeHtml(displayHost(tab.url))}</span>
        </span>
        <button type="button" class="button button-small" data-closed-id="${tab.id}">${escapeHtml(t("restore"))}</button>
      </li>`,
    )
    .join("");
}

async function renderAll(): Promise<void> {
  await Promise.all([renderTabs(), renderSessions(), renderClosed()]);
}

function applySettingsToUi(): void {
  els.themeSelect.value = currentTheme;
  els.localeSelect.value = currentLocale;
  applyTheme(currentTheme);
  initLocale(currentLocale);
  applyI18n(document);
  document.documentElement.lang = currentLocale === "system" ? "en" : currentLocale;
}

async function persistSettings(): Promise<void> {
  await saveSettings({
    theme: currentTheme,
    locale: currentLocale,
    showBadge: true,
    confirmBulkClose,
  });
}

async function handleTabAction(action: string, tabId: number): Promise<void> {
  try {
    if (action === "activate") await activateTab(tabId);
    else if (action === "close") await closeTab(tabId);
    else if (action === "pin" || action === "unpin") {
      const browser = getBrowser();
      const tab = await browser.tabs.get(tabId);
      await setPinned(tabId, !tab.pinned);
    } else if (action === "mute" || action === "unmute") {
      const browser = getBrowser();
      const tab = await browser.tabs.get(tabId);
      await setMuted(tabId, tab.mutedInfo?.muted !== true);
    } else if (action === "duplicate") await duplicateTab(tabId);
    else if (action === "moveLeft") await moveTab(tabId, "left");
    else if (action === "moveRight") await moveTab(tabId, "right");
    await renderTabs();
  } catch (error) {
    showError(error);
  }
}

function registerListeners(): void {
  const browser = getBrowser();

  els.searchInput.addEventListener("input", () => {
    void renderTabs();
  });

  els.tabsList.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const button = target.closest<HTMLButtonElement>("button[data-action]");
    const row = target.closest<HTMLElement>("[data-tab-id]");
    if (button) {
      const tabId = Number(button.dataset.tabId);
      if (Number.isFinite(tabId)) void handleTabAction(button.dataset.action ?? "", tabId);
      return;
    }
    if (row) {
      const tabId = Number(row.dataset.tabId);
      if (Number.isFinite(tabId)) void handleTabAction("activate", tabId);
    }
  });

  els.tabsList.addEventListener("keydown", (event) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-tab-id]");
    if (!row) return;
    const tabId = Number(row.dataset.tabId);
    if (!Number.isFinite(tabId)) return;
    if (event.key === "Enter" && (event.target as HTMLElement) === row) {
      event.preventDefault();
      void handleTabAction("activate", tabId);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const rows = [...els.tabsList.querySelectorAll<HTMLElement>("[data-tab-id]")];
      const index = rows.indexOf(row);
      const next = rows[event.key === "ArrowDown" ? index + 1 : index - 1];
      if (next) {
        focusedTabId = Number(next.dataset.tabId);
        next.focus();
        void renderTabs().then(() => {
          const refocused = els.tabsList.querySelector<HTMLElement>(`[data-tab-id="${focusedTabId}"]`);
          refocused?.focus();
        });
      }
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "w") {
      event.preventDefault();
      void handleTabAction("close", tabId);
    }
  });

  els.closeDuplicatesButton.addEventListener("click", () => {
    void (async () => {
      try {
        const tabs = await listTabs();
        const ids = duplicateTabIdsToClose(findDuplicateGroups(tabs));
        if (ids.length === 0) return;
        if (!window.confirm(t("confirmCloseDuplicates", [String(ids.length)]))) return;
        await closeTabs(ids);
        await renderTabs();
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.saveSessionButton.addEventListener("click", () => {
    void (async () => {
      try {
        const name = els.sessionNameInput.value.trim() || t("saveSession");
        await saveCurrentSession(name);
        els.sessionNameInput.value = "";
        showToast(t("sessionSaved"));
        await renderSessions();
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.saveAllCloseButton.addEventListener("click", () => {
    void (async () => {
      try {
        const tabs = await listTabs();
        const confirmKey = tabs.length === 1 ? "saveAllAndCloseConfirmOne" : "saveAllAndCloseConfirm";
        if (confirmBulkClose && !window.confirm(t(confirmKey, [String(tabs.length)]))) return;
        const name = els.sessionNameInput.value.trim() || `Session ${new Date().toLocaleDateString()}`;
        await saveAllAndClose(name);
        els.sessionNameInput.value = "";
        showToast(t("sessionSaved"));
        await renderAll();
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.restorePreviousButton.addEventListener("click", () => {
    void (async () => {
      try {
        const previous = await loadPreviousSession();
        if (!previous || previous.tabs.length === 0) {
          showToast(t("noPreviousSession"));
          return;
        }
        await restoreSnapshots(previous.tabs);
        showToast(t("sessionRestored"));
        await renderTabs();
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.sessionsList.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-session-action]");
    if (!button) return;
    const sessionId = button.dataset.sessionId;
    if (!sessionId) return;
    void (async () => {
      try {
        if (button.dataset.sessionAction === "restore") {
          await restoreSession(sessionId);
          showToast(t("sessionRestored"));
        } else {
          await deleteSession(sessionId);
          showToast(t("sessionDeleted"));
        }
        await renderSessions();
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.closedList.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-closed-id]");
    if (!button) return;
    const id = Number(button.dataset.closedId);
    if (!Number.isFinite(id)) return;
    void (async () => {
      try {
        await restoreClosedTab(id);
        showToast(t("sessionRestored"));
        await renderClosed();
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.exportButton.addEventListener("click", () => {
    void (async () => {
      try {
        const sessions = await listSavedSessions();
        const json = exportSessionsJson(sessions);
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `tabnest-sessions-${new Date().toISOString().slice(0, 10)}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
      } catch (error) {
        showError(error);
      }
    })();
  });

  els.importInput.addEventListener("change", () => {
    void (async () => {
      try {
        const file = els.importInput.files?.[0];
        if (!file) return;
        const text = await file.text();
        const result = await importSessionsJson(text);
        if (result.imported > 0) {
          showToast(t("importSuccess"));
          await renderSessions();
        } else {
          showToast(t("importError"));
        }
      } catch (error) {
        showError(error);
      } finally {
        els.importInput.value = "";
      }
    })();
  });

  els.themeSelect.addEventListener("change", () => {
    void (async () => {
      currentTheme = els.themeSelect.value as ThemePreference;
      applySettingsToUi();
      await persistSettings();
      await renderAll();
    })();
  });

  els.localeSelect.addEventListener("change", () => {
    void (async () => {
      currentLocale = els.localeSelect.value as LocalePreference;
      applySettingsToUi();
      await persistSettings();
      await renderAll();
    })();
  });

  els.settingsButton.addEventListener("click", () => {
    void browser.runtime.openOptionsPage();
  });

  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      els.searchInput.focus();
      els.searchInput.select();
    } else if (event.key === "Escape" && document.activeElement === els.searchInput) {
      els.searchInput.value = "";
      void renderTabs();
      els.searchInput.blur();
    }
  });

  const onTabsChanged = (): void => {
    void (async () => {
      await renderTabs();
      const settings = await loadSettings();
      await updateBadge(settings.showBadge);
    })();
  };
  browser.tabs.onCreated.addListener(onTabsChanged);
  browser.tabs.onUpdated.addListener(onTabsChanged);
  browser.tabs.onRemoved.addListener(onTabsChanged);
  browser.tabs.onMoved.addListener(onTabsChanged);
  browser.tabs.onActivated.addListener(onTabsChanged);

  window.addEventListener("beforeunload", () => {
    browser.tabs.onCreated.removeListener(onTabsChanged);
    browser.tabs.onUpdated.removeListener(onTabsChanged);
    browser.tabs.onRemoved.removeListener(onTabsChanged);
    browser.tabs.onMoved.removeListener(onTabsChanged);
    browser.tabs.onActivated.removeListener(onTabsChanged);
    if (unwatchTheme) unwatchTheme();
    if (toastTimer !== null) window.clearTimeout(toastTimer);
  });
}

async function init(): Promise<void> {
  els = getElements();
  const settings = await loadSettings();
  currentTheme = settings.theme;
  currentLocale = settings.locale;
  confirmBulkClose = settings.confirmBulkClose;
  applySettingsToUi();
  unwatchTheme = watchSystemTheme(currentTheme);

  try {
    const manifest = getBrowser().runtime.getManifest();
    els.versionLabel.textContent = `${t("versionLabel")} ${manifest.version}`;
  } catch {
    els.versionLabel.textContent = "";
  }

  registerListeners();
  await renderAll();
  els.searchInput.focus();
}

void init();
