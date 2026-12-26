// Read-only smoke checks against a running Next production server.
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
const origin = new URL(process.argv[2] || "http://127.0.0.1:3131").origin;
const canonical = process.env.SITE_URL
  ? new URL(process.env.SITE_URL).origin
  : origin;
async function get(path, status = 200) {
  const response = await fetch(origin + path, {
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(
    new URL(response.url).origin,
    origin,
    "Unexpected host redirect on " + path,
  );
  assert.equal(response.status, status, path);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  return response;
}
assert.equal((await (await get("/api/health")).json()).status, "ok");
const admin = await get("/admin");
assert.equal(new URL(admin.url).pathname, "/admin/login");
const login = await get("/admin/login");
assert.match(login.headers.get("x-robots-tag"), /noindex/);
assert.match(login.headers.get("cache-control"), /no-store/);
assert.match(
  login.headers.get("content-security-policy"),
  /frame-ancestors 'none'/,
);
assert.match((await get("/og")).headers.get("content-type"), /^image\/png/);
const sitemap = await (await get("/sitemap.xml")).text();
for (const path of ["/", "/about", "/projects", "/learn", "/writing"])
  assert.ok(sitemap.includes("<loc>" + canonical + path + "</loc>"), path);
assert.doesNotMatch(sitemap, /\/(admin|preview|api)\//);
assert.ok((await (await get("/rss.xml")).text()).includes("<rss"));
for (const path of [
  "/",
  "/about",
  "/projects",
  "/learn",
  "/writing",
  "/search",
])
  await get(path);
const entries = await (await get("/search.json")).json();
assert.ok(Array.isArray(entries));
assert.ok(entries.every((item) => !item.fixture));
if (process.env.EMPTY_LIBRARY === "true") {
  assert.equal(entries.length, 0);
  for (const section of ["projects", "learn", "writing"])
    assert.deepEqual(
      await (await get("/search.json?section=" + section)).json(),
      [],
    );
  for (const path of [
    "/projects/project-01",
    "/learn/lesson-01",
    "/writing/article-01",
  ])
    await get(path, 404);
}
const robots = await (await get("/robots.txt")).text();
if (process.env.SITE_URL)
  assert.ok(robots.includes(canonical + "/sitemap.xml"));
console.log("Production routes passed");
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    const page = await browser.newPage({
      baseURL: origin,
      reducedMotion: "reduce",
    });
    const errors = [],
      assets = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (r.url().includes("/study/")) assets.push(r.url());
    });
    await page.goto("/projects");
    await page.waitForLoadState("networkidle");
    assert.deepEqual(assets, []);
    assert.equal(page.workers().length, 0);
    await page.goto("/");
    await page.locator(".pin0").waitFor();
    if (process.env.SITE_URL)
      assert.equal(
        await page.locator('link[rel="canonical"]').getAttribute("href"),
        canonical + "/",
      );
    for (const width of [320, 768, 1920]) {
      await page.setViewportSize({
        width,
        height: width === 1920 ? 1080 : 820,
      });
      for (const theme of ["light", "dark"]) {
        await page.evaluate(
          (t) => (document.documentElement.dataset.theme = t),
          theme,
        );
        await page.evaluate(() => document.fonts.ready);
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if (process.env.CAPTURE)
          await page.screenshot({
            path:
              "reviews/launch/" +
              engine.name() +
              "-" +
              width +
              "-" +
              theme +
              ".png",
            animations: "disabled",
          });
      }
    }
    await page.locator(".pin0").focus();
    await page.keyboard.press("Enter");
    await page.waitForURL("**/about");
    await page.keyboard.press("Control+k");
    await page.getByRole("searchbox").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    await page.goBack();
    await page.locator(".pin0").waitFor();
    assert.equal(page.workers().length, 0);
    assert.deepEqual(errors, []);
    console.log(engine.name(), browser.version(), "passed");
  } finally {
    await browser.close();
  }
}
