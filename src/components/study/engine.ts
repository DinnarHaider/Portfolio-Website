import { bakedProbe } from "./reflections";
import { warm, prepareSurfaces } from "./programs";
import * as T from "three";
import { room } from "./room";
import { shot, place, projector, type Shot } from "./camera";
import { adapt, scale, budgets } from "./quality";
import type { Command, Input, Result, Tier } from "./protocol";

function mixPose(from: Shot, to: Shot, out: Shot, u: number) {
  for (let i = 0; i < 3; i++) {
    out.eye[i] = T.MathUtils.lerp(from.eye[i], to.eye[i], u);
    out.look[i] = T.MathUtils.lerp(from.look[i], to.look[i], u);
  }
  out.shift = T.MathUtils.lerp(from.shift, to.shift, u);
  out.lift = T.MathUtils.lerp(from.lift, to.lift, u);
  out.fov = T.MathUtils.lerp(from.fov, to.fov, u);
}

export async function start(
  initial: Extract<Command, { kind: "start" }>,
  gl: WebGL2RenderingContext,
  software: boolean,
  post: (message: Result) => void,
  atlas: Uint8Array | undefined,
  pending: Promise<ImageBitmap | undefined>,
) {
  let { size, state } = initial;
  const compact =
    initial.quality === "auto" && Math.min(size.width, size.height) <= 540;
  const auto = initial.quality === "auto" && !software;
  let tier: Tier = software
    ? "low"
    : initial.quality === "auto"
      ? navigator.hardwareConcurrency <= 4
        ? "low"
        : "balanced"
      : initial.quality;
  const renderer = new T.WebGLRenderer({
    canvas: initial.canvas,
    context: gl,
    alpha: false,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;

  const probe = bakedProbe(atlas);
  const camera = new T.PerspectiveCamera(44, 1, 0.045, 48);
  const parallel = !software && gl.getExtension("KHR_parallel_shader_compile");
  const releaseWarm = parallel
    ? warm(renderer, camera, probe, tier === "high")
    : undefined;
  const image = await pending;
  const world = room(tier !== "high", image, tier, probe);
  image?.close();
  const scene = new T.Scene();
  scene.add(world.s.root);
  prepareSurfaces(scene);
  const pins = projector(world.objects);
  const sun = world.light.sun.shadow,
    task = world.light.task.shadow;
  sun.autoUpdate = task.autoUpdate = false;
  function resize() {
    const ratio = scale(size, tier);
    const width = Math.max(1, Math.floor(size.width * ratio));
    const height = Math.max(1, Math.floor(size.height * ratio));
    if (initial.canvas.width !== width || initial.canvas.height !== height)
      renderer.setSize(width, height, false);
    const budget = budgets[tier];
    for (const [shadow, res] of [
      [sun, budget.sun],
      [task, budget.task],
    ] as const) {
      if (shadow.mapSize.x === res && (shadow.map || shadow.needsUpdate))
        continue;
      shadow.mapSize.setScalar(res);
      shadow.map?.setSize(res, res);
      shadow.needsUpdate = true;
      renderer.shadowMap.needsUpdate = true;
    }
    post({ kind: "tier", tier });
  }
  resize();
  let aspect = size.width / size.height;
  const pose = shot(state.view, aspect, state.view <= 4);
  let from = structuredClone(pose),
    end = structuredClone(pose);
  let opened = +(state.view === 1),
    raised = +(state.view === 4),
    startOpen = opened,
    startRaised = raised;
  let input: Input = { x: 0, y: 0, spin: 0, hover: -1 };
  let letter = 0,
    letterStart = 0;
  let spin = 0,
    dx = 0,
    dy = 0,
    writerLift = 0,
    lift = 0,
    t = 0;
  let visible = true,
    disposed = false,
    ready = false;
  let last = 0,
    raf = 0,
    timer = 0,
    continuous = false,
    deadline = 0,
    flight = 0;
  let lightUntil = 0,
    shadowDue = 0,
    sunMoving = false;
  let samples = 0,
    sum = 0,
    slow = 0,
    stableUntil = 0;
  let project = true;
  let restAt = 0;
  let lastPins = 0;
  function stop() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    raf = timer = last = 0;
    continuous = false;
  }
  // Queue at most one frame. Settled content pages have no running timer.
  function schedule() {
    if (raf || timer || !visible || !state.active || disposed) return;
    raf = requestAnimationFrame(draw);
  }
  function wake(duration: number) {
    restAt = performance.now() + (compact ? 5500 : 9000);
    deadline = Math.max(deadline, performance.now() + duration);
    clearTimeout(timer);
    timer = 0;
    schedule();
  }
  function measure(now: number, elapsed: number) {
    if (!auto || !continuous || now < stableUntil || elapsed <= 0 || !last)
      return;
    slow = elapsed > 180 ? slow + 1 : 0;
    if (slow >= 5 && !initial.manual) {
      stop();
      disposed = true;
      post({ kind: "still" });
      return;
    }
    if (elapsed > 180) return;
    sum += elapsed;
    samples++;
    const overloaded = tier === "balanced" && sum / samples > 48;
    if (samples < (overloaded ? 12 : 24)) return;
    const next = adapt(tier, sum / samples);
    samples = sum = 0;
    if (tier !== next) {
      tier = next;
      resize();
      stableUntil = now + 1800;
    }
  }
  function draw() {
    raf = 0;
    if (!visible || !state.active || disposed) return;
    const now = performance.now(),
      elapsed = last ? now - last : 0;
    measure(now, elapsed);
    if (disposed) return;
    const dt = software
      ? 1
      : Math.min(0.2, (elapsed > 1000 ? 16 : elapsed) / 1000);
    last = now;
    t += dt;
    const { view } = state;
    if (flight) {
      const f = software
        ? 1
        : Math.min(1, (now - flight) / (view >= 6 ? 1130 : view ? 210 : 520));
      const u = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(2 - 2 * f, 3) / 2;
      mixPose(from, end, pose, u);
      opened = T.MathUtils.lerp(startOpen, +(view === 1), u);
      raised = T.MathUtils.lerp(startRaised, +(view === 4), u);
      project = true;
      if (f >= 1) {
        flight = 0;
        if (startOpen !== opened)
          renderer.shadowMap.needsUpdate =
            sun.needsUpdate =
            task.needsUpdate =
              true;
      }
    }
    const x = view || software ? 0 : input.x * 0.19,
      y = view || software ? 0 : input.y * 0.091;
    if (Math.abs(x - dx) + Math.abs(y - dy) > 0.00002) {
      dx = T.MathUtils.damp(dx, x, 5, dt);
      dy = T.MathUtils.damp(dy, y, 5, dt);
      project = true;
    }
    if (project) place(camera, aspect, pose, dx, dy);
    const hit = view === 0 && input.hover >= 0;
    const highlight = world.highlight;
    if (hit) {
      highlight.color.set(
        input.hover === 1
          ? "#b8eaff"
          : input.hover === 2
            ? "#ffe9b7"
            : "#ffd188",
      );
      world.objects[input.hover].getWorldPosition(highlight.position);
      highlight.position.y += 0.4;
      highlight.position.z += 0.23;
    }
    highlight.intensity = T.MathUtils.damp(
      highlight.intensity,
      hit ? 0.64 : 0,
      7,
      dt,
    );
    writerLift = T.MathUtils.damp(
      writerLift,
      hit && input.hover === 3 ? 0.26 : 0,
      10,
      dt,
    );
    lift = T.MathUtils.damp(
      lift,
      hit && (input.hover === 0 || input.hover === 8) ? 0.018 : 0,
      9,
      dt,
    );
    world.globe.rotation.y += spin * dt;
    spin *= Math.exp(-1.85 * dt);
    if (sunMoving && (now >= shadowDue || now >= lightUntil)) {
      renderer.shadowMap.needsUpdate = sun.needsUpdate = true;
      shadowDue =
        now + (tier === "high" ? 50 : tier === "balanced" ? 145 : 260);
      if (now >= lightUntil) sunMoving = false;
    }
    const lighting =
      lightUntil > now && !software ? 1 - Math.exp(-4.7 * dt) : 1;
    if (view === 7)
      letter = T.MathUtils.clamp((now - letterStart - 490) / 920, 0, 1);
    else if (letter) letter = Math.max(0, letter - dt * 2.4);
    world.update(
      t,
      dt,
      state.mode,
      state.lamp,
      lighting,
      Math.max(opened, lift),
      Math.max(raised, writerLift),
      view === 6 ? state.selected : -1,
      letter,
      hit ? input.hover : -1,
    );
    renderer.render(scene, camera);
    if (
      (project && view === 0) ||
      (view === 6 && (project || now < deadline))
    ) {
      if (!ready || now - lastPins >= 30 || !continuous) {
        post({ kind: "pins", view, points: pins(camera, view === 6) });
        lastPins = now;
      }
    }
    project = false;
    if (!ready) {
      ready = true;
      post({ kind: "ready" });
      last = performance.now();
      deadline = last + 380;
      restAt = last + (compact ? 5500 : 9000);
    }
    continuous = !software && (!!flight || now < deadline || now < lightUntil);
    if (continuous) schedule();
    else if (view === 0) {
      // After a quiet interval retain the last presented frame. Refresh the
      // clock once per minute. High keeps the full ambient animation.
      const resting = initial.quality !== "high" && now > restAt;
      const fps = Math.min(
        budgets[tier].ambient,
        compact ? 6 : state.mode === 0 ? 10 : 6,
      );
      timer = self.setTimeout(
        () => {
          timer = 0;
          schedule();
        },
        software || resting
          ? 60000
          : Math.max(0, 1000 / fps - (performance.now() - now) - 8),
      );
    }
  }
  function handle(message: Command) {
    const now = performance.now();
    switch (message.kind) {
      case "visible":
        visible = message.show;
        if (!visible) stop();
        else wake(0);
        break;
      case "input":
        if (
          !message.input.spin &&
          input.x === message.input.x &&
          input.y === message.input.y &&
          input.hover === message.input.hover
        )
          return;
        input = message.input;
        if (input.spin) spin = input.spin;
        if (state.view === 0 || input.spin) wake(input.spin ? 3400 : 680);
        break;
      case "size":
        if (
          message.size.width === size.width &&
          message.size.height === size.height &&
          message.size.dpr === size.dpr
        )
          return;
        size = message.size;
        aspect = size.width / size.height;
        resize();
        end = shot(state.view, aspect, state.view <= 4);
        if (!flight) mixPose(end, end, pose, 1);
        project = true;
        wake(150);
        break;
      case "state": {
        const prev = state;
        state = message.state;
        if (state.view !== prev.view) {
          end = shot(state.view, aspect, state.view <= 4);
          from = structuredClone(pose);
          startOpen = opened;
          startRaised = raised;
          flight = now;
          project = true;
          // Refresh once on the final pose instead of twice per frame during a page turn.
          if (state.view === 7) letterStart = now;
          deadline = now + (state.view === 7 ? 1650 : 1150);
        }
        if (prev.mode !== state.mode || prev.lamp !== state.lamp) {
          lightUntil = software ? now : now + 1350;
          if (prev.mode !== state.mode) {
            sunMoving = true;
            shadowDue = now;
          }
        }

        if (!state.active) {
          stop();
          return;
        }
        wake(prev.selected !== state.selected ? 750 : 0);
        break;
      }
    }
  }
  // Submit the lighting and material variants together. The worker can receive
  // new route and visibility messages while the driver links them.
  if (parallel) {
    const compiled = renderer.compileAsync(scene, camera);
    const maps = new Set<T.Texture>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh || o instanceof T.Sprite) {
        const m = o.material;
        for (const tex of [m.map, m.roughnessMap, m.bumpMap])
          if (tex) maps.add(tex);
      }
    });
    for (const map of maps) renderer.initTexture(map);
    await compiled;
    releaseWarm?.();
  }
  schedule();
  return {
    handle,
    dispose() {
      disposed = true;
      stop();
      world.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
