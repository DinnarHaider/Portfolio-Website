import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const dir = "reviews/interiors/" + process.argv[2];
mkdirSync(dir, { recursive: true });
const page = await browser.newPage({
  baseURL: process.env.REVIEW_URL || "http://127.0.0.1:3100",
  reducedMotion: "reduce",
});
page.on("pageerror", (e) => console.log(e.message.slice(0, 200)));
for (const path of [
  "about",
  "projects",
  "learn",
  "writing",
  "projects/project-01",
  "learn/lesson-01",
  "writing/article-01",
  "learn/lesson-05",
]) {
  const res = await page.goto("/" + path);
  console.log(path, res.status());
  await page.waitForTimeout(480);
  await page.evaluate(() => document.fonts.ready);
  for (const width of process.argv[2] === "final"
    ? [1440, 390, 320, 768, 1920]
    : [1440, 390]) {
    await page.setViewportSize({ width, height: width > 800 ? 960 : 844 });
    for (const theme of process.argv[2] === "final"
      ? ["light", "dark"]
      : ["light"]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      await page.waitForTimeout(90);
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        console.log("overflow", width);
      await page.screenshot({
        path:
          dir +
          "/" +
          path.split("/").pop() +
          "-" +
          width +
          "-" +
          theme +
          ".png",
        fullPage: width === 390 || width === 1440,
      });
    }
  }
}
await browser.close();
