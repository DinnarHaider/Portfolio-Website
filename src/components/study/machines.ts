import * as T from "three";
import { Studio, group, texture, basic, glow, surface, pi } from "./studio";
import { pen } from "./paper";
function desktop() {
  return basic(
    texture(768, 480, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 480);
      sky.addColorStop(0, "#102336");
      sky.addColorStop(0.54, "#255973");
      sky.addColorStop(1, "#569492");
      c.fillStyle = sky;
      c.fillRect(0, 0, 768, 480);
      c.fillStyle = "#eec87f";
      c.font = "italic 54px Georgia";
      c.fillText("Projects", 58, 139);
      c.strokeStyle = "#e8c481";
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(60, 161);
      c.lineTo(243, 161);
      c.stroke();
      c.fillStyle = "#c7dadc";
      c.font = "19px monospace";
      c.fillText("DH   /   WORKSPACE", 58, 68);
      for (let i = 0; i < 12; i++) {
        c.beginPath();
        c.ellipse(533, 232, 125, 165, i * 0.26, 0, pi * 2);
        c.stroke();
      }
      for (let j = 0; j < 3; j++) {
        c.fillStyle = "#0d293c";
        c.fillRect(57, 196 + j * 59, 210, 45);
        c.fillStyle = "#d5b374";
        c.fillRect(70, 207 + j * 59, 22, 19);
        c.fillStyle = "#7fabb5";
        c.fillRect(108, 213 + j * 59, 107 - j * 17, 7);
      }
      c.fillStyle = "#0d1927";
      c.fillRect(0, 445, 768, 35);
      for (let i = 0; i < 7; i++) {
        c.fillStyle = i % 2 ? "#cc9670" : "#638591";
        c.fillRect(298 + i * 25, 454, 15, 15);
      }
    }),
  );
}
export function machines(s: Studio, top: T.Group) {
  const laptop = group(top, -0.22, 0.031, -0.414, 0.17);
  const alloy = new T.MeshStandardMaterial({
    color: "#778891",
    metalness: 0.5,
    roughness: 0.27,
  });
  const black = "#151820";
  s.shade(laptop, 0, 0, 0, 2.38, 1.73);
  s.box(laptop, alloy, 0, 0.038, 0, 1.478, 0.062, 0.916, 0.025);
  const keys = group(laptop);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 15; j++) {
      if (i === 4 && j > 4 && j < 10 && j !== 7) continue;
      s.box(
        keys,
        black,
        (j - 7) * 0.087,
        0.076,
        -0.321 + i * 0.081,
        i === 4 && j === 7 ? 0.414 : 0.076,
        0.021,
        0.07,
        0.007,
      );
    }
  s.batch(keys);
  s.box(laptop, "#545f64", 0, 0.07, 0.221, 0.5, 0.005, 0.28);
  const screen = group(laptop, 0, 0.067, -0.433);
  screen.rotation.x = -0.21;
  s.box(screen, alloy, 0, 0.482, 0, 1.483, 0.963, 0.033, 0.015);
  s.box(screen, black, 0, 0.482, 0.018, 1.478, 0.959, 0.011, 0.005);
  const display = desktop();
  s.plane(screen, display, 0, 0.49, 0.026, 1.404, 0.855);
  // Low reflectance glass over the luminous display shares the room probe.
  const glass = new T.MeshStandardMaterial({
    color: 0x171f24,
    metalness: 0.32,
    roughness: 0.24,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
  });
  const pane = s.plane(screen, glass, 0, 0.49, 0.027, 1.404, 0.855);
  pane.castShadow = false;
  s.ball(screen, "#333844", 0, 0.938, 0.028, 0.012);
  const cursor = s.plane(
    screen,
    glow("#defdfd"),
    -0.196,
    0.48,
    0.028,
    0.008,
    0.042,
  );
  const shine = new T.PointLight("#8ccaff", 0.29, 1.68);
  shine.position.set(0, 0.54, 0.33);
  screen.add(shine);
  const writer = group(top, 1.943, 0.008, -0.284, -0.125);
  const shell = new T.MeshStandardMaterial({
    color: "#163e38",
    metalness: 0.32,
    roughness: 0.27,
  });
  s.shade(writer, 0, 0, 0, 1.99, 1.58);
  s.box(writer, s.ebony, 0, 0.071, 0, 1.17, 0.116, 0.92, 0.05);
  s.box(writer, shell, 0, 0.249, -0.224, 1.14, 0.389, 0.493, 0.078);
  s.box(writer, black, 0, 0.177, 0.189, 1.063, 0.096, 0.513, 0.029);
  const deck = group(writer);
  const alphabet = ["1234567890-", "QWERTYUIOP/", "ASDFGHJKL;:", "ZXCVBNM,.?!"];
  const caps = surface(
    texture(704, 256, (c) => {
      c.fillStyle = "#1d2220";
      c.fillRect(0, 0, 704, 256);
      c.fillStyle = "#f6ddae";
      c.font = "bold 38px Georgia";
      c.textAlign = "center";
      alphabet.forEach((line, j) =>
        [...line].forEach((ch, i) => c.fillText(ch, 32 + i * 64, 45 + j * 64)),
      );
    }),
  );
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 11; i++) {
      const x = (i - 5) * 0.087 + (row % 2) * 0.029,
        z = 0.043 + row * 0.096,
        y = 0.358 - 0.038 * row;
      s.cyl(deck, s.brass, x, y - 0.04, z, 0.015, 0.08);
      s.cyl(deck, s.brass, x, y, z, 0.039, 0.024);
      s.cyl(deck, "#1c2221", x, y + 0.015, z, 0.032, 0.009);
      const cap = new T.PlaneGeometry(0.044, 0.044);
      const uv = cap.attributes.uv;
      for (let j = 0; j < 4; j++)
        uv.setXY(j, (i + uv.getX(j)) / 11, (3 - row + uv.getY(j)) / 4);
      s.mesh(deck, cap, caps, x, y + 0.0205, z).rotation.x = -pi / 2;
    }
  s.box(deck, s.brass, 0, 0.215, 0.437, 0.687, 0.026, 0.073, 0.01);
  for (const i of [-1, 1])
    s.box(
      deck,
      shell,
      0.534 * i,
      0.214,
      0.14,
      0.089,
      0.22,
      0.63,
      0.037,
    ).rotation.x = 0.28;
  for (let i = -12; i <= 12; i++)
    s.rod(
      deck,
      s.brass,
      [i * 0.016, 0.457, -0.187],
      [i * 0.007, 0.509, -0.29],
      0.005,
    );
  s.batch(deck);
  const carriage = group(writer, 0, 0.511, -0.328);
  s.cyl(carriage, black, 0, 0, 0, 0.072, 1.28).rotation.z = pi / 2;
  for (const i of [-1, 1]) {
    s.cyl(carriage, s.brass, 0.643 * i, 0, 0, 0.084, 0.041).rotation.z = pi / 2;
    s.cyl(carriage, black, 0.695 * i, 0, 0, 0.063, 0.089).rotation.z = pi / 2;
  }
  s.rod(
    carriage,
    s.brass,
    [-0.561, 0.041, 0.075],
    [0.561, 0.041, 0.075],
    0.012,
  );
  s.curve(
    carriage,
    s.brass,
    [
      [-0.54, 0, 0],
      [-0.613, 0.125, 0],
      [-0.773, 0.155, 0.024],
    ],
    0.018,
  );
  const paper = group(carriage, 0, 0.009, 0.014);
  paper.rotation.x = -0.21;
  const geo = new T.PlaneGeometry(0.732, 0.78, 12, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++)
    pos.setZ(i, 0.28 * pos.getY(i) ** 2 + 0.01 * Math.cos(pos.getX(i) * 10));
  geo.computeVertexNormals();
  s.mesh(
    paper,
    geo,
    surface(
      texture(512, 512, (c) => {
        c.fillStyle = "#fff0ce";
        c.fillRect(0, 0, 512, 512);
        c.fillStyle = "#36251b";
        c.font = "bold 32px monospace";
        c.fillText("Writing", 192, 102);
        c.font = "18px monospace";
        const draft = [
          "The rain begins at the far edge of",
          "the city. From the window it looks",
          "like a curtain drawn across the",
          "hills, one fold at a time.",
          "",
          "The ribbon catches again. The",
          "next sentence can wait a little.",
          "",
          "                         *  *  *",
        ];
        draft.forEach((line, i) => c.fillText(line, 65, 159 + i * 27));
      }),
    ),
    0,
    0.261,
    0,
  );
  const letters = group(top, 1.95, 0.013, 0.635, 0.17);
  for (let i = 0; i < 4; i++)
    s.box(letters, "#edd09a", 0, i * 0.008, 0, 0.702, 0.007, 0.408).rotation.y =
      0.07 * i - 0.21;
  // Hinge the triangular flap on the back fold. Carry the wax and the two
  // existing seams with it, then slide a separate card out of the pocket.
  const flap = group(letters, 0, 0.029, -0.2);
  const triangle = new T.BufferGeometry();
  triangle.setAttribute(
    "position",
    new T.Float32BufferAttribute([-0.343, 0, 0, 0, 0, 0.236, 0.343, 0, 0], 3),
  );
  triangle.setAttribute(
    "uv",
    new T.Float32BufferAttribute([0, 0, 0.5, 1, 1, 0], 2),
  );
  triangle.computeVertexNormals();
  s.mesh(
    flap,
    triangle,
    new T.MeshStandardMaterial({ color: "#edd09a", side: T.DoubleSide }),
    0,
    0,
    0,
  );
  for (const side of [-1, 1])
    s.rod(flap, "#b19262", [0, 0, 0.236], [side * 0.343, 0, 0], 0.004);
  s.cyl(flap, "#8f2c24", 0, 0.009, 0.236, 0.063, 0.015);
  const card = group(letters, 0, 0.031, 0);
  s.box(card, "#fff1cd", 0, 0, 0, 0.59, 0.004, 0.318);
  const monogram = texture(512, 256, (c) => {
    c.fillStyle = "#fff1cd";
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = "#be9155";
    c.lineWidth = 2;
    c.strokeRect(12, 12, 488, 232);
    c.fillStyle = "#6d2433";
    c.font = "italic 76px Georgia";
    c.textAlign = "center";
    c.fillText("Contact", 256, 154);
  });
  s.plane(card, surface(monogram), 0, 0.003, 0, 0.59, 0.318, true);
  const reveal = (amount: number) => {
    flap.rotation.x =
      -Math.PI * 0.85 * T.MathUtils.smoothstep(amount, 0.08, 0.63);
    const lift = T.MathUtils.smoothstep(amount, 0.53, 1);
    card.visible = lift > 0;
    card.position.z = -lift * 0.16;
    card.position.y = 0.031 + 0.23 * lift;
    card.rotation.x = 0.22 * lift;
  };
  reveal(0);
  pen(s, letters, 0.39, 0.031, 0.013, 0.36);
  return {
    laptop,
    writer,
    carriage,
    paper,
    cursor,
    display,
    letters,
    flap,
    card,
    reveal,
  };
}
