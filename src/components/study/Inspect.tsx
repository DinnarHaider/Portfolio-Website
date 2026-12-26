import { ArrowLeft, ChevronLeft, ChevronRight, Globe2 } from "lucide-react";
import { useRef, useEffect } from "react";
import { titles } from "./titles";

type Props = {
  back: () => void;
  book: number;
  select: (i: number) => void;

  live: boolean;
  spin: () => void;
};
export function Inspect({
  back,
  book,
  select,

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
    </div>
  );
}
