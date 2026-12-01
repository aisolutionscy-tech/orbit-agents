import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: "http://127.0.0.1:5173",
    browserName: "chromium",
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop-chromium",
      use: { viewport: { width: 1280, height: 800 } },
    },
    { name: "mobile-chromium", use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: [
    {
      command: "pnpm --filter @orbit/api start",
      url: "http://127.0.0.1:3000/health",
      reuseExistingServer: false,
    },
    {
      command:
        "pnpm --filter @orbit/web exec vite preview --host 127.0.0.1 --port 5173 --strictPort",
      url: "http://127.0.0.1:5173",
      reuseExistingServer: false,
    },
  ],
});
