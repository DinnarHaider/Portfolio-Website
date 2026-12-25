import "server-only";
import { createClient, type Session } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { z } from "zod";
const url = process.env.SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
const owner = process.env.ADMIN_USER_ID;
export const configured = Boolean(
  url && secret && key && z.uuid().safeParse(owner).success,
);
const options = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
  global: {
    fetch: (input: RequestInfo | URL, init?: RequestInit) =>
      fetch(input, { ...init, cache: "no-store" }),
  },
};
export function database() {
  if (!configured) throw Error("Not configured");
  return createClient(url!, secret!, options);
}
export function identity() {
  return createClient(url!, key!, options).auth;
}
// Keep only the most recent recovery verifier in this browser. Session
// cookies are written separately, after the verified owner check.
export async function recoveryIdentity() {
  const jar = await cookies();
  const name = "study-recovery";
  const write = (value: string) =>
    jar.set(name, value, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/api/admin/auth",
      maxAge: value ? 3600 : 0,
    });
  const verifier = "study-code-verifier";
  return createClient(url!, key!, {
    ...options,
    auth: {
      ...options.auth,
      flowType: "pkce",
      persistSession: true,
      storageKey: "study",
      storage: {
        getItem(k) {
          return k === verifier ? (jar.get(name)?.value ?? null) : null;
        },
        setItem(k, value) {
          if (k === verifier) write(value);
        },
        removeItem(k) {
          if (k === verifier) write("");
        },
      },
    },
  }).auth;
}
export function isOwner(id?: string) {
  return configured && id === owner;
}
export async function store(session: Session | null) {
  const jar = await cookies();
  for (const [name, value] of [
    ["study-access", session?.access_token],
    ["study-refresh", session?.refresh_token],
  ] as const)
    jar.set(name, value || "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: value ? 86400 * 7 : 0,
    });
}
export async function principal() {
  if (!configured) return null;
  const jar = await cookies();
  const access = jar.get("study-access")?.value;
  const refresh = jar.get("study-refresh")?.value;
  if (!access || !refresh) return null;
  const auth = identity();
  const { data, error } = await auth.getUser(access);
  if (error || !data.user || !isOwner(data.user.id)) return null;
  const factor = data.user.factors?.find((f) => f.status === "verified");
  // Read assurance only after GoTrue has verified this exact JWT.
  const aal = JSON.parse(
    Buffer.from(access.split(".")[1], "base64url").toString(),
  ).aal;
  return {
    access,
    refresh,
    challenge: factor && aal !== "aal2" ? factor.id : null,
    factor: factor?.id,
  };
}
export async function authorized() {
  const p = await principal();
  return !!p && !p.challenge;
}
export function sameSite(req: Request) {
  const origin = process.env.ADMIN_ORIGIN || new URL(req.url).origin;
  return (
    req.headers.get("origin") === origin && req.headers.get("x-study") === "1"
  );
}
export async function limit(k: string, maximum: number, seconds = 60) {
  const { data, error } = await database().rpc("study_limit", {
    k,
    maximum,
    seconds,
  });
  return !error && data === true;
}
export const reply = (value: unknown, status = 200) =>
  Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export const denied = () =>
  reply({ error: "Sign in as the administrator to continue." }, 401);
