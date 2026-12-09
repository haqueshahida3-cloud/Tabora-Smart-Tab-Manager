import { describe, expect, it } from "vitest";
import { filterTabs, matchesQuery, normalizeQuery } from "../src/features/search.js";
import { makeTab } from "./helpers/mockBrowser.js";

describe("search", () => {
  const tabs = [
    makeTab({ id: 1, title: "GitHub — Build software", url: "https://github.com/user/repo" }),
    makeTab({ id: 2, title: "Mozilla MDN", url: "https://developer.mozilla.org/docs" }),
    makeTab({ id: 3, title: "বাংলা খবর", url: "https://example.com/news" }),
  ];

  it("normalizes queries (trim + lowercase)", () => {
    expect(normalizeQuery("  GitHub ")).toBe("github");
    expect(normalizeQuery("")).toBe("");
  });

  it("matches by title (case-insensitive)", () => {
    expect(matchesQuery(tabs[0]!, "github")).toBe(true);
    expect(matchesQuery(tabs[0]!, "GITHUB")).toBe(true);
    expect(matchesQuery(tabs[0]!, "build")).toBe(true);
  });

  it("matches by URL", () => {
    expect(matchesQuery(tabs[1]!, "mozilla.org")).toBe(true);
    expect(matchesQuery(tabs[1]!, "developer")).toBe(true);
  });

  it("returns all tabs for an empty query", () => {
    expect(filterTabs(tabs, "")).toHaveLength(3);
    expect(filterTabs(tabs, "   ")).toHaveLength(3);
  });

  it("filters by title or URL and preserves order", () => {
    expect(filterTabs(tabs, "github").map((tab) => tab.id)).toEqual([1]);
    expect(filterTabs(tabs, "example.com").map((tab) => tab.id)).toEqual([3]);
    expect(filterTabs(tabs, "no-such-tab")).toEqual([]);
  });

  it("matches Bangla text", () => {
    expect(filterTabs(tabs, "বাংলা").map((tab) => tab.id)).toEqual([3]);
  });
});
