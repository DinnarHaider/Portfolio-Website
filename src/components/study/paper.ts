import * as T from "three";
import {
  Studio,
  group,
  texture,
  surface,
  pi,
  rng,
  type Context,
} from "./studio";
type Page = "notes" | "mountains" | "triangle" | "waves";
export function ink(c: Context, page: Page = "notes") {
  const rand = rng(72);
  const wash = c.createLinearGradient(0, 0, 512, 0);
  wash.addColorStop(0, "#d3af78");
  wash.addColorStop(0.12, "#f9e8c1");
  wash.addColorStop(0.92, "#f6e2ba");
  wash.addColorStop(1, "#e2c999");
  c.fillStyle = wash;
  c.fillRect(0, 0, 512, 640);
  c.fillStyle = "#84481012";
  for (let i = 0; i < 28000; i++) c.fillRect(rand() * 512, rand() * 640, 2, 2);
  c.strokeStyle = "#96583f";
  c.lineWidth = 2;
  c.strokeRect(23, 24, 466, 590);
  c.fillStyle = "#452e24";
  c.font = "italic 33px Georgia";
  c.textAlign = "center";
  c.fillText(
    {
      notes: "Field notes",
      mountains: "A study in light",
      triangle: "The right triangle",
      waves: "Learn",
    }[page],
    256,
    87,
  );
  c.textAlign = "left";
  const line = (pts: number[][], color = "#364452", width = 2) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.stroke();
  };
  function notes(lines: string[], y: number) {
    c.font = "italic 23px Georgia";
    c.fillStyle = "#423935";
    lines.forEach((str, i) => {
      const yy = y + i * 40;
      line(
        [
          [58, yy + 7],
          [453, yy + 7],
        ],
        "#916c424d",
        1,
      );
      c.save();
      c.translate(64, yy);
      c.rotate(rand() * 0.023 - 0.011);
      c.fillText(str, 0, 0, 376);
      c.restore();
    });
  }
  if (page === "triangle") {
    line(
      [
        [112, 309],
        [112, 129],
        [352, 309],
        [112, 309],
      ],
      "#204957",
      3,
    );
    line([
      [112, 286],
      [135, 286],
      [135, 309],
    ]);
    c.font = "italic 26px Georgia";
    c.fillText("a", 78, 225);
    c.fillText("b", 225, 345);
    c.fillText("c", 242, 201);
    notes(
      [
        "a² + b² = c²",
        "3² + 4² = 9 + 16 = 25",
        "c = 5",
        "",
        "What if the angle changes?",
      ],
      408,
    );
  } else if (page === "waves") {
    for (let i = 0; i < 13; i++)
      line(
        [
          [75 + 30 * i, 140],
          [75 + 30 * i, 355],
        ],
        "#ac794a5e",
        1,
      );
    line([
      [75, 135],
      [75, 355],
    ]);
    line([
      [55, 250],
      [460, 250],
    ]);
    for (let i = 0; i < 2; i++)
      line(
        Array.from({ length: 361 }, (_, j) => [
          75 + j,
          250 - 85 * Math.sin((j * pi) / 180 + (i * pi) / 2),
        ]),
        i ? "#9e4133" : "#284c59",
        3,
      );
    notes(
      [
        "x = cos θ       y = sin θ",
        "One revolution takes 2π radians.",
        "",
        "sin² θ + cos² θ = 1",
        "The radius stays constant.",
      ],
      409,
    );
  } else if (page === "mountains") {
    c.strokeStyle = "#9e4133";
    c.beginPath();
    c.arc(306, 209, 51, 0, pi * 2);
    c.stroke();
    for (let i = 0; i < 4; i++) {
      const ridge = Array.from({ length: 133 }, (_, j) => [
        58 + 3 * j,
        226 +
          i * 36 +
          21 * Math.sin(j * 0.09 + i * 3) +
          4 * rand() +
          7 * Math.sin(j * 0.22),
      ]);
      c.fillStyle = ["#e1c295", "#bb996d", "#7a7858", "#394c43"][i];
      line([[58, 370], ...ridge, [454, 370]], "#656044", 1);
      c.fill();
    }
    notes(
      [
        "Foothills, after rain.",
        "The far ridge is almost blue.",
        "",
        "Try a wash of indigo first.",
      ],
      430,
    );
  } else {
    notes(
      [
        "Evening  /  rain",
        "",
        "A line of lights under the hill.",
        "One window goes dark,",
        "then another comes on.",
        "",
        "Sketch the clouds before",
        "the last light disappears.",
        "",
        "A question for tomorrow —",
        "how far can the eye see?",
      ],
      154,
    );
  }
}
export function pen(
  s: Studio,
  g: T.Group,
  x: number,
  y: number,
  z: number,
  yaw: number,
) {
  const p = group(g, x, y, z, yaw);
  s.cyl(p, "#211b19", 0, 0, 0, 0.019, 0.51).rotation.x = pi / 2;
  for (const a of [-0.185, 0.03, 0.19])
    s.cyl(p, s.brass, 0, 0, a, 0.021, 0.018).rotation.x = pi / 2;
  s.cyl(p, s.brass, 0, 0, 0.292, 0.004, 0.084, 0.019).rotation.x = -pi / 2;
  s.rod(p, s.brass, [0, 0.021, -0.228], [0, 0.023, -0.069], 0.004);
}
export function papers(s: Studio, top: T.Group) {
  const journal = group(top, -1.03, 0.032, 0.476, -0.147);
  s.shade(journal, 0, 0, 0, 1.32, 1.28);
  s.box(journal, "#57251b", 0, 0.014, 0, 0.699, 0.035, 0.865, 0.012);
  s.box(journal, "#e3c591", 0, 0.069, 0, 0.665, 0.083, 0.846, 0.01);
  const notes = surface(texture(512, 640, ink));
  s.plane(journal, notes, 0, 0.113, 0, 0.663, 0.84, true);
  s.box(journal, "#872923", 0.186, 0.1, 0.468, 0.052, 0.006, 0.167);
  const spine = group(journal, -0.347, 0.13, 0);
  const cover = texture(512, 640, (c) => {
    c.fillStyle = "#772932";
    c.fillRect(0, 0, 512, 640);
    const rand = rng();
    for (let i = 0; i < 80000; i++) {
      c.fillStyle = rand() > 0.5 ? "#fff0bf10" : "#2d110840";
      c.fillRect(512 * rand(), 640 * rand(), 2, 2);
    }
    c.strokeStyle = c.fillStyle = "#ffd48a";
    c.lineWidth = 3;
    for (const x of [22, 33]) c.strokeRect(x, x, 512 - x * 2, 640 - 2 * x);
    c.setLineDash([5, 5]);
    c.lineWidth = 1.5;
    c.strokeStyle = "#ddb570";
    c.strokeRect(11, 12, 490, 616);
    c.setLineDash([]);
    // Rub-through is concentrated at the corners and the open edge.
    for (const x of [0, 512])
      for (const y of [0, 640]) {
        const wear = c.createRadialGradient(x, y, 0, x, y, 48 + rand() * 28);
        wear.addColorStop(0, "#f6d383c7");
        wear.addColorStop(1, "#d0945000");
        c.fillStyle = wear;
        c.fillRect(x - 80, y - 80, 160, 160);
      }
    c.fillStyle = "#ffd48a";
    c.translate(256, 320);
    for (let i = 0; i < 4; i++) {
      c.strokeRect(175, 240, 42, 42);
      c.beginPath();
      c.moveTo(0, 113);
      c.lineTo(100, 0);
      c.stroke();
      c.rotate(pi / 2);
    }
    c.font = "italic 68px Georgia";
    c.textAlign = "center";
    c.fillText("DH", 0, 22);
    c.font = "54px Georgia";
    c.fillText("About Me", 0, 208);
  });
  s.box(spine, "l#753233", 0.347, 0, 0, 0.704, 0.046, 0.88, 0.02);
  s.plane(
    spine,
    new T.MeshStandardMaterial({
      map: cover,
      bumpMap: cover,
      bumpScale: 0.0003,
      roughness: 0.61,
    }),
    0.347,
    0.024,
    0,
    0.684,
    0.854,
    true,
  );
  s.plane(spine, "#f1d69e", 0.347, -0.024, 0, 0.68, 0.85, true).scale.x = -0.68;
  s.cyl(journal, "#5d291c", -0.34, 0.079, 0, 0.056, 0.821).rotation.x = pi / 2;
  for (let i = -2; i <= 2; i++)
    s.cyl(journal, s.brass, -0.34, 0.079, i * 0.149, 0.058, 0.014).rotation.x =
      pi / 2;
  const leaf = group(journal, -0.327, 0.115, 0);
  const turning = new T.PlaneGeometry(0.66, 0.84, 24, 8);
  const back = surface(texture(512, 640, (c) => ink(c, "mountains")));
  back.side = T.BackSide;
  const front = notes.clone();
  front.side = T.FrontSide;
  const outer = turning.clone();
  const uv = outer.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
  outer.setAttribute("position", turning.attributes.position);
  outer.setAttribute("normal", turning.attributes.normal);
  for (const sheet of [
    s.mesh(leaf, turning, front, 0.33, 0, 0),
    s.mesh(leaf, outer, back, 0.33, 0, 0),
  ])
    sheet.rotation.x = -pi / 2;
  let previous = -1;
  function turn(open: number) {
    if (previous === open) return;
    previous = open;
    spine.rotation.z = open * 3.122;
    leaf.position.y = 0.115 + 0.051 * open ** 4;
    const phase = T.MathUtils.smoothstep(open, 0.16, 1);
    leaf.rotation.z = phase * 3.102;
    const bend = Math.sin(phase * pi);
    const pos = turning.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = turning.attributes.uv.getX(i),
        v = turning.attributes.uv.getY(i);
      // Shorten the projected sheet as it bows, with the free corner trailing.
      pos.setX(i, 0.66 * u * (1 - 0.055 * bend * bend) - 0.33);
      pos.setZ(i, bend * (0.095 * Math.sin(u * pi) - 0.06 * u * u * (1 - v)));
    }
    pos.needsUpdate = true;
    turning.computeVertexNormals();
  }
  pen(s, journal, 0.47, 0.024, 0, 0.29);
  const book = group(top, 0.568, 0.033, 0.587, 0.082);
  s.shade(book, 0, 0, 0, 1.96, 1.12);
  s.box(book, "f#273f50", 0, 0.018, 0, 1.373, 0.036, 0.844, 0.017);
  for (const side of [-1, 1]) {
    const page = group(book);
    page.rotation.z = -side * 0.071;
    s.box(page, "#ebc796", side * 0.341, 0.085, 0, 0.663, 0.103, 0.813, 0.025);
    for (let j = 0; j < 5; j++)
      s.box(
        page,
        j % 2 ? "#cca879" : "#fae2b7",
        side * 0.34,
        0.063 + j * 0.013,
        0,
        0.666 - j * 0.001,
        0.004,
        0.816 + Math.sin(j * 2.3 + side) * 0.006,
      );
    const geo = new T.PlaneGeometry(0.66, 0.81, 32, 26);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++)
      pos.setZ(
        i,
        0.039 * Math.cos((pos.getX(i) * pi) / 0.66) +
          0.003 *
            Math.sin(pos.getY(i) * 24 + side) *
            Math.pow(pos.getX(i) / 0.33, 4) +
          Math.max(0, side * pos.getX(i) - pos.getY(i) - 0.579) ** 2 *
            (side === 1 ? 2.9 : 0.21),
      );
    geo.computeVertexNormals();
    s.mesh(
      page,
      geo,
      surface(
        texture(512, 640, (c) => ink(c, side === 1 ? "triangle" : "waves")),
      ),
      side * 0.341,
      0.139,
      0,
    ).rotation.x = -pi / 2;
  }
  s.box(book, "#862528", 0, 0.148, 0.298, 0.028, 0.011, 0.446);
  const model = group(top, 0.993, 0.032, -0.409);
  const verts = new T.IcosahedronGeometry(0.283, 0).getAttribute("position");
  const edges = new Set<string>();
  for (let i = 0; i < verts.count; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = new T.Vector3().fromBufferAttribute(verts, i + j);
      const b = new T.Vector3().fromBufferAttribute(verts, i + ((j + 1) % 3));
      const k = [a.toArray().join(), b.toArray().join()].sort().join("/");
      if (edges.has(k)) continue;
      edges.add(k);
      s.rod(
        model,
        s.brass,
        [a.x, a.y + 0.27, a.z],
        [b.x, b.y + 0.27, b.z],
        0.011,
      );
    }
  s.batch(model);
  const loose = group(top, -2.033, 0.023, 0.52, 0.27);
  s.shade(loose, 0, -0.019, 0, 1.21, 1.29);
  for (let i = 0; i < 3; i++)
    s.box(loose, "#e6c994", 0, i * 0.006, 0, 0.642, 0.006, 0.764).rotation.y =
      -0.35 + i * 0.14;
  const proof = surface(
    texture(512, 640, (c) => {
      c.fillStyle = "#f7e7c3";
      c.fillRect(0, 0, 512, 640);
      c.strokeStyle = "#6f91ac70";
      c.lineWidth = 1;
      for (let j = 0; j < 15; j++) {
        c.beginPath();
        c.moveTo(0, 64 + j * 38);
        c.lineTo(512, 64 + j * 38);
        c.stroke();
      }
      c.rotate(-0.021);
      c.font = "italic 28px Georgia";
      c.fillStyle = "#233754";
      [
        "Induction    /    odd numbers",
        "",
        "1 + 3 + ··· + (2n − 1) = n²",
        "n = 1     ✓",
        "",
        "Assume true for k.",
        "Then for k + 1,",
        "k² + (2k + 1)",
        "     = (k + 1)²",
        "",
        "Can we see this directly?",
        "",
        "Draw the next layer …",
      ].forEach((v, i) => c.fillText(v, 34, 64 + i * 38));
      for (let x = 0; x < 5; x++)
        for (let y = 0; y < 5; y++) {
          c.fillStyle = x === 4 || y === 4 ? "#ad422b" : "#255563";
          c.fillRect(345 + x * 20, 456 + y * 20, 17, 17);
        }
    }),
  );
  const pencil = group(top, -0.445, 0.059, 0.594, -0.375);
  s.cyl(pencil, "#d59637", 0, 0, 0, 0.015, 0.55, 0.015, 6).rotation.x = pi / 2;
  s.cyl(pencil, "#e3c495", 0, 0, 0.303, 0.016, 0.061, 0.002, 7).rotation.x =
    pi / 2;
  s.cyl(pencil, "#24212b", 0, 0, 0.335, 0.004, 0.017, 0.001).rotation.x =
    pi / 2;
  s.cyl(pencil, s.brass, 0, 0, -0.279, 0.016, 0.044).rotation.x = pi / 2;
  s.plane(loose, proof, 0, 0.019, 0, 0.636, 0.751, true);
  for (const side of [-1, 1]) {
    s.ring(loose, s.brass, 0.16 * side, 0.078, 0, 0.135, 0.009, true);
    s.rod(
      loose,
      s.brass,
      [side * 0.29, 0.08, 0],
      [side * 0.23, 0.041, 0.35],
      0.008,
    );
  }
  s.rod(loose, s.brass, [-0.04, 0.078, 0], [0.04, 0.078, 0], 0.009);
  return { journal, book, spine, leaf, model, turn };
}
