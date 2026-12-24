import * as T from "three";
import { Studio, group, glow } from "./studio";
export function clockTime() {
  const now = new Date();
  const hours = (now.getUTCHours() + 5) % 24;
  return [hours, now.getUTCMinutes(), now.getUTCSeconds()];
}
export function life(s: Studio) {
  const dust = group(s.root),
    rand = s.random;
  const data = new Float32Array(330);
  for (let i = 0; i < 330; i += 3) {
    data[i] = rand() * 6 - 3;
    data[i + 1] = rand() * 2.2 + 1.6;
    data[i + 2] = -2 + rand() * 3;
  }
  const motes = new T.BufferGeometry();
  motes.setAttribute("position", new T.BufferAttribute(data, 3));
  const points = new T.Points(
    motes,
    new T.PointsMaterial({
      color: "#ffe398",
      transparent: true,
      opacity: 0.29,
      depthWrite: false,
      size: 0.009,
    }),
  );
  dust.add(points);
  const leaf = s.ball(s.root, glow("#a18442"), 0, 0, 0, 0.053, 0.019, 0.022);
  return (t: number, mode: number) => {
    points.material.opacity = mode === 2 ? 0.86 : 0.23;
    dust.position.y = 0.162 * Math.sin(0.34 * t);
    dust.position.x = 0.18 * Math.sin(0.18 * t);
    const fall = (t + 17) % 49;
    leaf.visible = fall < 5;
    leaf.position.set(
      0.5 + Math.sin(fall * 2.7) * 0.25,
      4.82 - fall * 0.82,
      -4.2,
    );
    leaf.rotation.z = fall * 2.17;
  };
}
