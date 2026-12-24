import * as T from "three";
import { group, Studio, texture, surface } from "./studio";
import { illustration, starChart } from "./walls";
import { stack } from "./library";
export function details(
  s: Studio,
  top: T.Group,
  portrait?: HTMLImageElement | ImageBitmap,
) {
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
  const ink = group(top, 1.515, 0.008, 0.325, -0.185);
  const glass = new T.MeshStandardMaterial({
    color: "#8eb9bd",
    roughness: 0.105,
    metalness: 0.16,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    side: T.DoubleSide,
  });
  const blue = new T.MeshStandardMaterial({
    color: "#07152c",
    metalness: 0.22,
    roughness: 0.2,
  });
  s.box(ink, glass, 0, 0.119, 0, 0.291, 0.228, 0.254, 0.05);
  s.box(ink, blue, 0, 0.109, 0, 0.259, 0.154, 0.219, 0.038);
  s.box(ink, glass, 0, 0.03, 0, 0.286, 0.048, 0.254, 0.021);
  s.cyl(ink, glass, 0, 0.227, 0, 0.097, 0.067, 0.079);
  s.cyl(ink, s.brass, 0, 0.26, 0, 0.095, 0.019);
  s.cyl(ink, "#15181d", 0, 0.306, 0, 0.097, 0.078);
  s.ring(ink, s.brass, 0, 0.344, 0, 0.082, 0.005, true);
  for (let i = 0; i < 24; i++)
    s.cyl(
      ink,
      "#292424",
      0.095 * Math.cos((i * Math.PI) / 12),
      0.307,
      0.095 * Math.sin((i * Math.PI) / 12),
      0.003,
      0.07,
      0.003,
      6,
    );
  s.plane(
    ink,
    surface(
      texture(384, 180, (c) => {
        c.fillStyle = "#ecd8a6";
        c.fillRect(0, 0, 384, 180);
        c.strokeStyle = "#675031";
        c.lineWidth = 4;
        c.strokeRect(10, 10, 364, 160);
        c.fillStyle = "#162539";
        c.font = "italic 65px Georgia";
        c.textAlign = "center";
        c.fillText("Indigo", 192, 85);
        c.font = "32px Georgia";
        c.fillText("W R I T I N G   I N K", 192, 138);
      }),
    ),
    0,
    0.123,
    0.129,
    0.198,
    0.098,
  );
  s.batch(ink);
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
  return { frame };
}
