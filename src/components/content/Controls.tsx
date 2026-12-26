"use client";
import { useEffect, useState } from "react";
import { Reading } from "./Reading";
import { Copy, Share2 } from "lucide-react";
export default function Controls({
  title,
  path,
}: {
  title: string;
  path: string;
}) {
  const [focus, set] = useState(false);
  const [message, notify] = useState("");
  function change(amount: number) {
    const root = document.documentElement;
    const size = Math.min(
      30,
      Math.max(
        16,
        (parseInt(root.style.getPropertyValue("--size")) || 21) + amount,
      ),
    );
    root.style.setProperty("--size", size + "px");
    try {
      localStorage.setItem("size", String(size));
    } catch {}
  }
  useEffect(() => {
    try {
      const value = localStorage.getItem("size");
      if (
        value &&
        Number.isInteger(Number(value)) &&
        Number(value) >= 16 &&
        Number(value) <= 30
      )
        document.documentElement.style.setProperty("--size", value + "px");
    } catch {}
    function escape(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector("dialog[open]")
      )
        set(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.origin + path);
      notify("Link copied");
    } catch {
      notify(location.href);
    }
  }
  return (
    <div
      className="reader-tools flex flex-wrap gap-4 items-center"
      data-focus={focus}
    >
      {path.startsWith("/writing/") && (
        <button
          onClick={() => {
            const root = document.documentElement;
            root.dataset.theme =
              root.dataset.theme === "sepia" ? "light" : "sepia";
            try {
              localStorage.setItem("theme", root.dataset.theme);
            } catch {}
          }}
        >
          Sepia
        </button>
      )}
      <Reading title={title} path={path} key={path} />
      <button onClick={() => change(-2)} aria-label="A− Smaller text">
        A−
      </button>
      <button onClick={() => change(2)} aria-label="A+ Larger text">
        A+
      </button>
      <button aria-pressed={focus} onClick={() => set(!focus)}>
        {focus ? "Exit focus" : "Focus"}
      </button>
      <button aria-label="Copy link" title="Copy link" onClick={copy}>
        <Copy />
      </button>
      <button
        aria-label="Share"
        title="Share"
        onClick={async () => {
          if (!navigator.share) return copy();
          try {
            await navigator.share({ title, url: location.href });
          } catch (error) {
            if (!(error instanceof DOMException && error.name === "AbortError"))
              await copy();
          }
        }}
      >
        <Share2 />
      </button>
      <output>{message}</output>
    </div>
  );
}
