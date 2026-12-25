import { poem } from "./verse";
import * as T from "three";
import {
  Studio,
  glow,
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
// A gilt letterpress print. Leave the margins under the folds of the drapes.
function broadside(c: Context) {
  const blue = c.createRadialGradient(760, 380, 20, 768, 580, 1020);
  blue.addColorStop(0, "#365972");
  blue.addColorStop(1, "#0c1c2a");
  c.fillStyle = blue;
  c.fillRect(0, 0, 1536, 1440);
  const random = rng(18);
  for (let i = 0; i < 46000; i++) {
    c.fillStyle = i % 2 ? "#efd49317" : "#07111826";
    c.fillRect(random() * 1536, random() * 1440, 1 + random() * 2, 1);
  }
  // Fine engraved mountain bands below the last lines.
  for (let band = 0; band < 5; band++) {
    c.beginPath();
    for (let x = 0; x <= 1536; x += 4) {
      const y =
        1190 +
        band * 44 +
        118 * Math.sin((x * pi) / 1536) +
        35 * Math.sin(x * 0.015 + band * 1.6) +
        11 * Math.cos(x * 0.047 + band) +
        6 * random();
      c.lineTo(x, y);
    }
    c.lineTo(1536, 1440);
    c.lineTo(0, 1440);
    c.fillStyle = ["#304958", "#233947", "#192e40", "#112539", "#0b2030"][band];
    c.fill();
    c.strokeStyle = "#dcae6999";
    c.lineWidth = 2;
    c.stroke();
  }
  c.strokeStyle = "#d9ac65";
  for (const d of [32, 46, 58]) {
    c.lineWidth = d === 46 ? 6 : 2;
    c.strokeRect(d, d, 1536 - 2 * d, 1440 - 2 * d);
  }
  for (const x of [1, -1])
    for (const y of [1, -1]) {
      c.save();
      c.translate(x === 1 ? 58 : 1478, y === 1 ? 58 : 1382);
      c.scale(x, y);
      for (const radius of [58, 68, 110]) {
        c.beginPath();
        c.arc(0, 0, radius, 0, pi / 2);
        c.stroke();
      }
      c.fillStyle = "#ebc981";
      // Gilt palmettes and a beaded inner rule.
      for (let i = 0; i < 8; i++) {
        c.save();
        c.rotate(((i + 0.5) * pi) / 16);
        c.beginPath();
        c.ellipse(38, 0, 17, 3.6, 0, 0, 2 * pi);
        c.fill();
        c.restore();
      }
      for (let i = 0; i < 30; i++) {
        c.beginPath();
        c.arc(130 + i * 19, 15, 2 + random() * 1.4, 0, 2 * pi);
        c.fill();
      }
      for (let i = 0; i < 8; i++) {
        c.rotate(pi / 16);
        c.fillRect(78, 0, 20, 3);
      }
      c.restore();
    }
  c.fillStyle = "#ffe1a2";
  c.textAlign = "center";
  c.font = "italic 226px Georgia, serif";
  c.fillText("If—", 768, 290);
  c.font = "34px Georgia, serif";
  c.fillText("R U D Y A R D     K I P L I N G", 768, 376);
  for (const x of [350, 1186]) {
    c.fillRect(x - 148, 225, 296, 3);
    c.save();
    c.translate(x, 226);
    c.rotate(pi / 4);
    c.fillRect(-13, -13, 26, 26);
    c.restore();
  }
  c.fillRect(767, 458, 2, 704);
  c.fillStyle = "#fff2cf";
  c.font = "30px Georgia, serif";
  poem.split("\n\n").forEach((stanza, i) => {
    const x = i < 2 ? 427 : 1109,
      y = 480 + (i % 2) * 388;
    stanza
      .split("\n")
      .forEach((line, j) => c.fillText(line.trim(), x, y + j * 42, 600));
  });
}
function framedPoem(s: Studio, g: T.Group) {
  const print = group(g, 0.4, 3.12, -3.413);
  for (const [i, material] of [
    s.ebony,
    s.brass,
    s.walnut,
    "w#542f1c",
    s.brass,
    s.ebony,
    s.brass,
  ].entries()) {
    const inset = [0, 0.07, 0.106, 0.18, 0.218, 0.25, 0.316][i];
    s.box(
      print,
      material,
      0,
      0,
      i * 0.022,
      2.8 - inset,
      2.64 - inset,
      0.055,
      0.012,
    );
  }
  const ink = surface(texture(1536, 1440, broadside), 0.93);
  ink.emissiveMap = ink.map;
  ink.emissive.set("#7e827e");
  s.plane(print, ink, 0, 0, 0.166, 2.44, 2.28);
  // Hooded brass picture light above the frame.
  for (const side of [-1, 1]) {
    s.rod(
      print,
      s.brass,
      [side * 0.43, 1.4, 0],
      [side * 0.43, 1.4, 0.35],
      0.019,
    );
    s.ball(print, s.brass, side * 0.43, 1.4, 0.03, 0.055);
  }
  s.rod(print, s.brass, [-0.76, 1.4, 0.35], [0.76, 1.4, 0.35], 0.061);
  s.rod(
    print,
    glow("#ffe1a2"),
    [-0.69, 1.36, 0.374],
    [0.69, 1.36, 0.374],
    0.022,
  );
  print.traverse((o) => (o.castShadow = false));
  return print;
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
  const print = framedPoem(s, g);
  // The print's old frame now holds a botanical study.
  illustration(s, side, 0.026, 0.17, 0, 1.21, 1.51, (c) => {
    c.fillStyle = "#e4cea0";
    c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "#9f7847";
    c.strokeRect(28, 28, 456, 456);
    c.translate(225, 459);
    c.rotate(0.16);
    for (let i = 0; i < 15; i++) {
      c.fillStyle = i % 2 ? "#3b563f" : "#6d784d";
      c.fillRect(0, -25, 4, 26);
      c.translate(0, -24);
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        const w = 40 + 98 * Math.sin((i * pi) / 15);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(w * 0.3, -48, w, -60);
        c.quadraticCurveTo(w * 0.7, -17, 0, 0);
        c.fill();
        c.restore();
      }
    }
  });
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
  const panels: ((t: number) => void)[] = [];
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
    // Move each pleated row together. The rod and tie stay fixed.
    const rest = p.array.slice();
    panels.push((t) => {
      for (let row = 1; row <= 40; row++) {
        const v = row / 40;
        const sway = v * (v - 0.65) * Math.sin(0.83 * t - 5 * v + side);
        for (let i = row * 81; i < (row + 1) * 81; i++) {
          p.setX(i, rest[3 * i] + 0.13 * sway);
          p.setZ(i, rest[3 * i + 2] + 0.21 * sway);
        }
      }
      p.needsUpdate = true;
    });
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
  return {
    drapes: g,
    billow(t: number) {
      for (const move of panels) move(t);
    },
  };
}
