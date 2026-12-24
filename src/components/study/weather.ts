import * as T from "three";
import { group, Studio, texture, basic } from "./studio";
export function weather(s: Studio) {
  const rays = group(s.root);
  const shafts = basic(
    texture(256, 512, (c) => {
      const grad = c.createLinearGradient(0, 0, 0, 512);
      grad.addColorStop(0, "#ffe0a6a8");
      grad.addColorStop(1, "#ffcc6e00");
      c.fillStyle = grad;
      c.fillRect(0, 0, 256, 512);
      c.globalCompositeOperation = "destination-in";
      const edge = c.createLinearGradient(0, 0, 256, 0);
      edge.addColorStop(0, "#ffffff00");
      edge.addColorStop(0.38, "#ffffffbb");
      edge.addColorStop(0.53, "#ffffff");
      edge.addColorStop(1, "#ffffff00");
      c.fillStyle = edge;
      c.fillRect(0, 0, 256, 512);
    }),
  );
  shafts.blending = T.AdditiveBlending;
  shafts.transparent = true;
  shafts.depthWrite = false;
  for (let i = 0; i < 5; i++) {
    const m = s.plane(
      rays,
      shafts,
      -1.96 + i * 0.58,
      2.441,
      -1.47,
      i % 2 ? 0.44 : 1.06,
      5.46,
    );
    m.rotation.order = "YXZ";
    m.rotation.y = -0.58;
    m.rotation.x = -0.88;
  }
  const wet = new T.MeshBasicMaterial({
    color: "#d0ebff",
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  const tracks = Array.from({ length: 25 }, () => -1.35 + s.random() * 3.36);
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    wet,
    tracks.length,
  );
  const transform = new T.Matrix4().makeScale(0.006, 0.022, 0.005);
  drops.instanceMatrix.setUsage(T.DynamicDrawUsage);
  drops.boundingSphere = new T.Sphere(new T.Vector3(0.33, 2.86, -3.51), 2.35);
  s.root.add(drops);
  return (t: number, rain: number, mode: number, amount: number) => {
    shafts.opacity = T.MathUtils.lerp(
      shafts.opacity,
      mode === 2 ? 0.51 : mode === 1 ? 0.118 : 0,
      amount,
    );
    rays.visible = shafts.opacity > 0.003;
    wet.opacity = 0.45 * rain;
    drops.visible = rain > 0.01;
    if (!drops.visible) return;
    tracks.forEach((x, i) => {
      const y = 4.41 - ((t * 0.13 * (1 + (i % 3)) + i * 0.941) % 3.11);
      drops.setMatrixAt(i, transform.setPosition(x, y, -3.51));
    });
    drops.instanceMatrix.needsUpdate = true;
  };
}
