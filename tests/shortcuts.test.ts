import { describe, expect, it } from "vitest";
import { isCloseFocusedEvent, isFocusSearchEvent } from "../src/features/shortcuts.js";

function keyEvent(partial: Partial<KeyboardEvent>): KeyboardEvent {
  return {
    key: "",
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    ...partial,
  } as KeyboardEvent;
}

describe("shortcuts", () => {
  it("detects focus-search events (Ctrl+K and /)", () => {
    expect(isFocusSearchEvent(keyEvent({ key: "k", ctrlKey: true }))).toBe(true);
    expect(isFocusSearchEvent(keyEvent({ key: "K", metaKey: true }))).toBe(true);
    expect(isFocusSearchEvent(keyEvent({ key: "/" }))).toBe(true);
    expect(isFocusSearchEvent(keyEvent({ key: "a" }))).toBe(false);
    expect(isFocusSearchEvent(keyEvent({ key: "/", ctrlKey: true }))).toBe(false);
  });

  it("detects close-focused events (Ctrl+W)", () => {
    expect(isCloseFocusedEvent(keyEvent({ key: "w", ctrlKey: true }))).toBe(true);
    expect(isCloseFocusedEvent(keyEvent({ key: "W", metaKey: true }))).toBe(true);
    expect(isCloseFocusedEvent(keyEvent({ key: "w" }))).toBe(false);
  });
});
