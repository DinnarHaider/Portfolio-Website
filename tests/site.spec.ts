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
  await page.evaluate(() => localStorage.setItem("study-time", "3"));
  await page.reload();
  await expect(page.locator(".period")).toHaveCount(0);
  await expect(page.locator(".stage img")).toHaveAttribute(
    "src",
    "/study/wide-day.webp",
  );
  await page.locator(".pin0").focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/about");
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
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
test("keyboard search, interaction and reader preferences", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".pin0").waitFor();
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
  baseURL,
}) => {
  const browser = await playwright.chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    args: ["--disable-webgl"],
  });
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  await page.goto(baseURL!);
  await expect(page.locator(".stage img")).toHaveAttribute(
    "src",
    "/study/wide-day.webp",
  );
  await page.locator(".pin3").click();
  await expect(page).toHaveURL("/writing");
  await expect(page.getByRole("link", { name: "Substack" })).toHaveAttribute(
    "href",
    "https://substack.com/@dinnarhaider",
  );
  await expect(page.locator("canvas")).toHaveCount(0);
  await browser.close();
});
test("one live canvas across routes and context loss recovery", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 980, height: 680 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // The transferred canvas belongs to the worker. Hold the first message
  // while the test installs a real context-loss trigger in its owner.
  await page.addInitScript(() => {
    localStorage.setItem("effects", "on");
    const post = Worker.prototype.postMessage;
    const queued: Array<() => void> = [];
    Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
      queued.push(() => Reflect.apply(post, this, args));
    };
    Object.assign(window, {
      releaseWorker: () => {
        Worker.prototype.postMessage = post;
        queued.forEach((fn) => fn());
      },
    });
  });
  const starting = page.waitForEvent("worker");
  await page.goto("/");
  const worker = await starting;
  await worker.evaluate(() => {
    const draw = WebGL2RenderingContext.prototype.drawElements;
    let calls = 0;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      calls++;
      return draw.apply(this, args);
    };
    Object.assign(self, { drawCount: () => calls });
    self.addEventListener("message", (event: MessageEvent) => {
      if (event.data.kind === "start") {
        const canvas: OffscreenCanvas = event.data.canvas;
        Object.assign(self, {
          loseStudyContext: () => {
            const context = canvas.getContext("webgl2");
            context?.getExtension("WEBGL_lose_context")?.loseContext();
          },
        });
      }
    });
  });
  await page.evaluate(() =>
    (
      window as Window & typeof globalThis & { releaseWorker: () => void }
    ).releaseWorker(),
  );
  await expect(page.locator(".stage")).toHaveAttribute("data-ready", "true", {
    timeout: 40000,
  });
  const canvas = await page.locator("canvas").elementHandle();
  const lamp = page.getByLabel("Desk lamp");
  await lamp.click();
  await expect(lamp).toHaveAttribute("aria-pressed", "false");
  await page.locator(".pin1").click();
  await expect(page).toHaveURL("/projects");
  await expect(page.locator(".stage")).toBeHidden();
  const count = () =>
    worker.evaluate(() =>
      (self as typeof self & { drawCount: () => number }).drawCount(),
    );
  const settled = await count();
  expect(settled).toBeGreaterThan(0);
  await page.waitForTimeout(800);
  expect(await count()).toBe(settled);
  await page.locator(".index .row").first().click();
  await expect(page).toHaveURL("/projects/project-01");
  await expect(page.locator(".stage")).toBeHidden();
  await page.getByLabel("Return to room").click();
  await expect(page).toHaveURL("/");
  expect(
    await canvas?.evaluate((el) => el === document.querySelector("canvas")),
  ).toBe(true);
  await worker.evaluate(() =>
    (self as typeof self & { loseStudyContext: () => void }).loseStudyContext(),
  );
  await expect(page.getByLabel("Retry 3D")).toBeVisible();
  await expect(page.locator(".still")).toHaveCSS("opacity", "1");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByLabel("Retry 3D").click();
  await expect(page.locator(".stage")).toHaveAttribute("data-ready", "true", {
    timeout: 40000,
  });
});

test("room objects at phone, tablet and desktop sizes", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [320, 710],
    [667, 320],
    [320, 900],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1920, 1080],
    [2520, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const labels = page.locator(".nameplate");
    await expect(labels).toHaveText([
      "About Me",
      "Projects",
      "Learn",
      "Writing",
    ]);
    await expect(page.locator(".medallion")).toHaveCount(3);
    const overlaps = await page
      .locator(".nameplate, .medallion")
      .evaluateAll((nodes) => {
        const boxes = nodes.map((el) => el.getBoundingClientRect());
        return boxes.some((a, i) =>
          boxes
            .slice(i + 1)
            .some(
              (b) =>
                a.left < b.right &&
                a.right > b.left &&
                a.top < b.bottom &&
                a.bottom > b.top,
            ),
        );
      });
    expect(overlaps).toBe(false);
    for (const label of await labels.all()) {
      await expect(label).toBeInViewport({ ratio: 1 });
      await label.click({ trial: true });
    }
    for (const i of [0, 1, 2, 3, 6]) {
      await page.locator(".pin" + i).click({ trial: true });
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [i, slug] of ["about", "projects", "learn", "writing"].entries()) {
    await page.locator(".nameplate").nth(i).click();
    await expect(page).toHaveURL("/" + slug);
    await expect(page.locator(".index h1")).toBeInViewport();
    await page.getByLabel("Return to room").click();
    await expect(page).toHaveURL("/");
  }
});
test("homepage shows persistent labels without an introductory hint", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(".guide")).toHaveCount(0);
  await expect(page.locator(".nameplate")).toHaveCount(4);
  await expect(page.locator(".still img")).toHaveJSProperty(
    "currentSrc",
    new URL("/study/wide-day.avif", page.url()).href,
  );
  await expect(page.locator(".pins > *")).toHaveCount(11);
  await expect(
    page.getByRole("button", {
      name: /fullscreen|Pakistan time|Chessboard|Look outside|Pendulums/i,
    }),
  ).toHaveCount(0);
});

test("read the framed verse and browse the shelves with reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".pin6").press("Enter");
  const poem = page.getByRole("dialog", { name: "If—" });
  await expect(poem.locator("p")).toHaveCount(4);
  await expect(poem).toContainText("my son!");
  await page.keyboard.press("Escape");
  await expect(poem).toBeHidden();
  await expect(page.locator(".pin6")).toBeFocused();
  await page.locator(".pin10").click();
  await expect(page.locator(".catalog")).toContainText(
    "Introduction to Algorithms",
  );
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".catalog")).toContainText("François Chollet");
  await page.getByRole("button", { name: "Previous book" }).click();
  await expect(page.locator(".catalog")).toContainText("Cormen");
  await expect(page.locator(".volume")).toHaveCount(16);
  await page.getByRole("button", { name: "Meditations" }).click();
  await expect(page.locator(".catalog")).toContainText("Marcus Aurelius");
  await page.keyboard.press("Escape");
  await expect(page.locator(".pin10")).toBeFocused();
});
test("phone icons open books and the poem", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 710 });
  await page.goto("/");
  await page.locator(".pin10").click();
  await expect(page.locator(".stage img")).toHaveJSProperty(
    "currentSrc",
    new URL("/study/tall6-day.webp", page.url()).href,
  );
  await page.locator(".leave").click();
  await page.locator(".pin6").click();
  await expect(page.locator(".poem")).toBeInViewport();
  expect(
    await page
      .locator(".poem")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  ).toBe(true);
  await page.getByLabel("Close poem").click();
  await expect(page.locator(".pin6")).toBeFocused();
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("graphics stay automatic and respect reduced motion", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("study-quality", "high"));
  await page.goto("/");
  await expect(page.locator(".stage")).toHaveAttribute("data-quality", "auto");
  await expect(page.locator(".discover, .graphics, canvas")).toHaveCount(0);
});
test("search can retry after an unavailable index without losing the query", async ({
  page,
}) => {
  await page.route("**/search.json", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.goto("/search");
  const search = page.getByRole("searchbox");
  await search.fill("grid");
  const retry = page.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  await page.unroute("**/search.json");
  await retry.click();
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("grid");
  await expect(page.locator(".lookup .row").first()).toBeVisible();
});

test("study sound retries blocked autoplay and keyboard return restores the object", async ({
  page,
}) => {
  const audio: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/sounds/")) audio.push(r.url());
  });
  await page.addInitScript(() => {
    localStorage.setItem("study-sound", "off");
    const play = HTMLMediaElement.prototype.play;
    let interacted = false;
    window.addEventListener(
      "keydown",
      () => {
        interacted = true;
      },
      { capture: true, once: true },
    );
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith("/study.mp3")) {
        if (!interacted) {
          document.documentElement.dataset.blocked = "yes";
          return Promise.reject(new DOMException("Blocked", "NotAllowedError"));
        }
        this.onplaying = () => {
          document.documentElement.dataset.playing = "yes";
        };
      }
      return play.call(this);
    };
  });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-blocked", "yes");
  await page.keyboard.press("Tab");
  await expect(page.locator("html")).toHaveAttribute("data-playing", "yes");
  await expect(page.getByLabel("Study sounds")).toHaveCount(0);
  await page.locator(".pin0").press("Enter");
  await expect(page).toHaveURL("/about");
  await expect.poll(() => audio.some((a) => a.endsWith("page.mp3"))).toBe(true);
  await page.getByLabel("Return to room").click();
  await expect(page.locator(".pin0")).toBeFocused();
});
test("touch targets and books fit in a short landscape viewport", async ({
  browser,
  baseURL,
}) => {
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 667, height: 320 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  try {
    await p.goto("/");
    for (const i of [0, 1, 2, 3, 6])
      await p.locator(".pin" + i).tap({ trial: true });
    await p.locator(".pin10").tap();
    await p.getByRole("button", { name: "Next book" }).tap();
    const title = await p.locator(".catalog strong").innerText();
    await p.getByLabel("Menu", { exact: true }).tap();
    await p.getByRole("navigation").getByText("learn").tap();
    await p.getByLabel("Return to room").tap();
    await expect(p.locator(".catalog strong")).toHaveText(title);
  } finally {
    await p.close();
  }
});

test("keyboard navigation leaves menus and reaches main content", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByLabel("Menu", { exact: true });
  await menu.click();
  await page.locator("#primary a").last().press("Tab");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.goto("/about");
  await page.locator(".skip").press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("malformed search data offers retry and preserves typed text", async ({
  page,
}) => {
  await page.route("**/search.json", (route) => route.fulfill({ json: [{}] }));
  await page.goto("/search");
  await page.getByRole("searchbox").fill("curves");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.unroute("**/search.json");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".lookup .row").first()).toContainText(
    "Parametric curves",
  );
});

test("stalled room startup leaves navigation and retry available", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("effects", "on");
    const original = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (this: Worker, ...args: unknown[]) {
      if ((args[0] as { kind?: string })?.kind !== "start")
        Reflect.apply(original, this, args);
    };
  });
  await page.clock.install();
  await page.goto("/");
  await expect(page.locator(".live canvas")).toHaveCount(1);
  await page.getByLabel("Open calling card").click();
  await page.clock.fastForward(46000);
  await page.getByLabel("Close calling card").click();
  await expect(page.locator(".live canvas")).toHaveCount(1);
  await page.clock.fastForward(46000);
  await expect(page.getByLabel("Retry 3D")).toBeVisible();
  await expect(page.locator(".still")).toHaveCSS("opacity", "1");
  await page.locator(".pin1").click();
  await expect(page).toHaveURL("/projects");
});
