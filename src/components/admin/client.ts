export async function send(
  data: object,
  auth = false,
  retry = true,
): Promise<Record<string, unknown>> {
  const response = await fetch("/api/admin" + (auth ? "/auth" : ""), {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Study": "1" },
    body: JSON.stringify(data),
  });
  if (response.status === 401 && !auth && retry) {
    await send({ action: "refresh" }, true);
    return send(data, false, false);
  }
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Unable to save.");
  return result;
}
