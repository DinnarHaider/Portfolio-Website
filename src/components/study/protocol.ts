export type Tier = "low" | "balanced" | "high";
export type Input = { x: number; y: number; hover: number; spin: number };
export type State = {
  view: number;
  lamp: boolean;
  active: boolean;
  selected: number;
};
export type Size = { width: number; height: number; dpr: number };
export type Command =
  | {
      kind: "start";
      canvas: OffscreenCanvas;
      manual: boolean;
      photo: string;
      size: Size;
      state: State;
    }
  | { kind: "state"; state: State }
  | { kind: "size"; size: Size }
  | { kind: "input"; input: Input }
  | { kind: "visible"; show: boolean }
  | { kind: "dispose" };
export type Result =
  | { kind: "ready" | "fail" | "still" | "disposed" }
  | { kind: "tier"; tier: Tier }
  | { kind: "pins"; view: number; points: number[][] };
