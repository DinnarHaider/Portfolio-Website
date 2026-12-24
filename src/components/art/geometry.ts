import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
const { sin, cos, PI } = Math;
const tau = 2 * PI;
function path(k: number, t: number) {
  switch (k) {
    case 1:
      return new Vector3(1.72 * cos(t), 1.48 * sin(2 * t), 1.06 * sin(t));
    case 2:
      return new Vector3(1.7 * cos(t), 1.7 * sin(t), 0.84 * cos(4 * t));
    case 3:
      return new Vector3(
        1.9 * cos(t),
        1.3 * sin(t) + 0.48 * sin(3 * t),
        0.94 * sin(2 * t),
      );
    default:
      return new Vector3(
        sin(t) + 1.86 * sin(2 * t),
        cos(t) - 1.86 * cos(2 * t),
        -1.09 * sin(3 * t),
      ).multiplyScalar(0.8);
  }
}
function frame(k: number, t: number) {
  const center = path(k, t);
  const tangent = path(k, t + 0.001)
    .sub(path(k, t - 0.001))
    .normalize();
  const u = new Vector3(-tangent.y, tangent.x, 0).normalize();
  const v = new Vector3().crossVectors(tangent, u);
  const twist = t * (k === 0 ? 1 : 2) + 0.48 * sin(3 * t);
  const a = u.clone().multiplyScalar(cos(twist)).addScaledVector(v, sin(twist));
  const b = v
    .clone()
    .multiplyScalar(cos(twist))
    .addScaledVector(u, -sin(twist));
  return { center, a, b };
}
// A narrow rounded crest and recessed valley give every leaf a real silhouette.
const profile = [
  [0, 0.92],
  [0.27, 0.986],
  [0.42, 1],
  [0.58, 1],
  [0.73, 0.986],
  [1, 0.92],
];
export const tiers = {
  high: [288, 88],
  medium: [240, 64],
  low: [180, 40],
} as const;
export type Tier = keyof typeof tiers;
export function sculpture(tier: Tier) {
  const [count, sides] = tiers[tier];
  const geo = new BufferGeometry();
  const stride = sides + 1;
  for (let k = 0; k < 4; k++) {
    const centers = Array.from({ length: 48 }, (_, i) =>
      path(k, (tau * i) / 48),
    );
    const vertices: number[] = [],
      normals: number[] = [],
      indices: number[] = [],
      shade: number[] = [];
    const offset = [-0.32, -0.14, 0.2, -0.35][k];
    for (let i = 0; i < count; i++) {
      const t = (tau * (i + 0.5)) / count;
      const { center, a, b } = frame(k, t);
      const frames = profile.map(([phase]) =>
        frame(k, (tau * (i + phase)) / count),
      );
      for (let j = 0; j <= sides; j++) {
        const angle = (tau * j) / sides;
        const radius = k === 0 ? 1.04 + 0.14 * cos(3 * t) : 0.82;
        const delta = a
          .clone()
          .multiplyScalar(radius * cos(angle))
          .addScaledVector(b, radius * (k === 0 ? 0.36 : 0.42) * sin(angle));
        const normal = a
          .clone()
          .multiplyScalar(cos(angle))
          .addScaledVector(b, sin(angle) / (k === 0 ? 0.36 : 0.42))
          .normalize();
        const point = center.clone().add(delta);
        let occlusion = 0;
        for (const p of centers) {
          const x = p.x - point.x,
            y = p.y - point.y,
            z = p.z - point.z;
          const d2 = x * x + y * y + z * z;
          occlusion +=
            Math.max(
              0,
              (x * normal.x + y * normal.y + z * normal.z) / Math.sqrt(d2),
            ) /
            (0.15 + d2 * d2);
        }
        for (let h = 0; h < profile.length; h++) {
          const r = profile[h][1];
          const f = frames[h];
          const pos = f.center
            .clone()
            .addScaledVector(f.a, r * radius * cos(angle))
            .addScaledVector(
              f.b,
              r * radius * (k === 0 ? 0.36 : 0.42) * sin(angle),
            );
          const axis = new Vector3(0, 0, 1);
          pos.applyAxisAngle(axis, offset);
          const n = normal.clone().applyAxisAngle(axis, offset);
          vertices.push(pos.x, pos.y, pos.z);
          normals.push(n.x, n.y, n.z);
          shade.push(
            Math.exp(-occlusion * 0.85) *
              [0.064, 0.18, 1, 0.92, 0.12, 0.064][h],
          );
          if (k === 0 && h > 0 && j > 0) {
            const m = (i * stride + j) * profile.length + h;
            const q = m - profile.length;
            indices.push(q - 1, q, m, m, m - 1, q - 1);
          }
        }
      }
    }
    geo.setAttribute("p" + k, new Float32BufferAttribute(vertices, 3));
    geo.setAttribute("n" + k, new Float32BufferAttribute(normals, 3));
    geo.setAttribute("s" + k, new Float32BufferAttribute(shade, 1));
    if (k === 0) {
      geo.setIndex(indices);
      geo.setAttribute("position", geo.getAttribute("p0"));
    }
  }
  return geo;
}
