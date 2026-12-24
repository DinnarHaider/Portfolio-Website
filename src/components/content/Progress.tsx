"use client";
import { useSyncExternalStore } from "react";
const eventName = "lesson-status";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(eventName, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(eventName, refresh);
  };
}
export default function Progress({
  path,
  compact = false,
}: {
  path: string;
  compact?: boolean;
}) {
  const key = "completed:" + path;
  const done = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return !!localStorage.getItem(key);
      } catch {
        return false;
      }
    },
    () => false,
  );
  if (compact) return done ? <small> · Completed</small> : null;
  return (
    <button
      className="action"
      aria-pressed={done}
      onClick={() => {
        try {
          if (done) localStorage.removeItem(key);
          else localStorage.setItem(key, "true");
          window.dispatchEvent(new Event(eventName));
        } catch {
          window.alert("This browser does not allow saved progress.");
        }
      }}
    >
      {done ? "Completed ✓" : "Mark lesson complete"}
    </button>
  );
}
