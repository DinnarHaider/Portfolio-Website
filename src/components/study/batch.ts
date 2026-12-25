import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
// One static draw per surface family. Movable and transparent pieces keep their own pivots.
export function combine(root: T.Group, movable: T.Object3D[]) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const local = new T.Matrix4();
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
          m.roughnessMap?.uuid,
          m.bumpScale,
          obj.receiveShadow,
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
    if (meshes.length < 2) continue;
    const geometries = meshes.map((m) => {
      const g = m.geometry.clone();
      if (!g.index) {
        const count = g.attributes.position.count;
        const index =
          count > 65535 ? new Uint32Array(count) : new Uint16Array(count);
        for (let i = 0; i < count; i++) index[i] = i;
        g.setIndex(new T.BufferAttribute(index, 1));
      }
      g.applyMatrix4(local.multiplyMatrices(inverse, m.matrixWorld));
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
    // Vertices already use pivot-local coordinates. Parent transforms still propagate.
    mesh.matrixAutoUpdate = false;
    mesh.castShadow = meshes[0].castShadow;
    mesh.renderOrder = meshes[0].renderOrder;
    mesh.receiveShadow = meshes[0].receiveShadow;
    meshes.forEach((m) => m.removeFromParent());
    root.add(mesh);
  }
}

// The page blocks and cover boards of the movable volumes share one unit box.
// Keep the spines and ribbons on their own pivots. Update instance transforms
// only while a book is being pulled or returned.
export function bindVolumes(parent: T.Group, books: T.Group[]) {
  const families = new Map<
    T.Texture | null,
    T.Mesh<T.BoxGeometry, T.MeshStandardMaterial>[]
  >();
  for (const book of books) {
    for (const part of book.children) {
      if (
        !(part instanceof T.Mesh) ||
        part.geometry.type !== "BoxGeometry" ||
        part.geometry.parameters.width !== 1
      )
        continue;
      const key = part.material.map;
      if (!families.has(key)) families.set(key, []);
      families.get(key)!.push(part);
    }
  }
  const matrix = new T.Matrix4();
  const batches = Array.from(families.values(), (parts) => {
    const material = parts[0].material.clone();
    material.color.set(0xffffff);
    const mesh = new T.InstancedMesh(parts[0].geometry, material, parts.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.castShadow = mesh.receiveShadow = true;
    const pieces = parts.map((part, index) => {
      const book = part.parent!;
      mesh.setColorAt(index, part.material.color);
      part.updateMatrix();
      part.removeFromParent();
      return { book, local: part.matrix };
    });
    parent.add(mesh);
    return { mesh, pieces };
  });
  return () => {
    for (const book of books) book.updateMatrix();
    for (const { mesh, pieces } of batches) {
      pieces.forEach(({ book, local }, index) =>
        mesh.setMatrixAt(index, matrix.multiplyMatrices(book.matrix, local)),
      );
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  };
}
