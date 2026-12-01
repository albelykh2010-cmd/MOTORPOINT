import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 45000,
  use: {
    channel: "msedge",
    headless: true,
    trace: "retain-on-failure",
    reducedMotion: "reduce",
  },
  reporter: "list",
});
