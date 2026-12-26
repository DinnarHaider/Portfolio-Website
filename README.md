# Portfolio-Website

Start with the [owner handover](HANDOVER.md) for release settings, publishing, backup and recovery.

## Administration and contact

Open /admin for the owner workspace. See [the user guide](ADMIN_GUIDE.md), [Supabase setup](SUPABASE_SETUP.md) and [security model](SECURITY.md). Without configuration the workspace stays locked and the existing file library works. With Supabase configured, database publications are resolved on requests, including new detail slugs, search, RSS and sitemap. Open the sealed envelope or the header mail icon for the same calling card. The public site still has four destinations.

Dinnar Haider’s personal website. The four destinations are About, Projects, Learn and Writing. The Digital Study opens in the evening in a fictional, Pakistan-inspired study. All profile fields beyond the name and Substack link are optional.

## Run locally

Use Node.js 24 LTS and npm 10.5.1 or newer. Run commands from the directory containing this README and package.json.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3100
```

Open [the local preview](http://127.0.0.1:3100). Development includes visibly marked examples by default. No API keys or accounts are required. Copy .env.example to .env.local only for overrides. Restart after changing settings.

## Architecture

- Next.js App Router serves server-rendered content, section and entry routes and a generated search index. The RSS, sitemap and social card handlers run on the server.
- src/config/site.ts holds profile and presentation defaults. src/lib validates trusted Markdown and MDX with Zod, reads published entries and merges optional publication metadata.
- src/components/study owns the persistent Three.js room. A worker renders into OffscreenCanvas, animates the perspective camera and manages the journal and typewriter. React Three Fiber and Drei power the inline lesson viewer. The compass menu offers Auto, High, Balanced and Low graphics. Motion handles short route entrances. Tailwind and scoped CSS set the interface and reading styles.
- content holds the permanent archive and draft templates. fixtures is for development. The reading system in src/components/content maps MDX tags to server components and small interactive islands.
- The magnifier or Ctrl/Cmd+K opens search. Use the arrow keys and Enter to follow a result. Escape exits search or focus mode. Use the linked objects or the header to enter sections. The lower-left time control changes the room lighting. Play and pause control the live scene. The sun or moon on the inside pages switches reading themes.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run e2e
npm run build
npm start -- -H 127.0.0.1 -p 3101
```

Playwright expects local Chrome and development fixtures. It starts a dedicated fixture server on port 3197 with managed credentials disabled. Run it from a checkout without another active Next development server. Alternatively install Playwright Chromium with `npx playwright install chromium` and set `PW_CHANNEL=chromium`. The tests check sample slugs, so keep fixtures available in development. Use a fresh browser profile to check motion defaults.

Run `npx lighthouse http://127.0.0.1:3101/ --chrome-flags="--headless=new"` against the production server. Record the browser, hardware, motion setting and throttling with any scores. Lighthouse is a lab measurement. Field data is needed for real visitor Core Web Vitals.

## Guides

- [Content and drafts](CONTENT_GUIDE.md)
- [Visual direction and assets](DESIGN.md)
- [Room rendering and fallback images](3D_GUIDE.md)
- [Performance measurements and profiling instructions](PERFORMANCE.md)
- [Production and rollback](DEPLOYMENT.md)
- [Verification record](PROGRESS.md)
