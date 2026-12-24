import * as T from "three";
import { group, pi, Studio } from "./studio";

// The Spanish opening after 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6.
const position = [
  "RNBQK  R",
  "PPPP PPP",
  "     N  ",
  "B   P   ",
  "    p   ",
  "p n  n  ",
  " ppp ppp",
  "r bqkb r",
];
export function chess(s: Studio) {
  const board = group(s.root, -3.48, 1.124, 0.225, 0.22);
  s.cyl(board, s.ebony, 0, -0.59, 0, 0.084, 1.04, 0.139);
  s.cyl(board, s.walnut, 0, -1.048, 0, 0.409, 0.103, 0.26);
  s.cyl(board, s.walnut, 0, -0.094, 0, 0.829, 0.113);
  s.shade(board, 0, -1.108, 0, 1.6, 1.6);
  s.box(board, s.ebony, 0, -0.017, 0, 1.135, 0.095, 1.135, 0.022);
  const d = 0.127;
  const pawn = group(board);
  const bodies = new Map<string, T.LatheGeometry>();
  position.forEach((line, j) =>
    [...line].forEach((piece, i) => {
      const x = (i - 3.5) * d,
        z = (3.5 - j) * d;
      s.box(
        board,
        (i + j) % 2 ? "w#edc58c" : "w#583023",
        x,
        0.032,
        z,
        d,
        0.008,
        d,
      );
      if (piece === " ") return;
      const type = piece.toLowerCase(),
        white = type !== piece;
      const paint = white ? "#f1daaa" : "w#321b16";
      const tall =
        type === "p"
          ? 0.091
          : type === "k"
            ? 0.174
            : type === "q"
              ? 0.15
              : 0.122;
      const g = group(j === 1 && i === 3 ? pawn : board, x, 0.036, z);
      if (!bodies.has(type)) {
        const r = type === "r" ? 0.044 : 0.03;
        const profile = [
          [0, 0],
          [0.046, 0],
          [0.046, 0.012],
          [0.035, 0.018],
          [0.038, 0.023],
          [0.023, 0.036],
          [0.017, tall - 0.022],
          [r, tall - 0.015],
          [r, tall - 0.007],
          [0.021, tall],
          [0, tall],
        ];
        bodies.set(
          type,
          new T.LatheGeometry(
            profile.map(([a, b]) => new T.Vector2(a, b)),
            12,
          ),
        );
      }
      s.mesh(g, bodies.get(type)!, paint, 0, 0, 0);
      if (type === "r")
        for (let k = 0; k < 4; k++)
          s.box(
            g,
            paint,
            0.029 * Math.cos((k * pi) / 2),
            tall,
            0.029 * Math.sin((k * pi) / 2),
            0.022,
            0.018,
            0.022,
          );
      else if (type === "n") {
        s.ball(g, paint, 0, tall, 0, 0.024, 0.043, 0.028).rotation.x = white
          ? 0.34
          : -0.34;
        s.ball(
          g,
          paint,
          0,
          tall + 0.024,
          white ? -0.02 : 0.02,
          0.02,
          0.018,
          0.036,
        );
      } else {
        s.ball(
          g,
          paint,
          0,
          tall + 0.013,
          0,
          0.025,
          type === "b" ? 0.04 : 0.025,
          0.025,
        );
        if (type === "k") {
          s.box(g, paint, 0, tall + 0.057, 0, 0.011, 0.046, 0.01);
          s.box(g, paint, 0, tall + 0.065, 0, 0.034, 0.009, 0.009);
        }
      }
    }),
  );
  board.remove(pawn);
  s.batch(board);
  board.add(pawn);
  let progress = 0;
  return {
    board,
    pawn,
    move(forward: boolean, dt: number) {
      progress = T.MathUtils.clamp(
        progress + (forward ? 1 : -1) * (dt >= 0.24 ? 1 : dt * 1.35),
        0,
        1,
      );
      const u = progress * progress * (3 - 2 * progress);
      pawn.position.set(0, Math.sin(u * pi) * 0.062, -u * d);
    },
  };
}
export function cradle(s: Studio) {
  const stand = group(s.root, -0.718, 1.345, -3.102, 0.06);
  s.box(stand, s.ebony, 0, 0.034, 0, 0.784, 0.064, 0.335, 0.018);
  for (const side of [-1, 1]) {
    const z = side * 0.13;
    s.rod(stand, s.brass, [-0.35, 0.618, z], [0.35, 0.618, z], 0.012);
    for (const x of [-0.35, 0.35])
      s.rod(stand, s.brass, [x, 0.065, z], [x, 0.618, z], 0.012);
  }
  const metal = new T.MeshStandardMaterial({
    color: "#ede2ce",
    roughness: 0.16,
    metalness: 0.82,
  });
  const swings = Array.from({ length: 5 }, (_, i) => {
    const hinge = group(stand, (i - 2) * 0.098, 0.611, 0);
    for (const z of [-0.13, 0.13])
      s.rod(hinge, "#dcbd8b", [0, 0, z], [0, -0.402, 0], 0.0023);
    s.ball(hinge, metal, 0, -0.427, 0, 0.049);
    return hinge;
  });
  let elapsed = 100;
  return {
    stand,
    swings,
    step(dt: number, release: boolean) {
      if (release) elapsed = 0;
      elapsed += dt;
      // Each zero crossing transfers tangential speed to the opposite end.
      const angle =
        elapsed < 0.32
          ? -0.854 * (1 - Math.cos((pi * elapsed) / 0.32)) * 0.5
          : -0.854 *
            Math.cos((elapsed - 0.32) * 5.14) *
            Math.exp(-0.39 * (elapsed - 0.32));
      swings[0].rotation.z = Math.min(0, angle);
      swings[4].rotation.z = Math.max(0, angle);
    },
  };
}
