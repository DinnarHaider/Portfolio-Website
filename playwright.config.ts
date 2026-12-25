import { defineConfig } from "@playwright/test";
const port = 3197;
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 90000,
  workers: 1,
  expect: { timeout: 15000 },
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
    reducedMotion: "reduce",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port " + port,
    url: baseURL,
    env: {
      SUPABASE_URL: "",
      SUPABASE_SECRET_KEY: "",
      SUPABASE_PUBLISHABLE_KEY: "",
      ADMIN_USER_ID: "",
      ADMIN_ORIGIN: baseURL,
      PREVIEW_CONTENT: "true",
      SUBSTACK_FEED: "",
    },
    reuseExistingServer: false,
  },
});
