# Production handoff

## Managed publishing

Follow [Supabase setup](SUPABASE_SETUP.md) before building with the integration. Use separate local, preview and production projects. Configure the private server variables in the hosting dashboard and use the exact HTTPS origin for ADMIN_ORIGIN. Set PREVIEW_CONTENT=false. Verify login, MFA, redirects, server authorization, private storage and backup recovery against a disposable deployment before using real data.

Use the Node.js Next.js runtime. The study and public file fallback require no Supabase configuration. In managed mode public reads use fresh released snapshots, writes invalidate the page tree and publication time is resolved on request in PostgreSQL. No cron job or deployment is needed to publish. Keep authenticated responses, previews and files out of shared caches. Do not statically export this application. Respect the 4 MB application upload limit. For large libraries use native database and object backups.

The repository is ready for a Next.js server. It has no public deployment configured by this work. Keep local work private until the owner explicitly approves publishing.

## Preflight

1. Run the commands in README.md. Run `npm run build:release` with the environment already supplied and PREVIEW_CONTENT=false. Inspect /search.json and confirm that sample URLs return 404 on the production server.
2. Confirm biography, image rights, links and publication flags. Keep secrets, private documents and unpublished media out of public/. Do not put secrets in the client-readable site configuration.
3. Set SITE_URL to the full HTTPS origin without a path. This enables canonical links, absolute social image URLs and the robots sitemap reference. Without it, sitemap and RSS use the incoming origin. Set SUBSTACK_FEED only for a verified public RSS feed. The site needs no analytics, database or account credentials.

## Vercel

After approval, use the [Next.js integration](https://vercel.com/docs/frameworks/full-stack/nextjs). Import the authorized repository and choose the folder containing package.json as root. Keep the Next.js framework preset and default output. Use a compatible Node.js 24 runtime, `npm ci` and `npm run build:release` as specified in vercel.json. Server routes require the standard Next.js runtime.

Set [environment variables](https://vercel.com/docs/environment-variables) for the intended environment before building. Keep PREVIEW_CONTENT false for public previews and production. Check a private preview with direct page loads, RSS, search and a WebGL-disabled browser. Review which Git branches trigger automatic deployments before connecting Git.

To [add a domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain), open the project domain settings, add the domain and apply the exact DNS records Vercel displays at the DNS provider. Preserve unrelated mail and verification records. Verify HTTPS, choose a primary hostname and set SITE_URL to match. Rebuild after changing variables.

## Updates and recovery

Repository content and legacy feed changes require a build. Review the new output before promoting it. Record the last healthy deployment. If an update fails, follow [Vercel rollback](https://vercel.com/docs/instant-rollback) to restore a working deployment and verify the production hostname. Correct the repository in a new commit before promoting again. A rollback of the deployment does not repair the source.

## Release checks and monitoring

Run `node scripts/preflight.mjs` in the build environment after injecting the deployment variables. It checks HTTPS origins, preview flags and the presence of a consistent set of managed credentials without printing values. It does not verify that credentials work. Set SITE_URL and ADMIN_ORIGIN to the public origin for this single-host setup. Build with `npm run build:release`. Run `npm run check:release -- "$SITE_URL"` for the approved public origin from a shell with SITE_URL exported. The workflow in .github/workflows/checks.yml runs checks on pull requests or manual dispatch and has no deployment step.

For local verification, start a production server on loopback and run `node scripts/check-launch.mjs http://127.0.0.1:3131` with the same SITE_URL as the build. Install Chrome and Playwright Firefox and WebKit first. Set EMPTY_LIBRARY=true only for a disposable build with no publications. CAPTURE=1 saves screenshots under reviews/launch. The script checks public metadata, the private login response, health, navigation, search and history. It never signs in or modifies content. Run it against the approved preview and the final origin, then check the authenticated workflows in SUPABASE_SETUP.md on disposable data.

After deployment, configure an HTTPS uptime check on /api/health every minute. Expect HTTP 200 and a JSON status of ok. This checks the Next process only. Monitor /search.json separately for HTTP 200 and valid JSON to cover published data. Route repeated failures to the owner. Inspect hosting logs for request_error events by route template, method and error digest. The instrumentation excludes request bodies, headers, paths and query strings. Review provider log retention separately. If checks fail following a release, restore the last healthy deployment and repeat both probes. Never restore production data automatically during rollback.

## Study checks

Run `node scripts/visual-check.mjs` against a local production build on port 3131 with an empty library and preview disabled. Inspect the full captures in `reviews/visual`. After an intentional design change, run the same command with `--update` and review the thumbnails in `tests/visual` before committing.

Visiting the production homepage registers a network-first worker for public document requests. It returns a retry page when the network is unavailable. It stores no documents. Keep private routes outside the worker's request handler.

Look for `study.client.failed` in hosting logs. Browser reports carry only a fixed error category and omit cookies and referrers. The server records at most one per category per minute per process. These logs indicate problems without measuring exact counts. External alerts require separate hosting configuration.
