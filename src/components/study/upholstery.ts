import * as T from "three";
import { group, pi, Studio, surface, texture, rng } from "./studio";
export function upholstery(s: Studio, g: T.Group) {
  const wine = "f#793042",
    welt = "f#b06455";
  const back = group(g, 0, 1.42, -0.64);
  back.rotation.x = -0.18;
  s.box(back, wine, 0, -0.055, -0.071, 1.91, 1.71, 0.44, 0.212);
  const cushion = new T.PlaneGeometry(1.78, 1.43, 88, 72),
    pos = cushion.attributes.position;
  // The diamond quilting pulls the face back into the button holes.
  const shape = (x: number, y: number) => {
    const u = x / 0.39,
      v = y / 0.34;
    const fold = Math.abs(Math.sin((u + v) * pi) * Math.sin((u - v) * pi));
    const border = Math.max(
      (Math.abs(x) / 0.89) ** 7,
      (Math.abs(y) / 0.715) ** 8,
    );
    return (
      0.245 +
      0.053 * fold ** 0.53 -
      0.143 * border +
      0.15 * x * x -
      0.022 * Math.cos(2 * pi * u) * Math.cos(2 * pi * v)
    );
  };
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, shape(pos.getX(i), pos.getY(i)));
  cushion.computeVertexNormals();
  s.mesh(back, cushion, "f#893644", 0, 0, 0);
  for (let j = -1; j <= 3; j++)
    for (let i = -3; i <= 3; i++) {
      if ((i + j) % 2) continue;
      const x = i * 0.195,
        y = j * 0.17;
      s.ball(back, "f#451923", x, y, shape(x, y) + 0.013, 0.032, 0.032, 0.018);
    }
  for (const sign of [-1, 1]) {
    const wing = group(back, 0.854 * sign, -0.012, 0.145, -sign * 0.36);
    s.box(wing, wine, 0, 0, 0, 0.29, 1.53, 0.456, 0.135);
    s.curve(
      wing,
      welt,
      [
        [-sign * 0.095, -0.55, 0.22],
        [-sign * 0.097, 0.34, 0.22],
        [-sign * 0.09, 0.66, 0.2],
        [-sign * 0.066, 0.755, 0.034],
        [-sign * 0.06, 0.738, -0.12],
      ],
      0.009,
    );
    for (let i = 0; i < 11; i++)
      s.ball(g, s.brass, 0.853 * sign, 0.565 + i * 0.045, 0.866, 0.011);
    s.curve(
      g,
      welt,
      [
        [sign * 0.68, 0.81, -0.53],
        [sign * 0.71, 0.81, 0.66],
        [sign * 0.61, 0.807, 0.873],
        [0, 0.794, 0.891],
      ],
      0.009,
    );
  }
  const pillow = group(g, 0.213, 1.235, -0.062, -0.31);
  pillow.rotation.x = -0.38;
  pillow.rotation.z = -0.187;
  const cover = surface(
    texture(384, 384, (c) => {
      c.fillStyle = "#af743c";
      c.fillRect(0, 0, 384, 384);
      for (let j = 0; j < 10; j++)
        for (let k = 0; k < 10; k++) {
          c.save();
          c.translate(j * 43, k * 43);
          c.rotate(pi / 4);
          c.fillStyle = "#613431";
          c.fillRect(-13, -13, 26, 26);
          c.fillStyle = "#e7bc73";
          c.fillRect(-8, -8, 16, 16);
          c.restore();
        }
      const r = rng();
      for (let j = 0; j < 49000; j++) {
        c.fillStyle = r() > 0.5 ? "#31160529" : "#fff7c629";
        c.fillRect(r() * 384, r() * 384, 1, 2);
      }
    }),
    0.97,
  );
  for (const sign of [-1, 1]) {
    const geo = new T.PlaneGeometry(0.805, 0.717, 32, 32),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / 0.403,
        v = p.getY(i) / 0.359;
      const t = Math.max(0.00001, (1 - u * u) * (1 - v * v));
      p.setXYZ(
        i,
        p.getX(i) * (0.95 + 0.05 * v * v),
        p.getY(i) * (0.95 + 0.05 * u * u),
        sign * (0.182 * t ** 0.46 + 0.015 * Math.sin(21 * u + 7 * v) * v ** 6),
      );
    }
    geo.computeVertexNormals();
    s.mesh(pillow, geo, cover, 0, 0, 0);
  }
  const throwGeo = new T.PlaneGeometry(1, 1, 44, 36),
    p = throwGeo.attributes.position;
  const path = new T.CatmullRomCurve3([
    new T.Vector3(-0.46, 0.97, 0),
    new T.Vector3(-0.64, 1.05, 0),
    new T.Vector3(-0.75, 1.27, 0),
    new T.Vector3(-1, 1.284, 0),
    new T.Vector3(-1.11, 1.1, 0),
    new T.Vector3(-1.134, 0.49, 0),
  ]);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5,
      v = p.getY(i) + 0.5;
    const q = path.getPoint(u);
    const crease =
      0.026 * Math.sin(v * 24 + u * 3) + 0.016 * Math.sin(v * 52 + u);
    p.setXYZ(
      i,
      q.x - crease * u,
      q.y + crease * (1 - u) + 0.087 * Math.sin(4 * v) * u ** 8,
      0.049 + 0.675 * v + 0.068 * u,
    );
  }
  throwGeo.computeVertexNormals();
  const plaid = surface(
    texture(512, 512, (c) => {
      c.fillStyle = "#213f42";
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 512; j += 64) {
          c.fillStyle = "#9a8b64a0";
          c.fillRect(j, 0, 14, 512);
          c.fillStyle = "#e2b977";
          c.fillRect(j + 20, 0, 2, 512);
        }
        c.translate(512, 0);
        c.rotate(pi / 2);
      }
    }),
    1,
  );
  s.mesh(g, throwGeo, plaid, 0, 0, 0);
}
