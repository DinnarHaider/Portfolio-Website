import { boundedBody } from "@/lib/cms/body";
import {
  configured,
  identity,
  recoveryIdentity,
  isOwner,
  limit,
  principal,
  reply,
  sameSite,
  store,
  denied,
} from "@/lib/cms/server";
import { z } from "zod";
const input = z.object({
  action: z.enum([
    "login",
    "logout",
    "refresh",
    "recover",
    "reset",
    "verify",
    "enroll",
    "confirm",
    "password",
  ]),
  email: z.email().optional(),
  password: z.string().min(1).max(512).optional(),
  recoveryCode: z.string().max(512).optional(),
  hash: z.string().max(512).optional(),
  code: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
  factor: z.uuid().optional(),
});
export async function POST(req: Request) {
  if (!configured || !sameSite(req)) return denied();
  try {
    const a = input.parse(await (await boundedBody(req, 16384)).json());
    const auth = identity();
    if (a.action === "logout") {
      const user = await principal();
      await store(null);
      if (user) {
        await auth.setSession({
          access_token: user.access,
          refresh_token: user.refresh,
        });
        await auth.signOut({ scope: "local" });
      }
      return reply({ ok: true });
    }
    if (!(await limit("auth:" + a.action, a.action === "recover" ? 3 : 12, 60)))
      return reply({ error: "Please wait a minute before trying again." }, 429);
    if (a.action === "recover" && a.email) {
      const origin = process.env.ADMIN_ORIGIN || new URL(req.url).origin;
      await (
        await recoveryIdentity()
      ).resetPasswordForEmail(a.email, { redirectTo: origin + "/admin/login" });
      return reply({
        message:
          "If eligible, you’ll receive a recovery email. Open the latest link in this browser.",
      });
    }
    if (["login", "reset", "refresh"].includes(a.action)) {
      const { cookies } = await import("next/headers");
      const token = (await cookies()).get("study-refresh")?.value;
      const result =
        a.action === "login" && a.email && a.password
          ? await auth.signInWithPassword({
              email: a.email,
              password: a.password,
            })
          : a.action === "reset" && a.recoveryCode
            ? await (
                await recoveryIdentity()
              ).exchangeCodeForSession(a.recoveryCode)
            : a.action === "reset" && a.hash
              ? await auth.verifyOtp({ token_hash: a.hash, type: "recovery" })
              : a.action === "refresh" && token
                ? await auth.refreshSession({ refresh_token: token })
                : null;
      const s = result?.data.session;
      if (!s || !isOwner(s.user.id)) return denied();
      await store(s);
      const verified = await auth.getUser(s.access_token);
      if (verified.error || !isOwner(verified.data.user?.id)) {
        await store(null);
        return denied();
      }
      return reply({
        mfa:
          !!verified.data.user?.factors?.some((f) => f.status === "verified") &&
          a.action !== "refresh",
      });
    }
    const user = await principal();
    if (!user || (user.challenge && a.action !== "verify")) return denied();
    const session = await auth.setSession({
      access_token: user.access,
      refresh_token: user.refresh,
    });
    if (session.error) return denied();
    if (a.action === "password" && a.password && a.password.length >= 12) {
      const { error } = await auth.updateUser({ password: a.password });
      if (error)
        return reply(
          { error: "Unable to change password. Check your password policy." },
          400,
        );
      await auth.signOut();
      await store(null);
      return reply({ ok: true });
    }
    if (a.action === "enroll" && !user.factor) {
      const { data } = await auth.mfa.enroll({
        factorType: "totp",
        friendlyName: "Study " + Date.now(),
      });
      if (data) return reply({ factor: data.id, secret: data.totp.secret });
    }
    const factorId =
      a.action === "verify"
        ? user.challenge
        : a.action === "confirm"
          ? a.factor
          : null;
    if (factorId && a.code) {
      const { data, error } = await auth.mfa.challengeAndVerify({
        factorId,
        code: a.code,
      });
      if (!error && data) {
        await store(data);
        return reply({ ok: true });
      }
    }
    return reply({ error: "Check your code or password and try again." }, 400);
  } catch {
    return reply(
      { error: "Request unsuccessful. Check your details and try again." },
      400,
    );
  }
}
