import * as T from "three";
import { group, pi, Studio, glow } from "./studio";
import type { garden } from "./outside";
export function lamps(s: Studio, desk: T.Group) {
  const stand = group(s.root, 4.12, 0, -2.18);
  const { brass } = s;
  s.cyl(stand, brass, 0, 1.51, 0, 0.034, 2.94);
  s.cyl(stand, s.ebony, 0, 0.07, 0, 0.32, 0.14, 0.26);
  s.ball(stand, brass, 0, 2.6, 0, 0.12, 0.24, 0.12);
  const silk = glow("#ffcd80");
  s.cyl(stand, silk, 0, 2.97, 0, 0.54, 0.79, 0.33, 56);
  for (let i = 0; i < 42; i++) {
    const a = (2 * pi * i) / 42;
    s.rod(
      stand,
      "#e4ad67",
      [0.54 * Math.sin(a), 2.58, 0.54 * Math.cos(a)],
      [0.33 * Math.sin(a), 3.36, 0.33 * Math.cos(a)],
      0.006,
    );
  }
  s.ring(stand, brass, 0, 2.58, 0, 0.54, 0.019, true);
  s.ring(stand, brass, 0, 3.36, 0, 0.335, 0.013, true);
  const halo = s.halo(stand, 0, 2.94, 0.25, 2.8, "#ffae4e", 0.33);
  s.batch(stand);
  const lamp = group(desk, -1.87, 0, -0.43, 0.21);
  s.shade(lamp, 0, 0, 0, 1, 0.78);
  s.ball(lamp, brass, 0, 0.061, 0, 0.3, 0.066, 0.225);
  s.ball(lamp, s.ebony, 0, 0.045, 0, 0.315, 0.044, 0.242);
  s.cyl(lamp, brass, 0, 0.56, 0, 0.034, 0.99);
  for (const y of [0.13, 0.21, 0.84, 0.91])
    s.cyl(lamp, brass, 0, y, 0, 0.074, 0.052);
  s.ball(lamp, brass, 0, 0.24, 0, 0.085, 0.155, 0.085);
  for (const side of [-1, 1]) {
    s.curve(
      lamp,
      brass,
      [
        [0, 0.86, 0],
        [side * 0.4, 0.88, 0],
        [side * 0.52, 1.03, 0.1],
        [side * 0.51, 1.17, 0.2],
      ],
      0.023,
    );
    s.ball(lamp, brass, side * 0.51, 1.17, 0.2, 0.044);
  }
  const glass = new T.MeshStandardMaterial({
    color: "#005231",
    roughness: 0.19,
    metalness: 0.14,
    emissive: "#079953",
  });
  s.box(lamp, glass, 0, 1.21, 0.2, 0.95, 0.345, 0.52, 0.154);
  s.box(lamp, glass, 0, 1.107, 0.2, 0.98, 0.069, 0.545, 0.034);
  const bulb = glow("#fff0aa");
  s.box(lamp, bulb, 0, 1.057, 0.2, 0.89, 0.034, 0.48, 0.017);
  s.rod(lamp, brass, [0.29, 1.05, 0.17], [0.29, 0.63, 0.17], 0.006);
  s.ball(lamp, brass, 0.29, 0.61, 0.17, 0.026);
  const flare = s.halo(lamp, 0, 1.024, 0.48, 1.6, "#ffae42", 0.36);
  const task = new T.SpotLight("#ffd397", 6, 4, 1.08, 0.83, 1.96);
  task.position.set(0, 0.946, 0.28);
  task.target.position.set(0.48, 0, 0.73);
  task.castShadow = true;
  task.shadow.mapSize.setScalar(1024);
  task.shadow.normalBias = 0.006;
  task.shadow.bias = -0.00025;
  task.shadow.radius = 4;
  task.shadow.camera.near = 0.08;
  lamp.add(task, task.target);
  const corner = new T.PointLight("#ffc38f", 11, 5, 1.85);
  corner.position.set(-0.14, 2.48, 0.22);
  stand.add(corner);
  return { lamp, glass, bulb, task, corner, flare, silk, halo };
}
const palettes = [
  ["#12284a", "#7297bb", "#e4eaff", "#a8cfff", 0.59, 1.91, 1, 1],
  ["#75b5ec", "#f2f7ed", "#f4ffff", "#ffeace", 1.37, 3.8, 0.055, 0],
  ["#b37988", "#ffe3ad", "#ffe2c0", "#ffb668", 0.81, 6.55, 0.32, 0],
  ["#090f29", "#354a7b", "#9eacdc", "#739dff", 0.37, 0.94, 0.77, 0],
] as const;
export function lighting(
  s: Studio,
  out: ReturnType<typeof garden>,
  lamp: ReturnType<typeof lamps>,
  low: boolean,
) {
  const world = new T.HemisphereLight("#ffeeca", "#ad8974", 1);
  const sun = new T.DirectionalLight("#98beff", 1.6);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(low ? 768 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
    near: 0.1,
    far: 24,
  });
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00035;
  sun.shadow.radius = 4;
  const cool = new T.PointLight("#94bfff", 9, 7, 1.6);
  cool.position.set(0.3, 2.52, -2.8);
  const library = new T.PointLight("#ffdcad", 6, 6, 1.8);
  library.position.set(-3.31, 3, -1.26);
  const bounce = new T.PointLight("#ffe1c5", 5, 8, 1.65);
  bounce.position.set(1.3, 3.46, 2.94);
  s.root.add(world, sun, cool, library, bounce);
  const reflection = s.halo(s.root, 0.45, 3, -3.2, 4.1, "#489bff", 0.115);
  const weights = [1, 0, 0, 0];
  let power = 1;
  const shade = new T.Color();
  return {
    sun,
    task: lamp.task,
    update(mode: number, lampOn: boolean, amount: number) {
      let ambient = 0,
        strength = 0,
        practical = 0,
        rain = 0;
      const high = out.sky.uniforms.high.value as T.Color,
        lowSky = out.sky.uniforms.low.value as T.Color;
      for (const c of [high, lowSky, world.color, sun.color]) c.setScalar(0);
      for (let i = 0; i < 4; i++) {
        const w = (weights[i] = T.MathUtils.lerp(
          weights[i],
          +(i === mode),
          amount,
        ));
        const p = palettes[i];
        [high, lowSky, world.color, sun.color].forEach((c, j) =>
          c.add(shade.set(p[j] as string).multiplyScalar(w)),
        );
        ambient += w * p[4];
        strength += w * p[5];
        practical += w * p[6];
        rain += w * p[7];
      }
      sun.position.set(
        1.2 - weights[1] * 3.2 + weights[2] * 0.64,
        5 - weights[2] * 2.34 - weights[1] * 0.8,
        -8,
      );
      sun.intensity = strength;
      world.intensity = ambient;
      reflection.material.opacity = 0.105 * weights[0] + 0.06 * weights[3];
      cool.color.copy(sun.color);
      cool.intensity = 5.6 * strength;
      bounce.intensity = ambient * 3.45;
      library.intensity = 1.34 + practical * 1.65 - weights[3] * 1.68;
      out.moonlight.opacity = weights[3] * 0.93;
      out.trees.forEach((tree) =>
        (tree.material as T.MeshBasicMaterial).color.setRGB(
          1 + weights[1],
          1 + weights[1] * 2.3,
          1 - weights[1] * 0.33,
        ),
      );
      out.sky.uniforms.wet.value = rain;
      out.sky.uniforms.warm.value = weights[2];
      out.sky.uniforms.night.value = weights[3];
      out.hills.forEach(({ color }, i) => {
        color.set("#162e51").multiplyScalar(weights[0]);
        color.add(shade.set("#294d46").multiplyScalar(weights[1]));
        color.add(shade.set("#48383e").multiplyScalar(weights[2]));
        color.add(shade.set("#111734").multiplyScalar(weights[3]));
        color.multiplyScalar(1.18 - 0.17 * i);
      });
      out.buildings.forEach((m, i) =>
        m.color.copy(lowSky).multiplyScalar(0.048 + i * 0.024),
      );
      out.lit.color
        .set("#ffd496")
        .multiplyScalar(0.052 + rain * 0.93 + weights[3] + 0.25 * weights[2]);
      power = T.MathUtils.lerp(power, +lampOn, amount);
      lamp.task.intensity = power * (8.35 * practical + 1.25 * weights[3]);
      lamp.corner.intensity = 1.05 + 5.55 * practical - weights[3] * 2.5;
      lamp.silk.color
        .set("#ffe2b5")
        .multiplyScalar(0.35 + 0.6 * practical - 0.14 * weights[3]);
      lamp.halo.material.opacity = 0.25 * practical;
      lamp.glass.emissiveIntensity = power * 0.21 * practical;
      lamp.bulb.color.set("#ffedb0").multiplyScalar(0.08 + power * practical);
      lamp.flare.material.opacity = 0.28 * power * practical;
      return rain;
    },
  };
}
