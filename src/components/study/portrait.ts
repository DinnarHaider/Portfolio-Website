export async function portrait(url: string) {
  if (!url) return;
  try {
    const response = await fetch(new URL(url, self.location.origin), {
      signal: AbortSignal.timeout(4000),
    });
    if (response.ok) return await createImageBitmap(await response.blob());
  } catch {} // Missing portraits use the original star chart.
}
