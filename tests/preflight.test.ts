import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

function check(extra: Record<string, string | undefined> = {}) {
  return spawnSync(process.execPath, ["scripts/preflight.mjs"], {
    encoding: "utf8",
    env: {
      NODE_ENV: "production",
      SITE_URL: "https://study.example.invalid",
      PREVIEW_CONTENT: "false",
      ...extra,
    },
  });
}
const managed = {
  SUPABASE_URL: "https://database.example.invalid",
  ADMIN_ORIGIN: "https://study.example.invalid",
  ADMIN_USER_ID: "85607d35-a24a-44ce-974a-f105ac3a3d2c",
  SUPABASE_PUBLISHABLE_KEY: "public-fixture",
  SUPABASE_SECRET_KEY: "private-fixture",
  CMS_LIBRARY: "database",
};
it("accepts file and managed releases in isolated checks", () => {
  expect(check().status).toBe(0);
  expect(check(managed).status).toBe(0);
});
it.each([
  { PREVIEW_CONTENT: "true" },
  { VERCEL_ENV: "production" },
  { CMS_LIBRARY: "database" },
  { CMS_LIBRARY: "databse" },
  { ...managed, ADMIN_ORIGIN: "https://different.example.invalid" },
  { ...managed, NEXT_PUBLIC_LEAK: managed.SUPABASE_SECRET_KEY },
])("blocks unsafe release configuration without printing keys", (settings) => {
  const result = check(settings);
  expect(result.status).toBe(1);
  expect(result.stderr).not.toContain(managed.SUPABASE_SECRET_KEY);
});
