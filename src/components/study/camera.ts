import * as T from "three";
import type { Point } from "./studio";
// World positions are in room units. 0 is the room, 1–4 are the destinations.
export type Shot = {
  eye: Point;
  look: Point;
  fov: number;
  shift: number;
  lift: number;
};
export function shot(view: number, aspect: number, full = false): Shot {
  const narrow = aspect < 1.06;
  const focus: [Point, Point, number][] = [
    [[1.95, 4.08, 6.96], [0, 1.8, 0.1], 44],
    [[-1.28, 3.94, 2.81], [-1.378, 1.44, 1.493], 33],
    [[0.19, 2.43, 2.67], [-0.185, 1.91, 0.211], 36],
    [[0.96, 3.8, 2.84], [0.542, 1.48, 1.657], 34],
    [[1.925, 2.77, 2.82], [1.93, 1.993, 0.955], 44],
    [[0.46, 3.39, 3.68], [0, 1.58, 1], 53],
    [[-2.79, 3.15, 0.19], [-3.47, 2.99, -2.78], 42],
    [[2.04, 2.5, 2.35], [1.91, 1.38, 1.78], 40],
  ];
  const [eye, look, fov] = focus[view];
  if (view === 0) {
    if (narrow) {
      // A higher sightline separates the two rows of objects in portrait.
      const phone = T.MathUtils.smoothstep(0.8 - aspect, 0, 0.22);
      return {
        eye: [0.63 - phone * 0.24, 4.69 + phone * 0.19, 7.15 - phone * 0.35],
        look: [phone * 0.17, 1.92 + phone * 0.02, 0.58],
        fov: Math.max(
          49,
          (2 * Math.atan((0.386 - phone * 0.036) / aspect) * 180) / Math.PI,
        ),
        shift: 0,
        lift: 0,
      };
    }
    return {
      eye,
      look,
      // Preserve headroom above the print beneath the fixed navigation.
      fov: Math.max(fov, (2 * Math.atan(0.563 / aspect) * 180) / Math.PI),
      shift: 0,
      lift: 0,
    };
  }
  if (view >= 6) {
    const span = [0.578, 0.325][view - 6];
    return {
      eye,
      look,
      fov: Math.max(fov, (2 * Math.atan(span / aspect) * 180) / Math.PI),
      shift: 0,
      lift: narrow ? 0.043 : 0,
    };
  }
  return {
    eye,
    look,
    fov: full
      ? fov
      : narrow
        ? Math.max(56, (2 * Math.atan(0.474 / aspect) * 180) / Math.PI)
        : fov + 13,
    shift: full || narrow ? 0 : 0.234,
    lift: full || !narrow ? 0 : 0.223,
  };
}
export function place(
  cam: T.PerspectiveCamera,
  aspect: number,
  view: Shot,
  dx = 0,
  dy = 0,
) {
  cam.fov = view.fov;
  cam.position.set(...view.eye);
  cam.position.x += dx;
  cam.position.y += dy;
  cam.lookAt(...view.look);
  cam.setViewOffset(
    1000 * aspect,
    1000,
    view.shift * 1000 * aspect,
    1000 * view.lift,
    1000 * aspect,
    1000,
  );
  cam.updateMatrixWorld();
}
export function frame(cam: T.PerspectiveCamera, aspect: number, view = 0) {
  place(cam, aspect, shot(view, aspect, true));
}

const local: Point[] = [
  [0, 0.175, 0],
  [0, 0.65, -0.5],
  [0, 0.2, 0],
  [0, 0.403, 0.015],
  [0, 1.19, 0.2],
  [0, 0, 0],
  [0, 0, 0.166],
  [0, 0.038, 0.036],
  [0, 0.25, 0],
  [0, 0.28, 0],
  [0.83, 3.06, 0.33],
  ...Array.from({ length: 16 }, (): Point => [0, 0, 0.213]),
];
// Keep a reusable set of projections for each camera. Only the visible
// controls need coordinates, and only when a pose actually changed.
export function projector(objects: T.Object3D[]) {
  const point = new T.Vector3();
  const home = local.slice(0, 11).map(() => [0, 0]);
  const shelf = local.slice(11).map(() => [0, 0]);
  return (camera: T.Camera, books = false) => {
    const output = books ? shelf : home;
    for (let i = 0; i < output.length; i++) {
      const j = books ? 11 + i : i;
      objects[j].localToWorld(point.fromArray(local[j])).project(camera);
      output[i][0] = (1 + point.x) / 2;
      output[i][1] = (1 - point.y) / 2;
    }
    return output;
  };
}
export function project(objects: T.Object3D[], cam: T.Camera) {
  const calculate = projector(objects);
  return calculate(cam).concat(calculate(cam, true));
}
