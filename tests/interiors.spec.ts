import { test, expect } from "@playwright/test";

test("direct projects bypass the study and combine filters", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const requests: string[] = [];
  page.on("request", (req) => {
    if (req.url().includes("/study/")) requests.push(req.url());
  });
  await page.goto("/projects");
  await page.getByLabel("Technology").selectOption("Python");
  await expect(page.locator(".gallery h2")).toHaveText("Spatial partitions");
  await page.getByLabel("Year").selectOption("2026");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await page.getByLabel("Year").selectOption("");
  await page.getByLabel("Technology").selectOption("");
  await page.getByLabel("Category").selectOption("Graphics");
  await expect(page.locator(".gallery h2")).toHaveCount(2);
  await page.getByRole("searchbox").fill("curves");
  await page.locator(".gallery a.row").click();
  await expect(page).toHaveURL("/projects/project-01");
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.getByText("13", { exact: true })).toBeVisible();
  expect(requests).toEqual([]);
  expect(page.workers()).toHaveLength(0);
});
test("essay saves, sepia, reading position, sharing and long text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/writing/article-01");
  await page.getByText("Sepia", { exact: true }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.getByLabel("Copy link").click();
  await expect(page.getByText("Link copied")).toBeVisible();
  await page.evaluate(() => scrollTo(0, 1000));
  await page.waitForTimeout(450);
  await page.goto("/writing");
  await page.locator(".saved summary").click();
  await page.locator(".saved a").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "sepia");
  await page.getByRole("button", { name: /Resume at/ }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(600);
  await page.evaluate(() => {
    const prose = document.querySelector(".prose")!;
    const p = prose.querySelector("p")!;
    for (let i = 0; i < 160; i++) prose.appendChild(p.cloneNode(true));
  });
  expect(
    await page
      .locator(".prose")
      .evaluate((e) => e.textContent!.split(/\s+/).length),
  ).toBeGreaterThan(5000);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect
    .poll(() =>
      page
        .locator(".meter")
        .evaluate((e) => e.getBoundingClientRect().width / innerWidth),
    )
    .toBeGreaterThan(0.99);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".reader-tools")).toBeHidden();
});
test("chapter navigation, code, graph and algorithm controls", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/learn/lesson-01");
  await page.getByText("Copy code").click();
  await expect(page.getByText("Copied", { exact: true })).toBeVisible();
  await page.locator(".rail summary").click();
  await expect(page.locator(".rail a").first()).toBeHidden();
  await page.locator(".rail summary").click();
  await page.locator(".rail a").nth(1).click();
  await expect(page).toHaveURL("/learn/lesson-02");
  await page.goto("/learn/lesson-05");
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.getByText("y = 1.1x²")).toBeVisible();
  await page.goto("/learn/lesson-04");
  await page.getByText("Next step").click();
  await page.getByText("Next step").click();
  await expect(page.getByText(/Found 9/)).toBeVisible();
});

test("search ranks a transposition and the reader expands notes beside the text", async ({
  page,
}) => {
  await page.goto("/search");
  await page.getByRole("searchbox").fill("margnis");
  await expect(page.locator(".lookup .row").first()).toContainText(
    "The quiet work of margins",
  );
  await page.locator(".lookup .row").first().click();
  const ref = page.locator("[data-footnote-ref]").first();
  await ref.click();
  await expect(page.locator(".note-popover")).toContainText(
    "fictional passage",
  );
  await page.keyboard.press("Escape");
  await expect(ref).toBeFocused();
  await expect(page.locator(".note-popover")).toHaveCount(0);
  await ref.click();
  await page.getByLabel("Close footnote").click();
  await expect(ref).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".folio i")).toHaveText(/\d+ \/ \d+/);
});

test("archive waits for a query and retries only its own body text", async ({
  page,
}) => {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/search.json")) urls.push(request.url());
  });
  await page.goto("/projects");
  const field = page.getByRole("searchbox");
  await field.focus();
  await field.press("Tab");
  expect(urls).toEqual([]);
  await page.route("**/search.json?section=projects", (route) =>
    route.fulfill({ status: 503 }),
  );
  await field.fill("rosette");
  const retry = page.getByRole("button", { name: "Retry full search" });
  await expect(retry).toBeVisible();
  await page.unroute("**/search.json?section=projects");
  await retry.click();
  await expect(field).toBeFocused();
  await expect(page.locator(".gallery h2")).toContainText([
    "Parametric curves",
  ]);
  await expect(field).toHaveValue("rosette");
  expect(urls).toHaveLength(2);
  expect(
    urls.every((url) => url.endsWith("/search.json?section=projects")),
  ).toBe(true);
});

test("Escape closes only the top reader control", async ({ page }) => {
  await page.goto("/writing/article-01");
  await page.getByRole("button", { name: "Focus", exact: true }).click();
  const ref = page.locator("[data-footnote-ref]").first();
  await ref.click();
  await expect(ref).toHaveAttribute(
    "aria-controls",
    (await page.locator(".note-popover").getAttribute("id")) as string,
  );
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".note-popover")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(ref).toBeFocused();
  await expect(page.getByRole("button", { name: "Exit focus" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("header")).toBeVisible();
});
