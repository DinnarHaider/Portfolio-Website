# Cinematic study refinement

Started from clean main at bb5e84d on the local branch feature/study-cinematic-refinement. No publication or deployment. The four destinations, archive, publishing and reading system stay intact.

## Before editing

Captured the original four lighting settings, four sections, phone view and window with Playwright and Chrome. Saved the previous WebGL desk and shelf renders alongside them under reviews/study/refine/before. The room had uniform orange fill, hard-edged chair cushions, repeating bindings and flat skyline shapes. The small lamp and paper highlights compete with the window. Blender is unavailable. All new geometry and surfaces will use Three.js and original local procedural assets.

## Pass one — light

Inspected four 1440 × 900 Chrome renders and compared with the originals. Local pools at the desk and chair, lower warm fill and a cooler ceiling separate the lamps from the sky. A small procedural reflection map adds window and lamp highlights to polished surfaces. A contact-shadow atlas seats desk objects on the leather and wood. The first rainy test looked too grey, so the horizon moved back toward slate blue. Slightly increased midnight fill for legibility.

## Pass two — materials and construction

Compared the new room, shelf and desk with the first lighting pass. Replaced the ribbed backrest with diamond quilting, added a woven throw, piping, brass tacks and a patterned cushion, and opened a left drawer. The new light caught the leather too strongly in the first comparison. Increased its roughness and softened the quilting. Desk additions include a folded corner, page edges, a pencil, an induction sketch and a glass inkwell. Removed the original framed lettering and drink from geometry, animation, typewriter copy, dependencies and controls. The new English print and dialog share a single text.

## Pass three — hills and weather

Inspected all four modes, the close window, desk and shelves. The outdoor view now has five ridges built as folded terrain grids with distance haze, wind-blown trees, layered cloud motion, varied buildings, moving reflections, stars and passing birds. The first window close-up exposed the bottom of a few buildings. Extended their foundations, lowered the skyline and softened the cloud tint.

The bookcase has sixteen individually titled volumes, two rows of movable books and four ribbons. A chess table sits just behind the plant on the left. The opening position is legal after 4…Nf6 and the white queen pawn can move one square. The cradle transfers motion between end balls with a decaying swing. Reviewed both in close-up to check alignment.

## Pass four — interactions and rendering

Compared live Chrome captures of the room, poem, shelf, window, board, cradle, destinations and four lighting modes with the earlier passes. The large marker outlines have given way to four points of light. A compass opens the secondary views on narrow screens, where the framing crops some objects. Tested the live camera at 1440 × 900 and in portrait. Reviewed the image fallback at 320, 390, 768, 1440 and 1920 pixels and both reader themes. Fixed the phone pause control’s proportions after the first review.

The initial live development sample averaged 29.8 browser frames per second at a 1,324-pixel canvas width on a 1,440-pixel viewport. Moved the distant sky and ridges behind foreground geometry in the opaque render order to take advantage of depth rejection. Removed per-pixel array allocations during wood and cloth generation. The new adaptive resolution uses recent frame times and a minimum ratio of 0.82 on the accelerated path. Shadow maps are cached between lighting and journal changes.

The initial phone review found that dismissing the reader could leave keyboard focus on the body. The dialog now closes before the DOM node is removed and restores the original control. Confirmed focus on the wall print and on the compass in separate browser checks. Added hanging indents for wrapped verse on phones. All ten browser tests passed, then both affected tests passed again with explicit focus assertions. Trial clicks on the four primary links also succeeded with JavaScript disabled at 390, 768 and 1440 pixels.

## Renderer comparison

A first local production run on battery returned 21.5 browser animation callbacks per second at a 0.82 ratio. To separate hardware conditions from scene cost, used the same Playwright and Three.js harness to compare the original room from bb5e84d, the refined room and an optimized version. Each row samples the rainy home camera for about 4.2 seconds after the initial draw on Mesa Intel ADL GT2. These are browser callback samples from the isolated renderer. They exclude Next.js and the overlay.

| Scene | Pixel ratio | Mean callbacks per second |
| --- | ---: | ---: |
| Original | 0.75 | 29.7 |
| Refined | 0.75 | 28.3 |
| Refined | 0.82 | 25.6 |
| Optimized | 0.75 | 30.0 |
| Optimized | 0.82 | 28.5 |

The final pass draws moving water beads in one instanced mesh, delays opaque wall and floor shading until the furnishings are drawn and reduces texture sampling on cloth and grain. Printed surfaces retain 8× anisotropic filtering where available. The main rainy view dropped from 416 to about 393 steady-state draw calls. These short local measurements vary with power, thermal conditions and shader cache state.

## Verification

| Check | Result |
| --- | --- |
| ESLint, strict TypeScript and Prettier | Passed |
| Vitest | 19 passed across content, camera, catalog and verse |
| Playwright | 10 passed in Chrome, including the axe scan, keyboard search, navigation, lesson progress, mobile layouts, no WebGL and context-loss retry. Rechecked both reader and shelf flows after the focus fix. |
| Production build | 14 static pages generated |
| Production HTTP | 200 for the study, About, Projects, Learn, Writing, search, search data, RSS, robots, sitemap and social image |
| Preview isolation | All three sample entry URLs returned 404 in production and the production search index was empty. |
| Images | Regenerated all 82 responsive renders. The local review includes original and refined screenshots, intermediate passes, close-ups and browser captures. |
| Source check | No remaining non-English lettering or drink-related UI, geometry or text found in the site. |

Mobile and tablet checks used Chrome viewport and touch emulation. Other browser engines and physical phones remain untested. Automated accessibility checks cover machine-testable rules. The installed React Three Fiber runtime still logs the Three.js clock deprecation in development. Deliberately losing a context can also warn during cleanup. The recovery test passed.

The local preview uses development fixtures. A visitor can open all four sections directly from the initial image before WebGL starts. Reduced motion, unavailable WebGL and software graphics default to stills. The poem, book information, time and scene close-ups remain available. Animated physics, globe rotation and the light switch require live rendering. The chess move and cradle illustrate fixed interactions.

## Final production sample

Local Chrome 159 on battery with Intel ADL GT2 graphics, no network throttling. At 1440 × 900 the room image reached largest contentful paint in 408 ms. Live WebGL reported ready at 15.55 seconds. After warmup the browser delivered 166 callbacks over 6.024 seconds, averaging 27.6 per second at a 0.82 pixel ratio. The median interval was 34.7 ms and the 95th percentile was 48.8 ms. At 390 × 844 with reduced motion, largest contentful paint measured 876 ms and no canvas loaded. Layout shift was zero in both samples. Cold shader initialization and the live frame rate on integrated graphics remain limitations.

The local review opens from reviews/study/refine/Review.html. Its companion Cinematic-Review.zip includes the screenshots, design notes and this log. These local review files are excluded from Git. No pushes, deployments or paid assets.

# Local performance audit

Started from d765f5d on perf/study-runtime. Both servers use the same source. Chrome 159 runs at 1440 × 900 on Mesa Intel ADL GT2. The audit records real renderer submissions, Chrome CPU profiles, long tasks, resource timing, JavaScript heap, RSS, context lifetimes, React commits and three cycles of the four lighting modes and all four sections. Raw traces are local under reviews/perf.

Baseline production showed a 15,427 ms long task in the first render and a 3,871 ms task during scene construction. Development showed 20,966 ms and 9,497 ms long tasks. The CPU profile concentrated in shader uniform discovery during the initial draw. The room kept submitting 393 calls and about 242,000 triangles per frame at rest. Opening About still produced 67 renders in a 2.24 second stationary sample. A light transition reached 784 calls. These measurements motivated moving startup off the page thread, caching shadows independently and suspending stable views.

## Page responsiveness and scheduling

Moved the room's existing Three.js scene to an OffscreenCanvas worker. The page owns navigation, the picture and object controls. The worker owns one context and a demand scheduler. The initial development pilot showed a longest page task of 180 ms while initialization continued in the worker. WebGL was still slow to start. The renderer probe initially attached too late to see its construction. The harness now holds the first worker message until instrumentation is ready.

The camera uses the same cubic easing and poses, integrated in the single worker animation loop. Removed the independent GSAP ticker and dependency. React Three Fiber remains in the inline diagram viewer. The compass contains the remembered graphics override. Auto adjusts pixel and shadow budgets from measured active frames. The room uses a slower ambient cadence when idle, stops at a settled section and suspends while hidden or reading.

## GPU and memory

Bound the moving page blocks and covers to instance buffers. Simplified tube and terrain subdivisions on constrained tiers, kept the outlines and materials, reduced the atlas size and kept high detail on printed spines. Reused pin projection buffers, cached stable light values and requested parallel shader compilation when available. In a preliminary development run the rainy frame fell from 393 draws and 242,258 triangles to 341 draws and 170,502 triangles. The About panel stayed still. Three repeated cycles used one renderer and one context. The still-image request count remained at one, down from 24 in the baseline development run.

## Verified performance changes

The full method and both production runs are in [PERFORMANCE.md](PERFORMANCE.md). Largest startup task fell from 20,966 to 201 ms in development and from 15,427 to 165–177 ms in production. Active render submissions measured 30.77 FPS in development and 23.41–31.86 FPS in production. Auto used a 967 px drawing buffer on this laptop. Neither sustained 30 FPS nor 60 FPS was demonstrated. Active renderer CPU rose. Development LCP regressed in the measured run. The picture and links remain available during the 18–20 second initialization.

Each build completed three cycles of the four lighting changes and destinations. One renderer, one WebGL context and stable page listener counts were recorded. About and the resting home scene submitted zero frames in the respective sample windows. The lesson reader also submitted zero room frames. No unbounded leak was confirmed. The development heap still showed modest growth across cycles.

Lint, typecheck, all 21 unit tests, all 11 browser tests, Prettier and a production build passed. Reviewed 320, 768 and 1920 px layouts in both themes. All 82 stills were regenerated to an isolated directory, both coordinate files matched and the existing artwork was retained. This work is local to perf/study-runtime. No push or deployment.

# Editorial interiors

Started from clean main at 4210983. Replaced panel-specific styling with a timed full-screen handoff. Only a home visit may start the room. The existing worker receives inactive state when the handoff ends. Direct routes bypass it.

Implemented a journal spread, project gallery, subject plates, chapter navigation and a literary masthead. The reader includes local saves, position, copyable code, focus, heading links and sepia. Added optional canonical URLs and a configurable subscription destination. No feed URL supplied.

## Review passes

Captured the four archives, case study, lesson, graph and essay at 1440 and 390 pixels in local Chrome. The first pass separated the textbook diagrams from the project gallery, added fine journal rules and texture, revised the project plates and masthead and reduced mobile reader clutter. The second inspection exposed a clipped function curve, a heavy mobile toolbar and weak separation between entries. Refined the diagrams, more compact toolbar, journal links, technical links and literary dates. Screenshots go under reviews/interiors.

## Verification

The final screenshot run captured eight routes at 320, 390, 768, 1440 and 1920 px in light and dark modes with no reported horizontal overflow. Open reviews/interiors/final/index.html for the local gallery. Screenshots are ignored by Git. The draft and preview workflows are documented in CONTENT_GUIDE.md.

The production build, lint, typecheck, formatting checks on changed source files and 22 unit tests passed. All 11 original browser tests and three additional browser scenarios passed in separate runs. Rechecked context loss and inactive drawing with a worker-side counter. A temporary 5,000+ word browser stress case verified the progress meter. The shorter sample essay lives in fixtures. Production search returned an empty array and direct requests for three preview entries returned 404. See PERFORMANCE.md for measured timing and memory limits. No push or public deployment.

## Study startup and active frame rate

On perf/study-shaders, shader preparation overlaps scene construction. Compatible surfaces share programs and static parts within moving assemblies use indexed batches. The live room keeps its existing lighting, meshes, material detail and graphics tiers. An experimental pre-rendered texture sheet was removed after testing.

Auto reached the live room in 9.95 seconds and averaged 33.59 FPS in the local production test. The earlier baseline was 20.40 seconds and 24.85 FPS. Fixed Balanced took 9.26 seconds and averaged 28.02 FPS. Sub-five-second startup and sustained 60 FPS remain open. See [performance measurements](PERFORMANCE.md) for conditions and limitations.

Lint, typecheck, formatting, 24 unit tests, 14 Playwright tests and the production build passed. Compared seven deterministic Balanced views against bd4239c, covering four lighting modes and the journal, typewriter and shelves. Average absolute channel differences were 0.06–0.13 on a 255-point scale. Checked light and dark layouts at 320, 768 and 1440 pixels. Regenerated 82 fallback images under reviews/speed/bake and verified that all hotspot coordinates matched. Retained the existing public encodings. Local comparison images are in reviews/speed/retained.png.

## Administration and social card

Started from 28ae237 on feature/admin-and-socials. The public library contains no published source files yet. Preserve trusted MDX separately from stored Markdown. Phase one adds private versioned work, live and timed snapshots, media metadata and rate limits. No hosted Supabase configuration is present.
Phase two separates public and administration layouts, adds server-only identity checks, TOTP challenges, recovery and database rate limits. Hosted authentication still needs verification.

Phase three adds a responsive workspace with data-backed counts, recent activity, quick actions and content lists. Saves use database versions and separate scheduled and live snapshots.
Phases four through six add editable journal sections, ordered profiles, project resources and a subject/course/chapter/lesson hierarchy. Shared editing includes draft autosave, publishing and restore controls.
Phases seven and eight add rich writing, Markdown, KaTeX, validated interactive lesson blocks, private file uploads, Substack metadata import and JSON restore planning. The integration still needs a configured Supabase project.

Phases nine through eleven connect published snapshots to the public interiors, metadata, feeds and search. The seal, flap and paper now move in the original desk group. Regenerated 82 fallback frames separately and updated the 15-object projection data. The card shares its content with the header and authenticated preview. Disposable PostgreSQL tests cover the migrations, role isolation, scheduled release, revision conflicts and restore rollback.

Phase twelve separates original photographs from the public WebP delivery route, reduces autosave reads to one record and adds permission, rate limit, URL, keyboard and route isolation tests. The full 16-test Playwright suite passed locally, including the public navigation, accessibility and WebGL recovery tests. npm audit initially reported four low-severity results from nested KaTeX versions. Aligned the Markdown renderers with the existing direct dependency. The subsequent production dependency audit reported zero known vulnerabilities.

Final local verification passed lint, TypeScript, 28 tests and a production build with disposable configuration. All four migrations applied in PGlite. A production browser run used that PostgreSQL database with local Auth, REST and object storage stand-ins. The owner could publish a project, compose an essay with equations, code and an interactive block, use a protected preview, create a learning hierarchy and schedule a lesson, edit settings, reorder profiles and restore nine records. The second account, stale save, signed-out original download, deletion of a referenced asset and post-logout data request were rejected. Verified private original bytes against the uploaded image. Public search, RSS, sitemap and project returned 200. The future lesson returned 404. The mobile overview fit 390 pixels. No fixture secret, owner ID or test password occurred in the 36 production client JavaScript files.

Screenshots are local under reviews/admin. The instrumented production Auto study sample on this machine took 11.84 seconds to become ready and averaged 24.22 active FPS. This remains short of the earlier five-second and 60 FPS goals. The dashboard launched no study worker.

No real Supabase stack or owner credentials were available. Verify hosted Auth, MFA, recovery email, Storage policies and the chosen Substack feed before real use. Feed synchronization is manual. JSON restore cannot recreate bucket objects. Complex MDX requires manual review. The disposable services were stopped and the ordinary preview restored on port 3100. No public deployment or remote Git changes.

## Hosted connection

Created a free Mumbai Supabase project, applied migrations 001–004 in one SQL Editor transaction and verified both private buckets and their limits. Automatic grants, public registration and anonymous sign-in are disabled. Verified one confirmed owner, successful login, empty library reads, public website and search responses, logout and denial of signed-out and direct anonymous data access. The local server uses ignored environment variables. No test content was published.

Added PKCE recovery support for the hosted default email template, retaining optional custom hash links. The local login redirect is explicitly allowed. TypeScript, lint and 29 tests passed, including a mocked verifier lifecycle. Actual email delivery and personal authenticator pairing remain unverified. Set production URLs before deploying.

## Dashboard content verification

The hosted project was checked read-only before and after testing. Its item, revision, media and public counts stayed at zero, both buckets remained private and direct anonymous database reads returned 401. No hosted content was created.

Used a separate production build on loopback, the four migrations in disposable PGlite and local Auth, REST and object storage substitutes. Exercised the dashboard through Chrome and its authenticated application API. Confirmed About editing, social profile changes and visibility, project sections and resources, draft previews, writing with Markdown and equations, quizzes, interactive components, hierarchy and lesson order, scheduled release, search and feeds, file privacy and replacement, settings, JSON backup and restore, stale writes, interrupted autosave recovery, trash and mobile layouts.

Found that restoring a revision changed the saved draft while leaving Tiptap on the previous text. Remount the writer only on an explicit restore to reset the document and undo history. Verified two consecutive restores, subsequent edits, autosave, page reload and preservation of the replaced revision. Added automated import checks with a sample RSS response and temporary Markdown and MDX files. The production build, TypeScript, lint on changed files and 31 tests passed. Actual Substack synchronization and hosted writes were outside this isolated check.

## Four-phase predeployment review

1. Reduced redundant WebGL work, started portrait loading alongside the engine, regenerated 82 stills, and indexed released records once per search or sitemap request. Split editor and utility bundles from the overview. See PERFORMANCE.md for measured gains and open targets.
2. Applied public and private response policies, enforced byte limits during request reads and parallelized workspace reads. Added workspace retry, offline draft feedback and reusable media filters. No hosted records or authentication settings were changed.
3. Improved search recovery, keyboard handling, focus and small-screen filters. Checked both themes at 320, 768 and 1920 pixels and reviewed the interior screenshot set. The isolated fixture suite passed all 17 Chrome tests, including accessibility, keyboard navigation, history, responsive layouts, WebGL fallback and context recovery.
4. Added website metadata, absolute social and feed URLs, a health endpoint, redacted server error events, a configuration preflight, read-only production checks and a GitHub Actions workflow. The workflow has no deploy step.

Lint, TypeScript, 35 unit tests, production dependency audit and the production build passed locally. A disposable HTTPS origin and disabled Supabase credentials were used for release checks. Chrome 159, Firefox 162 and WebKit 27.2 passed production navigation and layout smoke checks. Sample URLs returned 404 and the empty index stayed clean. The CI workflow itself has not run on GitHub.

Deployment still requires the actual origin, hosting variables, uptime alerts and verification of production redirects. Use disposable hosted data to check owner access, recovery email, optional MFA, uploads, scheduling and restore. Confirm the public content before launch. No push or deployment was performed.

## Phase 5 — Homepage refinement

Replaced the window, exterior and rain with a solid gallery wall, a brass-lit blue edition of Kipling’s *If—* and engraved hills. The print opens the complete reading view. The side frame holds a botanical sketch. The drapery, walnut ledge, desk props, lamps and all four lighting palettes remain. The clock keeps time, the chessboard stays in place and the cradle swings gently without requiring interaction.

The room has eleven projected targets. The compass offers the poem and shelves, with graphics quality under Advanced settings. Removed fullscreen and limited the exploration hint to the first visit when local storage is available. Widened the desktop fallback framing to keep the title clear of navigation. Regenerated all 58 current images and removed the 24 unused close-ups. No interior page or dashboard was edited.

Lint, type checking, 35 unit tests, 17 Playwright tests and the production build passed. Checked both themes at 320, 768, 1440, 1920 and 2520 CSS pixels. Checked all four fallback palettes and exercised the live poem, envelope and shelves in Chrome with no browser errors. Screenshots are local in reviews/phase5. Mobile sizes were emulated.

## Paper interiors, study atmosphere and mobile composition

Kept personal content and admin pages unchanged. The reading routes now use a locally generated laid-paper texture, ink colors and line engravings. About opens as a bound spread with a linked contents list when no biography is published. Projects retains its technical drawings, Learn its subject and chapter navigation, and Writing its literary masthead. Rebuild the texture with `node scripts/paper.mjs`.

Adjusted the four lighting settings, lamp spill, material wear and gilding on the framed poem. The dust drifts independently and the curtain cloth moves around the rod and tiebacks. The phone view moves closer to the desk, with more room for touch targets and additional image height to handle tall screens. All 58 stills and their coordinates were regenerated. The initial evening assets fell from 459,572 to 294,052 bytes for wide screens, 314,812 to 204,470 for tablets and 277,978 to 196,114 for phones.

The worker now loads prefiltered reflections alongside the engine. The 720 ms section handoff replaces the previous 1,100 ms animation. The live renderer backs off after nine quiet seconds and adjusts sooner under heavy load. Direct interior loads requested no room assets or workers. The production interior probe measured 173,921 bytes of JavaScript, down from 177,559.

Local production checks used disposable settings and no live credentials. Chrome, Firefox and WebKit passed the launch checks. Checked the interior layouts at 320, 390, 768, 1440 and 1920 CSS pixels, plus the room at 2520. Verified focus mode and 200% page zoom, including Search and the essay reader. The first instrumented Auto run in Chrome on Intel ADL GT2 reached the live desktop at 3.77 s and the 390 × 844 viewport at 2.95 s. These were local tests with a laptop GPU. They do not establish real handset or network performance.

Two additional visits per version and size in alternating order measured desktop live readiness at 6.08 and 4.65 s before, 4.40 and 4.09 s after. At phone size the timings overlapped, with 2.64 and 2.27 s before, 2.57 and 2.69 s after. The smaller phone image and shorter handoff are verifiable savings, while a consistent mobile GPU startup improvement remains unproven. Lint, TypeScript, the production build, 40 unit tests and 17 Playwright tests passed locally.

## Phases 7–12 on feature/study-finishing

Started at 49d9de0. Kept all room objects, four destinations, public content and profile settings intact. No publishing or deployment.

- 7. Added first-visit labels for touch, object-specific feedback, larger targets, keyboard return focus and shelf selection restoration.
- 8. Refined chapter openings, running titles, page counts, paper code samples, equations and expandable notes. Kept endnotes, print and reader preferences.
- 9. Refined page edges, worn corners, desk contact shadows, framing, glass and metal reflections. Regenerated all 58 room stills and updated projected targets.
- 10. Adjusted mobile idle scheduling and landscape controls, asset caching, offline messages, production error logging and screenshot comparisons.
- 11. Added optional original room tone, ticking, page, typewriter and switch effects through the compass. Sound is off by default.
- 12. Added ranked search with typo tolerance, related reading across collections and paper sharing cards. Secondary collections skip the remote feed during recommendations.

Verified with the local preview fixtures and a separate production build with the database, feed and preview disabled. Lint, TypeScript, 42 unit tests, 20 browser tests and the production build passed. Production checks passed in Chromium, Firefox and WebKit. The 26 image comparisons passed. Reviewed portrait, short landscape, tablet and wide views in both themes. The interior review covered eight routes at five widths in two themes. Checked 200% zoom, focus, print, preference storage, history, disabled WebGL and context loss. The production navigation probe recorded zero study assets on direct Projects entry. Tested a failed document request, recovery on reconnect and a synthetic script error in local production logs.

Mobile checks used desktop browser emulation. Physical Android performance and battery use remain unverified. Reporting uses host logs only. No external monitoring service, real account data or deployed environment was used.

A 320px review exposed a hotspot drawing over the expanded compass. Raised the controls above the pins and verified the framed poem opens from the expanded menu in the production screenshot check. The live desktop GPU run completed without browser errors. In a 390 × 844 touch simulation with a desktop Intel GPU, the still appeared at about 1.1 seconds and the live room became ready at 7.9 seconds. The eight-second interaction sample averaged 46 fps. These timings describe a single local run.

## Phase 12 design freeze and maintenance

Kept the existing room, artwork, styles, content, profile, lighting, animation settings and four destinations. Changes on feature/phase12-hardening cover public search, navigation, reader controls and recovery. No remote publication.

- Archive search waits for a query and requests just the selected section's text. Local filtering remains available during network failures. Retry preserves the query and returns focus to the field. Search handles bad responses and timeouts. Archive numbering and lesson counts are calculated once per list. Arrow-key navigation reuses ranked results.
- Direct reading and generated cards resolve local entries independently of the optional external feed. External feed entries remain on the archive and in global search. Strict feed checks on archive builds are unchanged.
- The skip link targets a focusable main region. Menus close when keyboard focus leaves. Search shortcuts respect open dialogs and modified link clicks preserve browser behavior. Escape dismisses one reader layer at a time. Reader scroll work is batched, and unrelated changes in another tab leave the current reading position alone.
- A stalled 3D worker offers the existing Retry 3D control after 45 seconds of visible startup. Hidden tabs and modal dialogs pause the check. The still room stays usable. No changes to renderer quality or assets.

Local checks used an isolated preview and a production build with the database, external feed and preview disabled. On 15 fixtures, gzipped JSON fell from 4,311 bytes for the full search index to 1,095 for Projects, 799 for Learn and 2,171 for Writing. These are measured sample payloads and will vary with published content. Direct Projects loaded zero room assets. The listener count stayed at 349 over three navigation cycles.

All 26 production comparisons passed with unchanged Phase 12 baselines. Of 80 preview captures, 78 matched byte for byte. The remaining two had minor glyph rasterization differences in the Learn lesson counts at 1440px in both themes. Dimensions, wording and composition matched. Production route checks passed in Chromium, Firefox and WebKit. Verified 200% zoom, offline retry and local reporting. Physical phones, assistive hardware, live data and hosted environments were outside this local check.

Final checks passed lint, type generation and TypeScript, 42 unit tests, 25 Playwright tests and a production build. Browser coverage included nine automated accessibility scans, keyboard navigation, nested Escape handling, history, print, malformed search data, full-text retry, a stalled worker and context loss. A separate browser check denied storage, clipboard and sharing access and verified that reading and navigation remained usable.

## Production handover · study-phase12-rc1

Prepared locally on release/production-handover from 1eb2980. The owner requested Vercel preparation only. No push, hosting project, public release, DNS change or live database operation. Phase 12 visuals, content, profile and application behavior remain intact.

Added the Vercel build configuration and upload exclusions, a guarded release command, origin and preview checks, deployment probes and [owner handover](HANDOVER.md). The local release used an isolated source copy with an example origin, no local environment file, no production credentials and no public entries. A clean npm ci installed the locked dependencies under Node 24.24.0 and npm 11.21.3. Production dependency audit reported zero vulnerabilities. The installer reported a development-only ESLint 9 deprecation warning.

Lint, type checking, 49 unit tests, 25 Playwright tests and the release build passed. Verified public routes, private redirect, locked administration in file mode, social image, RSS, sitemap, robots, search and health. The three fixture detail URLs returned 404. The 22 production application traces contained zero fixture or environment-file references. Chromium, Firefox, WebKit and all 26 unchanged visual baselines passed.

Separately rehearsed managed publishing with generated local credentials, in-memory PostgreSQL via PGlite, all four migrations and disposable Auth, storage and REST substitutes. Covered owner login, another user rejected, logout, autosave retry, private preview, publication, stale saves, scheduled release, private draft isolation, unpublishing, search and feeds, media visibility and originals, revision recovery, JSON restore and mobile editor layouts. One older About test timed out on its exact label selector. The role-based check then confirmed the same edits and publication. Only disposable records were used.

Outstanding after approval for hosting are the actual domain and redirects, hosted Auth and recovery email, MFA, live storage and backup policies, monitoring and physical-device checks. Source checkpoints contain no database or media backup.
