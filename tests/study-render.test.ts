import { it, expect } from "vitest";
import * as T from "three";
import { combine } from "../src/components/study/batch";
import { prepareSurfaces } from "../src/components/study/programs";

it("merges indexed and unindexed pieces in moving pivot coordinates", () => {
  const root = new T.Group();
  root.position.set(3, 1, 4);
  root.rotation.y = 0.8;
  const box = new T.BoxGeometry();
  const a = new T.Mesh(box, new T.MeshStandardMaterial({ color: 0xff0000 }));
  const b = new T.Mesh(
    box.toNonIndexed(),
    new T.MeshStandardMaterial({ color: 0x00ff00 }),
  );
  const paper = a.clone();
  b.position.x = 2;
  root.add(a, b, paper);
  combine(root, [paper]);
  expect(root.children).toHaveLength(2);
  expect(paper.parent).toBe(root);
  const merged = root.children.find((c) => c !== paper) as T.Mesh;
  const g = merged.geometry;
  expect(g.index?.count).toBe(72);
  expect(g.attributes.position.count).toBe(60);
  expect(g.attributes.color.getX(0)).toBe(1);
  expect(g.attributes.color.getY(24)).toBe(1);
  g.computeBoundingBox();
  expect(g.boundingBox?.min.x).toBeCloseTo(-0.5);
  expect(g.boundingBox?.max.x).toBeCloseTo(2.5);
  expect(box.attributes.color).toBeUndefined();
});
it("keeps distinct roughness textures while sharing diffuse samples", () => {
  const map = new T.Texture(),
    roughnessMap = new T.Texture();
  const brass = new T.MeshStandardMaterial({ map, roughnessMap });
  const wood = new T.MeshStandardMaterial({ map, roughnessMap: map });
  const geo = new T.BoxGeometry();
  const scene = new T.Scene();
  scene.add(
    new T.Mesh(geo, wood),
    new T.Mesh(geo, wood),
    new T.Mesh(geo, brass),
  );
  prepareSurfaces(scene);
  expect(brass.roughnessMap).toBe(roughnessMap);
  expect(wood.roughnessMap).toBeNull();
  const shader = {
    fragmentShader: T.ShaderLib.standard.fragmentShader,
    uniforms: {},
  } as Parameters<typeof wood.onBeforeCompile>[0];
  wood.onBeforeCompile(shader, {} as T.WebGLRenderer);
  expect(shader.uniforms.grainWeight.value).toBe(1);
  expect(shader.fragmentShader).toContain("sampledDiffuseColor.g");
  expect(shader.fragmentShader).toContain("directLight.visible && dot");
});
