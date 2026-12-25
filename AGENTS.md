<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Repository conventions

- Use the existing Git identity and preserve unrelated work. Keep commits scoped. Wait for explicit permission before pushing, publishing or deploying.
- Keep exactly four primary destinations. Use site.ts for profile defaults. Only the name and Substack profile have been confirmed. Never invent personal history or projects.
- Keep trusted source content under content and examples under fixtures. Default new files to drafts. Never ship preview data by default.
- Use strict TypeScript, server components for content and small client components for controls. Format source with Prettier. Preserve the lockfile.
- Keep navigation usable with motion disabled. Regenerate all art sizes after editing the renderer. Check 320px, tablet and wide desktop screenshots in both themes.
- Run lint, typecheck, unit tests, Playwright and a production build. Update PROGRESS.md with verified results and known limitations.

## Editorial interiors

- Keep the Digital Study on the home route. Direct interior loads must make no study image or worker requests. Keep the canvas suspended after entry and preserve reduced motion.
- Preserve four independent treatments. About uses a spread, Projects uses a technical gallery, Learn uses subjects and chapters, and Writing uses a literary masthead. Detail routes must work without opening the room.
- Keep reader state local. Test focus, storage, history, print, zoom and mobile overflow when modifying navigation or typography.
- Run `node scripts/review-interiors.mjs final` against a development preview for desktop and mobile screenshots. Use `node scripts/interiors.mjs http://127.0.0.1:3131` against a locally running production build for a navigation comparison. Both scripts use local Chrome.

## Administration

- Keep the public shell in the (site) route group. Admin and preview routes must never initialize the study. Keep editor packages behind the protected dashboard boundary.
- Require a verified owner session on every administrative data path. Keep all privileged keys in server-only modules. No developer login or testing bypass in application code.
- Only repository-trusted files enter the MDX evaluator. Use Stored and the validated component registry for database documents. Keep hidden and scheduled fields out of the public snapshot.
- Keep migrations additive, test against disposable data and check stale revisions, restoration, storage access and publishing before changing the workflow. Never use live data for tests. Read SECURITY.md and SUPABASE_SETUP.md.
