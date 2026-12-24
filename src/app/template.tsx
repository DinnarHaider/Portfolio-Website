"use client";
import { useEffect, useRef } from "react";
import { animate } from "motion/mini";
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !ref.current)
      return;
    const animation = animate(
      ref.current,
      {
        transform: ["translateY(10px)", "translateY(0px)"],
        opacity: [0.72, 1],
      },
      { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
    );
    return () => animation.cancel();
  }, []);
  return <div ref={ref}>{children}</div>;
}
