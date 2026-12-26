const sent = new Set<string>();
export function report(kind: "graphics" | "render" | "script" | "promise") {
  if (
    process.env.NODE_ENV !== "production" ||
    sent.has(kind) ||
    !navigator.onLine
  )
    return;
  sent.add(kind);
  void fetch("/api/study-event", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    headers: { "x-study-event": kind },
    keepalive: true,
  }).catch(() => {});
}
