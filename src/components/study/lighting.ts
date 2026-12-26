import * as T from "three";
import { group, pi, Studio, glow } from "./studio";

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
    emissive: "#0b8f54",
  });
  s.box(lamp, glass, 0, 1.21, 0.2, 0.95, 0.345, 0.52, 0.154);
  s.box(lamp, glass, 0, 1.107, 0.2, 0.98, 0.069, 0.545, 0.034);
  const bulb = glow("#fff0aa");
  s.box(lamp, bulb, 0, 1.057, 0.2, 0.89, 0.034, 0.48, 0.017);
  s.rod(lamp, brass, [0.29, 1.05, 0.17], [0.29, 0.63, 0.17], 0.006);
  s.ball(lamp, brass, 0.29, 0.61, 0.17, 0.026);
  const flare = s.halo(lamp, 0, 1.024, 0.48, 1.6, "#ffae42", 0.36);
  const task = new T.SpotLight("#ffc481", 6, 4, 0.98, 0.94, 1.96);
  task.position.set(0, 0.946, 0.28);
  task.target.position.set(0.42, 0, 0.84);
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
export function lighting(
  s: Studio,

  lamp: ReturnType<typeof lamps>,
  low: boolean,
) {
  const world = new T.HemisphereLight("#e5f7ff", "#c29d82", 2.05);
  const sun = new T.DirectionalLight("#fff0cf", 4.15);
  sun.position.set(-2, 4.2, -8);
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
  const cool = new T.PointLight(sun.color, 12.5, 7, 1.6);
  cool.position.set(0.3, 3.45, -1.54);
  const library = new T.PointLight("#ffdcad", 2.2, 6, 1.8);
  library.position.set(-3.31, 3, -1.26);
  const bounce = new T.PointLight("#ffe1c5", 6.4, 8, 1.65);
  bounce.position.set(1.3, 3.46, 2.94);
  s.root.add(world, sun, cool, library, bounce);

  lamp.corner.intensity = 1.8;
  lamp.silk.color.set("#ffe2b5").multiplyScalar(0.43);
  lamp.halo.material.opacity = 0.03;
  let power = 1;
  return {
    sun,
    task: lamp.task,
    update(lampOn: boolean, amount: number) {
      power = T.MathUtils.lerp(power, +lampOn, amount);
      lamp.task.intensity = power * 1.4;
      lamp.glass.emissiveIntensity = power * 0.026;
      lamp.bulb.color.set("#ffedb0").multiplyScalar(0.08 + power * 0.12);
      lamp.flare.material.opacity = 0.04 * power;
    },
  };
}
