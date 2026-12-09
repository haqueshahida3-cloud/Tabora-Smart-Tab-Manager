import { afterEach, describe, expect, it } from "vitest";
import { getBrowser, isBrowserAvailable, isRestrictedUrl } from "../src/core/browser.js";
import { installMockBrowser, uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("browser wrapper", () => {
  it("returns the injected browser in tests", () => {
    const { browser } = installMockBrowser([]);
    expect(getBrowser()).toBe(browser);
    expect(isBrowserAvailable()).toBe(true);
  });

  it("detects restricted URLs", () => {
    expect(isRestrictedUrl("about:blank")).toBe(true);
    expect(isRestrictedUrl("about:config")).toBe(true);
    expect(isRestrictedUrl("view-source:https://example.com")).toBe(true);
    expect(isRestrictedUrl("moz-extension://abc/popup.html")).toBe(true);
    expect(isRestrictedUrl("data:text/html,hi")).toBe(true);
    expect(isRestrictedUrl("https://example.com")).toBe(false);
    expect(isRestrictedUrl("http://localhost:3000")).toBe(false);
    expect(isRestrictedUrl(undefined)).toBe(true);
    expect(isRestrictedUrl("")).toBe(true);
  });
});
