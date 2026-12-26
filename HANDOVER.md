# The Digital Study · Owner handover

**Release checkpoint**  `study-phase12-rc1`

**State**  Prepared locally for Vercel. No hosting project, domain, public deployment or hosted backup has been created. The design is frozen at Phase 12. Personalization remains open.

## What visitors will see

The homepage, About, Projects, Learn and Writing are ready. The repository contains no published articles, lessons or projects. Empty sections display their existing empty states. Examples stay in the development fixtures. Managed publications can appear as soon as the connected database supplies released content.

## Before the first public release

1. Choose the intended production hostname and decide whether the launch needs the private editor. Use the repository root that contains `package.json` and `vercel.json`. The project uses Next.js and Node.js 24.x. Leave the output directory at its default. The checked-in [Vercel configuration](https://vercel.com/docs/project-configuration/vercel-json) sets `npm ci` and `npm run build:release`.
2. When publishing is approved, make the reviewed commit available to the host. Treat importing the Git repository as a release action. Confirm the production branch and automatic deployment settings before connecting it. Keep the initial preview private.
3. Set the variables below in the host dashboard before building. Keep preview and production separate. Never upload a developer's local environment file. The build checks the supplied configuration before compiling. It cannot check whether keys work.
4. For managed editing, follow [Supabase setup](SUPABASE_SETUP.md) first. Use a separate staging database and the preview's own origin for the rehearsal. Confirm the owner can sign in, enroll an authenticator, receive recovery mail, preview a draft, publish, unpublish and restore a backup there. Confirm public sign-ups are disabled and both media buckets are private.
5. Review the effective public URL in dashboard Settings. A saved website URL overrides the environment setting. Confirm HTTPS, the preferred hostname, redirects and the search indexing choice. Preserve existing mail and verification records when configuring DNS.
6. Follow [deployment checks](DEPLOYMENT.md) before promotion. Verify the final hostname again after promotion. Record the deployed commit and deployment ID, the last healthy deployment and the date of the last successful backup. Configure alerts for the health endpoint and public index.

| Variable | Value |
| --- | --- |
| `SITE_URL` | Exact HTTPS origin for this environment, with no path or trailing slash |
| `PREVIEW_CONTENT` | `false` on every hosted environment |
| `ADMIN_ORIGIN` | Same as `SITE_URL` for managed editing |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `ADMIN_USER_ID` | Server variables from the corresponding project and confirmed owner. Omit all four for file-only publishing, which locks the dashboard. |
| `CMS_LIBRARY` | Leave unset for file and managed content together. Set to `database` only after verifying every migration. |
| `SUBSTACK_FEED` | Leave unset until a public publication feed is verified. |

## Publish and maintain

- **Dashboard** — Open `/admin`, create a draft, wait for the saved state, preview it and publish when ready. Check its page in a signed-out window and confirm it appears in search. Later draft edits stay private until published. See [editing and scheduling](ADMIN_GUIDE.md).
- **Files** — Follow [the content guide](CONTENT_GUIDE.md). A file change requires a new build. Keep the preview examples out of the public library.
- **Backups** — Before migrations or bulk edits, export the dashboard JSON, save a database backup and copy both private buckets, `study-files` and `study-originals`. Store them privately off the site. Test restores on a separate project. Keep provider account recovery details in a password manager.
- **Monitoring** — `/api/health` checks the server. `/search.json` exercises publication reads. An empty JSON array is valid for an empty library. Investigate unexpected errors in hosting logs. See [security and recovery](SECURITY.md).

## If something goes wrong

| Symptom | First action |
| --- | --- |
| Failed site release | Restore the last healthy deployment in Vercel, then verify the homepage, health and search. Repair the source in a separate commit. |
| Bad publication | Unpublish the item, restore an earlier draft from Revision history, review it and publish again. |
| Missing media or data | Pause edits. Preserve the current state, rehearse the database and bucket restore on a disposable project and verify references before switching over. |
| Dashboard locked or sign-in fails | Check the environment scope, owner ID, origin and Auth redirects. Use the documented recovery process. |
| Need a clean source copy | Run `git worktree add --detach ../study-recovery study-phase12-rc1` from the local repository. The checkpoint contains source only. |

The working copy can be previewed with `npm run dev -- --hostname 127.0.0.1 --port 3100`. Local credentials may connect to a real project. Use a separate disposable environment for testing writes.
