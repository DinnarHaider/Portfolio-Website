import * as T from "three";
import { group, Studio, glow } from "./studio";
import { illustration, starChart } from "./walls";
import { stack } from "./library";
export function details(s: Studio, top: T.Group, portrait?: HTMLImageElement) {
  const frame = group(top, -1.295, 0.09, -0.754, 0.12);
  frame.rotation.x = -0.22;
  illustration(s, frame, 0, 0.279, 0, 0.422, 0.514, (c) => {
    if (!portrait) {
      starChart(c);
      return;
    }
    const ratio = 0.422 / 0.514;
    const h = Math.min(portrait.height, portrait.width / ratio),
      w = h * ratio;
    c.drawImage(
      portrait,
      (portrait.width - w) / 2,
      (portrait.height - h) / 2,
      w,
      h,
      0,
      0,
      512,
      512,
    );
  });
  s.box(frame, s.ebony, 0, -0.017, 0, 0.531, 0.04, 0.21, 0.016);
  const cup = group(top, 1.539, 0.038, 0.353, 0.21);
  const ceramic = new T.MeshStandardMaterial({
    color: "#f2e3ca",
    roughness: 0.21,
  });
  s.shade(cup, 0, -0.018, 0, 0.79, 0.671);
  s.cyl(cup, ceramic, 0, 0.03, 0, 0.19, 0.04, 0.224);
  s.cyl(cup, ceramic, 0, 0.162, 0, 0.105, 0.218, 0.164);
  s.cyl(cup, "#8c4824", 0, 0.272, 0, 0.152, 0.006);
  s.ring(cup, ceramic, 0, 0.27, 0, 0.16, 0.009, true);
  for (const i of [0, 1])
    s.ring(
      cup,
      "#1d6267",
      0,
      0.222 - i * 0.019,
      0,
      0.152 - 0.005 * i,
      0.008,
      true,
    );
  s.ring(cup, ceramic, 0.158, 0.164, 0, 0.076, 0.019);
  const steam = Array.from({ length: 3 }, (_, i) =>
    s.curve(
      cup,
      glow("#f7e8d8", 0.23),
      [
        [0, 0.283, 0],
        [0.022, 0.36, 0],
        [-0.021, 0.46, 0],
        [0.015, 0.588, 0],
      ],
      0.004 + i * 0.001,
    ),
  );
  const stationery = group(top, -2.397, 0, -0.177);
  s.cyl(stationery, "#173d35", 0, 0.17, 0, 0.123, 0.34);
  for (const y of [0.02, 0.298, 0.324])
    s.cyl(stationery, s.brass, 0, y, 0, 0.127, 0.013);
  for (let i = -2; i <= 2; i++) {
    const m = group(stationery, i * 0.018, 0.18, s.random() * 0.12 - 0.06);
    m.rotation.z = i * 0.148;
    s.cyl(m, i % 2 ? "#252729" : "#d09935", 0, 0.266, 0, 0.017, 0.519);
    s.cyl(m, "#eed6b2", 0, 0.543, 0, 0.018, 0.047, 0.001);
  }
  s.batch(stationery);
  stack(s, top, -2.256, 0, -0.866, 2, 0.577);
  return { cup, steam, frame };
}
