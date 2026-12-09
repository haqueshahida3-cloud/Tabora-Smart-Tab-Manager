/**
 * Theme service: dark / light / system.
 *
 * The resolved theme is applied as `data-theme` on `<html>`; CSS variables
 * in popup.css / options.css do the rest. System mode follows
 * `prefers-color-scheme` live.
 */

import type { ThemePreference } from "./types.js";

export type ResolvedTheme = "dark" | "light";

export function resolveTheme(preference: ThemePreference, prefersDark: boolean): ResolvedTheme {
  if (preference === "dark") return "dark";
  if (preference === "light") return "light";
  return prefersDark ? "dark" : "light";
}

export function systemPrefersDark(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyTheme(preference: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(preference, systemPrefersDark());
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  return resolved;
}

/** Re-apply the theme when the OS theme changes while in system mode. */
export function watchSystemTheme(preference: ThemePreference): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  const listener = (): void => {
    if (preference === "system") applyTheme("system");
  };
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}
