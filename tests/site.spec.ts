import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("navigation, browser history, theme and reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "3D effects" }),
  ).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByLabel("Next sculpture").click();
  await expect(page.locator(".figbar strong")).toHaveText("Assembly");
  await page.getByLabel("Switch theme").click();
  for (const name of ["About", "Projects", "Learn", "Writing"]) {
    await page
      .getByRole("navigation")
      .getByText(name, { exact: false })
      .click();
    await expect(page).toHaveURL("/" + name.toLowerCase());
  }
  await page.goBack();
  await expect(page).toHaveURL("/learn");
  await page.goForward();
  await expect(page).toHaveURL("/writing");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("keyboard search, interaction and reader preferences", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("About me").waitFor();
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("grid");
  await expect(page.locator("mark").first()).toBeVisible();
  await input.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.keyboard.press("Control+k");
  await input.fill("grid");
  await expect(page.locator("mark").first()).toBeVisible();
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(page).toHaveURL("/learn/lesson-01");
  await page.getByRole("slider").press("ArrowRight");
  await expect(page.getByText("4 × 4 = 16")).toBeVisible();
  await page.getByLabel("16", { exact: true }).check();
  await expect(page.getByText("Correct.")).toBeVisible();
  await page.getByText("Show solution").click();
  await expect(page.locator(".katex").first()).toBeVisible();
  await page.getByText("Mark lesson complete").click();
  await expect(page.getByText("Completed ✓")).toBeVisible();
  await page.getByRole("button", { name: "Focus" }).click();
  await expect(page.locator("header")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("header")).toBeVisible();
});
test("direct links, no browser failures and automatic accessibility audit", async ({
  page,
  request,
}) => {
  const issues: string[] = [];
  page.on("pageerror", (e) => issues.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") issues.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) issues.push(r.url());
  });
  const links = new Set<string>();
  for (const path of [
    "/",
    "/about",
    "/projects",
    "/projects/project-01",
    "/learn",
    "/learn/lesson-01",
    "/writing",
    "/writing/article-01",
    "/search",
  ]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await page.waitForLoadState("networkidle");
    for (const href of await page
      .locator("a[href^='/']")
      .evaluateAll((els) => els.map((a) => a.getAttribute("href")!)))
      links.add(href);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of results.violations)
      issues.push(
        path + " " + v.id + " " + v.nodes.map((n) => n.target).join(","),
      );
  }
  for (const url of links)
    expect((await request.get(url)).ok(), url).toBe(true);
  expect(issues).toEqual([]);
});
test("responsive layouts and touch menu", async ({ browser }) => {
  const screen = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  const page = await screen.newPage();
  for (const path of [
    "/",
    "/projects",
    "/learn/lesson-01",
    "/writing/article-01",
  ]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: width > 1440 ? 1300 : 844 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path + " " + width,
      ).toBeLessThanOrEqual(width);
    }
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole("button", { name: "Menu" }).tap();
  await page.getByRole("navigation").getByText("projects").tap();
  await expect(page).toHaveURL("/projects");
  await screen.close();
});
test("WebGL disabled still provides art and controls", async ({
  playwright,
}) => {
  const browser = await playwright.chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    args: ["--disable-webgl"],
  });
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:3100/");
  await page.getByLabel("Next sculpture").click();
  await expect(page.locator(".stage img")).toHaveAttribute(
    "src",
    "/art/1.webp",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  await browser.close();
});
test("one live canvas across routes and context loss recovery", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator(".stage")).toHaveAttribute("data-active", "true");
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.abs(
          document.querySelector(".substack")!.getBoundingClientRect().bottom -
            document.querySelector(".figbar")!.getBoundingClientRect().bottom,
        ),
      ),
    )
    .toBeLessThan(10);
  await page.locator(".stage").hover();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 35000 });
  const canvas = await page.locator("canvas").elementHandle();
  await page.mouse.move(810, 310);
  await page.mouse.down();
  await page.mouse.move(880, 350);
  await page.mouse.up();
  await page.getByRole("navigation").getByText("learn").click();
  await expect(page).toHaveURL("/learn");
  expect(
    await canvas?.evaluate((el) => el === document.querySelector("canvas")),
  ).toBe(true);
  await page
    .locator("canvas")
    .evaluate((el) =>
      (el as HTMLCanvasElement)
        .getContext("webgl2")
        ?.getExtension("WEBGL_lose_context")
        ?.loseContext(),
    );
  await expect(page.getByLabel("Retry 3D")).toBeVisible();
  await expect(page.locator(".stage img")).toHaveCSS("opacity", "1");
});
