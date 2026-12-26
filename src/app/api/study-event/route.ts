// Coalesce repeated failures per server process. No stack, URL or payload is accepted.
const last = new Map<string, number>();
export function POST(request: Request) {
  const event = request.headers.get("x-study-event") || "";
  if (
    request.headers.get("sec-fetch-site") !== "same-origin" ||
    !["render", "script", "graphics", "promise"].includes(event)
  )
    return new Response(null, { status: 400 });
  const now = Date.now();
  if (now - (last.get(event) || 0) > 60000) {
    last.set(event, now);
    console.warn(JSON.stringify({ event: "study.client.failed", kind: event }));
  }
  return new Response(null, { status: 204 });
}
