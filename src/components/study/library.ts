import * as T from "three";
import { group, pi, Studio, texture, surface, rng } from "./studio";
const colors = [
  "#963637",
  "#1c5454",
  "#95512e",
  "#bc8b39",
  "#85353a",
  "#31425f",
  "#224e39",
  "#906035",
  "#c2a577",
  "#543745",
  "#833727",
  "#56332a",
];
function bindings() {
  const titles = [
    "POETRY",
    "LETTERS",
    "GEOMETRY",
    "LOGIC",
    "ESSAYS",
    "ORBIT",
    "HISTORY",
    "SYNTAX",
    "ATLAS",
    "NOTES",
    "ART",
    "VERSES",
  ];
  const rand = rng(8);
  return colors.map((color, i) =>
    surface(
      texture(128, 512, (c) => {
        c.fillStyle = color;
        c.fillRect(0, 0, 128, 512);
        for (let j = 0; j < 6400; j++) {
          c.fillStyle = rand() < 0.5 ? "#ffda9533" : "#060c1936";
          c.fillRect(rand() * 128, rand() * 512, 1, 3);
        }
        const shade = c.createLinearGradient(0, 0, 128, 0);
        shade.addColorStop(0, "#080400c0");
        shade.addColorStop(0.22, "#ffffff19");
        shade.addColorStop(1, "#19080573");
        c.fillStyle = shade;
        c.fillRect(0, 0, 128, 512);
        c.fillStyle = "#ffe1a3";
        c.strokeStyle = c.fillStyle;
        for (const y of [15, 25, 468, 480, 502, 80 + i * 4])
          c.fillRect(0, y, 128, 3);
        c.save();
        c.translate(64, 258);
        c.rotate(-pi / 2);
        c.textAlign = "center";
        c.font = "30px Georgia";
        c.fillText(titles[i], 0, 9);
        if (i % 2 === 0) c.strokeRect(-132, -32, 264, 64);
        c.restore();
        c.font = "36px Georgia";
        c.fillText("✦", 47, 445);
      }),
    ),
  );
}
export function stack(
  s: Studio,
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  n: number,
  size = 0.68,
) {
  const books = group(g, x, y, z);
  s.shade(books, 0, 0, 0, size * 1.75, size * 1.35);
  for (let i = 0; i < n; i++) {
    const b = group(books, 0, i * 0.113, 0, s.random() * 0.4 - 0.2);
    const cover = "f" + colors[Math.floor(s.random() * colors.length)];
    s.box(b, "#e8ca90", 0, 0.055, 0, size * 0.95, 0.079, size * 0.68);
    for (const h of [0.01, 0.1])
      s.box(b, cover, 0, h, 0, size, 0.02, size * 0.74, 0.008);
    s.box(b, cover, 0, 0.055, size * 0.357, size, 0.104, 0.034, 0.015);
    for (const side of [-1, 1])
      s.box(
        b,
        s.brass,
        side * size * 0.382,
        0.054,
        size * 0.385,
        0.013,
        0.09,
        0.002,
      );
  }
  return books;
}
export function plant(
  s: Studio,
  g: T.Object3D,
  x: number,
  y: number,
  z: number,
  scale: number,
  vine = false,
) {
  const p = group(g, x, y, z);
  p.scale.setScalar(scale);
  s.shade(p, 0, 0, 0, 0.96, 0.78);
  s.cyl(p, "f#b46239", 0, 0.235, 0, 0.179, 0.47, 0.241);
  s.cyl(p, "f#dc8551", 0, 0.443, 0, 0.257, 0.083);
  s.cyl(p, "#281811", 0, 0.488, 0, 0.233, 0.01);
  const blade = new T.PlaneGeometry(0.64, 0.282, 10, 4);
  const pos = blade.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i);
    const width = Math.max(0, Math.sin(pi * (x / 0.64 + 0.5))) ** 0.7;
    pos.setXYZ(
      i,
      x,
      0.052 * width - 0.034 * (x / 0.32) ** 2 + Math.abs(y) * 0.32,
      -y * width,
    );
  }
  blade.computeVertexNormals();
  const leaves = ["#578839", "#326139", "#225c3d", "#83a54b", "#497443"];
  for (let i = 0; i < 15; i++) {
    const stem = group(p, 0, 0.48, 0, i * 2.4);
    const h = 0.38 + s.random() * 0.72,
      r = 0.2 + s.random() * 0.56;
    s.curve(
      stem,
      "#426629",
      [
        [0, 0, 0],
        [r * 0.33, h * 0.75, 0],
        [r * 0.72, h, 0],
        [r, h * 0.92, 0],
      ],
      0.008,
    );
    const mat = s.paint("f" + leaves[i % 5]);
    mat.side = T.DoubleSide;
    const leaf = s.mesh(stem, blade, mat, r, h * 0.91, 0);
    leaf.rotation.z = 0.57 - h+.12*Math.cos(i*3);leaf.scale.set(.92+.2*Math.cos(i*2),1,.94+.34*Math.sin(i*1.62));
    leaf.rotation.x = (i % 3) * 0.65;
  }
  if (vine)
    for (let k = 0; k < 3; k++) {
      const a = k * 0.25 - 0.25;
      for (let i = 0; i < 11 + k * 3; i++) {
        const x = a + Math.sin(i * 0.63) * 0.07;
        s.rod(
          p,
          "#41612c",
          [x, 0.69 - i * 0.14, 0.33],
          [a + Math.sin((i + 1) * 0.63) * 0.07, 0.55 - i * 0.14, 0.33],
          0.012,
        );
        const leaf = s.mesh(
          p,blade,
          s.paint("f"+leaves[(i + k) % 5]),
          x + (i % 2 ? 0.065 : -0.065),
          0.58 - i * 0.14,
          0.36,

        );
        leaf.rotation.z = -1.2+(i%2?1:-1)*.79+Math.sin(i)*.32;leaf.rotation.x=1.24+.24*Math.sin(i);leaf.scale.set(.48+.13*Math.cos(i),.66,.78);
      }
    }
  s.batch(p);
  return p;
}
export function library(s: Studio) {
  const bookcase = group(s.root, -3.49, 0, -3.03);
  const wood = group(bookcase);
  const bindingsSet = bindings(),
    rand = s.random;
  const width = 3.08;
  s.box(wood, "w#321a13", 0, 2.4, -0.35, width, 4.8, 0.09);
  for (const x of [-1.53, 0, 1.53]) {
    s.box(wood, s.ebony, x, 2.34, 0, 0.135, 4.6, 0.73, 0.015);
    s.box(wood, s.walnut, x, 2.35, 0.393, 0.172, 4.6, 0.09, 0.015);
    for (const a of [-0.05, 0, 0.05])
      s.box(wood, "w#632c1b", x + a, 2.34, 0.445, 0.021, 4.53, 0.02);
  }
  for (const y of [0.18, 0.82, 1.46, 2.1, 2.74, 3.38, 4.02, 4.66]) {
    s.box(wood, s.ebony, 0, y, 0, 3.15, 0.077, 0.78, 0.012);
    s.box(wood, s.walnut, 0, y, 0.39, 3.15, 0.05, 0.036, 0.009);
  }
  s.box(wood, s.walnut, 0, 4.76, 0, 3.4, 0.14, 0.94, 0.023);
  s.box(wood, s.ebony, 0, 4.89, 0, 3.53, 0.13, 1, 0.017);
  const books = group(bookcase);
  for (let i = 0; i < 7; i++)
    for (let side = 0; side < 2; side++) {
      const x0 = side ? 0 : -1.53,
        y = 0.22 + 0.64 * i;
      if ((i === 4 && !side) || (i === 3 && side) || (i === 5 && side)) {
        stack(s, books, x0 + 0.45, y, 0.04, 3, 0.64);
        if (i === 5) plant(s, bookcase, x0 + 1.15, y, 0.21, 0.56, true);
        continue;
      }
      let x = x0 + 0.084;
      while (x < x0 + 1.32) {
        const w = 0.073 + rand() * 0.09,
          h = 0.37 + rand() * 0.175,
          lean = x > x0 + 1.05 && rand() > 0.42;
        const book = s.box(
          books,
          bindingsSet[Math.floor(rand() * 12)],
          x + w * 0.5 + (lean ? 0.07 : 0),
          y + h * 0.5,
          0.025 + rand() * 0.09,
          w,
          h,
          0.435,
        );
        if (lean) {
          book.rotation.z = 0.25;
          break;
        }
        x += w + 0.006;
      }
    }
  s.batch(books);
  s.batch(wood);
  const earth = group(bookcase, -0.43, 2.82, 0.17, 0.23);
  s.cyl(earth, s.brass, 0, 0.021, 0, 0.141, 0.04, 0.099);
  s.cyl(earth, s.brass, 0, 0.055, 0, 0.023, 0.087);
  const globe = s.ball(
    earth,
    surface(
      texture(512, 256, (c) => {
        c.fillStyle = "#1d6571";
        c.fillRect(0, 0, 512, 256);
        const r = rng(1);
        for (const [x, y, w, h] of [
          [97, 73, 62, 28],
          [137, 159, 29, 53],
          [262, 126, 40, 50],
          [344, 71, 83, 41],
          [422, 188, 25, 17],
          [318, 131, 13, 23],
        ]) {
          for (let i = 0; i < 370; i++) {
            const a = 2 * pi * r(),
              d = r();
            c.fillStyle = i % 2 ? "#b48b4a" : "#dcc080";
            c.fillRect(
              x + w * d * Math.cos(a),
              y + h * d * Math.sin(a),
              12,
              11,
            );
          }
        }
        c.fillStyle = "#ffebb355";
        for (let i = 0; i < 512; i += 32) {
          c.fillRect(i, 0, 1, 256);
          c.fillRect(0, i, 512, 1);
        }
      }),
    ),
    0,
    0.278,
    0,
    0.204,
  );
  s.ring(earth, s.brass, 0, 0.278, 0, 0.226, 0.012);
  const radio = group(bookcase, 1.119, 2.36, 0.1);
  s.box(radio, s.walnut, 0, 0, 0, 0.59, 0.4, 0.31, 0.059);
  for (let i = 0; i < 11; i++)
    s.box(radio, s.ebony, -0.11, 0.124 - i * 0.025, 0.156, 0.265, 0.013, 0.014);
  s.box(radio, "#ecc377", 0.147, 0.06, 0.155, 0.17, 0.083, 0.012);
  for (const x of [0.09, 0.207]) s.ball(radio, s.brass, x, -0.063, 0.18, 0.043);
  return { bookcase, globe };
}
