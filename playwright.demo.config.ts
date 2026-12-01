import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: /demo\.spec\.ts$/,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3200",
    channel: "chrome",
    headless: true,
  },
  webServer: {
    command: "node scripts/serve-public.mjs",
    url: "http://localhost:3200/healthz",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
    env: {
      PORT: "3200",
    },
  },
});
