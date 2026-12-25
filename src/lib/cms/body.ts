// Enforce limits even for streamed requests without a Content-Length.
export async function boundedBody(request: Request, limit: number) {
  const error = () => new Error("Request too large.");
  if (Number(request.headers.get("content-length")) > limit) throw error();
  const reader = request.body?.getReader();
  if (!reader) throw Error("Request body required.");
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel();
        throw error();
      }
      parts.push(new Uint8Array(value));
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(new Blob(parts), {
    headers: { "Content-Type": request.headers.get("content-type") || "" },
  });
}
