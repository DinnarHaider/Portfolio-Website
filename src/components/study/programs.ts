import * as T from "three";

// The study uses standard opaque or glass finishes without transmission.
// Skip the direct BRDF where its visibility or cosine factor is zero.
// A back-facing direct light contributes zero, including its shadow.
// Test before the PCF taps as well as before the BRDF.
const lighting = T.ShaderChunk.lights_fragment_begin
  .replaceAll(
    "directLight.visible && receiveShadow",
    "directLight.visible && receiveShadow && dot(geometryNormal, directLight.direction)>0.0",
  )
  .replaceAll(
    "RE_Direct( directLight,",
    "if (directLight.visible && dot(geometryNormal, directLight.direction)>0.0) RE_Direct( directLight,",
  );
export function prepareSurfaces(root: T.Object3D) {
  // A neutral texel and default color let plain and painted meshes use one
  // program. Reuse the color sample only when the roughness map is identical.
  const white = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  white.needsUpdate = true;
  const seen = new Set<T.MeshStandardMaterial>();
  root.traverse((o) => {
    if (
      !(o instanceof T.Mesh) ||
      !(o.material instanceof T.MeshStandardMaterial)
    )
      return;
    const m = o.material;
    if (seen.has(m)) return;
    seen.add(m);
    m.vertexColors = true;
    Object.assign(m, {
      defaultAttributeValues: { color: [1, 1, 1], uv: [0, 0] },
    });
    if (m.roughnessMap && m.roughnessMap !== m.map) return;
    const grain = !!m.roughnessMap;
    m.roughnessMap = null;
    m.map ??= white;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.grainWeight = { value: +grain };
      shader.fragmentShader =
        "uniform float grainWeight;\n" +
        shader.fragmentShader
          .replace(
            "#include <roughnessmap_fragment>",
            "float roughnessFactor = roughness * mix(1.0, sampledDiffuseColor.g, grainWeight);",
          )
          .replace("#include <lights_fragment_begin>", lighting);
    };
  });
}

// Prime the driver while the worker paints the room. Match the study light
// counts and surface combinations without creating another WebGL context.
export function warm(
  r: T.WebGLRenderer,
  c: T.Camera,
  envMap: T.Texture,
  high: boolean,
) {
  const scene = new T.Scene();
  const sun = new T.DirectionalLight(),
    spot = new T.SpotLight();
  sun.castShadow = spot.castShadow = true;
  scene.add(sun, spot, new T.HemisphereLight());
  for (let i = 0; i < 6; i++) scene.add(new T.PointLight());
  const geo = new T.PlaneGeometry();
  const map = new T.Texture(),
    roughnessMap = new T.Texture();
  const materials: T.Material[] = [];
  const add = (m: T.Material, inst = false, color = false) => {
    materials.push(m);
    const o = inst ? new T.InstancedMesh(geo, m, 1) : new T.Mesh(geo, m);
    if (o instanceof T.InstancedMesh && color) o.setColorAt(0, new T.Color());
    scene.add(o);
  };
  const side = T.DoubleSide;
  for (const inst of [false, true]) {
    add(new T.MeshStandardMaterial({ map, envMap, roughnessMap }), inst);
    add(new T.MeshStandardMaterial({ map, envMap }), inst);
    add(new T.MeshStandardMaterial({ map }), inst);
    add(new T.MeshStandardMaterial({ map, side }), inst);
    if (high)
      add(new T.MeshStandardMaterial({ map, envMap, bumpMap: map }), inst);
  }
  add(new T.MeshStandardMaterial({ map }), true, true);
  add(new T.MeshStandardMaterial({ map, side, alphaTest: 0.55 }));
  add(new T.MeshStandardMaterial({ map, bumpMap: map }));
  add(new T.MeshStandardMaterial({ map, envMap, side, transparent: true }));
  if (high) add(new T.MeshStandardMaterial({ map, bumpMap: map, side }));
  prepareSurfaces(scene);
  r.compile(scene, c);
  r.getContext().flush();
  return () => {
    materials.forEach((m) => m.dispose());
    geo.dispose();
    map.dispose();
    roughnessMap.dispose();
  };
}
