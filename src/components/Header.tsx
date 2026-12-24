"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sun, Moon, Search, Menu, X, Box } from "lucide-react";
import { useEffect, useState } from "react";
import { sections, site } from "@/config/site";
let capable: boolean | undefined;
export let softwareRenderer = false;
let manual: string | undefined;
function supports3D() {
  if (capable === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    capable = !!gl;
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    softwareRenderer = !!(
      gl &&
      info &&
      /swiftshader|llvmpipe|software rasterizer/i.test(
        gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
      )
    );
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return capable;
}
export function useEffects() {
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
            site.quality !== "still" &&
            !net?.saveData &&
            !net?.effectiveType.includes("2g")) && supports3D(),
      );
    }
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("effects", sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("effects", sync);
    };
  }, []);
  return active;
}
export default function Header() {
  const path = usePathname(),
    current = path.split("/")[1] || "about";
  const [open, setOpen] = useState(false);
  const active = useEffects();
  useEffect(() => {
    if (open) document.querySelector<HTMLAnchorElement>("#primary a")?.focus();
  }, [open]);
  useEffect(() => {
    const close = () => setOpen(false);
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        close();
        document.querySelector<HTMLButtonElement>(".menu")?.focus();
      }
    }
    function outside(e: Event) {
      if (!(e.target as Element).closest("header")) close();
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
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <Link href="/" aria-label={site.name + " home"} className="brand">
        <svg viewBox="0 0 52 40" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M0 2h12C38 2 38 38 12 38H0v-1l4-1V4L0 3zm10 2v32h2C30 36 30 4 12 4z"
          />
          <path d="M21 2h14v1l-4 1v14h12V4l-4-1V2h13v1l-3 1v32l3 1v1H39v-1l4-1V20H31v16l4 1v1H21v-1l4-1V4l-4-1z" />
        </svg>
      </Link>
      <nav id="primary" aria-label="Main" className={open ? "open" : ""}>
        {sections.map((s) => (
          <Link
            key={s}
            href={"/" + s}
            aria-current={current === s ? "page" : undefined}
          >
            {s}
          </Link>
        ))}
      </nav>
      <div className="tools flex items-center">
        <Link
          href="/search"
          aria-label="Search ⌘ K"
          aria-keyshortcuts="Control+k Meta+k"
          className="search"
          onClick={(e) => {
            e.preventDefault();
            setOpen(false);
            window.dispatchEvent(new Event("lookup"));
          }}
        >
          <Search />
          <kbd>⌘ K</kbd>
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
          aria-label={"3D effects, 3D " + (active ? "On" : "Off")}
          title={active ? "Disable 3D" : "Enable 3D"}
          onClick={() => {
            manual = active ? "off" : "on";
            capable = undefined;
            try {
              localStorage.setItem("effects", manual);
            } catch {}
            window.dispatchEvent(new Event("effects"));
          }}
        >
          <Box />
          <span>3D {active ? "On" : "Off"}</span>
        </button>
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
