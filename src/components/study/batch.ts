import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// One static draw per surface family. Movable and transparent pieces keep their own pivots.
export function combine(root: T.Group, movable: T.Object3D[]) {
  root.updateMatrixWorld(true);
  const batches = new Map<string, T.Mesh[]>();
  function visit(obj: T.Object3D) {
    if (movable.includes(obj)) return;
    if (obj instanceof T.Mesh && !(obj instanceof T.InstancedMesh)) {
      const m = obj.material;
      if (
        m instanceof T.MeshStandardMaterial &&
        !m.transparent &&
        !m.alphaTest &&
        m.emissive.getHex() === 0
      ) {
        const k = [
          m.map?.uuid,
          m.bumpMap?.uuid,
          m.roughness,
          m.metalness,
          m.side,
          obj.castShadow,
          obj.renderOrder,
        ].join("/");
        if (!batches.has(k)) batches.set(k, []);
        batches.get(k)!.push(obj);
      }
    }
    obj.children.forEach(visit);
  }
  visit(root);
  for (const meshes of batches.values()) {
    if (meshes.length < 3) continue;
    const geometries = meshes.map((m) => {
      const g = m.geometry.index
        ? m.geometry.toNonIndexed()
        : m.geometry.clone();
      g.applyMatrix4(m.matrixWorld);
      const colors = new Float32Array(3 * g.attributes.position.count);
      for (let i = 0; i < colors.length; i += 3)
        (m.material as T.MeshStandardMaterial).color.toArray(colors, i);
      g.setAttribute("color", new T.BufferAttribute(colors, 3));
      return g;
    });
    const material = (meshes[0].material as T.MeshStandardMaterial).clone();
    material.color.set(0xffffff);
    material.vertexColors = true;
    const mesh = new T.Mesh(mergeGeometries(geometries), material);
    mesh.castShadow = meshes[0].castShadow;
    mesh.renderOrder = meshes[0].renderOrder;
    mesh.receiveShadow = true;
    meshes.forEach((m) => m.removeFromParent());
    root.add(mesh);
  }
}
