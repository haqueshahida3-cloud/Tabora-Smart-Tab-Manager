import { afterEach, describe, expect, it } from "vitest";
import { getActiveLocale, resolveLocale, setLocale, t } from "../src/core/i18n.js";
import { uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("i18n", () => {
  it("resolves explicit preferences", () => {
    expect(resolveLocale("en", "bn")).toBe("en");
    expect(resolveLocale("bn", "en")).toBe("bn");
  });

  it("resolves system from the UI language", () => {
    expect(resolveLocale("system", "bn-BD")).toBe("bn");
    expect(resolveLocale("system", "en-US")).toBe("en");
    expect(resolveLocale("system", "fr-FR")).toBe("en");
  });

  it("translates keys in English and Bangla", () => {
    setLocale("en", "en");
    expect(t("saveSession")).toBe("Save session");
    expect(t("tabCount", ["5"])).toBe("5 tabs");

    setLocale("bn", "bn");
    expect(t("saveSession")).toBe("সেশন সংরক্ষণ");
    expect(t("tabCount", ["5"])).toBe("5টি ট্যাব");
    expect(getActiveLocale()).toBe("bn");
  });

  it("falls back to the key for unknown messages", () => {
    setLocale("en", "en");
    expect(t("doesNotExist")).toBe("doesNotExist");
  });
});
