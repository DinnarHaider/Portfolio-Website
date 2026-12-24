import { group, pi, Studio } from "./studio";
import { carpet } from "./textile";
export function architecture(s: Studio) {
  const g = group(s.root),
    wall = "f#236050",
    wood = s.ebony;
  for (let i = 0; i < 24; i++) {
    const z = i * 0.4 - 3.3;
    for (let j = -2; j < 3; j++) {
      s.box(
        g,
        ["w#a85f37", "w#b8703d", "w#96522f", "w#a96130"][(i + j + 8) % 4],
        j * 3.4 + (i % 2) * 1.7,
        -0.06,
        z,
        3.39,
        0.12,
        0.394,
      );
    }
  }
  s.plane(g, carpet(), 0.2, 0.011, 1.4, 8.5, 5.55, true);
  // True opening between the two wall piers
  for (const [x, w] of [
    [-3.35, 3.7],
    [3.75, 2.9],
  ])
    s.box(g, wall, x, 3, -3.6, w, 6, 0.22);
  for (const [y, h] of [
    [0.66, 1.32],
    [5.22, 1.56],
  ])
    s.box(g, wall, 0.4, y, -3.6, 3.8, h, 0.22);
  for (const side of [-1, 1]) s.box(g, wall, side * 5.25, 3, 0.9, 0.24, 6, 9);
  for (const [x, z, yaw] of [
    [0, -3.44, 0],
    [-5.08, 1, pi / 2],
    [5.08, 1, -pi / 2],
  ]) {
    const panel = group(g, x, 0, z, yaw);
    s.box(panel, wood, 0, 0.58, 0, 10.25, 1.16, 0.09);
    for (let i = -5; i <= 5; i++) {
      s.box(panel, s.walnut, i, 0.58, 0.06, 0.92, 1, 0.06);
      s.box(panel, "w#683a25", i, 0.58, 0.1, 0.82, 0.87, 0.04);
    }
    for (const [y, h, d] of [
      [0.11, 0.2, 0.24],
      [1.11, 0.085, 0.22],
      [1.18, 0.05, 0.26],
      [4.86, 0.07, 0.12],
      [5, 0.2, 0.3],
      [5.17, 0.18, 0.4],
    ])
      s.box(panel, wood, 0, y, 0.06, 10.3, h, d, 0.017);
  }
  s.box(g, "w#76412e", 0, 5.35, 0, 10.5, 0.15, 12);
  for (let x = -5; x <= 5; x += 1.25)
    s.box(g, wood, x, 5.22, 0, 0.18, 0.25, 12);
  // The window has a thick inner lining and thin mullions.
  const win = group(g, 0.4, 2.88, -3.39);
  for (const side of [-1, 1]) {
    s.box(win, s.walnut, side * 1.91, 0, 0, 0.21, 3.43, 0.35, 0.025);
    s.box(win, wood, side * 2.03, 0, 0.08, 0.08, 3.49, 0.21, 0.015);
    s.box(win, wood, 0, side * 1.59, 0, 4.1, 0.2, 0.34, 0.018);
    s.box(win, wood, side * 0.89, 0, 0, 0.065, 3.11, 0.12, 0.009);
  }
  s.box(win, wood, 0, 0, 0, 0.105, 3.16, 0.16, 0.012);
  s.box(win, wood, 0, 0.71, 0.02, 3.77, 0.065, 0.14, 0.01);
  s.box(win, s.walnut, 0, -1.61, 0.19, 4.42, 0.12, 0.75, 0.024);
  s.box(win, s.ebony, 0, 1.67, 0.1, 4.48, 0.12, 0.5, 0.024);
  s.batch(g);
}
export const deskY = 1.34;
export function desk(s: Studio) {
  const g = group(s.root, 0, 0, 1.08, -0.05);
  const top = group(g, 0, deskY, 0);
  const wood = group(g);
  s.shade(wood, 0, 0.012, 0, 8.4, 4.5, 0.98);
  for (const side of [-1, 1]) {
    const x = side * 1.95;
    s.box(wood, s.ebony, x, 0.61, 0, 1.01, 1.2, 1.92, 0.04);
    s.box(wood, s.walnut, x, 0.13, 0, 1.105, 0.17, 2, 0.025);
    for (const k of [-1, 1]) {
      s.box(wood, s.walnut, x + 0.48 * k, 0.68, 0.98, 0.09, 1.04, 0.12, 0.02);
      for (let i = -1; i <= 1; i++)
        s.box(
          wood,
          s.ebony,
          x + 0.48 * k + 0.022 * i,
          0.68,
          1.04,
          0.009,
          0.89,
          0.01,
        );
    }
    for (let i = 0; i < 3; i++) {
      const y = 0.37 + i * 0.325;
      s.box(wood, "w#9b5932", x, y, 0.976, 0.83, 0.3, 0.08, 0.02);
      s.box(wood, "w#804525", x, y, 1.018, 0.72, 0.215, 0.028, 0.017);
      s.ball(wood, s.brass, x, y, 1.05, 0.105, 0.042, 0.025);
      s.curve(
        wood,
        s.brass,
        [
          [x - 0.09, y, 1.055],
          [x - 0.1, y - 0.048, 1.1],
          [x, y - 0.076, 1.12],
          [x + 0.1, y - 0.048, 1.1],
          [x + 0.09, y, 1.055],
        ],
        0.014,
      );
    }
    s.shade(wood, x, 0.013, 0.5, 2.25, 2.4);
  }
  s.box(wood, s.ebony, 0, 1.04, 0, 3, 0.29, 2);
  for (let i = -1; i <= 1; i++) {
    s.box(wood, s.walnut, i * 0.9, 1.04, 1, 0.87, 0.24, 0.08, 0.017);
    s.ball(wood, s.brass, i * 0.9, 1.04, 1.065, 0.055, 0.045, 0.035);
  }
  s.box(wood, s.ebony, 0, 1.17, 0, 5.33, 0.13, 2.23, 0.04);
  s.box(wood, "w#b1693a", 0, 1.275, 0, 5.48, 0.13, 2.35, 0.047);
  s.box(wood, s.brass, 0, 1.21, 0, 5.39, 0.014, 2.29);
  s.box(top, "f#274338", -0.01, 0.013, 0.14, 2.9, 0.026, 1.73, 0.012);
  for (const i of [-1, 1]) {
    s.box(top, "#b08a4d", -0.01, 0.027, 0.14 + i * 0.821, 2.79, 0.003, 0.008);
    s.box(top, "#b08a4d", -0.01 + 1.39 * i, 0.027, 0.14, 0.008, 0.003, 1.65);
  }
  s.batch(wood);
  return top;
}
export function chair(s: Studio) {
  const g = group(s.root, 3.32, 0, -1.17, -0.63);
  const fabric = "f#933541",
    seam = "#c77854";
  s.shade(g, 0, 0.013, 0.18, 3.8, 3.2);
  for (const side of [-1, 1]) {
    for (const z of [-0.6, 0.6])
      s.cyl(g, s.ebony, side * 0.76, 0.19, z, 0.069, 0.38, 0.101);
    s.box(g, fabric, side * 0.86, 0.82, 0.02, 0.34, 0.69, 1.68, 0.16);
    s.box(g, fabric, side * 0.86, 1.13, 0.02, 0.43, 0.27, 1.68, 0.13);
    s.curve(
      g,
      seam,
      [
        [side * 0.72, 1.16, -0.66],
        [side * 0.72, 1.16, 0.58],
        [side * 0.76, 1.12, 0.84],
        [side * 0.98, 1.12, 0.84],
        [side * 1.04, 1.16, 0.61],
      ],
      0.012,
    );
  }
  s.box(g, fabric, 0, 0.43, 0, 1.91, 0.38, 1.6, 0.13);
  s.box(g, "f#b24842", 0, 0.74, 0.13, 1.49, 0.38, 1.53, 0.17);
  const back = group(g, 0, 1.35, -0.66);
  back.rotation.x = -0.2;
  s.box(back, fabric, 0, 0, 0, 1.93, 1.71, 0.54, 0.25);
  for (let i = -2; i <= 2; i++) {
    s.ball(back, "f#a23b3e", i * 0.327, 0.12, 0.191, 0.235, 0.705, 0.14);
    s.ball(back, "#6f2628", i * 0.327, 0.11, 0.332, 0.035, 0.035, 0.018);
  }
  const pillow = group(g, 0.24, 1.25, -0.055, -0.19);
  pillow.rotation.x = -0.3;
  pillow.rotation.z = -0.22;
  s.box(pillow, "f#d89742", 0, 0, 0, 0.78, 0.69, 0.28, 0.135);
  for (let i = -2; i <= 2; i++)
    s.box(
      pillow,
      "f#973d30",
      i * 0.113,
      0,
      0.142,
      0.029,
      0.49,
      0.009,
    ).rotation.z = 0.23;
  for (let i = 0; i < 14; i++) {
    const z = 0.22 + i * 0.042;
    s.curve(
      g,
      i % 5 === 0 ? "f#deb874" : "f#32595c",
      [
        [-0.6, 0.91, z],
        [-0.66, 1.25, z],
        [-0.9, 1.3 + 0.013 * Math.cos(i), z],
        [-1.12, 1.22, z],
        [-1.14, 0.62 + 0.04 * Math.sin(i), z],
      ],
      0.033,
    );
  }
  s.batch(g);
  const table = group(s.root, 2, 0, -1.48);
  s.cyl(table, s.ebony, 0, 0.44, 0, 0.1, 0.84, 0.064);
  s.cyl(table, s.walnut, 0, 0.88, 0, 0.46, 0.1);
  s.cyl(table, s.ebony, 0, 0.064, 0, 0.33, 0.12);
  s.shade(table, 0, 0.01, 0, 1.4, 1);
}
export function lantern(s: Studio) {
  const g = group(s.root, -1.36, 4.36, 0.32);
  s.cyl(g, s.brass, 0, 0.625, 0, 0.015, 0.9);
  s.cyl(g, s.brass, 0, 0.177, 0, 0.226, 0.187, 0.054, 8);
  s.cyl(g, s.brass, 0, -0.34, 0, 0.059, 0.136, 0.23, 8);
  s.ball(g, s.brass, 0, -0.442, 0, 0.045, 0.081, 0.045);
  s.cyl(g, "#e8aa53", 0, -0.099, 0, 0.19, 0.381, 0.19, 8);
  for (let i = 0; i < 8; i++) {
    const side = group(g, 0, -0.097, 0, (pi * i) / 4);
    s.box(side, s.brass, 0.081, 0, 0.195, 0.021, 0.408, 0.021);
    for (const j of [-1, 1])
      s.rod(
        side,
        s.brass,
        [0, 0.145 * j, 0.197],
        [0.079, 0.03 * j, 0.197],
        0.008,
      );
    s.box(side, s.ebony, 0, 0.183, 0.191, 0.175, 0.026, 0.022);
    s.box(side, s.ebony, 0, -0.183, 0.191, 0.175, 0.026, 0.022);
  }
  s.halo(g, 0, -0.079, 0.234, 1.24, "#ffab45", 0.55);
  s.batch(g);
}
