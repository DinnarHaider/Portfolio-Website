import * as T from "three";
import { texture, Studio } from "./studio";

// A small indoor radiance probe. The north window is split at the panorama seam.
export function radiance() {
  const probe = texture(512, 256, (c) => {
    const bg = c.createLinearGradient(0, 0, 0, 256);
    ["#34271d", "#746053", "#2e2521", "#4f3729", "#171512"].forEach((v, i) =>
      bg.addColorStop(i / 4, v),
    );
    c.fillStyle = bg;
    c.fillRect(0, 0, 512, 256);
    for (const x of [67, 185, 351, 475]) {
      c.fillStyle = x === 351 ? "#ddf2ff" : "#f6d4a0";
      const width = x === 351 ? 21 : 6;
      for (let i = 0; i < 3; i++)
        c.fillRect(x + i * (width + 2), 91, width, 42);
    }
  });
  probe.mapping = T.EquirectangularReflectionMapping;
  return probe;
}
export function reflections(s: Studio, probe: T.Texture = radiance()) {
  const finishes = new Set<T.MeshStandardMaterial>();
  s.root.traverse((o) => {
    if (
      o instanceof T.Mesh &&
      o.material instanceof T.MeshStandardMaterial &&
      o.material.roughness <= (s.tier === "high" ? 0.53 : 0.49)
    ) {
      o.material.envMap = probe;
      finishes.add(o.material);
    }
  });
  return {
    probe,
    adjust(scale: number) {
      for (const m of finishes)
        m.envMapIntensity = scale * (m.metalness > 0.45 ? 1.62 : 0.76);
    },
  };
}

// Broad indirect shadows where furniture, paper, and the computer meet the desk.
export function occlusion(s: Studio, top: T.Group) {
  const ratio = s.tier === "high" ? 1 : 0.5;
  const atlas = texture(1536 * ratio, 660 * ratio, (c) => {
    c.scale(ratio, ratio);
    c.scale(280, 280);
    c.translate(2.74, 1.175);
    const shade = (
      x: number,
      y: number,
      w: number,
      h: number,
      a: number,
      blur: number,
      strength: number,
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(-a);
      c.shadowColor = "black";
      c.shadowBlur = blur * ratio;
      c.globalAlpha = strength;
      c.fillStyle = "#110d0d";
      c.beginPath();
      c.roundRect(-w / 2, -h / 2, w, h, 0.055);
      c.fill();
      c.restore();
    };
    for (const [x, z, w, d, yaw] of [
      [-0.22, -0.414, 1.45, 0.89, 0.17],
      [1.943, -0.284, 1.13, 0.89, -0.125],
      [-1.03, 0.476, 0.695, 0.85, -0.147],
      [0.568, 0.587, 1.36, 0.796, 0.082],
      [-2.03, 0.52, 0.62, 0.74, 0.27],
      [1.95, 0.635, 0.693, 0.39, 0.17],
      [-1.87, -0.43, 0.49, 0.36, 0.21],
      [-1.3, -0.75, 0.48, 0.17, 0.12],
      [-2.4, -0.18, 0.21, 0.21, 0],
      [1.51, 0.34, 0.27, 0.24, 0.16],
    ]) {
      shade(x + 0.028, z + 0.018, w, d, yaw, 29, 0.54);
      shade(x, z, w, d, yaw, 6, 0.86);
    }
  });
  const mat = new T.MeshBasicMaterial({
    map: atlas,
    transparent: true,
    depthWrite: false,
    opacity: 0.88,
  });
  // Separate heights keep the broad shadow off the papers themselves.
  s.plane(top, mat, 0, 0.002, 0, 5.48, 2.35, true);
  const crop = atlas.clone();
  crop.repeat.set(2.9 / 5.48, 1.73 / 2.35);
  crop.offset.set((2.74 - 1.46) / 5.48, (1.175 - 0.14 - 0.865) / 2.35);
  const leather = mat.clone();
  leather.map = crop;
  s.plane(top, leather, -0.01, 0.029, 0.14, 2.9, 1.73, true);
}

// Six faces, largest mip first. Three uses 8px for the roughest PMREM level.
export function bakedProbe(bytes?: Uint8Array) {
  if (!bytes || bytes[0] !== 8) return radiance();
  const width = 2 ** bytes[0];
  let offset = 1;
  const faces = Array.from({ length: 6 }, () => {
    const mipmaps = [];
    for (let side = width; side >= 8; side >>= 1) {
      const end = offset + 4 * side * side;
      mipmaps.push({
        data: bytes.subarray(offset, end),
        width: side,
        height: side,
      });
      offset = end;
    }
    return { width, height: width, mipmaps };
  });
  if (offset !== bytes.length) return radiance();
  // Swap the X faces to match the horizontal flip in capture.ts.
  [faces[0], faces[1]] = [faces[1], faces[0]];
  const map = new T.CompressedCubeTexture(faces);
  map.colorSpace = T.SRGBColorSpace;
  map.isPMREMTexture = true;
  map.needsUpdate = true;
  return map;
}
