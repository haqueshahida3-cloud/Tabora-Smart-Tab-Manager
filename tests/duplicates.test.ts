import { describe, expect, it } from "vitest";
import {
  countExtraCopies,
  duplicateTabIdsToClose,
  findDuplicateGroups,
  hasDuplicates,
} from "../src/features/duplicates.js";
import { makeTab } from "./helpers/mockBrowser.js";

describe("duplicates", () => {
  it("finds groups sharing the exact same URL", () => {
    const tabs = [
      makeTab({ id: 1, index: 0, url: "https://a.com" }),
      makeTab({ id: 2, index: 1, url: "https://b.com" }),
      makeTab({ id: 3, index: 2, url: "https://a.com" }),
      makeTab({ id: 4, index: 3, url: "https://a.com" }),
    ];
    const groups = findDuplicateGroups(tabs);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.url).toBe("https://a.com");
    expect(groups[0]?.tabs.map((tab) => tab.id)).toEqual([1, 3, 4]);
  });

  it("returns no groups when all URLs are unique", () => {
    const tabs = [
      makeTab({ id: 1, index: 0, url: "https://a.com" }),
      makeTab({ id: 2, index: 1, url: "https://b.com" }),
    ];
    expect(findDuplicateGroups(tabs)).toEqual([]);
    expect(hasDuplicates(tabs)).toBe(false);
  });

  it("ignores restricted pages", () => {
    const tabs = [
      makeTab({ id: 1, index: 0, url: "about:blank" }),
      makeTab({ id: 2, index: 1, url: "about:blank" }),
    ];
    expect(findDuplicateGroups(tabs)).toEqual([]);
  });

  it("counts extra copies and ids to close (keeps first copy)", () => {
    const tabs = [
      makeTab({ id: 1, index: 0, url: "https://a.com" }),
      makeTab({ id: 2, index: 1, url: "https://a.com" }),
      makeTab({ id: 3, index: 2, url: "https://b.com" }),
      makeTab({ id: 4, index: 3, url: "https://b.com" }),
      makeTab({ id: 5, index: 4, url: "https://b.com" }),
    ];
    const groups = findDuplicateGroups(tabs);
    expect(countExtraCopies(groups)).toBe(3);
    expect(duplicateTabIdsToClose(groups).sort()).toEqual([2, 4, 5]);
  });
});
