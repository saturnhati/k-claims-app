import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const hasTestEnv = fs.existsSync(path.join(process.cwd(), ".env.test"));
if (!hasTestEnv && !process.env.CI) {
  throw new Error(
    "Manca .env.test: i test devono girare sul Notion di test, non sul DB reale.",
  );
}

export default defineConfig({
  testDir: "./tests",
  testIgnore: [/demo\.spec\.ts$/, /unit\//],
  timeout: 120_000,
  expect: { timeout: 20_000 },
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3100",
    channel: "chrome",
    headless: true,
  },
  webServer: {
    command: "pnpm exec tsx src/index.ts",
    url: "http://localhost:3100/api/health",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      ENV_FILE: ".env.test",
      PORT: "3100",
      DATA_DIR: path.join(process.cwd(), "data-test"),
    },
  },
});
