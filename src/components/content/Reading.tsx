"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Result } from "@/lib/search";
export function Saved({ rows }: { rows: Result[] }) {
  const [saved, set] = useState<string[]>([]);
  useEffect(() => {
    function sync() {
      try {
        set(
          rows
            .filter((e) => localStorage.getItem("saved:" + e.href))
            .map((e) => e.href),
        );
      } catch {}
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [rows]);
  if (!saved.length) return null;
  return (
    <details className="saved">
      <summary>Saved ({saved.length})</summary>
      {rows
        .filter((e) => saved.includes(e.href))
        .map((e) => (
          <Link className="block" key={e.href} href={e.href}>
            {e.title}
          </Link>
        ))}
    </details>
  );
}
export function Reading({ path }: { path: string }) {
  const [saved, set] = useState(false);
  const [position, resume] = useState(0);
  const [error, fail] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = "position:" + path;
    function load() {
      try {
        set(!!localStorage.getItem("saved:" + path));
        const previous = Number(localStorage.getItem(key));
        if (previous > 0.025 && previous < 0.99 && !location.hash)
          resume(previous);
      } catch {}
    }
    load();
    window.addEventListener("storage", load);
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>(".prose h2[id]"),
    );
    const links = Array.from(document.querySelectorAll(".section-links a"));
    let fraction = 0,
      timer = 0;
    function persist() {
      if (fraction > 0)
        try {
          localStorage.setItem(key, String(fraction));
        } catch {}
    }
    function update() {
      const range = document.documentElement.scrollHeight - innerHeight;
      fraction = range > 0 ? Math.min(1, scrollY / range) : 0;
      if (bar.current) bar.current.style.transform = "scaleX(" + fraction + ")";
      const current =
        headings.findLast(
          (h) => h.getBoundingClientRect().top < innerHeight * 0.35,
        ) || headings[0];
      links.forEach((a) => {
        const active = a.getAttribute("href") === "#" + current?.id;
        if (active && !a.hasAttribute("aria-current"))
          a.setAttribute("aria-current", "location");
        if (!active && a.hasAttribute("aria-current"))
          a.removeAttribute("aria-current");
      });
    }
    function scroll() {
      update();
      if (scrollY > 60) resume(0);
      clearTimeout(timer);
      timer = window.setTimeout(persist, 300);
    }
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("pagehide", persist);
    return () => {
      clearTimeout(timer);
      persist();
      window.removeEventListener("storage", load);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", update);
      window.removeEventListener("pagehide", persist);
    };
  }, [path]);
  return (
    <>
      <div className="meter" aria-hidden="true" ref={bar} />
      <button
        aria-pressed={saved}
        onClick={() => {
          try {
            if (saved) localStorage.removeItem("saved:" + path);
            else localStorage.setItem("saved:" + path, "1");
            set(!saved);
          } catch {
            fail(true);
          }
        }}
      >
        {saved ? "Saved" : "Save"}
      </button>
      {error && <output>Storage unavailable</output>}
      {position > 0 && (
        <button
          onClick={() => {
            window.scrollTo(
              0,
              position * (document.documentElement.scrollHeight - innerHeight),
            );
            resume(0);
          }}
        >
          Resume at {Math.round(position * 100)}%
        </button>
      )}
    </>
  );
}
export function CopyCode({ children }: { children: React.ReactNode }) {
  const [status, set] = useState("Copy code");
  const box = useRef<HTMLDivElement>(null);
  return (
    <div className="codebox" ref={box}>
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              box.current?.querySelector("code")?.textContent || "",
            );
            set("Copied");
          } catch {
            set("Select code to copy");
          }
        }}
      >
        {status}
      </button>
      {children}
    </div>
  );
}
