/**
 * Internationalization service.
 *
 * Firefox picks the `_locales` catalog from the browser UI language
 * automatically. TabNest additionally bundles both catalogs so the user
 * can override the language in Settings (English / Bangla / System).
 * All UI strings go through {@link t} — never hard-coded in components.
 */

import enMessages from "../../_locales/en/messages.json" with { type: "json" };
import bnMessages from "../../_locales/bn/messages.json" with { type: "json" };
import { getBrowser } from "./browser.js";
import type { LocalePreference } from "./types.js";

type MessageCatalog = Record<string, { message: string }>;

const CATALOGS: Record<"en" | "bn", MessageCatalog> = {
  en: enMessages as MessageCatalog,
  bn: bnMessages as MessageCatalog,
};

let activeLocale: "en" | "bn" = "en";
let activePreference: LocalePreference = "system";

export function resolveLocale(preference: LocalePreference, uiLanguage?: string): "en" | "bn" {
  if (preference === "en" || preference === "bn") return preference;
  const language = (uiLanguage ?? "").toLowerCase();
  if (language.startsWith("bn")) return "bn";
  return "en";
}

export function setLocale(preference: LocalePreference, uiLanguage?: string): "en" | "bn" {
  activePreference = preference;
  activeLocale = resolveLocale(preference, uiLanguage);
  return activeLocale;
}

export function getActiveLocale(): "en" | "bn" {
  return activeLocale;
}

export function getLocalePreference(): LocalePreference {
  return activePreference;
}

/** Translate a message key, substituting `$1`, `$2`, … and `{name}` placeholders. */
export function t(key: string, substitutions: Array<string | number> = []): string {
  const catalog = CATALOGS[activeLocale];
  const entry = catalog[key] ?? CATALOGS.en[key];
  let text = entry?.message ?? key;
  substitutions.forEach((value, index) => {
    text = text.split(`$${index + 1}`).join(String(value));
    text = text.split(`{${index + 1}}`).join(String(value));
  });
  // Named placeholders such as `{count}` are filled in order of appearance.
  let placeholderIndex = 0;
  text = text.replace(/\{[a-zA-Z_]+\}/g, (match) => {
    const value = substitutions[placeholderIndex];
    placeholderIndex += 1;
    return value === undefined ? match : String(value);
  });
  return text;
}

/** Initialize from the stored preference + Firefox UI language. */
export function initLocale(preference: LocalePreference): "en" | "bn" {
  let uiLanguage: string;
  try {
    uiLanguage = getBrowser().i18n.getUILanguage();
  } catch {
    uiLanguage = "en";
  }
  return setLocale(preference, uiLanguage);
}

/** Apply `data-i18n` / `data-i18n-placeholder` / `data-i18n-title` attributes in a root. */
export function applyI18n(root: ParentNode): void {
  root.querySelectorAll<HTMLElement>("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (key) element.textContent = t(key);
  });
  root.querySelectorAll<HTMLElement>("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (key) element.setAttribute("placeholder", t(key));
  });
  root.querySelectorAll<HTMLElement>("[data-i18n-title]").forEach((element) => {
    const key = element.dataset.i18nTitle;
    if (key) element.setAttribute("title", t(key));
  });
  root.querySelectorAll<HTMLElement>("[data-i18n-aria-label]").forEach((element) => {
    const key = element.dataset.i18nAriaLabel;
    if (key) element.setAttribute("aria-label", t(key));
  });
}
