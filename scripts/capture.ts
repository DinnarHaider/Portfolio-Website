import * as T from "three";
import { room } from "../src/components/study/room";
import { frame, place, shot, project } from "../src/components/study/camera";
export function setup(urdu: string, portrait?: HTMLImageElement) {
  const scene = new T.Scene();
  const world = room(false, urdu, portrait);
  scene.add(world.s.root);
  const cam = new T.PerspectiveCamera(44, 1, 0.045, 48);
  const gl = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.14;
  return (w: number, h: number, mode: number, view: number, layout = 0) => {
    gl.setSize(w, h);
    if (layout) place(cam, w / h, shot(view, w / h));
    else frame(cam, w / h, view);
    world.update(0, 0, mode, true, 1, view === 1 ? 1 : 0, view === 4 ? 1 : 0);
    gl.render(scene, cam);
    console.log(view, gl.info.render.calls, gl.info.render.triangles);
    return {
      url: gl.domElement.toDataURL("image/webp", 0.92),
      pins: project(world.objects, cam),
    };
  };
}
