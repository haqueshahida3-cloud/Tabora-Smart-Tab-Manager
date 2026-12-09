import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 20_000,
    // Ensures dist/ exists before any suite runs, even on a clean clone.
    globalSetup: ["./tests/setup/build-on-demand.ts"],
  },
});
