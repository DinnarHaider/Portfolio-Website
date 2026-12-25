import { expect, it, vi } from "vitest";
const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (key: string) => ({ value: jar.get(key) }),
    set(
      key: string,
      value: string,
      options: { httpOnly: boolean; path: string },
    ) {
      expect(options.httpOnly).toBe(true);
      expect(options.path).toBe("/api/admin/auth");
      jar.set(key, value);
    },
  }),
}));
it("keeps a recovery verifier across requests and clears it on code exchange", async () => {
  vi.stubEnv("SUPABASE_URL", "https://mock.example.invalid");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "mock");
  const requests: string[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    requests.push(String(url));
    const payload = JSON.parse(String(init.body));
    if (requests.length === 1) {
      expect(payload.code_challenge_method).toBe("s256");
      return Response.json({});
    }
    expect(payload.code_verifier).toBeTruthy();
    return Response.json({ message: "invalid test code" }, { status: 400 });
  });
  try {
    const { recoveryIdentity } = await import("../src/lib/cms/server");
    const redirectTo = "http://127.0.0.1:3100/admin/login";
    const result = await (
      await recoveryIdentity()
    ).resetPasswordForEmail("test@example.invalid", { redirectTo });
    expect(result.error).toBeNull();
    expect(new URL(requests[0]).searchParams.get("redirect_to")).toBe(
      redirectTo,
    );
    expect(jar.get("study-recovery")).toBeTruthy();
    const exchange = await (
      await recoveryIdentity()
    ).exchangeCodeForSession("example");
    expect(exchange.error).toBeTruthy();
    expect(requests[1]).toContain("grant_type=pkce");
    expect(jar.get("study-recovery")).toBe("");
  } finally {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
