import { useEffect, useRef, useState } from "react";

type Sample = "study" | "page" | "keys" | "switch";
const key = "study-sound";

export function useStudySound(home: boolean) {
  const [enabled, setEnabled] = useState(false);
  const sounds = useRef(new Map<Sample, HTMLAudioElement>());
  function play(sample: Sample) {
    if (document.hidden) return;
    let clip = sounds.current.get(sample);
    if (!clip) {
      clip = new Audio("/sounds/" + sample + ".mp3");
      clip.loop = sample === "study";
      clip.volume = clip.loop ? 0.32 : sample === "page" ? 0.55 : 0.22;
      sounds.current.set(sample, clip);
    }
    if (!clip.loop) clip.currentTime = 0;
    if (clip.paused)
      void clip.play().catch(() => {
        /* Some browsers require another gesture. */
      });
  }
  useEffect(() => {
    const clips = sounds.current;
    const load = () => {
      try {
        setEnabled(localStorage.getItem(key) === "on");
      } catch {}
    };
    load();
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("storage", load);
      clips.forEach((c) => c.pause());
      clips.clear();
    };
  }, []);
  useEffect(() => {
    const sync = () => {
      if (document.hidden || !enabled) sounds.current.forEach((c) => c.pause());
      else if (home && !document.querySelector("dialog[open]")) play("study");
      else sounds.current.get("study")?.pause();
    };
    sync();
    if (!enabled || !home) return;
    const dialogs = new MutationObserver(sync);
    document
      .querySelectorAll("dialog")
      .forEach((el) =>
        dialogs.observe(el, { attributes: true, attributeFilter: ["open"] }),
      );
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pointerdown", sync);
    window.addEventListener("keydown", sync);
    return () => {
      dialogs.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointerdown", sync);
      window.removeEventListener("keydown", sync);
    };
  }, [home, enabled]);
  return {
    enabled,
    toggle() {
      if (!enabled) play("study");
      setEnabled(!enabled);
      try {
        localStorage.setItem(key, enabled ? "off" : "on");
      } catch {}
    },
    cue(id: number) {
      if (!enabled) return;
      if (id === 3) play("keys");
      else if (id === 4) play("switch");
      else if ([0, 2, 6, 7, 8, 9, 10].includes(id)) play("page");
    },
  };
}
