import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe2,
  BookOpen,
  Cloud,
  Castle,
  Clock3,
  Orbit,
} from "lucide-react";
import { useRef, useEffect } from "react";
import { qualities, type Quality } from "./protocol";
import { titles } from "./titles";

const choices = [
  [6, "Framed poem", BookOpen],
  [10, "Bookshelves", Globe2],
  [11, "Window view", Cloud],
  [12, "Chessboard", Castle],
  [13, "Newton’s cradle", Orbit],
  [7, "Local clock", Clock3],
] as const;
export function Discover({
  open,
  quality,
  change,
}: {
  open: (index: number) => void;
  quality: Quality;
  change: (q: Quality) => void;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const outside = (e: Event) => {
      if (menu.current && !menu.current.contains(e.target as Node))
        menu.current.open = false;
    };
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.current?.open) {
        menu.current.open = false;
        menu.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details className="discover" ref={menu}>
      <summary
        aria-label="Explore details"
        title="Explore details"
        className="round"
      >
        <Compass />
      </summary>
      <div>
        {choices.map(([i, label, Icon]) => (
          <button
            key={i}
            onClick={() => {
              if (menu.current) {
                menu.current.open = false;
                menu.current.querySelector("summary")?.focus();
              }
              open(i);
            }}
          >
            <Icon />
            {label}
          </button>
        ))}
        <label className="graphics">
          Graphics
          <select
            value={quality}
            onChange={(event) => change(event.target.value as Quality)}
          >
            {qualities.map((q) => (
              <option key={q} value={q}>
                {q[0].toUpperCase() + q.slice(1)}
              </option>
            ))}
          </select>
        </label>
      </div>
    </details>
  );
}
type Props = {
  view: number;
  back: () => void;
  book: number;
  select: (i: number) => void;
  action: () => void;
  played: boolean;
  live: boolean;
  spin: () => void;
};
export function Inspect({
  view,
  back,
  book,
  select,
  action,
  played,
  live,
  spin,
}: Props) {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    button.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="inspect">
      <button className="leave" ref={button} onClick={back}>
        <ArrowLeft />
        Room
      </button>
      {view === 6 && (
        <>
          <div className="catalog">
            <button
              aria-label="Previous book"
              onClick={() => select((book + titles.length - 1) % titles.length)}
            >
              <ChevronLeft />
            </button>
            <div aria-live="polite">
              <strong>{titles[book][0]}</strong>
              <small>{titles[book][1]}</small>
            </div>
            <button
              aria-label="Next book"
              onClick={() => select((book + 1) % titles.length)}
            >
              <ChevronRight />
            </button>
          </div>
          {live && (
            <button className="spin" onClick={spin}>
              <Globe2 />
              Spin globe
            </button>
          )}
        </>
      )}
      {view === 8 &&
        (live ? (
          <button className="experiment" onClick={action}>
            {played ? "Reset position" : "Play 5. d3"}
          </button>
        ) : (
          <span className="experiment">Spanish Opening · after 4…Nf6</span>
        ))}
      {view === 9 &&
        (live ? (
          <button className="experiment" onClick={action}>
            Release pendulum
          </button>
        ) : (
          <span className="experiment">Newton’s cradle</span>
        ))}
    </div>
  );
}
