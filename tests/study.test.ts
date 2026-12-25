import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { bakedProbe } from "../src/components/study/reflections";
import { adapt, budgets, scale } from "../src/components/study/quality";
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

describe("adaptive graphics", () => {
  it("respects native pixel density and per-tier canvas budgets", () => {
    for (const tier of ["high", "balanced", "low"] as const) {
      for (const size of [
        { width: 390, height: 844, dpr: 3 },
        { width: 3840, height: 2160, dpr: 2 },
        { width: 1024, height: 768, dpr: 1 },
      ]) {
        const ratio = scale(size, tier);
        expect(ratio).toBeLessThanOrEqual(size.dpr);
        expect(ratio * ratio * size.width * size.height).toBeLessThanOrEqual(
          budgets[tier].pixels + 0.01,
        );
      }
    }
  });
  it("adjusts one tier at a time and holds near the frame budget", () => {
    expect(adapt("high", 52)).toBe("balanced");
    expect(adapt("balanced", 41)).toBe("low");
    expect(adapt("low", 16.7)).toBe("balanced");
    expect(adapt("balanced", 16.7)).toBe("high");
    expect(adapt("balanced", 31)).toBe("balanced");
  });
});

describe("study assets", () => {
  it("ships all six prefiltered reflection faces with their roughness levels", () => {
    const bytes = gunzipSync(readFileSync("public/study/reflection.bin"));
    const probe = bakedProbe(bytes);
    expect(probe.isPMREMTexture).toBe(true);
    const levels = [256, 128, 64, 32, 16, 8].map((width) =>
      expect.objectContaining({ width, height: width }),
    );
    expect(probe.image).toEqual(
      Array.from({ length: 6 }, () =>
        expect.objectContaining({ mipmaps: levels }),
      ),
    );
    probe.dispose();
  });
  it.each([
    [320, 844],
    [390, 844],
    [430, 800],
    [412, 640],
  ])(
    "keeps the portrait links and poem clear of the screen edges at %i × %i",
    (w, h) => {
      const { pins, aspect } = frames.phone;
      for (const i of [0, 1, 2, 3, 6, 7, 10]) {
        const [x, y] = pins[i];
        const left = w / 2 + (x - 0.5) * Math.max(w, h * aspect);
        const top = h / 2 + (y - 0.5) * Math.max(h, w / aspect);
        expect(Math.min(left, w - left)).toBeGreaterThan(21);
        expect(top).toBeGreaterThan(90);
        expect(top).toBeLessThan(h - 90);
      }
    },
  );
});
