// Network-first, document navigations only. No cache of public or private HTML.
// The offline notice is embedded so the worker never downloads room assets.
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (
    url.origin !== self.location.origin ||
    !/^\/(?:about|search|(?:projects|learn|writing)(?:\/[^/]+)?)?\/?$/.test(
      url.pathname,
    )
  )
    return;
  event.respondWith(
    fetch(request).catch(
      () =>
        new Response(
          `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Study offline</title>
  <style>body{margin:0;display:grid;min-height:100svh;place-items:center;font:20px/1.6 Georgia,serif;background:#f6ecd5;color:#37251b}main{width:min(80%,29em);border-block:4px double #8c5734;padding:2em 0}h1{font:italic 2.1em Georgia,serif}a{color:#752e23;padding:1em 0;display:inline-block}</style>
  <main><h1>The study is offline.</h1><p>Reconnect to open this page. Your reading preferences stay on this device.</p><a href="">Try again</a></main></html>`,
          {
            status: 503,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store",
            },
          },
        ),
    ),
  );
});
