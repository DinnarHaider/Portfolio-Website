import {occlusion,reflections} from "./reflections"
import * as T from "three";
import { weather } from "./weather";
import { combine } from "./batch";
import { details } from "./details";
import { machines } from "./machines";
import { papers } from "./paper";
import { library, plant, stack } from "./library";
import { curtains, walls } from "./walls";
import { Studio, pi } from "./studio";
import { architecture, desk, chair, lantern } from "./furniture";
import { garden } from "./outside";
import { lighting, lamps } from "./lighting";
import { clockTime, life } from "./life";
export function room(low = false, urdu = "علم", portrait?: HTMLImageElement) {
  const s = new Studio(low);
  const highlight = new T.PointLight("#ffd188", 0, 1.23);
  highlight.name = "highlight";
  s.root.add(highlight);
  architecture(s);
  chair(s);
  lantern(s);
  const top = desk(s),
    out = garden(s),
    lamp = lamps(s, top);
  const { bookcase, globe } = library(s),
    { clock, hands } = walls(s, urdu),
    drapes = curtains(s);
  const plantPot = plant(s, s.root, 1.87, 1.34, -3.02, 0.67);
  plant(s, s.root, -3.87, 0.03, -1.52, 1.44);
  stack(s, s.root, 2, 0.94, -1.48, 3);
  const { steam, cup, frame } = details(s, top, portrait);
  const { laptop, writer, cursor, carriage, paper } = machines(s, top);
  const { book, journal, spine, leaf, model, turn } = papers(s, top);
  const light = lighting(s, out, lamp, low),
    air = life(s),
    glass = weather(s);
  occlusion(s,top)
  const objects = [
    journal,
    laptop,
    book,
    writer,
    lamp.lamp,
    globe,
    cup,
    clock,
    frame,
    model,
    bookcase,
  ];
  combine(s.root, [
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
  const probe=reflections(s)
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
      tea = 0,
    ) {
      const wet = light.update(mode, on, mix);
      out.weather(t, dt, wet);
      probe.adjust(light.sun.intensity*.092+.24*lamp.corner.intensity/7);
      air(t, mode);
      glass(t, wet, mode, mix);
      const [h, m, sec] = clockTime();
      hands[0].rotation.z = (-(h + m / 60) * pi) / 6;
      hands[1].rotation.z = (-m * pi) / 30;
      hands[2].rotation.z = (-sec * pi) / 30;
      drapes.rotation.y = 0.009 * Math.sin(t * 0.72);
      plantPot.rotation.z = 0.017 * Math.sin(t * 0.52);
      cursor.visible = t % 1.34 < 0.85;
      model.rotation.y = t * 0.11;
      steam.forEach((m, i) => {
        const cycle = (t * 0.42 + i / 3) % 1;
        m.position.set(
          Math.sin(6 * cycle + i) * 0.054,
          cycle * (0.138 + tea * 0.23),
          i * 0.013,
        );
        m.rotation.y = t * 0.85 + i * 2;
        m.material.opacity = Math.sin(pi * cycle) * (0.32 + tea * 0.41);
      });
      turn(open);
      carriage.position.x = raised * -0.114;
      paper.position.y = 0.01 + raised * 0.126;
    },
    dispose() {
      s.dispose();probe.probe.dispose()
      light.sun.shadow.dispose();
      lamp.task.shadow.dispose();
    },
  };
}
