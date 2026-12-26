import { useEffect, useRef, type RefObject } from "react";

import { explicitMotion, preferStill } from "../Header";
import type { Command, Result, Input, State } from "./protocol";

type Props = State & {
  photo: string;
  input: RefObject<Input>;
  ready: (ready: boolean) => void;
  failed: () => void;
  align: (points: number[][]) => void;
};

// Route and lamp changes reuse the same canvas and worker.
export default function Scene({
  input,
  photo,
  ready,
  failed,
  align,
  view,
  lamp,
  active,
  selected,
}: Props) {
  const parent = useRef<HTMLDivElement>(null);
  const send = useRef<(message: Command) => void>(() => {});
  const state = useRef<State>({
    view,
    lamp,
    active,
    selected,
  });
  useEffect(() => {
    state.current = { view, lamp, active, selected };
    send.current({ kind: "state", state: state.current });
  }, [view, lamp, active, selected]);
  useEffect(() => {
    const host = parent.current!;
    let worker: Worker | undefined,
      observer: ResizeObserver | undefined,
      startup = 0,
      presented = false,
      queued = 0,
      closed = false;
    const size = () => ({
      width: host.clientWidth,
      height: host.clientHeight,
      dpr: devicePixelRatio,
    });
    let previousSize = size();
    const resize = () => {
      const next = size();
      if (
        !next.width ||
        !next.height ||
        (next.width === previousSize.width &&
          next.height === previousSize.height &&
          next.dpr === previousSize.dpr)
      )
        return;
      previousSize = next;
      send.current({ kind: "size", size: next });
    };
    // A suspended tab or modal can intentionally postpone the first frame.
    const watchStartup = (visible: boolean) => {
      clearTimeout(startup);
      if (visible && state.current.active && !presented)
        startup = window.setTimeout(() => {
          if (!closed && !presented) failed();
        }, 45000);
    };
    const visible = () =>
      !document.hidden && !document.querySelector("dialog[open]");
    const visibility = () => {
      const show = visible();
      watchStartup(show);
      send.current({ kind: "visible", show });
    };
    const update = () => {
      if (!queued)
        queued = requestAnimationFrame(() => {
          queued = 0;
          send.current({ kind: "input", input: input.current });
          input.current.spin = 0;
        });
    };
    const dialogs = new MutationObserver(visibility);
    const start = requestAnimationFrame(() => {
      try {
        const canvas = document.createElement("canvas");
        canvas.style.cssText = "display:block;width:100%;height:100%";
        host.replaceChildren(canvas);
        const surface = canvas.transferControlToOffscreen();
        const w = new Worker(new URL("./study.worker.ts", import.meta.url), {
          type: "module",
          name: "study",
        });
        worker = w;
        send.current = (message) => {
          if (message.kind === "state" && !presented) watchStartup(visible());
          w.postMessage(message);
        };
        w.onmessage = ({ data }: MessageEvent<Result>) => {
          if (data.kind === "disposed") {
            w.terminate();
            return;
          }
          if (closed) return;
          if (data.kind === "fail") failed();
          if (data.kind === "still") preferStill();
          if (data.kind === "ready") {
            presented = true;
            clearTimeout(startup);
            ready(true);
          }
          if (data.kind === "tier") host.dataset.tier = data.tier;
          if (data.kind === "pins" && state.current.view === data.view)
            align(data.points);
        };
        w.onerror = () => {
          if (!closed) failed();
        };
        const initial: Command = {
          kind: "start",
          canvas: surface,
          manual: explicitMotion(),
          photo,
          size: previousSize,
          state: state.current,
        };
        w.postMessage(initial, [surface]);
        visibility();
        document
          .querySelectorAll("dialog")
          .forEach((d) =>
            dialogs.observe(d, { attributes: true, attributeFilter: ["open"] }),
          );
        update();
        observer = new ResizeObserver(resize);
        observer.observe(host);
        window.addEventListener("resize", resize);
        document.addEventListener("visibilitychange", visibility);
        window.addEventListener("study-input", update);
      } catch {
        failed();
      }
    });
    return () => {
      closed = true;
      clearTimeout(startup);
      cancelAnimationFrame(start);
      cancelAnimationFrame(queued);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("study-input", update);
      observer?.disconnect();
      dialogs.disconnect();
      send.current = () => {};
      host.replaceChildren();
      if (worker) {
        const w = worker;
        w.postMessage({ kind: "dispose" });
        // A driver stalled inside compilation cannot service a dispose message.
        const timeout = setTimeout(() => w.terminate(), 500);
        w.onmessage = () => {
          clearTimeout(timeout);
          w.terminate();
        };
      }
      ready(false);
    };
  }, [input, photo, ready, failed, align]);
  return <div className="live" ref={parent} aria-hidden="true" />;
}
