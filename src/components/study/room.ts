import { chess, cradle } from "./mechanisms";
import { occlusion, reflections } from "./reflections";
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
    out = garden(s),
    lamp = lamps(s, top);
  const { bookcase, globe, browse, volumes } = library(s),
    { clock, hands, print } = walls(s),
    drapes = curtains(s);
  const plantPot = plant(s, s.root, 1.87, 1.34, -3.02, 0.67);
  plant(s, s.root, -3.87, 0.03, -1.52, 1.44);
  stack(s, s.root, 2, 0.94, -1.48, 3);
  const { frame } = details(s, top, portrait);
  const {
    laptop,
    writer,
    cursor,
    carriage,
    paper,
    letters,
    flap,
    card,
    reveal,
  } = machines(s, top);
  const { book, journal, spine, leaf, model, turn } = papers(s, top);
  const light = lighting(s, out, lamp, low),
    air = life(s),
    glass = weather(s);
  occlusion(s, top);
  const game = chess(s),
    pendulum = cradle(s);
  const objects = [
    journal,
    laptop,
    book,
    writer,
    lamp.lamp,
    globe,
    print,
    clock,
    frame,
    model,
    bookcase,
    out.pane,
    game.board,
    pendulum.stand,
    letters,
    ...volumes,
  ];
  for (const group of [plantPot, model, lamp.lamp]) combine(group, []);
  combine(carriage, [paper]);
  combine(s.root, [
    game.pawn,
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
  let previous = -1,
    previousOn = false,
    settled = false,
    wet = 0;
  return {
    s,
    objects,
    light,
    globe,
    highlight,
    game,
    pendulum,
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
    ) {
      if (!settled || previous !== mode || previousOn !== on || mix < 1) {
        wet = light.update(mode, on, mix);
        previous = mode;
        previousOn = on;
        settled = mix === 1;
        probe.adjust(
          light.sun.intensity * 0.092 + (0.24 * lamp.corner.intensity) / 7,
        );
      }
      out.weather(t, dt, wet);
      air(t, mode);
      glass(t, wet, mode, mix);
      const seconds = clockTime(),
        h = Math.floor(seconds / 3600),
        m = Math.floor(seconds / 60) % 60,
        sec = seconds % 60;
      hands[0].rotation.z = (-(h + m / 60) * pi) / 6;
      hands[1].rotation.z = (-m * pi) / 30;
      hands[2].rotation.z = (-sec * pi) / 30;
      drapes.rotation.y = 0.009 * Math.sin(t * 0.72);
      plantPot.rotation.z = 0.017 * Math.sin(t * 0.52);
      cursor.visible = t % 1.34 < 0.85;
      model.rotation.y = t * 0.11;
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
