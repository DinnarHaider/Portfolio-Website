# Production handoff

The repository is ready for a Next.js server. It has no public deployment configured by this work. Keep local work private until the owner explicitly approves publishing.

## Preflight

1. Run the commands in README.md. Check npm run build with PREVIEW_CONTENT unset or false. Inspect /search.json and confirm that sample URLs return 404 on the production server.
2. Confirm biography, image rights, links and publication flags. Keep secrets, private documents and unpublished media out of public/. Do not put secrets in the client-readable site configuration.
3. Set SITE_URL to the full HTTPS origin without a path. This enables canonical links, absolute social image URLs and the robots sitemap reference. Without it, sitemap and RSS use the incoming origin. Set SUBSTACK_FEED only for a verified public RSS feed. The site needs no analytics, database or account credentials.

## Vercel

After approval, use the [Next.js integration](https://vercel.com/docs/frameworks/full-stack/nextjs). Import the authorized repository and choose the folder containing package.json as root. Keep the Next.js framework preset and default output. Use a compatible Node.js 24 runtime, npm ci and npm run build. Server routes require the standard Next.js runtime.

Set [environment variables](https://vercel.com/docs/environment-variables) for the intended environment before building. Keep PREVIEW_CONTENT false for public previews and production. Check a private preview with direct page loads, RSS, search and a WebGL-disabled browser. Review which Git branches trigger automatic deployments before connecting Git.

To [add a domain](https://vercel.com/docs/domains/working-with-domains/add-a-domain), open the project domain settings, add the domain and apply the exact DNS records Vercel displays at the DNS provider. Preserve unrelated mail and verification records. Verify HTTPS, choose a primary hostname and set SITE_URL to match. Rebuild after changing variables.

## Updates and recovery

Content and feed changes require a build. Review the new output before promoting it. Record the last healthy deployment. If an update fails, follow [Vercel rollback](https://vercel.com/docs/instant-rollback) to restore a working deployment and verify the production hostname. Correct the repository in a new commit before promoting again. A rollback of the deployment does not repair the source.
