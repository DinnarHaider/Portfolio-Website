"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Mail,
  Sun,
  Moon,
  Search,
  Menu,
  X,
  Pause,
  Play,
  ArrowLeft,
} from "lucide-react";
import { useEffect, useState } from "react";
import { sections, site } from "@/config/site";
let manual: string | undefined;
let constrained = false;
function supports3D() {
  return (
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined" &&
    "transferControlToOffscreen" in HTMLCanvasElement.prototype
  );
}
export function explicitMotion() {
  try {
    return (localStorage.getItem("effects") || manual) === "on";
  } catch {
    return manual === "on";
  }
}
export function preferStill() {
  constrained = true;
  window.dispatchEvent(new Event("effects"));
}
export function useEffects(still = false) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      let choice = manual;
      try {
        choice = localStorage.getItem("effects") || manual;
      } catch {}
      const net = (
        navigator as Navigator & {
          connection?: { saveData: boolean; effectiveType: string };
        }
      ).connection;
      setActive(
        (choice
          ? choice === "on"
          : !media.matches &&
            !still &&
            site.quality !== "still" &&
            !net?.saveData &&
            !net?.effectiveType?.includes("2g")) &&
          supports3D() &&
          !constrained,
      );
    }
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("effects", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("effects", sync);
    };
  }, [still]);
  return active;
}
export default function Header({
  name,
  still,
}: {
  name: string;
  still: boolean;
}) {
  const path = usePathname(),
    current = path.split("/")[1] || "";
  const [open, setOpen] = useState(false);
  const active = useEffects(still);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    if (open) document.querySelector<HTMLAnchorElement>("#primary a")?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        close();
        document.querySelector<HTMLButtonElement>(".menu")?.focus();
      }
    }
    function outside(e: Event) {
      if (!(e.target as Element).closest("#primary, .menu")) close();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("keydown", key);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("keydown", key);
      window.removeEventListener("popstate", close);
    };
  }, [open]);
  return (
    <header
      data-home={path === "/"}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <Link
        prefetch={true}
        href="/"
        aria-label={name + " home"}
        className="brand"
      >
        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinejoin="round"
        >
          <path d="M4 14q11 0 20 8 9-8 20-8v23q-11-1-20 5-9-6-20-5zM24 22v20M8 10q7 0 13 6M40 10q-7 0-13 6M9 20q6 0 11 4m-11 2q6 0 11 4m19-10q-6 0-11 4m11 2q-6 0-11 4" />
          <path
            fill="currentColor"
            stroke="none"
            d="m24 1 2 6 5 2-5 2-2 6-2-6-5-2 5-2z"
          />
        </svg>
        {name}
      </Link>
      <nav id="primary" aria-label="Main" className={open ? "open" : ""}>
        {sections.map((s) => (
          <Link
            key={s}
            prefetch={true}
            href={"/" + s}
            aria-current={current === s ? "page" : undefined}
          >
            {s}
          </Link>
        ))}
      </nav>
      <div className="tools flex items-center">
        {path !== "/" && (
          <Link
            prefetch={true}
            href="/"
            className="return"
            aria-label="Return to room"
          >
            <ArrowLeft />
            <span>Room</span>
          </Link>
        )}
        <button
          className="contact"
          aria-label="Open calling card"
          aria-haspopup="dialog"
          onClick={() => {
            setOpen(false);
            window.dispatchEvent(new Event("study-contact"));
          }}
        >
          <Mail />
        </button>
        <Link
          prefetch={false}
          href="/search"
          aria-label="Search"
          aria-haspopup="dialog"
          aria-keyshortcuts="Control+k Meta+k"
          className="search"
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            setOpen(false);
            window.dispatchEvent(new Event("lookup"));
          }}
        >
          <Search />
        </Link>
        <button
          className="theme"
          aria-label="Switch theme"
          onClick={() => {
            const root = document.documentElement;
            const mode = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = mode;
            try {
              localStorage.setItem("theme", mode);
            } catch {}
          }}
        >
          <Sun />
          <Moon />
        </button>
        <button
          className="effects"
          aria-pressed={active}
          aria-label="3D effects"
          disabled={unavailable}
          title={
            unavailable
              ? "WebGL unavailable"
              : active
                ? "Pause room effects"
                : "Enable room effects"
          }
          onClick={() => {
            constrained = false;
            manual = active ? "off" : "on";
            if (!active && !supports3D()) {
              setUnavailable(true);
              return;
            }
            try {
              localStorage.setItem("effects", manual);
            } catch {}
            window.dispatchEvent(new Event("effects"));
          }}
        >
          {active ? <Pause /> : <Play />}
        </button>
        {unavailable && (
          <span role="status" className="sr-only">
            WebGL is unavailable. You can still explore the room.
          </span>
        )}
        <button
          className="menu"
          aria-expanded={open}
          aria-controls="primary"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
