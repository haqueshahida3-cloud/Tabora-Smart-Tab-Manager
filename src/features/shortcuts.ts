/**
 * Keyboard shortcut definitions for the popup.
 *
 * Manifest `commands` handle global shortcuts (Alt+Shift+…). This module
 * covers in-popup shortcuts and documents them for the UI hint bar.
 */

export interface PopupShortcut {
  keys: string;
  descriptionKey: string;
}

export const POPUP_SHORTCUTS: PopupShortcut[] = [
  { keys: "Ctrl+K", descriptionKey: "searchLabel" },
  { keys: "↑ / ↓", descriptionKey: "activateTab" },
  { keys: "Enter", descriptionKey: "activateTab" },
  { keys: "Ctrl+W", descriptionKey: "closeTab" },
  { keys: "Esc", descriptionKey: "cancel" },
];

/** True when the event should focus the search input (Ctrl+K or plain /). */
export function isFocusSearchEvent(event: KeyboardEvent): boolean {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") return true;
  if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) return true;
  return false;
}

/** True when the event should close the focused tab row (Ctrl+W). */
export function isCloseFocusedEvent(event: KeyboardEvent): boolean {
  return (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "w";
}
