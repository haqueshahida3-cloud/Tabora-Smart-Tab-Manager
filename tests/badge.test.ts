import { afterEach, describe, expect, it } from "vitest";
import { updateBadge } from "../src/features/badge.js";
import { installMockBrowser, makeTab, uninstallMockBrowser } from "./helpers/mockBrowser.js";

afterEach(() => uninstallMockBrowser());

describe("badge", () => {
  it("shows the tab count when enabled", async () => {
    const { state } = installMockBrowser([
      makeTab({ id: 1, index: 0 }),
      makeTab({ id: 2, index: 1 }),
      makeTab({ id: 3, index: 2 }),
    ]);
    const count = await updateBadge(true);
    expect(count).toBe(3);
    expect(state.badgeText).toBe("3");
    expect(state.badgeColor).not.toBe("");
  });

  it("clears the badge when disabled", async () => {
    const { state } = installMockBrowser([makeTab({ id: 1, index: 0 })]);
    await updateBadge(false);
    expect(state.badgeText).toBe("");
  });
});
