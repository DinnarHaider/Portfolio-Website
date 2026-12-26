"use client";
import { Inspect, Discover } from "./Inspect";
import { titles } from "./titles";
import shelf from "./shelf.json";
import { Poem } from "./Poem";
import {
  Component,
  memo,
  useRef,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { report } from "@/lib/report";
import Scene from "./Scene";
import { useStudySound } from "./sound";
import { usePathname } from "next/navigation";
import {
  CloudMoon,
  Sunrise,
  Sunset,
  MoonStar,
  ChevronUp,
  Check,
  Mouse,
  RotateCcw,
} from "lucide-react";
import { sections, site } from "@/config/site";
import { useEffects } from "../Header";
import frames from "./pins.json";
import { qualities, type Quality, type Input } from "./protocol";

// Retain the last loaded image for the crossfade without downloading
// invisible variants on every route or time-of-day change.
const Backdrop = memo(
  function Backdrop({
    view,
    mode,
  }: {
    view: number;
    mode: number;
    covered: boolean;
  }) {
    return (
      <picture className="still" key={view}>
        {!view && (
          <>
            <source
              media="(max-aspect-ratio:69/100)"
              srcSet={"/study/phone" + mode + ".webp"}
            />
            <source
              media="(max-aspect-ratio:105/100)"
              srcSet={"/study/square" + mode + ".webp"}
            />
          </>
        )}

        {view > 0 && (
          <source
            media="(max-aspect-ratio:105/100)"
            srcSet={"/study/tall" + view + "-" + mode + ".webp"}
          />
        )}
        <img
          src={
            view
              ? "/study/desk" + view + "-" + mode + ".webp"
              : "/study/wide" + mode + ".webp"
          }
          alt=""
          fetchPriority="high"
        />
      </picture>
    );
  },
  (previous, next) =>
    next.covered ||
    (previous.view === next.view && previous.mode === next.mode),
);
const skies = ["Evening", "Morning", "Golden hour", "Midnight"];
const icons = [CloudMoon, Sunrise, Sunset, MoonStar];
const objects = [
  "About me",
  "Projects",
  "Learn",
  "Writing",
  "Desk lamp",
  "Globe",
  "Read If—",
  "Connect",
  "About me",
  "Learn",
  "Browse books",
];
// Position the links on the server too. Scale the baked projection just as
// object-fit: cover scales each source, before the first browser effect.
const fallbackPositions = objects.map((_, i) => {
  const style: Record<string, string> = {};
  for (const [key, frame] of Object.entries(frames)) {
    const [x, y] = frame.pins[i];
    style["--" + key + "-x"] =
      "calc(50% + " +
      (x - 0.5) +
      " * max(100%, " +
      frame.aspect * 100 +
      "cqh))";
    style["--" + key + "-y"] =
      "calc(50% + " +
      (y - 0.5) +
      " * max(100%, " +
      100 / frame.aspect +
      "cqw))";
  }
  return style as CSSProperties;
});
class Guard extends Component<{ children: ReactNode; fail: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
function Time({ mode, set }: { mode: number; set: (m: number) => void }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (!ref.current?.contains(e.target as Node))
        ref.current?.removeAttribute("open");
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && ref.current?.open) {
        ref.current.open = false;
        ref.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("focusin", close);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("focusin", close);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", key);
    };
  }, []);
  const Icon = icons[mode];
  return (
    <details className="period" ref={ref}>
      <summary>
        <Icon />
        {skies[mode]}
        <ChevronUp />
      </summary>
      <div>
        {icons.map((Symbol, i) => (
          <button
            key={i}
            aria-pressed={mode === i}
            onClick={() => {
              set(i);
              if (ref.current) {
                ref.current.open = false;
                ref.current.querySelector("summary")?.focus();
              }
            }}
          >
            <Symbol />
            {skies[i]}
            {i === mode && <Check />}
          </button>
        ))}
      </div>
    </details>
  );
}
export default function Stage({
  photo,
  defaults,
}: {
  photo: string;
  defaults: {
    quality?: Quality | "still";
    lighting?: string;
    effects?: string;
    interactions?: string;
  };
}) {
  const [approach, focusLetter] = useState(false);
  useEffect(() => {
    if (!approach) return;
    const end = () => {
      focusLetter(false);
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(".pin7")
          ?.focus({ preventScroll: true }),
      );
    };
    const timer = setTimeout(
      () => window.dispatchEvent(new Event("study-contact")),
      1550,
    );
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) end();
    };
    window.addEventListener("study-return", end);
    window.addEventListener("keydown", escape);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("study-return", end);
      window.removeEventListener("keydown", escape);
    };
  }, [approach]);

  const path = usePathname();
  const [quality, setQuality] = useState<Quality>(
    defaults.quality && defaults.quality !== "still"
      ? defaults.quality
      : site.quality === "still"
        ? "auto"
        : site.quality === "medium"
          ? "balanced"
          : site.quality,
  );
  const [detail, inspect] = useState(0);
  const [selected, select] = useState(0);

  if (path !== "/" && approach) focusLetter(false);
  const view =
      path === "/" ? detail : sections.findIndex((s) => path === "/" + s) + 1,
    home = path === "/",
    destination = !home && view > 0;
  const [reading, read] = useState(false);
  const sound = useStudySound(home && !reading);
  const returnPin = useRef<number | null>(null);
  useEffect(() => {
    if (!home || detail || returnPin.current === null) return;
    const id = returnPin.current;
    returnPin.current = null;
    const frame = requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(".pin" + id)
        ?.focus({ preventScroll: true }),
    );
    return () => cancelAnimationFrame(frame);
  }, [home, detail]);
  const [previous, remember] = useState(path);
  const [entering, transition] = useState(false);
  if (previous !== path) {
    remember(path);
    transition(
      previous === "/" &&
        destination &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }
  useEffect(() => {
    if (!entering) return;
    const id = setTimeout(() => transition(false), 280);
    return () => clearTimeout(id);
  }, [entering]);
  const shown = home || entering;
  const [visited, visit] = useState(false);
  const [ready, markReady] = useState(false),
    [failed, setFailed] = useState(false);
  const [mode, setMode] = useState(
      Math.max(0, skies.indexOf(defaults.lighting || "")),
    ),
    [lamp, toggle] = useState(true);
  const [hint, dismiss] = useState(false);
  useEffect(() => {
    if (!home) return;
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      try {
        if (localStorage.getItem("study-hint-seen")) {
          dismiss(false);
          return;
        }
        localStorage.setItem("study-hint-seen", "1");
      } catch {}
      dismiss(true);
    });
    const timer = setTimeout(() => dismiss(false), 6500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [home]);
  const active = useEffects(
    defaults.effects === "Off" || defaults.quality === "still",
  );
  const live = active && !failed;
  const stage = useRef<HTMLDivElement>(null),
    pins = useRef<HTMLDivElement>(null);
  const input = useRef<Input>({ x: 0, y: 0, spin: 0, hover: -1 });
  const align = useCallback((points: number[][]) => {
    const children = pins.current?.children;
    if (!children) return;
    points.forEach(([x, y], i) => {
      const el = children[i] as HTMLElement;
      if (!el) return;
      const visible =
        (i < 4 && !el.classList.contains("volume")) ||
        (x >= 0 && x <= 1 && y >= 0 && y <= 1)
          ? "visible"
          : "hidden";
      const left = (x * 100).toFixed(2) + "%",
        top = (y * 100).toFixed(2) + "%";
      if (el.style.visibility !== visible) el.style.visibility = visible;
      if (el.style.left !== left) el.style.left = left;
      if (el.style.top !== top) el.style.top = top;
    });
  }, []);
  const fail = useCallback(() => {
    report("graphics");
    setFailed(true);
  }, []);
  useEffect(() => {
    // The stage is fixed to the viewport and only shown on the home route.
    if (home) queueMicrotask(() => visit(true));
  }, [home]);
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedQuality = localStorage.getItem("study-quality");
        const choice = qualities.find((q) => q === savedQuality);
        if (choice) setQuality(choice);
        const saved = Number(localStorage.getItem("study-time"));
        if (localStorage.getItem("study-time") !== null && skies[saved])
          setMode(saved);
      } catch {}
    });
  }, []);
  useEffect(() => {
    if (!home || (live && ready)) return;
    const node = stage.current!;
    const sync = () => {
      const aspect = node.clientWidth / node.clientHeight;
      const still =
        detail === 6
          ? aspect <= 1.05
            ? shelf.tall
            : shelf.desk
          : aspect <= 0.69
            ? frames.phone
            : aspect <= 1.05
              ? frames.square
              : frames.wide;
      align(
        still.pins.map(([x, y]) => [
          0.5 + (x - 0.5) * Math.max(1, still.aspect / aspect),
          0.5 + (y - 0.5) * Math.max(1, aspect / still.aspect),
        ]),
      );
    };
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    sync();
    return () => observer.disconnect();
  }, [align, home, live, ready, detail]);
  function back() {
    inspect(0);
    requestAnimationFrame(() =>
      stage.current
        ?.querySelector<HTMLElement>(".discover > summary")
        ?.focus({ preventScroll: true }),
    );
  }
  useEffect(() => {
    if (!detail || !home) return;
    const key = (e: KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        document.querySelector("dialog[open],nav.open")
      )
        return;
      if (e.key === "Escape" && !document.fullscreenElement) back();
      if (detail === 6 && (e.key === "ArrowRight" || e.key === "ArrowLeft"))
        select(
          (n) =>
            (n + (e.key === "ArrowRight" ? 1 : titles.length - 1)) %
            titles.length,
        );
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [detail, home]);
  function highlight(i: number) {
    input.current.hover = i;
    window.dispatchEvent(new Event("study-input"));
  }
  function interact(i: number) {
    sound.cue(i);
    if (i < 4 || i === 8 || i === 9) returnPin.current = i;
    highlight(-1);
    dismiss(false);
    if (i === 7) {
      if (
        live &&
        ready &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        focusLetter(true);
      else window.dispatchEvent(new Event("study-contact"));
      return;
    }
    if (i === 10) {
      inspect(6);
      return;
    }
    if (i === 4) toggle(!lamp);
    if (i === 5) input.current.spin = 8;
    if (i === 6) read(true);
  }
  // Preserve the last rendered camera pose while navigating among HTML pages.
  const [lastView, retain] = useState(view);
  if (shown && view !== lastView) retain(view);
  const awake = live && visited && (shown || ready);
  return (
    <div
      className="stage"
      ref={stage}
      hidden={!shown}
      data-hint={hint}
      data-enter={entering ? view : undefined}
      inert={entering}
      data-ready={live && ready}
      data-detail={detail}
      data-active={live}
      data-quality={quality}
      data-home={home}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        input.current.x = e.clientX / innerWidth - 0.5;
        input.current.y = 0.5 - e.clientY / innerHeight;
        if (ready && !detail) window.dispatchEvent(new Event("study-input"));
      }}
      onPointerLeave={() => {
        input.current.x = input.current.y = 0;
        if (ready && !detail) window.dispatchEvent(new Event("study-input"));
      }}
    >
      {shown && (
        <Backdrop
          mode={mode}
          view={entering ? 0 : view}
          covered={live && ready}
        />
      )}
      {awake && (
        <Guard fail={fail}>
          <Scene
            photo={photo}
            quality={quality}
            input={input}
            selected={selected}
            mode={mode}
            lamp={lamp}
            active={shown && !reading}
            view={approach && home ? 7 : shown ? view : lastView}
            ready={markReady}
            failed={fail}
            align={align}
          />
        </Guard>
      )}
      <div className="shade" />
      {entering && view === 3 && (
        <svg aria-hidden="true" viewBox="0 0 160 100" className="tracing">
          <circle cx="80" cy="50" r="38" />
          <path d="M80 12L113 69H47ZM42 50H118" />
        </svg>
      )}
      {reading && home && <Poem close={() => read(false)} />}
      {home && detail > 0 && (
        <>
          {detail === 6 && (
            <div className="pins shelf-pins" ref={pins}>
              {titles.map(([name], i) => (
                <button
                  className="volume"
                  key={name}
                  aria-pressed={i === selected}
                  aria-label={name}
                  onClick={() => select(i)}
                />
              ))}
            </div>
          )}
          <Inspect
            book={selected}
            select={select}
            back={back}
            live={live}
            spin={() => interact(5)}
          />
        </>
      )}
      {home && detail === 0 && (
        <>
          <div
            className="pins"
            inert={approach}
            ref={pins}
            aria-label="Objects in the study"
            role="group"
          >
            {objects.map((label, i) => {
              const attrs = {
                className: "pin pin" + i,
                style: fallbackPositions[i],
                "aria-label": label,
                onPointerEnter: (event: React.PointerEvent) => {
                  if (event.pointerType !== "touch") highlight(i);
                  if (i < 4) dismiss(false);
                },
                onPointerLeave: () => {
                  highlight(-1);
                },
                onFocus: () => {
                  highlight(i);
                  dismiss(false);
                },
                onBlur: () => {
                  highlight(-1);
                },
                onClick: (event: React.MouseEvent) => {
                  if (
                    event.currentTarget instanceof HTMLAnchorElement &&
                    (event.metaKey ||
                      event.ctrlKey ||
                      event.shiftKey ||
                      event.altKey)
                  )
                    return;
                  interact(i);
                },
              };
              const tag = (
                <>
                  <i />
                  <span>{label}</span>
                </>
              );
              return i < 4 || i === 8 || i === 9 ? (
                <Link
                  key={i}
                  {...attrs}
                  prefetch={true}
                  href={"/" + sections[i === 8 ? 0 : i === 9 ? 2 : i]}
                >
                  {tag}
                </Link>
              ) : (
                <button
                  key={i}
                  {...attrs}
                  hidden={
                    (!live && (i === 4 || i === 5)) ||
                    (defaults.interactions === "Off" && [4, 5, 9].includes(i))
                  }
                  aria-haspopup={i === 6 || i === 7 ? "dialog" : undefined}
                  aria-pressed={i === 4 ? lamp : undefined}
                >
                  {tag}
                </button>
              );
            })}
          </div>
          <div className="room-tools">
            <Time
              mode={mode}
              set={(i) => {
                dismiss(false);
                setMode(i);
                try {
                  localStorage.setItem("study-time", String(i));
                } catch {}
              }}
            />
            <div role="status" className="guide">
              {hint && (
                <>
                  <Mouse />
                  <span>
                    Explore the room.{" "}
                    <span className="guide-detail">
                      Follow the four lights.
                    </span>
                  </span>
                </>
              )}
            </div>
            <div className="flex gap-3">
              <Discover
                open={interact}
                quality={quality}
                sound={sound}
                change={(value) => {
                  setQuality(value);
                  try {
                    localStorage.setItem("study-quality", value);
                  } catch {}
                }}
              />
              {failed && (
                <button
                  className="round"
                  aria-label="Retry 3D"
                  onClick={() => setFailed(false)}
                >
                  <RotateCcw />
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
