import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: "http://127.0.0.1:5173", browserName: "chromium" },
  webServer: [
    {
      command: "pnpm --filter @orbit/api start",
      url: "http://127.0.0.1:3000/health",
      reuseExistingServer: false,
    },
    {
      command: "pnpm --filter @orbit/web dev",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: false,
    },
  ],
});
