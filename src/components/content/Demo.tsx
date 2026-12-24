"use client";
import { useState } from "react";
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
