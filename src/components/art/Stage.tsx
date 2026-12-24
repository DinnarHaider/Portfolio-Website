"use client";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { Component, useState, useRef, useEffect, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Move3d } from "lucide-react";
import { sections, studies } from "@/config/site";
import { useEffects, softwareRenderer } from "../Header";
const Scene = dynamic(() => import("./Scene"), { ssr: false });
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
export default function Stage() {
  const path = usePathname();
  const base = sections.findIndex((s) => path === "/" + s);
  const visible = path === "/" || base >= 0;
  const [choice, setChoice] = useState({ path, index: Math.max(0, base) });
  const index = choice.path === path ? choice.index : Math.max(0, base);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [seen, setSeen] = useState(false);
  const [visited, visit] = useState(false);
  const [engaged, engage] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const effects = useEffects();
  const drag = useRef({ x: 0, y: 0, px: 0, py: 0 });
  useEffect(() => {
    drag.current = { x: 0, y: 0, px: 0, py: 0 };
    const observer = new IntersectionObserver(([e]) => {
      setSeen(e.isIntersecting);
      if (e.isIntersecting) visit(true);
    });
    observer.observe(ref.current!);
    const preview = (e: Event) =>
      setChoice({ path, index: (e as CustomEvent<number>).detail });
    window.addEventListener("study", preview);
    return () => {
      observer.disconnect();
      window.removeEventListener("study", preview);
    };
  }, [path]);
  function select(value: number) {
    engage(true);
    drag.current = { x: 0, y: 0, px: 0, py: 0 };
    setChoice({ path, index: (value + 4) % 4 });
  }
  const live = effects && !failed;
  return (
    <aside
      aria-label="Sculpture"
      hidden={!visible}
      className={path === "/" ? "home-art" : "index-art"}
    >
      <div
        ref={ref}
        className="stage"
        data-active={live}
        tabIndex={live ? 0 : undefined}
        onPointerEnter={() => engage(true)}
        onFocus={() => engage(true)}
        onKeyDown={(e) => {
          if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
            drag.current.x += e.key === "ArrowLeft" ? -0.3 : 0.3;
            e.preventDefault();
          }
        }}
        role="img"
        aria-label={
          studies[index] + ", an ivory sculpture made of folded leaves"
        }
        onPointerDown={(e) => {
          if (live) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerLeave={() => {
          drag.current.px = 0;
          drag.current.py = 0;
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          drag.current.px = (e.clientX - rect.left) / rect.width - 0.5;
          drag.current.py = (e.clientY - rect.top) / rect.height - 0.5;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            drag.current.x += e.movementX * 0.009;
            drag.current.y += e.movementY * 0.009;
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          sizes="(max-width:800px) 100vw, min(59vw, 76vh)"
          srcSet={`/art/${index}-640.webp 640w, /art/${index}-800.webp 800w, /art/${index}-1080.webp 1080w, /art/${index}.webp 1800w`}
          loading={visible ? "eager" : "lazy"}
          fetchPriority={visible ? "high" : "low"}
          src={"/art/" + index + ".webp"}
          alt=""
          draggable={false}
          style={{ opacity: live && ready ? 0 : 1 }}
        />
        {live && visited && (!softwareRenderer || engaged) && (
          <Guard fail={() => setFailed(true)}>
            <Scene
              index={index}
              drag={drag}
              playing={visible && seen}
              onReady={setReady}
              onFail={() => setFailed(true)}
            />
          </Guard>
        )}
      </div>
      <div className="figbar">
        {live && (
          <div className="hint">
            <Move3d />
            Drag to rotate
          </div>
        )}
        <span className="mono">Fig. 0{index + 1}</span>
        <strong aria-live="polite">{studies[index]}</strong>
        <button
          aria-label="Previous sculpture"
          onClick={() => select(index - 1)}
        >
          <ArrowLeft />
        </button>
        <button aria-label="Next sculpture" onClick={() => select(index + 1)}>
          <ArrowRight />
        </button>
        {failed && (
          <button aria-label="Retry 3D" onClick={() => setFailed(false)}>
            ↻
          </button>
        )}
      </div>
    </aside>
  );
}
