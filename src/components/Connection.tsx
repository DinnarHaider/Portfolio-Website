"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { report } from "@/lib/report";

export default function Connection() {
  const home = usePathname() === "/";
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (
      home &&
      process.env.NODE_ENV === "production" &&
      "serviceWorker" in navigator
    )
      void navigator.serviceWorker
        .register("/study-offline.js")
        .catch(() => {});
  }, [home]);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    const error = () => report("script");
    const rejected = () => report("promise");
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    window.addEventListener("error", error);
    window.addEventListener("unhandledrejection", rejected);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      window.removeEventListener("error", error);
      window.removeEventListener("unhandledrejection", rejected);
    };
  }, []);
  return offline ? (
    <div role="status" className="offline-notice">
      Offline · Reconnect to open new pages
    </div>
  ) : null;
}
