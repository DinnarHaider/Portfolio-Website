import { portrait } from "./portrait";
import type { Command, Result } from "./protocol";
import type { start } from "./engine";
const post = (data: Result) => self.postMessage(data);
let runtime: Awaited<ReturnType<typeof start>> | undefined;
let closed = false;
const queue = new Map<Command["kind"], Command>();
async function reflections() {
  try {
    const response = await fetch("/study/reflection.bin", {
      signal: AbortSignal.timeout(1200),
    });
    if (response.ok && response.body) {
      const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
      return new Uint8Array(await new Response(stream).arrayBuffer());
    }
  } catch {
    /* The renderer can build the probe locally. */
  }
}
async function boot(data: Extract<Command, { kind: "start" }>) {
  const { canvas, quality, manual } = data;
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: quality !== "low",
    powerPreference: "high-performance",
  });
  if (!gl) {
    post({ kind: "still" });
    return;
  }
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const software =
    !!info &&
    /swiftshader|llvmpipe|software rasterizer/i.test(
      gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
    );
  if (software && !manual) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    post({ kind: "still" });
    return;
  }
  canvas.addEventListener("webglcontextlost", () => {
    if (!closed) post({ kind: "fail" });
  });
  const image = portrait(data.photo);
  const [{ start }, atlas] = await Promise.all([
    import("./engine"),
    reflections(),
  ]);
  if (closed) {
    (await image)?.close();
    return;
  }
  runtime = await start(data, gl, software, post, atlas, image);
  if (closed) {
    runtime.dispose();
    return;
  }
  for (const message of queue.values()) runtime.handle(message);
  queue.clear();
}
self.onmessage = ({ data }: MessageEvent<Command>) => {
  if (data.kind === "dispose") {
    closed = true;
    runtime?.dispose();
    post({ kind: "disposed" });
    return;
  }
  if (data.kind === "start")
    void boot(data).catch((error) => {
      console.error(error);
      post({ kind: "fail" });
    });
  else if (runtime) runtime.handle(data);
  else queue.set(data.kind, data);
};
