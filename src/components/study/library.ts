import { bindVolumes } from "./batch";
import { titles } from "./titles";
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
function bindings(s: Studio) {
  const rand = rng(8);
  const catalog = [
    ...titles.map(([name, author]) => [name, author]),
    ...[
      "Poetry",
      "Letters",
      "Geometry",
      "Logic",
      "Essays",
      "Orbit",
      "History",
      "Syntax",
      "Atlas",
      "Notes",
      "Art",
      "Verses",
    ].map((v) => [v, ""]),
  ];
  return catalog.map(([title, author], i) => {
    const ratio =
      s.tier === "high" ? 1 : i < 16 ? (s.tier === "low" ? 0.5 : 0.75) : 0.375;
    const map = texture(192 * ratio, 768 * ratio, (c) => {
      c.scale(ratio, ratio);
      c.fillStyle = colors[(i * 7) % colors.length];
      c.fillRect(0, 0, 192, 768);
      for (let j = 0; j < 8600 * ratio * ratio; j++) {
        c.fillStyle = rand() < 0.5 ? "#fff8dc30" : "#210e1038";
        c.fillRect(rand() * 192, rand() * 768, i % 2 ? 1 : 3, 3);
      }
      const grad = c.createLinearGradient(0, 0, 192, 0);
      grad.addColorStop(0, "#170a0abf");
      grad.addColorStop(0.25, "#fff9d12d");
      grad.addColorStop(0.83, "#18050823");
      grad.addColorStop(1, "#0c050490");
      c.fillStyle = grad;
      c.fillRect(0, 0, 192, 768);
      c.fillStyle = c.strokeStyle = i % 4 === 2 ? "#fff5dc" : "#ebc78a";
      const band = 28 + ((i * 19) % 43);
      for (const y of [band, band + 9, 756 - band, 766 - band])
        c.fillRect(8, y, 176, (i % 3) + 2);
      if (i % 3 === 1) c.strokeRect(23, 93, 146, 582);
      c.save();
      c.translate(96, 384);
      c.rotate(-pi / 2);
      c.textAlign = "center";
      c.font = (i % 3 ? "" : "italic ") + "43px Georgia";
      c.fillText(i % 2 ? title : title.toUpperCase(), 0, author ? 0 : 14, 512);
      if (author) {
        c.font = "24px Georgia";
        c.fillText(author.toUpperCase(), 0, 39, 480);
      }
      c.restore();
      for (let j = 0; j < 170; j++) {
        c.fillStyle = "#ffd99d50";
        c.fillRect(
          rand() * 192,
          (j % 2 ? 768 : 0) + (j % 2 ? -1 : 1) * rand() ** 3 * 30,
          rand() * 9,
          rand() * 3,
        );
      }
    });
    const m = surface(map, 0.72);
    if (i < 16 && s.tier === "high") {
      m.bumpMap = map;
      m.bumpScale = 0.00038;
    }
    return m;
  });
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
    leaf.rotation.z = 0.57 - h + 0.12 * Math.cos(i * 3);
    leaf.scale.set(
      0.92 + 0.2 * Math.cos(i * 2),
      1,
      0.94 + 0.34 * Math.sin(i * 1.62),
    );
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
          p,
          blade,
          s.paint("f" + leaves[(i + k) % 5]),
          x + (i % 2 ? 0.065 : -0.065),
          0.58 - i * 0.14,
          0.36,
        );
        leaf.rotation.z = -1.2 + (i % 2 ? 1 : -1) * 0.79 + Math.sin(i) * 0.32;
        leaf.rotation.x = 1.24 + 0.24 * Math.sin(i);
        leaf.scale.set(0.48 + 0.13 * Math.cos(i), 0.66, 0.78);
      }
    }
  s.batch(p);
  return p;
}
export function library(s: Studio) {
  const bookcase = group(s.root, -3.49, 0, -3.03);
  const wood = group(bookcase);
  const bindingsSet = bindings(s),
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
  const volumes: T.Group[] = [];
  const ribbons: T.Group[] = [];
  for (let i = 0; i < 7; i++)
    for (let side = 0; side < 2; side++) {
      const x0 = side ? 0 : -1.53,
        y = 0.22 + 0.64 * i;
      if ((i === 4 && !side) || (i === 3 && side) || (i === 5 && side)) {
        stack(s, books, x0 + 0.45, y, 0.04, 3, 0.64);
        if (i === 5) plant(s, bookcase, x0 + 1.253, y, 0.21, 0.414, true);
        continue;
      }
      const first = i === 4 && side ? 0 : i === 5 && !side ? 8 : -1;
      let x = x0 + 0.101;
      for (let j = 0; j < 14; j++) {
        const id = first < 0 ? 16 + Math.floor(rand() * 12) : first + j;
        const w =
          first < 0
            ? 0.073 + rand() * 0.084
            : [0.183, 0.121, 0.161, 0.138, 0.184, 0.104, 0.132, 0.106][
                (j + i) % 8
              ];
        if (x + w > x0 + 1.446 || (first >= 0 && j >= 8)) break;
        const h = 0.356 + rand() * 0.183,
          lean = first >= 0 ? j === 7 : x > x0 + 1.036 && rand() > 0.45;
        const b = group(
          books,
          x + w * 0.5 + (lean ? 0.088 : 0),
          y + h * 0.5,
          0.019 + rand() * 0.079,
        );
        if (lean) b.rotation.z = 0.185;
        const cover = (id % 3 ? "f" : "l") + colors[(id * 7) % 12];
        s.box(b, "#e9d2a6", 0, 0, 0, w - 0.012, h - 0.018, 0.386);
        for (const d of [-1, 1])
          s.box(b, cover, d * (w / 2 - 0.004), 0, 0, 0.008, h, 0.416);
        s.box(b, cover, 0, 0, 0.198, w, h, 0.027, 0.006);
        s.plane(b, bindingsSet[id], 0, 0, 0.212, w * 0.983, h * 0.987);
        if (first >= 0) {
          volumes[id] = b;
          if (j === 3 || j === 6) {
            const tab = group(b, -0.026, h * 0.49, 0.218);
            s.box(tab, "l#9f302a", 0, -0.054, 0, 0.022, 0.132, 0.005);
            s.box(tab, s.brass, 0, -0.118, 0, 0.023, 0.012, 0.006);
            ribbons.push(tab);
          }
        }
        if (lean) break;
        x += w + 0.009;
      }
    }
  // Moving books keep their local pivots outside the static instance batch.
  volumes.forEach((v) => bookcase.add(v));
  const refresh = bindVolumes(bookcase, volumes);
  refresh();
  const depths = volumes.map((v) => v.position.z);
  function browse(index: number, t: number, dt: number) {
    let changed = false;
    volumes.forEach((v, i) => {
      const target = depths[i] + (i === index ? 0.206 : 0);
      if (target === v.position.z) return;
      changed = true;
      v.position.z =
        Math.abs(target - v.position.z) < 0.0001
          ? target
          : T.MathUtils.lerp(
              v.position.z,
              target,
              dt === 0 || dt > 0.25 ? 1 : 1 - Math.exp(-9 * dt),
            );
    });
    if (changed) refresh();
    ribbons.forEach((r, i) => (r.rotation.z = 0.056 * Math.sin(t * 0.74 + i)));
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
        const r = rng(421);
        const continents = [
          [
            [27, 42],
            [82, 35],
            [142, 53],
            [177, 75],
            [135, 107],
            [143, 128],
            [119, 123],
            [79, 83],
            [68, 57],
            [23, 74],
          ],
          [
            [144, 121],
            [188, 138],
            [208, 157],
            [187, 184],
            [164, 201],
            [159, 222],
            [147, 183],
            [132, 154],
          ],
          [
            [171, 20],
            [209, 16],
            [231, 44],
            [189, 67],
          ],
          [
            [248, 97],
            [280, 85],
            [309, 108],
            [334, 133],
            [315, 167],
            [291, 183],
            [280, 145],
            [248, 140],
            [233, 124],
          ],
          [
            [244, 85],
            [261, 59],
            [304, 39],
            [379, 31],
            [448, 41],
            [505, 48],
            [452, 79],
            [411, 108],
            [409, 132],
            [386, 109],
            [364, 136],
            [343, 103],
            [319, 120],
            [302, 88],
            [280, 79],
          ],
          [
            [414, 164],
            [442, 151],
            [472, 177],
            [457, 193],
            [431, 187],
            [414, 182],
          ],
        ];
        for (const pts of continents) {
          c.beginPath();
          c.moveTo(...(pts[0] as [number, number]));
          pts.forEach(([x, y], i) => {
            const end = pts[(i + 1) % pts.length];
            for (let j = 0; j < 12; j++)
              c.lineTo(
                x + ((end[0] - x) * j) / 12 + 6 * r(),
                y + ((end[1] - y) * j) / 12 + 6 * r(),
              );
          });
          c.fillStyle = "#d5b16c";
          c.fill();
        }
        for (let j = 0; j < 27000; j++) {
          c.fillStyle = r() > 0.5 ? "#452d2033" : "#ffecb119";
          c.fillRect(r() * 512, r() * 256, 2, 2);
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
  s.ring(earth, s.brass, 0, 0.278, 0, 0.222, 0.005, true);
  const radio = group(bookcase, 1.119, 2.36, 0.1);
  s.box(radio, s.walnut, 0, 0, 0, 0.59, 0.4, 0.31, 0.059);
  for (let i = 0; i < 11; i++)
    s.box(radio, s.ebony, -0.11, 0.124 - i * 0.025, 0.156, 0.265, 0.013, 0.014);
  s.box(radio, "#ecc377", 0.147, 0.06, 0.155, 0.17, 0.083, 0.012);
  for (const x of [0.09, 0.207]) s.ball(radio, s.brass, x, -0.063, 0.18, 0.043);
  return { bookcase, globe, browse, volumes };
}
