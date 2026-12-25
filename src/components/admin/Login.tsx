"use client";
// Full document navigation rechecks the session and honors the editor's
// beforeunload guard. Do not prefetch protected documents.
/* eslint-disable @next/next/no-html-link-for-pages */
import { useState, useEffect } from "react";
import { BookOpen, ArrowRight } from "lucide-react";
import { send } from "./client";
export default function Login({ configured }: { configured: boolean }) {
  const [step, set] = useState("login"),
    [note, say] = useState(""),
    [busy, wait] = useState(false),
    [recovery, reset] = useState("");
  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1)).get("token_hash");
    const code = new URLSearchParams(location.search).get("code");
    if (hash || code) {
      history.replaceState(null, "", "/admin/login");
      queueMicrotask(() => {
        reset(hash ? "hash:" + hash : "code:" + code);
        set("reset");
      });
    } else if (location.search.includes("refresh=1"))
      send({ action: "refresh" }, true)
        .then(() => location.replace("/admin"))
        .catch(() => history.replaceState(null, "", "/admin/login"));
  }, []);
  const titles: Record<string, string> = {
    login: "Welcome back",
    recover: "Recover access",
    verify: "Verify your identity",
    reset: "Confirm recovery",
    password: "Choose a password",
  };
  return (
    <main className="login">
      <form
        className="panel"
        onSubmit={async (e) => {
          e.preventDefault();
          wait(true);
          say("");
          try {
            const result = await send(
              {
                action: step,
                ...Object.fromEntries(new FormData(e.currentTarget)),
                ...(step === "reset" && recovery.startsWith("hash:")
                  ? { hash: recovery.slice(5) }
                  : {}),
                ...(step === "reset" && recovery.startsWith("code:")
                  ? { recoveryCode: recovery.slice(5) }
                  : {}),
              },
              true,
            );
            if (result.message) say(String(result.message));
            else if (result.mfa) set("verify");
            else if (step === "password") {
              reset("");
              set("login");
              say("Password saved. Sign in again.");
            } else if (recovery) set("password");
            else location.replace("/admin");
          } catch (error) {
            say((error as Error).message);
          } finally {
            wait(false);
          }
        }}
      >
        <div className="wordmark">
          <BookOpen />
          The Study
        </div>
        <p className="eyebrow">Private workspace</p>
        <h1>{titles[step]}</h1>
        {!configured ? (
          <p role="status">
            Administration is locked. Complete the Supabase setup on the server
            to enable sign-in.
          </p>
        ) : (
          <>
            {["login", "recover"].includes(step) && (
              <label>
                Email
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                />
              </label>
            )}
            {["login", "password"].includes(step) && (
              <label>
                Password
                <input
                  name="password"
                  type="password"
                  minLength={step === "login" ? 1 : 12}
                  autoComplete={
                    step === "login" ? "current-password" : "new-password"
                  }
                  required
                />
              </label>
            )}
            {step === "verify" && (
              <label>
                Authenticator code
                <input
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  pattern="[0-9]{6}"
                />
              </label>
            )}
            <button disabled={busy} className="primary">
              {busy
                ? "Working…"
                : step === "login"
                  ? "Sign in"
                  : step === "recover"
                    ? "Send recovery link"
                    : "Continue"}{" "}
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                set(step === "login" ? "recover" : "login");
                reset("");
                say("");
              }}
            >
              {step === "login" ? "Forgot password?" : "Back to sign in"}
            </button>
          </>
        )}
        <p role="status">{note}</p>
        <a href="/">← Back to the website</a>
      </form>
    </main>
  );
}
