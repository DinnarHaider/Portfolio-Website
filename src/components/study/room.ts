import { chess, cradle } from "./mechanisms";
import { occlusion, reflections } from "./reflections";
import * as T from "three";
import { combine } from "./batch";
import { details } from "./details";
import { machines } from "./machines";
import { papers } from "./paper";
import { library, plant, stack } from "./library";
import { curtains, walls } from "./walls";
import { Studio, pi } from "./studio";
import { architecture, desk, chair, lantern } from "./furniture";
import { lighting, lamps } from "./lighting";
import { clockTime, life } from "./life";
export function room(
  low = false,
  portrait?: HTMLImageElement | ImageBitmap,
  tier: "high" | "balanced" | "low" = "high",
  radiance?: T.Texture,
) {
  const s = new Studio(low, tier);
  const highlight = new T.PointLight("#ffd188", 0, 1.23);
  highlight.name = "highlight";
  s.root.add(highlight);
  architecture(s);
  chair(s);
  lantern(s);
  const top = desk(s),
    lamp = lamps(s, top);
  const { bookcase, globe, browse, volumes } = library(s),
    { hands, print } = walls(s),
    { drapes, billow } = curtains(s);
  const plantPot = plant(s, s.root, 1.87, 1.34, -3.02, 0.67);
  plant(s, s.root, -3.87, 0.03, -1.52, 1.44);
  stack(s, s.root, 2, 0.94, -1.48, 3);
  const { frame } = details(s, top, portrait);
  const {
    laptop,
    writer,
    cursor,
    display,
    carriage,
    paper,
    letters,
    flap,
    card,
    reveal,
  } = machines(s, top);
  const { book, journal, spine, leaf, model, turn } = papers(s, top);
  const light = lighting(s, lamp, low),
    air = life(s);
  occlusion(s, top);
  chess(s);
  const pendulum = cradle(s);
  const objects = [
    journal,
    laptop,
    book,
    writer,
    lamp.lamp,
    globe,
    print,
    letters,
    frame,
    model,
    bookcase,
    ...volumes,
  ];
  for (const group of [plantPot, model, lamp.lamp]) combine(group, []);
  combine(carriage, [paper]);
  combine(s.root, [
    flap,
    card,
    ...pendulum.swings,
    ...volumes,
    globe,
    plantPot,
    model,
    spine,
    leaf,
    carriage,
    ...hands,
    drapes,
    lamp.lamp,
  ]);
  const probe = reflections(s, radiance);
  let modelOffset = 0;
  let previous = -1,
    previousOn = false,
    settled = false;
  return {
    s,
    objects,
    light,
    globe,
    highlight,
    update(
      t: number,
      dt: number,
      mode = 0,
      on = true,
      mix = 1,
      open = 0,
      raised = 0,
      selected = -1,
      letter = 0,
      hover = -1,
    ) {
      if (!settled || previous !== mode || previousOn !== on || mix < 1) {
        light.update(mode, on, mix);
        previous = mode;
        previousOn = on;
        settled = mix === 1;
        probe.adjust(
          light.sun.intensity * 0.092 + (0.24 * lamp.corner.intensity) / 7,
        );
      }

      air(t, mode);
      pendulum.step(t);

      const seconds = clockTime(),
        h = Math.floor(seconds / 3600),
        m = Math.floor(seconds / 60) % 60,
        sec = seconds % 60;
      hands[0].rotation.z = (-(h + m / 60) * pi) / 6;
      hands[1].rotation.z = (-m * pi) / 30;
      hands[2].rotation.z = (-sec * pi) / 30;
      billow(t);
      plantPot.rotation.z = 0.017 * Math.sin(t * 0.52);
      display.color.setScalar(
        T.MathUtils.damp(display.color.r, hover === 1 ? 1.26 : 1, 10, dt),
      );
      cursor.visible = hover === 1 || t % 1.34 < 0.85;
      modelOffset = T.MathUtils.damp(
        modelOffset,
        hover === 2 || hover === 9 ? 0.32 : 0,
        8,
        dt,
      );
      model.rotation.y = t * 0.11 + modelOffset;
      turn(open);
      reveal(letter);
      browse(selected, t, dt);
      carriage.position.x = raised * -0.114;
      paper.position.y = 0.01 + raised * 0.126;
    },
    dispose() {
      s.dispose();
      probe.probe.dispose();
      light.sun.shadow.dispose();
      lamp.task.shadow.dispose();
    },
  };
}
