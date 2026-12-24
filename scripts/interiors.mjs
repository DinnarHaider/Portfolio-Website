import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-precise-memory-info"],
});
const page = await browser.newPage({
  baseURL: process.argv[2],
  reducedMotion: "reduce",
});
await page.addInitScript(() => {
  window.tasks = [];
  new PerformanceObserver((l) =>
    tasks.push(...l.getEntries().map((e) => e.duration)),
  ).observe({ type: "longtask", buffered: true });
});
const client = await page.context().newCDPSession(page);
await client.send("Performance.enable");
await page.goto("/projects");
await page.waitForTimeout(1300);
console.log(
  await page.evaluate(() => ({
    fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
    js: performance
      .getEntriesByType("resource")
      .filter((r) => r.name.endsWith(".js"))
      .reduce((s, r) => s + r.encodedBodySize, 0),
    room: performance
      .getEntriesByType("resource")
      .filter((r) => r.name.includes("/study/")).length,
  })),
);
for (let i = 0; i < 3; i++) {
  const times = [];
  for (const path of ["learn", "writing", "about", "projects"]) {
    times.push(
      await page.evaluate(async (path) => {
        const t = performance.now();
        document.querySelector('#primary a[href="/' + path + '"]').click();
        while (
          !document.querySelector(
            path === "about"
              ? ".journal"
              : '.index[data-section="' + path + '"]',
          )
        )
          await new Promise(requestAnimationFrame);
        await new Promise(requestAnimationFrame);
        return Math.round(performance.now() - t);
      }, path),
    );
    await page.waitForTimeout(500);
  }
  await client.send("HeapProfiler.collectGarbage");
  console.log(
    times,
    Object.fromEntries(
      (await client.send("Performance.getMetrics")).metrics
        .filter((m) =>
          ["JSHeapUsedSize", "JSEventListeners", "Nodes"].includes(m.name),
        )
        .map((m) => [m.name, m.value]),
    ),
  );
}
console.log("long tasks", await page.evaluate(() => tasks));
await browser.close();
