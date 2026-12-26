import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export type Paint = string | T.Material;
export type Point = [number, number, number];
export type Context = CanvasRenderingContext2D;
export const pi = Math.PI;
export function rng(start = 233) {
  let seed = start;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function texture(w: number, h: number, paint: (ctx: Context) => void) {
  const c =
    typeof document === "undefined"
      ? new OffscreenCanvas(w, h)
      : document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d", { willReadFrequently: true }) as Context);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  parent.add(g);
  return g;
}
export function surface(map: T.Texture, roughness = 0.75) {
  return new T.MeshStandardMaterial({ map, roughness, side: T.DoubleSide });
}
export function basic(map: T.Texture) {
  return new T.MeshBasicMaterial({
    map,
    side: T.DoubleSide,
    toneMapped: false,
  });
}
export function glow(color: string, alpha = 1) {
  return new T.MeshBasicMaterial({
    color,
    transparent: alpha < 1,
    opacity: alpha,
    toneMapped: false,
    side: T.DoubleSide,
  });
}
function grain(wood: boolean) {
  const rand = rng(),
    n = 512;
  const map = texture(n, n, (c) => {
    const data = c.createImageData(n, n);
    const warp = Float32Array.from(
      { length: n },
      (_, x) => 8 * Math.sin(x * 3),
    );
    const weft = Float32Array.from(
      { length: n },
      (_, y) => 8 * Math.cos(y * 3),
    );
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const a = !wood
          ? 0
          : y +
            4 * Math.sin(x * 0.024 + y * 0.013) +
            2 * Math.sin(x * 0.012 + y * 0.043);
        const noise = wood
          ? 183 +
            20 * Math.sin(a * 0.45 + 2 * Math.sin(a * 0.075)) +
            7 * Math.sin(2.3 * a) +
            8 * Math.sin(a * 0.096) +
            29 * rand() +
            6 * Math.sin(0.044 * x + 0.8 * y)
          : 196 + 50 * rand() + warp[x] + weft[y];
        const i = (y * n + x) * 4;
        data.data[i] = data.data[i + 1] = data.data[i + 2] = noise;
        data.data[i + 3] = 255;
      }
    c.putImageData(data, 0, 0);
    if (wood)
      for (let i = 0; i < 480; i++) {
        const x = rand() * n,
          y = rand() * n;
        c.strokeStyle = rand() > 0.5 ? "#180d0935" : "#fff2cb31";
        c.lineWidth = 0.38 + rand() * 0.84;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + rand() * 65, y + rand() * 2 - 1);
        c.stroke();
      }
  });
  // Keep the higher sampling rate for printed text and decorative patterns.
  map.anisotropy = wood ? 4 : 2;
  return map;
}
export class Studio {
  constructor(
    private low = false,
    readonly tier: "high" | "balanced" | "low" = "high",
  ) {}
  root = new T.Group();
  random = rng();
  private paints = new Map<string, T.Material>();
  private shapes = new Map<string, T.BufferGeometry>();
  private wood = grain(true);
  private cloth = grain(false);
  private falloff = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.45, "#ffffff88");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  private leather = texture(512, 512, (c) => {
    const r = rng();
    c.fillStyle = "#dedede";
    c.fillRect(0, 0, 512, 512);
    // Mottled wear under the fine pebble grain.
    for (let j = 0; j < 56; j++) {
      const x = r() * 512,
        y = r() * 512;
      const patch = c.createRadialGradient(x, y, 0, x, y, 8 + r() * 58);
      patch.addColorStop(0, j % 2 ? "#62391944" : "#fff4df88");
      patch.addColorStop(1, "#eeddbb00");
      c.fillStyle = patch;
      c.fillRect(x - 66, y - 66, 132, 132);
    }
    for (let j = 0; j < 24000; j++) {
      c.fillStyle = r() < 0.5 ? "#fff4" : "#280f062a";
      c.fillRect(r() * 512, r() * 512, 1 + r() * 4, 2);
    }
    for (let j = 0; j < 85; j++) {
      const x = r() * 512,
        y = r() * 512;
      c.strokeStyle = "#2917101d";
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 24, y + 12, x + 86, y + 4);
      c.stroke();
    }
  });
  brass = new T.MeshStandardMaterial({
    color: "#dcb271",
    map: this.leather,
    roughnessMap: this.cloth,
    metalness: 0.68,
    roughness: 0.47,
  });
  walnut = this.paint("w#9e5a34");
  ebony = this.paint("w#542919");
  private shape(key: string, make: () => T.BufferGeometry) {
    if (!this.shapes.has(key)) this.shapes.set(key, make());
    return this.shapes.get(key)!;
  }
  paint(p: Paint) {
    if (typeof p !== "string") return p;
    if (!this.paints.has(p)) {
      const map =
        p[0] === "w"
          ? this.wood
          : p[0] === "f"
            ? this.cloth
            : p[0] === "l"
              ? this.leather
              : null;
      const mat = new T.MeshStandardMaterial({
        color: map ? p.slice(1) : p,
        map,
        roughness:
          map === this.wood ? 0.53 : map === this.leather ? 0.78 : 0.94,
        roughnessMap: map,
        bumpMap: this.tier !== "high" || map === this.cloth ? null : map,
        bumpScale: map === this.wood ? 0.0016 : 0.0008,
      });
      this.paints.set(p, mat);
    }
    return this.paints.get(p)!;
  }
  mesh(
    g: T.Object3D,
    geo: T.BufferGeometry,
    p: Paint,
    x: number,
    y: number,
    z: number,
  ) {
    const m = new T.Mesh(geo, this.paint(p));
    m.position.set(x, y, z);
    m.castShadow =
      !m.material.transparent && !(m.material instanceof T.MeshBasicMaterial);
    m.receiveShadow = true;
    g.add(m);
    return m;
  }
  box(
    g: T.Object3D,
    p: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    r = 0,
  ) {
    const geo = r
      ? this.shape(
          [w, h, d, r].join(),
          () => new RoundedBoxGeometry(w, h, d, 1, r),
        )
      : this.shape("box", () => new T.BoxGeometry());
    const m = this.mesh(g, geo, p, x, y, z);
    if (!r) m.scale.set(w, h, d);
    return m;
  }
  plane(
    g: T.Object3D,
    p: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    flat = false,
  ) {
    const m = this.mesh(
      g,
      this.shape("plane", () => new T.PlaneGeometry()),
      p,
      x,
      y,
      z,
    );
    m.scale.set(w, h, 1);
    m.castShadow = false;
    if (flat) m.rotation.x = -pi / 2;
    return m;
  }
  ball(
    g: T.Object3D,
    p: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    const m = this.mesh(
      g,
      this.shape(
        "sphere",
        () => new T.SphereGeometry(1, this.low ? 12 : 18, this.low ? 8 : 12),
      ),
      p,
      x,
      y,
      z,
    );
    m.scale.set(w, h, d);
    return m;
  }
  cyl(
    g: T.Object3D,
    p: Paint,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    top = r,
    sides = 24,
  ) {
    const m = this.mesh(
      g,
      this.shape(
        "c" + sides + ":" + top / r,
        () =>
          new T.CylinderGeometry(
            top / r,
            1,
            1,
            this.low ? Math.max(8, Math.round(sides * 0.67)) : sides,
          ),
      ),
      p,
      x,
      y,
      z,
    );
    m.scale.set(r, h, r);
    return m;
  }
  rod(g: T.Object3D, p: Paint, a: Point, b: Point, r: number) {
    const start = new T.Vector3(...a),
      v = new T.Vector3(...b).sub(start),
      mid = start.addScaledVector(v, 0.5);
    const m = this.cyl(g, p, mid.x, mid.y, mid.z, r, v.length(), r, 10);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    return m;
  }
  curve(g: T.Object3D, p: Paint, points: Point[], r: number) {
    return this.mesh(
      g,
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a))),
        points.length * (this.low ? 2 : 4),
        r,
        this.low ? 4 : 6,
      ),
      p,
      0,
      0,
      0,
    );
  }
  ring(
    g: T.Object3D,
    p: Paint,
    x: number,
    y: number,
    z: number,
    r: number,
    width: number,
    flat = false,
  ) {
    const m = this.mesh(
      g,
      this.shape(
        "t" + width / r,
        () =>
          new T.TorusGeometry(
            1,
            width / r,
            this.low ? 5 : 8,
            this.low ? 24 : 40,
          ),
      ),
      p,
      x,
      y,
      z,
    );
    m.scale.setScalar(r);
    if (flat) m.rotation.x = pi / 2;
    return m;
  }
  shade(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    d: number,
    strength = 0.8,
  ) {
    const mat = new T.MeshBasicMaterial({
      map: this.falloff,
      color: "#190c0c",
      transparent: true,
      opacity: strength,
      depthWrite: false,
    });
    return this.plane(g, mat, x, y + 0.003, z, w, d, true);
  }
  halo(
    g: T.Object3D,
    x: number,
    y: number,
    z: number,
    w: number,
    color: string,
    opacity: number,
  ) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: this.falloff,
        color,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    sprite.position.set(x, y, z);
    sprite.scale.set(w, w, 1);
    g.add(sprite);
    return sprite;
  }
  // Collapse repeated static parts within a local pivot, preserving movable assemblies.
  batch(g: T.Group) {
    g.updateWorldMatrix(true, true);
    const buckets = new Map<string, T.Mesh[]>();
    const inv = g.matrixWorld.clone().invert();
    g.traverse((m) => {
      if (
        !(m instanceof T.Mesh) ||
        m instanceof T.InstancedMesh ||
        m.material.transparent
      )
        return;
      const key = m.geometry.uuid + m.material.uuid;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key)!.push(m);
    });
    for (const parts of buckets.values()) {
      // Leave small sets of simple meshes for the cross-material static merge.
      if (
        parts.length < 2 ||
        (parts.length < 9 &&
          (parts[0].geometry.index?.count ??
            parts[0].geometry.attributes.position.count) <= 340 &&
          parts[0].material instanceof T.MeshStandardMaterial)
      )
        continue;
      const { geometry, material, castShadow } = parts[0];
      const batch = new T.InstancedMesh(geometry, material, parts.length);
      batch.castShadow = castShadow;
      batch.receiveShadow = true;
      parts.forEach((p, i) => {
        batch.setMatrixAt(
          i,
          new T.Matrix4().multiplyMatrices(inv, p.matrixWorld),
        );
        p.removeFromParent();
      });
      g.add(batch);
    }
  }
  dispose() {
    const resources = new Set<T.BufferGeometry | T.Material | T.Texture>();
    this.root.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose();
      if (!(
        o instanceof T.Mesh ||
        o instanceof T.Sprite ||
        o instanceof T.Line ||
        o instanceof T.Points
      ))
        return;
      resources.add(o.geometry);
      resources.add(o.material);
      for (const v of Object.values(o.material))
        if (v instanceof T.Texture) resources.add(v);
    });
    resources.forEach((m) => m.dispose());
  }
}
