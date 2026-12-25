import { test, expect } from "@playwright/test";
test("admin routes are private and independent of study assets", async ({
  page,
  request,
}) => {
  const assets: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/study/")) assets.push(r.url());
  });
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(
    page.getByRole("heading", { name: "Welcome back" }),
  ).toBeVisible();
  expect(page.workers()).toHaveLength(0);
  expect(assets).toEqual([]);
  for (const url of ["/api/admin", "/api/admin/media"]) {
    const result = await request.post(url, {
      headers: { "X-Study": "1", Origin: "http://127.0.0.1:3100" },
      data: { action: "list" },
    });
    expect(result.status()).toBe(401);
  }
  expect(
    (
      await request.get("/preview/00000000-0000-4000-8000-000000000000")
    ).status(),
  ).toBe(404);
});
test("the envelope and header share a keyboard accessible calling card", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".pin14").focus();
  await page.keyboard.press("Enter");
  const card = page.getByRole("dialog", { name: "Dinnar Haider" });
  await expect(card).toBeVisible();
  await expect(card.locator("a")).toHaveCount(1);
  await expect(card.locator("a")).toHaveAttribute(
    "href",
    "https://substack.com/@dinnarhaider",
  );
  await page.keyboard.press("Escape");
  await expect(card).not.toBeVisible();
  await expect(page.locator(".pin14")).toBeFocused();
  await page.setViewportSize({ width: 320, height: 710 });
  await page.goto("/about");
  await page.getByLabel("Open calling card").click();
  await expect(card).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByLabel("Close calling card").click();
  expect(page.workers()).toHaveLength(0);
});
