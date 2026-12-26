import { radiance } from "../src/components/study/reflections";
import * as T from "three";
import { room } from "../src/components/study/room";
import { frame, place, shot, project } from "../src/components/study/camera";
export function setup(portrait?: HTMLImageElement) {
  const scene = new T.Scene();
  const world = room(false, portrait);
  scene.add(world.s.root);
  const cam = new T.PerspectiveCamera(44, 1, 0.045, 48);
  const gl = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.07;
  return (w: number, h: number, view: number, layout = 0) => {
    gl.setSize(w, h);
    if (layout) place(cam, w / h, shot(view, w / h));
    else frame(cam, w / h, view);
    world.update(0, 0, true, 1, view === 1 ? 1 : 0, view === 4 ? 1 : 0);
    gl.render(scene, cam);
    console.log(view, gl.info.render.calls, gl.info.render.triangles);
    return {
      lossless: view === 0 ? gl.domElement.toDataURL("image/png") : null,
      url: gl.domElement.toDataURL("image/webp", view ? 0.92 : 0.86),
      pins: project(world.objects, cam),
    };
  };
}

// Store the static reflection atlas once, in the same row order as WebGL.
// The live renderer can skip convolving the panorama on each cold start.
export function bakeProbe() {
  const renderer = new T.WebGLRenderer();
  const generator = new T.PMREMGenerator(renderer);
  const sky = radiance();
  const target = generator.fromEquirectangular(sky);
  const size = target.width;
  const ctx = renderer.getContext();
  const color = new T.Color();
  const atlas = [Math.log2(size)];
  for (let face = 0; face < 6; face++) {
    for (let lod = 0; lod < target.texture.mipmaps!.length; lod++) {
      const side = size >> lod;
      const pixels = new Float32Array(side * side * 4);
      renderer.setRenderTarget(target, face, lod);
      ctx.readPixels(0, 0, side, side, ctx.RGBA, ctx.FLOAT, pixels);
      if (!pixels.some((n) => n > 0)) throw new Error("Empty reflection level");
      // File cube maps use the opposite handedness to render targets.
      for (let y = 0; y < side; y++)
        for (let x = side - 1; x >= 0; x--) {
          const i = (y * side + x) * 4;
          color.fromArray(pixels, i).convertLinearToSRGB();
          atlas.push(
            Math.round(255 * color.r) & 248,
            Math.round(255 * color.g) & 248,
            Math.round(255 * color.b) & 248,
            255,
          );
        }
    }
  }
  target.dispose();
  sky.dispose();
  generator.dispose();
  renderer.dispose();
  return atlas;
}
