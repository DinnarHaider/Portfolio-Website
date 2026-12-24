import { texture, rng, surface, pi } from "./studio";
export function carpet() {
  const rand = rng();
  const map = texture(1536, 1024, (c) => {
    const red = "#922e28",
      cream = "#ecd49e",
      ink = "#152e43",
      gold = "#d2a256",
      teal = "#58867d";
    function diamond(
      x: number,
      y: number,
      w: number,
      h: number,
      color: string,
    ) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(x - w, y);
      c.lineTo(x, y - h);
      c.lineTo(x + w, y);
      c.lineTo(x, y + h);
      c.fill();
    }
    function flower(x: number, y: number, r: number, bg: string) {
      c.save();
      c.translate(x, y);
      for (let j = 0; j < 8; j++) {
        c.rotate(pi / 4);
        diamond(0, r * 0.64, r * 0.22, r * 0.36, j % 2 === 0 ? bg : gold);
      }
      diamond(0, 0, r * 0.42, r * 0.42, ink);
      diamond(0, 0, r * 0.23, r * 0.23, cream);
      c.restore();
    }
    for (const [i, color] of [
      ink,
      cream,
      red,
      gold,
      ink,
      red,
      cream,
      ink,
      gold,
      red,
    ].entries()) {
      const m = [0, 8, 13, 37, 43, 103, 109, 116, 130, 135][i];
      c.fillStyle = color;
      c.fillRect(m, m, 1536 - 2 * m, 1024 - 2 * m);
    }
    for (let i = 0; i < 2; i++) {
      for (let x = 64; x < 1500; x += 64) flower(x, i ? 952 : 72, 28, cream);
      for (let y = 136; y < 940; y += 64) flower(i ? 1464 : 72, y, 28, cream);
      for (let x = 25; x < 1512; x += 19) diamond(x, i ? 999 : 25, 9, 9, cream);
      for (let y = 25; y < 1000; y += 19)
        diamond(i ? 1511 : 25, y, 9, 9, cream);
    }
    for (let i = 0; i < 17; i++)
      for (let j = 0; j < 10; j++) {
        const x = 180 + i * 74,
          y = 180 + j * 74;
        diamond(x, y, 34, 34, (i + j) % 2 === 0 ? "#752828" : "#b34733");
        flower(x, y, 24, (i + j) % 2 ? teal : cream);
      }
    for (const [i, color] of [ink, cream, teal, ink, red, cream, ink].entries())
      diamond(768, 512, 500 - i * 48, 355 - i * 32, color);
    for (let i = -6; i <= 6; i++)
      for (const s of [-1, 1])
        flower(768 + i * 69, 512 + s * (325 - Math.abs(i) * 49), 19, cream);
    flower(768, 512, 132, cream);
    for (let i = 0; i < 100000; i++) {
      c.fillStyle = rand() < 0.55 ? "#10050041" : "#fff4bc33";
      c.fillRect(rand() * 1536, rand() * 1024, 1, 3);
    }
  });
  return surface(map);
}
