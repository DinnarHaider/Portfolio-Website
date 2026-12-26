"use client";
import { useEffect, useId, useRef, useState } from "react";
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
export function Reading({ path, title }: { path: string; title: string }) {
  const noteId = useId();
  const folio = useRef<HTMLDivElement>(null);
  const [note, showNote] = useState<{
    id: string;
    text: string;
    top: number;
  } | null>(null);
  useEffect(() => {
    const article = folio.current?.closest("article");
    if (!article) return;
    let active: HTMLAnchorElement | null = null;
    const close = () => {
      active?.setAttribute("aria-expanded", "false");
      active?.removeAttribute("aria-controls");
      active = null;
      showNote(null);
    };
    function toggle(e: MouseEvent) {
      const target = e.target as Element;
      if (target.closest(".note-popover")) {
        if (target.closest("button")) active?.focus();
        if (target.closest("button,a")) close();
        return;
      }
      const ref = (e.target as Element).closest<HTMLAnchorElement>(
        "a[data-footnote-ref]",
      );
      if (
        !ref ||
        !article?.contains(ref) ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey ||
        e.altKey
      )
        return;
      const id = ref.hash.slice(1);
      const original = document.getElementById(id);
      if (!original || !article.contains(original)) return;
      e.preventDefault();
      const repeat = ref === active;
      close();
      if (repeat) return;
      active = ref;
      ref.setAttribute("aria-expanded", "true");
      ref.setAttribute("aria-controls", noteId);
      const copy = original.cloneNode(true) as HTMLElement;
      copy
        .querySelectorAll("a[data-footnote-backref]")
        .forEach((a) => a.remove());
      showNote({
        id,
        text: copy.textContent.trim(),
        top: Math.max(
          85,
          Math.min(innerHeight - 220, ref.getBoundingClientRect().top),
        ),
      });
    }
    const escape = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        active &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        active.focus();
        close();
      }
    };
    document.addEventListener("click", toggle);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("click", toggle);
      document.removeEventListener("keydown", escape);
    };
  }, [path, noteId]);
  const [saved, set] = useState(false);
  const [position, resume] = useState(0);
  const [error, fail] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const key = "position:" + path;
    function load(event?: StorageEvent) {
      if (event?.key && event.key !== "saved:" + path && event.key !== key)
        return;
      try {
        set(!!localStorage.getItem("saved:" + path));
        if (event && ((event.key && event.key !== key) || scrollY > 60)) return;
        const previous = Number(localStorage.getItem(key));
        resume(
          previous > 0.025 && previous < 0.99 && !location.hash ? previous : 0,
        );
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
    let currentHeading: HTMLElement | undefined;
    function update() {
      const range = document.documentElement.scrollHeight - innerHeight;
      fraction = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
      const current =
        headings.findLast(
          (h) => h.getBoundingClientRect().top < innerHeight * 0.35,
        ) || headings[0];
      if (bar.current) bar.current.style.transform = "scaleX(" + fraction + ")";
      const marker = folio.current;
      if (marker) {
        const step = Math.max(
          1,
          innerHeight - (document.querySelector("header")?.offsetHeight || 0),
        );
        const pages = Math.max(1, Math.ceil(range / step) + 1);
        const page = Math.min(pages, 1 + Math.round(fraction * (pages - 1)));
        marker.hidden = pages === 1;
        const number = marker.lastElementChild!;
        const value = page + " / " + pages;
        if (number.textContent !== value) number.textContent = value;
      }
      if (currentHeading === current) return;
      currentHeading = current;
      links.forEach((a) => {
        const active = a.getAttribute("href") === "#" + current?.id;
        if (active && !a.hasAttribute("aria-current"))
          a.setAttribute("aria-current", "location");
        if (!active && a.hasAttribute("aria-current"))
          a.removeAttribute("aria-current");
      });
    }
    let frame = 0;
    function scroll() {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      if (scrollY > 60) resume(0);
      clearTimeout(timer);
      timer = window.setTimeout(persist, 300);
    }
    update();
    window.addEventListener("scroll", scroll, { passive: true });
    const observer = new ResizeObserver(update);
    if (folio.current)
      observer.observe(folio.current.closest("article") ?? document.body);
    window.addEventListener("resize", update);
    window.addEventListener("pagehide", persist);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      persist();
      window.removeEventListener("storage", load);
      window.removeEventListener("scroll", scroll);
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("pagehide", persist);
    };
  }, [path]);
  return (
    <>
      <div className="folio" hidden ref={folio} aria-hidden="true">
        <span>{title}</span>
        <i />
      </div>
      {note && (
        <aside
          role="note"
          id={noteId}
          aria-live="polite"
          className="note-popover"
          style={{ top: note.top }}
        >
          <button type="button" aria-label="Close footnote">
            ×
          </button>
          {note.text} <a href={"#" + note.id}>Full note</a>
        </aside>
      )}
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
