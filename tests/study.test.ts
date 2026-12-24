import { titles } from "../src/components/study/titles";
import { poem } from "../src/components/study/verse";
import shelf from "../src/components/study/shelf.json";
import { describe, expect, it } from "vitest";
import { PerspectiveCamera, Vector3 } from "three";
import { place, shot } from "../src/components/study/camera";
import frames from "../src/components/study/pins.json";
describe("study camera composition", () => {
  it.each([
    [320, 710],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [2560, 1440],
  ])("leaves the subject outside the sheet at %i × %i", (width, height) => {
    const camera = new PerspectiveCamera();
    const aspect = width / height;
    for (let view = 1; view <= 4; view++) {
      const pose = shot(view, aspect);
      place(camera, aspect, pose);
      const p = new Vector3(...pose.look).project(camera);
      expect(p.z).toBeGreaterThan(-1);
      expect(p.z).toBeLessThan(1);
      expect((1 + p.x) / 2).toBeCloseTo(width < height ? 0.5 : 0.266);
      expect((1 - p.y) / 2).toBeCloseTo(width < height ? 0.277 : 0.5);
    }
  });
  it("provides four distinct links in each room still", () => {
    for (const { pins } of Object.values(frames)) {
      const subjects = pins.slice(0, 4);
      expect(new Set(subjects.map((pair) => pair.join())).size).toBe(4);
      for (const [x, y] of subjects) {
        expect(x).toBeGreaterThan(0.09);
        expect(x).toBeLessThan(0.91);
        expect(y).toBeGreaterThan(0.25);
        expect(y).toBeLessThan(0.75);
      }
    }
  });
});

describe("study details", () => {
  it("provides a spine for every title in both shelf projections", () => {
    expect(titles).toHaveLength(16);
    expect(new Set(titles.map(([title]) => title)).size).toBe(16);
    for (const { pins } of Object.values(shelf)) {
      expect(pins).toHaveLength(titles.length);
      for (const point of pins)
        for (const n of point) {
          expect(n).toBeGreaterThan(0);
          expect(n).toBeLessThan(1);
        }
    }
  });
  it("keeps four complete stanzas in the print and reader", () => {
    expect(poem.split("\n\n").map((s) => s.split("\n").length)).toEqual([
      8, 8, 8, 8,
    ]);
  });
});
