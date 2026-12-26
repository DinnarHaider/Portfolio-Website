import { gzipSync } from "node:zlib";
import { chromium } from "playwright";
import { build } from "esbuild";
import { tsImport } from "tsx/esm/api";
import sharp from "sharp";
import { writeFileSync } from "node:fs";
const js = await build({
  entryPoints: ["scripts/capture.ts"],
  bundle: true,
  write: false,
  globalName: "study",
  format: "iife",
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-gpu", "--use-angle=gl", "--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.on("console", (m) => console.log(m.text().slice(0, 400)));
  await page.addScriptTag({ content: js.outputFiles[0].text });
  const { site } = await tsImport("../src/config/site.ts", import.meta.url);
  const portrait = site.photo
    ? "data:image/png;base64," +
      (
        await sharp("public" + site.photo)
          .png()
          .toBuffer()
      ).toString("base64")
    : "";
  await page.evaluate(async (src) => {
    const img = new Image();
    if (src) {
      img.src = src;
      await img.decode();
    }
    window.capture = window.study.setup(src ? img : undefined);
  }, portrait);
  const pinsBySize = {};
  const shelf = {};
  const sizes = {
    wide: [2520, 1080],
    square: [1152, 1440],
    phone: [828, 2184],
  };
  const jobs = process.argv.slice(2);
  if (!jobs.length || jobs[0] === "probe") {
    const atlas = await page.evaluate(() => window.study.bakeProbe());
    writeFileSync(
      "public/study/reflection.bin",
      gzipSync(Buffer.from(atlas), { level: 9 }),
    );
  }
  if (!jobs.length) {
    for (const [name, [w, h]] of Object.entries(sizes))
      jobs.push("public/study/" + name + "-day:" + w + ":" + h);
    jobs.push(
      "public/study/desk6-day:1440:900:6:1",
      "public/study/tall6-day:750:1400:6:1",
    );
  }
  for (const job of jobs.filter((job) => job !== "probe")) {
    const [path, w, h, view = 0, layout = 0] = job.split(":");
    const { url, pins, lossless } = await page.evaluate(
      (args) => window.capture(...args),
      [w, h, view, layout].map(Number),
    );
    for (const [name, [width, height]] of Object.entries(sizes))
      if (path === "public/study/" + name + "-day") {
        pinsBySize[name] = { aspect: width / height, pins: pins.slice(0, 11) };
      }
    if (/^public\/study\/(desk|tall)6-day$/.test(path))
      shelf[path.includes("tall") ? "tall" : "desk"] = {
        aspect: w / h,
        pins: pins.slice(11),
      };
    if (lossless)
      await sharp(Buffer.from(lossless.split(",")[1], "base64"))
        .avif({ quality: 61, effort: 5 })
        .toFile(path + ".avif");
    writeFileSync(path + ".webp", Buffer.from(url.split(",")[1], "base64"));
  }
  if (Object.keys(shelf).length === 2)
    writeFileSync(
      "src/components/study/shelf.json",
      JSON.stringify(shelf, null, 2) + "\n",
    );
  if (Object.keys(pinsBySize).length === 3)
    writeFileSync(
      "src/components/study/pins.json",
      JSON.stringify(pinsBySize, null, 2) + "\n",
    );
} finally {
  await browser.close();
}
