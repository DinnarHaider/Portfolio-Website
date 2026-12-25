// Local Chrome audit. No probes are shipped in the application.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const label = process.argv[2] || "sample";
const dir = "reviews/perf/" + label;
mkdirSync(dir, { recursive: true });
function probes() {
  const thread = typeof document === "undefined";
  const window = globalThis;
  const d = (window.audit = {
    frames: [],
    tasks: [],
    commits: {},
    contexts: 0,
    lost: 0,
    renderers: 0,
    tex: 0,
    created: 0,
  });
  if (!thread) {
    // Install the worker probe before the first WebGL context is created.
    const send = Worker.prototype.postMessage;
    const queue = [];
    Worker.prototype.postMessage = function (...args) {
      if (args[0]?.kind === "start" || queue.length) queue.push([this, args]);
      else send.apply(this, args);
    };
    window.releaseAudit = () => {
      Worker.prototype.postMessage = send;
      for (const [worker, args] of queue) send.apply(worker, args);
      queue.length = 0;
    };
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
      supportsFiber: true,
      renderers: new Map(),
      inject(r) {
        const id = r.rendererPackageName || "react";
        this.renderers.set(id, r);
        return id;
      },
      onCommitFiberRoot: (id) => {
        d.commits[id] = (d.commits[id] || 0) + 1;
      },
      onCommitFiberUnmount() {},
      onPostCommitFiberRoot() {},
      checkDCE() {},
    };
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => d.tasks.push([e.startTime, e.duration])),
    ).observe({ type: "longtask", buffered: true });
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => (d.lcp = e.startTime)),
    ).observe({ type: "largest-contentful-paint", buffered: true });
  }
  const contexts = new WeakSet(),
    allocations = new WeakMap();
  const proto = thread
      ? OffscreenCanvas.prototype
      : HTMLCanvasElement.prototype,
    ctx = proto.getContext;
  proto.getContext = function (...args) {
    const gl = ctx.apply(this, args);
    if (gl && args[0] === "webgl2" && !contexts.has(gl)) {
      contexts.add(gl);
      d.contexts++;
      this.addEventListener("webglcontextlost", () => d.lost++);
    }
    return gl;
  };
  const g = WebGL2RenderingContext.prototype;
  const bind = g.bindTexture,
    storage = g.texStorage2D,
    del = g.deleteTexture;
  let texture;
  g.bindTexture = function (target, t) {
    if (target === this.TEXTURE_2D) texture = t;
    return bind.call(this, target, t);
  };
  g.texStorage2D = function (target, levels, format, w, h) {
    if (target === this.TEXTURE_2D && texture) {
      let bytes = 0;
      for (let i = 0; i < levels; i++)
        bytes +=
          Math.max(1, w >> i) *
          Math.max(1, h >> i) *
          (format === this.RGBA16F
            ? 8
            : format === this.RGBA32F
              ? 16
              : format === this.R8
                ? 1
                : 4);
      d.tex += bytes - (allocations.get(texture) || 0);
      allocations.set(texture, bytes);
      d.created++;
    }
    return storage.call(this, target, levels, format, w, h);
  };
  g.deleteTexture = function (t) {
    d.tex -= allocations.get(t) || 0;
    allocations.delete(t);
    return del.call(this, t);
  };
  window.__THREE_DEVTOOLS__ = new EventTarget();
  window.__THREE_DEVTOOLS__.addEventListener("observe", ({ detail: r }) => {
    if (!r.isWebGLRenderer) return;
    d.renderers++;
    const gl = r.getContext();
    d.gpu = gl.getParameter(
      gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
    );
    const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    d.timer = !!ext;
    const pending = [];
    window.finishGpu = () => {
      if (!ext) return [];
      const disjoint = gl.getParameter(ext.GPU_DISJOINT_EXT);
      const times = [];
      for (const query of pending) {
        if (!disjoint && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE))
          times.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
        gl.deleteQuery(query);
      }
      pending.length = 0;
      return times;
    };
    const render = r.render;
    let inside = false;
    r.render = function (...a) {
      if (inside) return render.apply(this, a);
      inside = true;
      let query;
      if (ext && window.measureGpu && pending.length < 40) {
        query = gl.createQuery();
        gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
        pending.push(query);
      }
      const t = performance.now();
      try {
        return render.apply(this, a);
      } finally {
        if (query) gl.endQuery(ext.TIME_ELAPSED_EXT);
        const { render: stats, memory, programs } = r.info;
        d.frames.push([t, stats.calls, stats.triangles, performance.now() - t]);
        d.width = gl.drawingBufferWidth;
        d.memory = { ...memory, programs: programs.length };
        inside = false;
      }
    };
  });
  if (!thread)
    new MutationObserver(() => {
      if (!d.ready && document.querySelector(".stage[data-ready=true]"))
        d.ready = performance.now();
    }).observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-ready"],
    });
}
const sleep = (n) => new Promise((resolve) => setTimeout(resolve, n));
async function run(port) {
  const b = await chromium.launch({
    channel: process.env.PW_CHANNEL || "chrome",
    args: ["--enable-gpu", "--use-angle=gl", "--ignore-gpu-blocklist"],
  });
  try {
    const p = await b.newPage({
      viewport: process.env.STUDY_PHONE
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      deviceScaleFactor: process.env.STUDY_PHONE ? 2 : 1,
      hasTouch: !!process.env.STUDY_PHONE,
      reducedMotion: "no-preference",
    });
    p.on("pageerror", (e) => console.error(e.stack?.slice(0, 700)));
    const session = await p.context().newCDPSession(p),
      proc = await b.newBrowserCDPSession();
    let worker,
      workerSession,
      seq = 0;
    // Capture the worker's WebGL and JS heap separately from the page.
    p.on("worker", async (w) => {
      if (worker) return;
      await w.evaluate(probes);
      worker = w;
      await p.evaluate(() => window.releaseAudit());
      console.log("Observed", w.url().slice(-100));
    });
    async function queryWorker(method) {
      if (!workerSession) {
        const { targetInfos } = await proc.send("Target.getTargets");
        const target = targetInfos.find(
          (t) => t.type === "worker" && t.url === worker.url(),
        );
        if (!target) return;
        workerSession = (
          await proc.send("Target.attachToTarget", {
            targetId: target.targetId,
          })
        ).sessionId;
      }
      const id = ++seq;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          proc.off("Target.receivedMessageFromTarget", cb);
          reject(new Error(method));
        }, 5000);
        const cb = (ev) => {
          const data = JSON.parse(ev.message);
          if (ev.sessionId !== workerSession || data.id !== id) return;
          clearTimeout(timer);
          proc.off("Target.receivedMessageFromTarget", cb);
          resolve(data.result);
        };
        proc.on("Target.receivedMessageFromTarget", cb);
        proc
          .send("Target.sendMessageToTarget", {
            sessionId: workerSession,
            message: JSON.stringify({ id, method }),
          })
          .catch(reject);
      });
    }
    const save = (n, x) =>
      writeFileSync(
        dir + "/" + port + "-" + n + ".json",
        JSON.stringify(x, null, 2),
      );
    const origin = "http://127.0.0.1:" + port;
    await p.addInitScript(probes);
    if (process.env.STUDY_PROFILE) {
      const quality = process.env.STUDY_PROFILE;
      await p.addInitScript(
        (tier) => localStorage.setItem("study-quality", tier),
        quality,
      );
      await p.goto(origin);
      await p.waitForSelector(".stage[data-ready=true]", { timeout: 90000 });
      await sleep(1600);
      await p.screenshot({ path: dir + "/" + port + ".png" });
      await worker.evaluate(() => {
        globalThis.audit.frames = [];
        globalThis.measureGpu = true;
      });
      // Exercise the same pointer path for eight seconds, even at low FPS.
      await p.evaluate(
        () =>
          new Promise((resolve) => {
            const start = performance.now();
            const stage = document.querySelector(".stage");
            function move() {
              const t = (performance.now() - start) / 1000;
              stage.dispatchEvent(
                new PointerEvent("pointermove", {
                  bubbles: true,
                  clientX: innerWidth * (0.5 + (595 / 1440) * Math.sin(3 * t)),
                  clientY: innerHeight * (0.5 + (380 / 900) * Math.cos(4 * t)),
                }),
              );
              if (t < 8) requestAnimationFrame(move);
              else resolve();
            }
            move();
          }),
      );
      const data = await worker.evaluate(() => ({
        ...globalThis.audit,
        gpuTimes: globalThis.finishGpu(),
      }));
      const { ready, lcp } = await p.evaluate(() => ({
        ready: globalThis.audit.ready,
        lcp: globalThis.audit.lcp,
      }));
      const { frames, gpu, width, memory } = data;
      if (frames.length < 2) throw new Error("No continuous frames captured");
      const intervals = frames
        .slice(1)
        .map(([t], i) => t - frames[i][0])
        .sort((a, b) => a - b);
      const summary = {
        quality,
        gpu,
        width,
        memory,
        ready,
        lcp,
        fps: (1000 * (frames.length - 1)) / (frames.at(-1)[0] - frames[0][0]),
        p95: intervals[Math.floor(intervals.length * 0.95)],
      };
      console.log(summary);
      save("profile", { ...data, ...summary });
      return;
    }
    await session.send("Performance.enable");
    await session.send("Profiler.enable");
    await session.send("Profiler.setSamplingInterval", { interval: 2000 });
    await session.send("Profiler.start");
    await p.goto(origin, { waitUntil: "domcontentloaded", timeout: 90000 });
    await p.waitForSelector(".stage[data-ready=true]", { timeout: 90000 });
    await sleep(1300);
    const { profile } = await session.send("Profiler.stop");
    writeFileSync(dir + "/" + port + ".cpuprofile", JSON.stringify(profile));
    const snap = async (gc = false) => {
      if (gc) await session.send("HeapProfiler.collectGarbage");
      const metrics = Object.fromEntries(
        (await session.send("Performance.getMetrics")).metrics.map((v) => [
          v.name,
          v.value,
        ]),
      );
      const { processInfo } = await proc.send("SystemInfo.getProcessInfo");
      let rss = 0,
        cpu = 0,
        gpu = 0;
      for (const item of processInfo) {
        if (item.type === "GPU") gpu += item.cpuTime;
        if (item.type === "renderer") {
          cpu += item.cpuTime;
          try {
            rss += Number(
              readFileSync("/proc/" + item.id + "/status", "utf8").match(
                /VmRSS:\s+(\d+)/,
              )[1],
            );
          } catch {}
        }
      }
      const data = await p.evaluate(() => {
        const { frames, ...other } = window.audit;
        const chunks = performance
          .getEntriesByType("resource")
          .filter((e) => /\.js(\?|$)/.test(e.name));
        return {
          ...other,
          n: frames.length,
          t: performance.now(),
          width: document.querySelector("canvas")?.width,
          assets: performance
            .getEntriesByType("resource")
            .filter((e) => e.name.includes("/study/")).length,
          js: chunks.reduce((s, e) => s + e.encodedBodySize, 0),
          decoded: chunks.reduce((s, e) => s + e.decodedBodySize, 0),
          mode: document.querySelector(".stage")?.dataset.quality,
        };
      });
      if (worker) {
        if (gc) await queryWorker("HeapProfiler.collectGarbage");
        const extra = await worker.evaluate(() => {
          const {
            frames,
            memory,
            contexts,
            lost,
            renderers,
            tex,
            created,
            gpu,
            timer,
            width,
          } = globalThis.audit;
          const chunks = performance
            .getEntriesByType("resource")
            .filter((e) => e.name.includes(".js"))
            .map((e) => [e.name, e.encodedBodySize, e.decodedBodySize]);
          return {
            n: frames.length,
            memory,
            contexts,
            lost,
            renderers,
            tex,
            created,
            gpu,
            timer,
            width,
            chunks,
          };
        });
        data.workerHeap = (await queryWorker("Runtime.getHeapUsage"))?.usedSize;
        Object.assign(data, extra);
      }
      return {
        ...data,
        heap: metrics.JSHeapUsedSize,
        listeners: metrics.JSEventListeners,
        nodes: metrics.Nodes,
        main: metrics.TaskDuration,
        cpu,
        gpuTime: gpu,
        rssKiB: rss,
      };
    };
    const events = {};
    async function phase(name, action) {
      const a = await snap();
      await action();
      const z = await snap();
      const frames = await (worker || p).evaluate(
        ([a, b]) => globalThis.audit.frames.slice(a, b),
        [a.n, z.n],
      );
      const ms = z.t - a.t,
        ints = frames
          .slice(1)
          .map((f, i) => f[0] - frames[i][0])
          .sort((a, b) => a - b);
      const stats = {
        fps: (1000 * frames.length) / ms,
        median: ints[Math.floor(ints.length * 0.5)],
        p95: ints[Math.floor(ints.length * 0.95)],
        frames: frames.length,
        ms,
        main: (100000 * (z.main - a.main)) / ms,
        cpu: (100000 * (z.cpu - a.cpu)) / ms,
        gpuCPU: (100000 * (z.gpuTime - a.gpuTime)) / ms,
        peakCalls: Math.max(0, ...frames.map((f) => f[1])),
        calls: frames.at(-1)?.[1],
        tri: frames.at(-1)?.[2],
        react:
          Object.values(z.commits).reduce((s, n) => s + n, 0) -
          Object.values(a.commits).reduce((s, n) => s + n, 0),
        width: z.width,
      };
      events[name] = stats;
      console.log(
        port,
        name,
        JSON.stringify(stats, (_, v) =>
          typeof v === "number" ? +v.toFixed(2) : v,
        ),
      );
    }
    const initial = await snap();
    save("load", initial);
    console.log(port, "load", JSON.stringify(initial).slice(-710));
    if (!initial.frames && initial.n === 0)
      throw new Error("No WebGL frames captured");
    await p.evaluate(() => {
      let t = 0;
      window.moveTimer = setInterval(() => {
        document.querySelector(".stage").dispatchEvent(
          new PointerEvent("pointermove", {
            clientX: 720 + 360 * Math.sin((t += 0.093)),
            clientY: 350,
            bubbles: true,
          }),
        );
      }, 24);
    });
    await sleep(3300);
    await phase("active", () => sleep(4500));
    await p.evaluate(() => clearInterval(window.moveTimer));
    await sleep(2000);
    await phase("idle", () => sleep(3000));
    const stress = [await snap(true)];
    const tap = async (q) =>
      p
        .locator(q)
        .first()
        .evaluate((el) => el.click());
    for (let cycle = 0; cycle < 3; cycle++) {
      for (const i of [1, 2, 3, 0]) {
        const change = async () => {
          await tap(".period summary");
          await tap(".period button:nth-child(" + (i + 1) + ")");
          await sleep(cycle ? 470 : 1650);
        };
        if (cycle) await change();
        else await phase("mode" + i, change);
      }
      for (const slug of ["about", "projects", "learn", "writing", ""]) {
        const jump = async () => {
          await tap(slug ? 'nav a[href="/' + slug + '"]' : ".return");
          await p.waitForURL(origin + "/" + slug);
          await sleep(cycle ? 450 : 1450);
        };
        if (cycle) await jump();
        else await phase("to-" + (slug || "home"), jump);
        if (slug === "about" && !cycle)
          await phase("section", () => sleep(2200));
      }
      await sleep(1650);
      const sample = await snap(true);
      stress.push(sample);
      console.log(
        port,
        "cycle",
        cycle + 1,
        sample.heap,
        sample.memory,
        sample.listeners,
      );
      save("results", { initial, events, stress });
    }
    save("frames", await (worker || p).evaluate(() => globalThis.audit.frames));
    await p.screenshot({ path: dir + "/" + port + ".png" });
    const chunks = await p.evaluate(() =>
      performance
        .getEntriesByType("resource")
        .filter((e) => e.name.includes(".js"))
        .map((e) => [e.name, e.encodedBodySize, e.decodedBodySize]),
    );
    save("chunks", chunks);
    if (worker) {
      // Sample low activity and GPU time after the comparable workload.
      await sleep(14500);
      await phase("rest", () => sleep(2300));
      await worker.evaluate(() => (globalThis.measureGpu = true));
      await p.mouse.move(732, 390);
      await p.mouse.move(860, 360, { steps: 20 });
      await sleep(1800);
      const gpuMs = await worker.evaluate(() => globalThis.finishGpu());
      console.log("GPU samples", gpuMs.length);
      save("results", { initial, events, stress, gpuMs });
      if (port == 3100) {
        await tap('nav a[href="/learn"]');
        await p.waitForURL(origin + "/learn");
        await tap(".index .row");
        await p.waitForURL(origin + "/learn/lesson-01");
        await sleep(400);
        await phase("lesson", () => sleep(2200));
        save("results", { initial, events, stress, gpuMs });
      }
    }
  } finally {
    await b.close();
  }
}
for (const port of process.argv.length > 3
  ? process.argv.slice(3)
  : [3101, 3100])
  await run(port);
