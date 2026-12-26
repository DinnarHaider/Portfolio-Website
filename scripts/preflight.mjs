// Run with deployment variables already injected. Never print supplied values.
import { z } from "zod";
const env = process.env;
const errors = [];
function origin(key) {
  try {
    const url = new URL(env[key]);
    if (url.protocol === "https:" && env[key] === url.origin) {
      if (
        env.VERCEL_ENV === "production" &&
        (/(^|\.)(invalid|test|localhost|example|example\.(org|net|com))$/.test(
          url.hostname,
        ) ||
          /^(127\..*|0\.0\.0\.0|\[::1\])$/.test(url.hostname))
      )
        errors.push(
          key + " cannot be a local or example origin in production.",
        );
      return;
    }
  } catch {}
  errors.push(
    key + " must be an HTTPS origin without a path or trailing slash.",
  );
}
origin("SITE_URL");
if (env.PREVIEW_CONTENT && env.PREVIEW_CONTENT !== "false")
  errors.push("Disable PREVIEW_CONTENT before release.");
if (env.CMS_LIBRARY && env.CMS_LIBRARY !== "database")
  errors.push("Leave CMS_LIBRARY empty or set it to database.");
const managed = [
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "ADMIN_USER_ID",
];
if (env.CMS_LIBRARY === "database" || managed.some((key) => env[key])) {
  origin("SUPABASE_URL");
  origin("ADMIN_ORIGIN");
  if (env.ADMIN_ORIGIN !== env.SITE_URL)
    errors.push(
      "ADMIN_ORIGIN must match SITE_URL for this single-origin deployment.",
    );
  if (!z.uuid().safeParse(env.ADMIN_USER_ID).success)
    errors.push("Set ADMIN_USER_ID to the owner UUID.");
  if (
    !env.SUPABASE_PUBLISHABLE_KEY ||
    !env.SUPABASE_SECRET_KEY ||
    env.SUPABASE_SECRET_KEY === env.SUPABASE_PUBLISHABLE_KEY
  )
    errors.push("Configure distinct Supabase publishable and secret keys.");
}
if (
  Object.keys(env).some(
    (key) =>
      key.startsWith("NEXT_PUBLIC_") &&
      env[key] &&
      (env[key] === env.SUPABASE_SECRET_KEY ||
        /SERVICE_ROLE|SUPABASE_SECRET/.test(key)),
  )
)
  errors.push("Remove privileged keys from NEXT_PUBLIC_ variables.");
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else console.log("Release environment checks passed.");
