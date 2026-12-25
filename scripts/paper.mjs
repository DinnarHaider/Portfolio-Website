// Seeded, seamless laid paper. All mottling is baked, with no runtime filters.
import sharp from "sharp";
const size = 512,
  data = Buffer.alloc(size * size * 3);
let seed = 137;
const random = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
const field = new Float32Array(size * size);
for (const spacing of [128, 64, 32, 16, 8, 4, 2, 1]) {
  const n = size / spacing,
    grid = Float32Array.from({ length: n * n }, () => random() - 0.5);
  const at = (x, y) => grid[(y % n) * n + (x % n)];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = Math.floor(x / spacing),
        j = Math.floor(y / spacing),
        a = x / spacing - i,
        b = y / spacing - j;
      field[y * size + x] +=
        ((1 - b) * ((1 - a) * at(i, j) + a * at(i + 1, j)) +
          b * ((1 - a) * at(i, j + 1) + a * at(i + 1, j + 1))) *
        (spacing === 1 ? 30 : 10);
    }
}
for (let i = 0; i < 1200; i++) {
  const x = random() * size,
    y = random() * size,
    dx = random() * 10 - 5,
    dy = random() * 6 - 3,
    ink = random() * 29 - 8;
  for (let t = 0; t < 1; t += 0.2)
    field[
      (Math.floor(y + t * dy + size) % size) * size +
        (Math.floor(x + dx * t + size) % size)
    ] += ink;
}
for (let i = 0; i < field.length; i++) {
  const d = 0.65 * field[i] + (Math.floor(i / size) % 4 === 0 ? 2 : 0);
  for (let c = 0; c < 3; c++)
    data[i * 3 + c] = Math.max(
      0,
      Math.min(255, Math.round(237 - c * 3 - d * (0.84 + c * 0.2))),
    );
}
await sharp(data, { raw: { width: size, height: size, channels: 3 } })
  .webp({ quality: 74 })
  .toFile("public/paper.webp");
