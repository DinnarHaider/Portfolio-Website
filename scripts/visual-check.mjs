// Compare small area-averaged captures so that minor font rasterization differences
// do not mask changes in composition, missing illustration layers or broken themes.
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const update = process.argv.includes("--update");
const dir = "tests/visual";
mkdirSync(dir, { recursive: true });
mkdirSync("reviews/visual", { recursive: true });
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || "chrome",
});
const failures = [];
try {
  const page = await browser.newPage({
    baseURL: "http://127.0.0.1:3131",
    reducedMotion: "reduce",
  });
  await page.addInitScript(() => localStorage.setItem("study-hint-seen", "1"));
  for (const [width, height] of [
    [320, 710],
    [844, 390],
    [768, 1024],
    [1440, 900],
    [2520, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    for (const route of width === 320 || width === 1440
      ? ["", "about", "projects", "learn", "writing"]
      : [""]) {
      await page.goto("/" + route);
      await page.evaluate(() => document.fonts.ready);
      if (!route)
        await page.locator(".still img").evaluate((img) => img.decode());
      for (const theme of ["light", "dark"]) {
        await page.mouse.move(0, 0);
        const id = (route || "room") + "-" + width + "-" + theme;
        const path = dir + "/" + id + ".png";
        await page.evaluate(
          (t) => (document.documentElement.dataset.theme = t),
          theme,
        );
        const screen = await page.screenshot({
          animations: "disabled",
          path: "reviews/visual/" + id + ".png",
        });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          id,
        );
        if (!route)
          for (const i of [0, 1, 2, 3, 6])
            await page.locator(".pin" + i).click({ trial: true });
        const actual = await sharp(screen)
          .resize({ width: 180 })
          .removeAlpha()
          .png()
          .toBuffer();
        if (update) {
          writeFileSync(path, actual);
          continue;
        }
        const pixels = (img) => sharp(img).removeAlpha().raw().toBuffer();
        const a = await pixels(actual),
          b = await pixels(path);
        assert.equal(a.length, b.length, id);
        let diff = 0,
          outliers = 0;
        for (let i = 0; i < a.length; i++) {
          const error = Math.abs(a[i] - b[i]);
          diff += error;
          if (error > 32) outliers++;
        }
        if (diff / a.length > 3.2 || outliers / a.length > 0.018)
          failures.push(id);
      }
    }
  }
  // At this width the Learn hotspot sits under the expanded compass.
  await page.setViewportSize({ width: 320, height: 710 });
  await page.goto("/");
  await page.locator(".discover > summary").click();
  await page.locator(".advanced summary").click();
  await page.screenshot({ path: "reviews/visual/compass.png" });
  await page.getByRole("button", { name: "Framed poem" }).click();
  await page.getByRole("dialog", { name: "If—" }).waitFor();
  assert.deepEqual(
    failures,
    [],
    "Review the changed screenshots in reviews/visual: " + failures.join(", "),
  );
  console.log(
    update ? "Updated study screenshots" : "Visual comparisons passed",
  );
} finally {
  await browser.close();
}
