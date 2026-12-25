// Run with deployment variables already injected. Never print supplied values.
import { z } from "zod";
const env = process.env;
const errors = [];
function origin(key) {
  try {
    const url = new URL(env[key]);
    if (url.protocol === "https:" && env[key] === url.origin) return;
  } catch {}
  errors.push(
    key + " must be an HTTPS origin without a path or trailing slash.",
  );
}
origin("SITE_URL");
if (env.PREVIEW_CONTENT === "true")
  errors.push("Disable PREVIEW_CONTENT before release.");
const managed = [
  "SUPABASE_URL",
  "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "ADMIN_USER_ID",
];
if (env.CMS_LIBRARY === "database" || managed.some((key) => env[key])) {
  origin("SUPABASE_URL");
  origin("ADMIN_ORIGIN");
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
