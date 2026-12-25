"use client";
import { Children, useState } from "react";
import dynamic from "next/dynamic";
import { useEffects } from "../Header";
const Diagram = dynamic(() => import("./Diagram"), { ssr: false });
export function Quiz({
  question,
  options,
  answer,
}: {
  question: string;
  options: string[];
  answer: number;
}) {
  const [selected, set] = useState<number>();
  return (
    <fieldset className="note">
      <legend>{question}</legend>
      {options.map((o, i) => (
        <label className="block" key={o}>
          <input
            type="radio"
            checked={selected === i}
            onChange={() => set(i)}
          />{" "}
          {o}
        </label>
      ))}
      <output>
        {selected === undefined
          ? ""
          : selected === answer
            ? "Correct."
            : "Try again."}
      </output>
    </fieldset>
  );
}
export function Visualization() {
  const [size, set] = useState(3);
  return (
    <div className="note">
      <svg
        role="img"
        aria-label={size + " by " + size + " square grid"}
        viewBox="0 0 200 124"
        width="100%"
      >
        {Array.from({ length: size * size }, (_, i) => (
          <rect
            key={i}
            x={40 + ((i % size) * 120) / size}
            y={2 + (Math.floor(i / size) * 120) / size}
            width={120 / size - 2}
            height={120 / size - 2}
            fill="var(--accent)"
            opacity={0.35 + (0.65 * (i + 1)) / (size * size)}
          />
        ))}
      </svg>
      <label>
        Side length{" "}
        <input
          type="range"
          min={1}
          max={10}
          value={size}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <output className="block">
        {size} × {size} = {size * size}
      </output>
    </div>
  );
}
export function Scene3D({
  src,
  alt = "A cube shown in perspective",
}: {
  src?: string;
  alt?: string;
}) {
  const active = useEffects();
  const [open, set] = useState(false);
  return (
    <div className="note">
      <p>{alt}</p>
      {active ? (
        <>
          <button onClick={() => set(!open)}>
            {open ? "Close preview" : "Open 3D preview"}
          </button>
          {open && <Diagram src={src} />}
        </>
      ) : (
        <small>Enable 3D effects for the interactive view.</small>
      )}
    </div>
  );
}
export function Orbit() {
  const [n, set] = useState(12);
  return (
    <div className="note">
      <svg
        viewBox="-100 -100 200 200"
        width="100%"
        role="img"
        aria-label={n + " rotated ellipses"}
      >
        {Array.from({ length: n }, (_, i) => (
          <ellipse
            key={i}
            rx={90}
            ry={40}
            stroke="var(--accent)"
            fill="none"
            transform={"rotate(" + (i * 180) / n + ")"}
          />
        ))}
      </svg>
      <label>
        Copies{" "}
        <input
          type="range"
          min="1"
          max="48"
          value={n}
          onChange={(e) => set(+e.target.value)}
        />
      </label>{" "}
      <output>{n}</output>
    </div>
  );
}
export function Parabola({ initial = 1 }: { initial?: number } = {}) {
  const [a, set] = useState(initial);
  return (
    <div className="note">
      <svg
        viewBox="-160 -100 320 200"
        width="100%"
        role="img"
        aria-label={"y equals " + a + " times x squared"}
      >
        <path d="M-160 0H160M0 -100V100" stroke="currentColor" />
        <path
          d={"M-160 " + -640 * a + " Q0 " + 640 * a + " 160 " + -640 * a}
          stroke="var(--accent)"
          strokeWidth="2"
          fill="none"
        />
      </svg>
      <label>
        Coefficient{" "}
        <input
          type="range"
          min="-2"
          max="2"
          step=".1"
          value={a}
          onChange={(e) => set(+e.target.value)}
        />
      </label>{" "}
      <output>y = {a}x²</output>
    </div>
  );
}
export function BinarySearch() {
  const [step, set] = useState(0);
  const range = [
    [0, 6],
    [4, 6],
    [4, 4],
  ][step];
  return (
    <div className="note">
      <p>Find 9 in this sorted array.</p>
      {[1, 3, 5, 7, 9, 11, 13].map((n, i) => (
        <span
          key={n}
          style={{
            padding: 6,
            opacity: i < range[0] || i > range[1] ? 0.52 : 1,
            fontWeight: i === (range[0] + range[1]) / 2 ? 800 : 400,
          }}
        >
          {n}
        </span>
      ))}
      <p aria-live="polite">
        {
          [
            "7 is too small. Keep the right half.",
            "11 is too large. Keep the left half.",
            "Found 9 at index 4.",
          ][step]
        }
      </p>
      <button onClick={() => set((step + 1) % 3)}>
        {step === 2 ? "Reset" : "Next step"}
      </button>
    </div>
  );
}

export function Steps({ children }: { children: React.ReactNode }) {
  const parts = Children.toArray(children).filter(
    (v) => typeof v !== "string" || v.trim(),
  );
  const [count, reveal] = useState(1);
  return (
    <div className="note steps">
      <div aria-live="polite">{parts.slice(0, count)}</div>
      {parts.length > 1 && (
        <button onClick={() => reveal(count === parts.length ? 1 : count + 1)}>
          {count === parts.length ? "Start over" : "Show next step"}
        </button>
      )}
    </div>
  );
}
