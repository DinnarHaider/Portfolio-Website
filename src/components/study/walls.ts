import { poem } from "./verse";
import * as T from "three";
import {
  Studio,
  group,
  pi,
  texture,
  surface,
  rng,
  type Context,
} from "./studio";
export function starChart(c: Context) {
  c.fillStyle = "#172f42";
  c.fillRect(0, 0, 512, 512);
  const r = rng();
  c.lineWidth = 2;
  c.strokeStyle = "#f9db99";
  c.fillStyle = "#ffda87";
  for (let i = 0; i < 370; i++) c.fillRect(512 * r(), 512 * r(), 2, 2);
  for (let j = 0; j < 7; j++) {
    c.beginPath();
    c.ellipse(256, 256, 54 + j * 28, 46 + j * 28, j * 0.5, 0, 2 * pi);
    c.stroke();
    const a = j * 2.64;
    c.beginPath();
    c.arc(
      256 + (48 + j * 28) * Math.cos(a),
      256 + (48 + j * 28) * Math.sin(a),
      6 + (j % 3) * 3,
      0,
      pi * 2,
    );
    c.fill();
  }
  c.beginPath();
  c.arc(256, 256, 21, 0, pi * 2);
  c.fill();
}
export function illustration(
  s: Studio,
  g: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  paint: (ctx: Context) => void,
) {
  s.box(g, s.ebony, x, y, z, w + 0.114, h + 0.114, 0.076, 0.016);
  s.box(g, s.brass, x, y, z + 0.04, w + 0.048, h + 0.048, 0.021);
  s.plane(g, surface(texture(512, 512, paint)), x, y, z + 0.055, w, h);
}
export function walls(s: Studio) {
  const g = group(s.root);
  illustration(s, g, 3.22, 2.65, -3.39, 1.09, 1.24, starChart);
  illustration(s, g, 4.58, 2.16, -3.39, 0.74, 0.91, (c) => {
    c.fillStyle = "#e9cf9c";
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#4d2d23";
    c.lineWidth = 3;
    for (let i = 0; i < 19; i++) {
      c.beginPath();
      c.ellipse(256, 255, 112, 210, i * 0.33, 0, 2 * pi);
      c.stroke();
    }
  });
  const side = group(g, -5.09, 2.84, -0.85, pi / 2);
  const print = group(side, 0.026, 0.17, 0);
  print.rotation.z = -0.027;
  s.box(print, s.ebony, 0, 0, 0, 1.35, 1.67, 0.092, 0.023);
  s.box(print, s.brass, 0, 0, 0.052, 1.263, 1.586, 0.022, 0.01);
  s.box(print, "w#4b2b1c", 0, 0, 0.065, 1.231, 1.55, 0.019);
  s.plane(
    print,
    surface(
      texture(1024, 1408, (c) => {
        const aging = c.createRadialGradient(500, 670, 240, 510, 680, 920);
        aging.addColorStop(0, "#ffefd3");
        aging.addColorStop(1, "#d1ac74");
        c.fillStyle = aging;
        c.fillRect(0, 0, 1024, 1408);
        c.strokeStyle = "#8f6031";
        c.lineWidth = 2;
        for (const d of [44, 54])
          c.strokeRect(d, d, 1024 - 2 * d, 1408 - 2 * d);
        c.fillStyle = "#372820";
        c.textAlign = "center";
        c.font = "italic 83px Georgia";
        c.fillText("If—", 512, 147);
        c.font = "24px Georgia";
        c.fillText("R U D Y A R D    K I P L I N G", 512, 198);
        c.textAlign = "left";
        c.font = "27px Georgia";
        poem
          .split("\n")
          .forEach((line, i) => c.fillText(line, 213, 259 + i * 30.5, 628));
      }),
    ),
    0,
    0,
    0.078,
    1.172,
    1.49,
  );
  illustration(s, side, 1.72, 0, 0, 1.26, 1.31, (c) => {
    c.fillStyle = "#e4c79a";
    c.fillRect(0, 0, 512, 512);
    c.lineWidth = 3;
    c.strokeStyle = "#553d2b";
    for (let i = 0; i < 7; i++) {
      const x = 60 + i * 64,
        y = i === 3 ? 156 : 226;
      c.strokeRect(x - 31, y, 62, 190);
      c.beginPath();
      c.moveTo(x - 24, 399);
      c.lineTo(x - 24, y + 75);
      c.quadraticCurveTo(x - 24, y + 55, x, y + 39);
      c.quadraticCurveTo(x + 24, y + 55, x + 24, y + 75);
      c.lineTo(x + 24, 399);
      c.stroke();
    }
    for (let i = 0; i < 6; i++) c.strokeRect(24, 414 + i * 6, 464, 5);
    c.beginPath();
    c.arc(252, 155, 51, pi, pi * 2);
    c.stroke();
  });
  const cork = group(side, 0.2, -1.07, 0.02);
  s.box(cork, s.ebony, 0, 0, 0, 1.76, 0.71, 0.07);
  s.box(cork, "f#c48d4d", 0, 0, 0.045, 1.68, 0.635, 0.042);
  for (let i = 0; i < 5; i++) {
    const note = group(cork, -0.608 + i * 0.3, s.random() * 0.17 - 0.09, 0.09);
    note.rotation.z = (s.random() - 0.5) * 0.36;
    s.box(note, i % 2 ? "#ebcf91" : "#fff5ce", 0, 0, 0, 0.26, 0.329, 0.007);
    for (let j = 0; j < 6; j++)
      s.box(
        note,
        "#6d6250",
        0,
        0.067 - j * 0.028,
        0.005,
        0.15 + s.random() * 0.06,
        0.004,
        0.001,
      );
    s.ball(note, "#8f3025", 0, 0.12, 0.019, 0.019);
  }
  s.batch(g);
  const clock = group(s.root, 3.35, 3.94, -3.31);
  s.cyl(clock, s.ebony, 0, 0, 0, 0.465, 0.17).rotation.x = pi / 2;
  s.ring(clock, s.brass, 0, 0, 0.098, 0.415, 0.022);
  s.plane(
    clock,
    surface(
      texture(512, 512, (c) => {
        c.fillStyle = "#f6dfb5";
        c.beginPath();
        c.arc(256, 256, 256, 0, 2 * pi);
        c.fill();
        c.translate(256, 256);
        c.textAlign = "center";
        c.fillStyle = "#321c10";
        c.font = "bold 43px Georgia";
        for (let i = 1; i <= 12; i++)
          c.fillText(
            String(i),
            175 * Math.sin((i * pi) / 6),
            -175 * Math.cos((i * pi) / 6) + 13,
          );
        for (let i = 0; i < 60; i++) {
          c.rotate(pi / 30);
          c.fillRect(-2, -241, 4, 18);
        }
      }),
    ),
    0,
    0,
    0.09,
    0.817,
    0.817,
  ).material.alphaTest = 0.55;
  const hands = [0.22, 0.313, 0.348].map((len, i) => {
    const hand = group(clock, 0, 0, 0.105 + i * 0.006);
    s.box(
      hand,
      i === 2 ? "#af2424" : "#291c14",
      0,
      len * 0.43,
      0,
      i === 2 ? 0.008 : 0.023,
      len,
      0.01,
    );
    return hand;
  });
  s.ball(clock, s.brass, 0, 0, 0.131, 0.032);
  return { clock, hands, print };
}
export function curtains(s: Studio) {
  const g = group(s.root, 0.4, 0, -3.02);
  s.rod(g, s.brass, [-2.49, 4.65, 0], [2.49, 4.65, 0], 0.026);
  const fabric = s.paint("f#895142").clone() as T.MeshStandardMaterial;
  fabric.side = T.DoubleSide;
  for (const side of [-1, 1]) {
    s.ball(g, s.brass, 2.52 * side, 4.65, 0, 0.07);
    const geo = new T.PlaneGeometry(1, 1, 80, 40),
      p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        v = 0.5 - p.getY(i),
        gather = Math.sqrt((v - (side > 0 ? 0.67 : 0.605)) ** 2 + 0.008);
      const wave = Math.cos(
        u * 12 * pi + v * 1.16 + Math.sin(u * 9 + side + v * 4) * 0.88,
      );
      p.setXYZ(
        i,
        side *
          (1.75 +
            u * 0.5 -
            (1 - u) * gather * (side > 0 ? 1.36 : 1.18) +
            0.047 * Math.sin(v * 9 + side)),
        4.58 -
          v * 4.41 +
          0.064 * v * wave -
          0.157 * Math.sin(u * pi) * Math.sin(v * 5.6 + side * 0.25),
        0.07 + (0.056 + 0.135 * gather) * wave + 0.075 * Math.sin(4 * pi * v),
      );
    }
    geo.computeVertexNormals();
    s.mesh(g, geo, fabric, 0, 0, 0);
    for (let i = 0; i < 7; i++)
      s.ring(
        g,
        s.brass,
        side * (1.01 + i * 0.193),
        4.6,
        0,
        0.081,
        0.009,
      ).rotation.y = pi / 2;
    s.curve(
      g,
      s.brass,
      [
        [side * 1.76, 1.75, 0],
        [side * 1.87, 1.69, 0.22],
        [side * 2.11, 1.7, 0.22],
        [side * 2.28, 1.76, 0],
      ],
      0.027,
    );
  }
  return g;
}
