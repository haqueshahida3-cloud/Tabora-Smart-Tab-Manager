/**
 * TabNest options page controller (Phase 1).
 * Every control is wired to a real setting — no placeholder buttons.
 */

import { getBrowser } from "../core/browser.js";
import { applyI18n, initLocale, t } from "../core/i18n.js";
import { logWarn } from "../core/logger.js";
import { applyTheme, watchSystemTheme } from "../core/theme.js";
import { loadSettings, saveSettings } from "../core/storage.js";
import type { LocalePreference, ThemePreference } from "../core/types.js";

function requireElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing options element: #${id}`);
  return element as T;
}

async function init(): Promise<void> {
  const form = requireElement<HTMLFormElement>("settingsForm");
  const themeSelect = requireElement<HTMLSelectElement>("themeSelect");
  const localeSelect = requireElement<HTMLSelectElement>("localeSelect");
  const showBadgeInput = requireElement<HTMLInputElement>("showBadgeInput");
  const confirmBulkCloseInput = requireElement<HTMLInputElement>("confirmBulkCloseInput");
  const status = requireElement("status");
  const versionValue = requireElement("versionValue");

  const settings = await loadSettings();
  themeSelect.value = settings.theme;
  localeSelect.value = settings.locale;
  showBadgeInput.checked = settings.showBadge;
  confirmBulkCloseInput.checked = settings.confirmBulkClose;

  applyTheme(settings.theme);
  initLocale(settings.locale);
  applyI18n(document);
  const unwatch = watchSystemTheme(settings.theme);

  try {
    versionValue.textContent = getBrowser().runtime.getManifest().version;
  } catch {
    versionValue.textContent = "";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void (async () => {
      const next = {
        theme: themeSelect.value as ThemePreference,
        locale: localeSelect.value as LocalePreference,
        showBadge: showBadgeInput.checked,
        confirmBulkClose: confirmBulkCloseInput.checked,
      };
      try {
        await saveSettings(next);
      } catch (error) {
        logWarn("saving settings failed", error);
        status.textContent = t("settingsInvalid");
        status.classList.add("is-error");
        return;
      }
      applyTheme(next.theme);
      initLocale(next.locale);
      applyI18n(document);
      status.classList.remove("is-error");
      status.textContent = t("settingsSaved");
      window.setTimeout(() => {
        status.textContent = "";
      }, 2000);
    })();
  });

  window.addEventListener("beforeunload", () => unwatch());
}

void init();
