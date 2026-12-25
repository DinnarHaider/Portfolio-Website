# Connect the private Study

The public site runs without Supabase. Administration stays locked until the four required variables are set. No project, account, keys or live database changes are included in the repository.

## 1. Prepare an isolated project

Use a Supabase project you control. For local work, install the Supabase CLI and Docker, run `supabase init` if no config exists and run `supabase start` from the package root. Check `supabase status` locally for the API address, local keys and email inbox. Use a disposable project for tests. Never point browser tests at a production database.

For a hosted project, start with the SQL editor or link the CLI using `supabase link --project-ref YOUR_PROJECT_REF`. Verify the project name before running any migration. Take a database backup first.

## 2. Apply the schema

Review the files in `supabase/migrations` in ascending order. For a linked project, run `supabase db push --dry-run` and then `supabase db push` after reviewing the plan. For an existing local stack use `supabase migration up --local`. Alternatively, run each file once in the SQL editor in order. Use one migration tracking method consistently. Never reset a live project.

The first migration creates the editorial tables, a database-time publication view, role grants and transactional saves. The second provisions a private bucket named `study-files` and a restrictive policy. Verify that this bucket is private, especially if it already existed. The third adds transactional restore. The fourth creates the private study-originals bucket for the unmodified JPEG, PNG and WebP files. Check that it is private too. Check that study-files accepts only WebP and PDF and that both buckets enforce a 4,000,000 byte limit. The server converts photos to WebP before storage.

## 3. Create the sole administrator

1. In Authentication, disable new sign-ups, anonymous sign-ins and unused providers. Keep email and password sign-in enabled. Do not use the profile metadata to grant access.
2. Create your own confirmed account through the Supabase administrator console. Use a unique password from a password manager. Copy the account UUID from Users.
3. Enable TOTP enrollment and verification. After the first login, open Settings in the dashboard and set up an authenticator. Confirm the first code before you sign out. Keep an independent way to access your Supabase project if your authenticator is lost.
4. Set the Auth site URL to the exact website origin. In Authentication → URL Configuration add the exact login redirect, including /admin/login. For this local preview use http://127.0.0.1:3100/admin/login. The default Supabase recovery email works with the PKCE flow. Open the latest link in the same browser and profile where you started recovery. The verifier expires after an hour. Use a separate project for testing. Configure reliable SMTP delivery for production and check delivery, expiry, reuse rejection and MFA recovery with disposable data.
5. If you already have a custom template, the application also accepts a link in the form `{{ .SiteURL }}/admin/login#token_hash={{ .TokenHash }}`. Use a site URL without a trailing slash. No template edits are needed for the standard link.

## 4. Configure server variables

Copy .env.example to .env.local only if that file does not exist. Edit the local file privately. Never put secrets in chat, screenshots, source files or variables prefixed NEXT_PUBLIC_. In Vercel use server-side project environment variables for the correct environment.

| Variable | Value |
| --- | --- |
| SUPABASE_URL | Project API origin from Connect, or local API URL |
| SUPABASE_PUBLISHABLE_KEY | Publishable key or legacy anon key used by the Auth client |
| SUPABASE_SECRET_KEY | Backend secret key or legacy service_role key. This has privileged access |
| ADMIN_USER_ID | The verified account UUID |
| ADMIN_ORIGIN | Exact browser origin with scheme and port, no trailing slash. Set explicitly behind a reverse proxy. For this local preview use http://127.0.0.1:3100 |
| SITE_URL | Public HTTPS origin for canonical links and feeds |
| PREVIEW_CONTENT | Set to false outside disposable development fixtures |
| CMS_LIBRARY | Leave unset for coexistence with trusted files. Set to database only after checking every imported publication |

Restart the server after changing variables. For production build with the intended environment in place. Setting up the integration requires a build. Publishing ordinary database content afterward requires no redeploy. Use HTTPS in production. Development uses `npm run dev -- --hostname 127.0.0.1 --port 3100`.

## 5. Verify before using real content

- Visit /admin in a private window. Sign in, enroll TOTP and sign out. Confirm a different authenticated UUID cannot access /admin, /api/admin, previews or private downloads. Check that disabling registration also prevents direct sign-up through Auth.
- With anonymous and ordinary authenticated clients, check that the study tables, view, write and restore RPCs and the storage bucket deny direct operations. Check the SQL grants after future schema changes.
- Publish a disposable article and save another draft of it. Confirm in a separate signed-out browser that only the previous published version appears on the detail page, search, RSS and sitemap. Schedule a change a few minutes ahead. Check again before and after the exact instant.
- Upload an image privately. Verify the URL returns 404 while signed out, then deliberately grant public access and retest. Test JSON export and restore in an isolated project. Back up bucket objects separately.
- Review [Supabase MFA](https://supabase.com/docs/guides/auth/auth-mfa), [password authentication](https://supabase.com/docs/guides/auth/passwords), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) and [Storage policies](https://supabase.com/docs/guides/storage/security/access-control) when changing provider configuration.
