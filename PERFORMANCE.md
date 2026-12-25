# The Digital Study performance audit

Measured on 24 December 2026 against local baseline `d765f5d` and optimized runtime `a8d0db7`. The largest improvement is that navigation stays on the page thread while the room initializes. The still picture and links appear first. The live room can still take many seconds to start on this laptop.

The tables show both optimized production runs. Another Chrome session was finishing responsive screenshots during the start of run 1. Run 2 repeated the workload in isolation. Both show much less page blocking and idle activity. Active frame rates varied, so these samples do not establish a sustained 30 or 60 FPS.

## Why the page froze

1. **The first draw blocked the browser.** Before optimization, Chrome recorded consecutive production tasks of 3,871 and 15,427 ms during scene setup and first rendering. Development had 9,497 and 20,966 ms tasks. Chrome CPU samples concentrated in Three.js shader program first use, including uniform discovery. Procedural canvas painting, mesh construction and batching also ran on the page thread. These delays existed in the production build as well as the development server.
2. **The room kept redrawing after movement ended.** It submitted 393 draws and 242,258 triangles for a typical rainy frame. Both light shadows could be drawn again during a lighting change, with peaks of 784 draws. About kept rendering behind stationary text. React recorded zero idle commits in both baseline runs, so repeated React updates do not explain this work.
3. **The fallback fetched images while hidden.** Repeated visits and lighting changes produced 23 or 24 study image entries despite a working live canvas. The original WebGL support check also created and deliberately lost a temporary context.

## What changed

- A dedicated module worker owns the transferred canvas and loads Three.js after the capability check. The page keeps its existing navigation and accessible hotspots. The study reuses one renderer across routes. React Three Fiber and Drei remain dynamically loaded for the separate lesson diagram. The GSAP dependency and its separate timeline have been removed. The room scheduler uses the existing cubic camera motion and poses.
- The scheduler requests frames for camera movement, input, lighting and object interactions. It stops on settled sections, reader pages, the poem, search and hidden tabs. In Auto, ambient animation slows first, then pauses after 15 quiet seconds on the home view, with a minute refresh for the clock. Explicit High keeps ambient motion. Camera pointers and book projections reuse buffers and update only as needed.
- Movable book covers and page blocks share instanced draws. Small static boxes can join the existing material batches. The renderer retains geometry and material caches, standard frustum culling, contact shadows and the environment probe. Lower tiers use fewer subdivisions, smaller generated textures and fewer bump and reflection calculations. The light mix is cached. Sun and lamp shadow maps update separately. The worker requests parallel shader compilation where supported.
- The graphics choice lives in **Explore details → Graphics**. Auto evaluates groups of 24 active frame intervals and adjusts pixel and shadow budgets with a cooldown. It keeps the original startup mesh tier to avoid rebuilding the scene. Explicit High selects the full detail meshes and materials. Manual changes persist and recreate the worker once. See [the renderer guide](3D_GUIDE.md) for exact budgets and fallback behavior.
- The picture stays in place during loading. Once covered it stops requesting new images for every state change. Unsupported graphics, reduced motion, data saver and severe performance constraints can all use stills. The worker releases resources on shutdown and has a termination timeout for a stalled driver. Input observers, event handlers and outstanding frame requests are removed on unmount.

Most room textures are generated locally. Reducing their pixel counts directly reduces allocation. Adding a compressed asset pipeline, multi-pass post-processing or distance-dependent model swaps would add work or change the art without evidence of a benefit here. The existing baked contact shadows complement responsive direct lights.

## Throughput and startup

| Metric | Dev before | Dev after | Prod before | Prod after 1 | Prod after 2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Active scene FPS | 18.12 | 30.77 | 26.64 | 31.86 | 23.41 |
| Frame interval, median / p95 (ms) | 53.5 / 72.3 | 32.1 / 45.4 | 33.4 / 63.0 | 32.0 / 45.6 | 42.6 / 62.0 |
| Draw calls per frame | 393 | 341 | 393 | 341 | 341 |
| Triangles per frame | 242,258 | 170,502 | 242,258 | 170,502 | 170,502 |
| Active buffer width (px) | 1,180 | 967 | 1,180 | 967 | 967 |
| Peak lighting change draws | 784 | 587 | 784 | 587 | 587 |
| Renderer RSS at load (MiB) | 599.0 | 510.2 | 507.0 | 485.5 | 478.6 |
| Estimated 2D textures at load (MiB) | 100.8 | 67.2 | 100.8 | 67.2 | 72.4 |
| Largest contentful paint (s) | 1.22 | 1.92 | 1.53 | 1.39 | 0.94 |
| Live room ready (s) | 33.01 | 18.19 | 22.06 | 18.49 | 20.07 |
| Page scripts (KiB encoded) | 1,553.2 | 830.8 | 460.1 | 169.0 | 169.0 |
| Worker scripts incl. bootstrap (KiB encoded) | 0.0 | 512.1 | 0.0 | 218.8 | 218.8 |
| Total JS (KiB encoded) | 1,553.2 | 1,342.9 | 460.1 | 387.8 | 387.8 |
| Total JS (KiB decoded) | 7,793.3 | 6,670.9 | 1,584.3 | 1,351.4 | 1,351.4 |
| Startup blocking over 50 ms (ms) | 30,862 | 312 | 19,931 | 127 | 164 |
| Longest startup task (ms) | 20,966 | 201 | 15,427 | 177 | 165 |
| Subsequent workload duration (s) | 66.98 | 52.15 | 48.63 | 46.30 | 46.68 |
| Subsequent page long tasks | 268 | 22 | 44 | 1 | 1 |
| Longest subsequent task (ms) | 355 | 112 | 235 | 70 | 74 |
| Subsequent blocking over 50 ms (ms) | 9,165 | 603 | 2,017 | 20 | 24 |

## CPU, idle work and React

| Metric | Dev before | Dev after | Prod before | Prod after 1 | Prod after 2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Active page task time (%) | 85.1 | 27.2 | 61.5 | 25.6 | 27.9 |
| Active renderer CPU (%) | 98.9 | 132.1 | 77.3 | 127.2 | 137.2 |
| Active GPU process CPU (%) | 83.4 | 108.8 | 63.6 | 107.0 | 108.6 |
| GPU timer median (ms) / samples | — | 9.94 / 40 | — | 9.42 / 40 | 15.09 / 40 |
| Early idle FPS | 19.24 | 8.57 | 20.50 | 8.53 | 8.53 |
| Early idle page task time (%) | 81.8 | 5.6 | 53.6 | 1.2 | 0.5 |
| Early idle renderer CPU (%) | 97.2 | 39.5 | 70.7 | 29.5 | 35.4 |
| Settled About frames in ~2.2 s | 49 | 0 | 67 | 0 | 0 |
| Settled About renderer CPU (%) | 56.1 | 0.9 | 37.5 | 0.4 | 0.4 |
| At rest after 15 s, frames in ~2.3 s | — | 0 | — | 0 | 0 |
| React commits through load sample | 19 | 11 | 13 | 6 | 6 |
| React commits active / early idle | 1 / 0 | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 |

## Median interval during changes (ms)

| Metric | Dev before | Dev after | Prod before | Prod after 1 | Prod after 2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Morning | 64.4 | 34.2 | 34.6 | 33.0 | 47.0 |
| Golden hour | 56.6 | 32.7 | 35.7 | 34.0 | 42.7 |
| Midnight | 53.4 | 34.9 | 36.9 | 33.6 | 39.8 |
| Rainy evening | 68.2 | 31.8 | 35.1 | 32.1 | 36.3 |
| About | 63.1 | 34.5 | 35.4 | 36.0 | 36.8 |
| Projects | 47.0 | 31.8 | 33.7 | 28.8 | 25.3 |
| Learn | 48.7 | 28.5 | 33.3 | 24.8 | 23.5 |
| Writing | 43.6 | 29.2 | 34.7 | 22.2 | 26.4 |
| Return to room | 42.6 | 31.9 | 33.3 | 29.3 | 31.6 |

## Memory and resource lifetime

| Metric | Dev before | Dev after | Prod before | Prod after 1 | Prod after 2 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Heap before cycles (MiB) | 19.90 | 18.36 | 14.04 | 13.74 | 13.73 |
| Heap after cycle 1 (MiB) | 22.18 | 20.29 | 15.19 | 14.40 | 14.38 |
| Heap after cycle 2 (MiB) | 22.86 | 20.56 | 15.47 | 14.64 | 14.28 |
| Heap after cycle 3 (MiB) | 23.07 | 21.17 | 15.52 | 14.35 | 14.73 |
| Of which worker, final (MiB) | 0.00 | 9.45 | 0.00 | 8.65 | 9.03 |
| RSS after cycle 3 (MiB) | 508.4 | 485.2 | 481.7 | 460.9 | 456.3 |
| Page event listeners, cycles 1 / 2 / 3 | 742 / 742 / 742 | 720 / 720 / 720 | 421 / 421 / 421 | 404 / 404 / 404 | 404 / 404 / 404 |
| Geometries, cycles 1 / 2 / 3 | 125 / 125 / 125 | 120 / 120 / 126 | 119 / 125 / 125 | 120 / 120 / 126 | 120 / 120 / 126 |
| Textures, cycles 1 / 2 / 3 | 68 / 68 / 68 | 68 / 68 / 68 | 68 / 68 / 68 | 68 / 68 / 68 | 68 / 68 / 68 |
| Programs, cycles 1 / 2 / 3 | 56 / 56 / 56 | 46 / 46 / 46 | 56 / 56 / 56 | 46 / 46 / 46 | 46 / 46 / 46 |
| Contexts created / lost / renderers | 2 / 1 / 1 | 1 / 0 / 1 | 2 / 1 / 1 | 1 / 0 / 1 | 1 / 0 / 1 |
| Study image resource entries | 24 | 1 | 23 | 1 | 1 |

Each cycle changes Morning, Golden hour, Midnight and Rainy evening, then visits About, Projects, Learn, Writing and home. The first cycle gives each state time to settle. The next two exercise interrupted transitions. The subsequent workload in the first table covers the end of the load snapshot through cycle 3, including forced collections.

No unbounded leak was confirmed in this test. The page retained a single renderer and stable listener, program and texture counts after warmup. The six additional geometries are consistent with the six initially hidden wing meshes in `outside.ts` appearing during a timed flight. The same six-object step occurred in baseline production. The measurement did not attribute individual geometry identities. Development heap still grew by 0.88 MiB between the first and third optimized cycles. Longer sessions could reveal slower growth. No recurring GSAP timeline remains.

## Verification and limitations

- Lint, TypeScript, 21 unit tests, 11 Playwright tests and the production build passed. The suite includes keyboard and touch navigation, an automated accessibility audit, reduced motion, saved graphics settings, disabled WebGL, canvas reuse and recovery after deliberate WebGL context loss. The development lesson reader submitted zero room frames in a 2.23 second sample.
- Reviewed both themes at 320, 768 and 1920 px. Regenerated 82 full-detail images outside the source tree. All image dimensions and both sets of projected coordinates matched. The largest image-wide mean absolute difference across decoded channels was 0.97 on a 0–255 scale. The source images remain unchanged. Lower automatic settings soften fine textures and edges.
- The page was more responsive under load, but live initialization still took 18–20 seconds. Development LCP increased in this sample. The worker moved work away from navigation and total active renderer CPU increased. Idle work fell substantially. Users who favor battery life can pause live effects. Manual quality changes incur a new initialization.
- Neither sustained 30 FPS nor 60 FPS was established. Several transition intervals exceeded 100 ms, especially on the return to the room. Battery power, driver caches, background work and the adaptive rendering budget can affect results. These are local Chrome observations with real integrated graphics. Other browser engines, physical phones and discrete GPUs were not benchmarked. Viewports and touch were emulated.

## Additional interaction checks

In a separate production session starting in Low, scripted clicks navigated to About, Projects and back to the room while the live-ready flag was still false. The measured times from dispatch to finding the expected URL and section or home control were 130.5, 55.1 and 65.0 ms. The same canvas remained mounted through all three clicks. These timings include Playwright checks and describe route availability, independent of camera animation completion.

Low, Balanced and High were activated in turn. Each reached the requested tier with one worker and one canvas. In separate ~4.5 second pointer samples, worker animation callbacks averaged 33.89, 23.30 and 20.64 per second respectively. These manual checks count callbacks, so they are separate from the renderer FPS measurements above. No page errors occurred. In Low, 1.3 second samples of WebGL drawElements calls counted 1,921 while awake, zero during a synthetic hidden-document event, 1,922 when visible again and zero with search open. This exercised the visibility handler without physically minimizing the browser.

## Reproducing the measurements

Use the same machine, graphics driver, power state and browser for each revision. Start the local servers in separate terminals. Use the default development fixtures so the lesson route exists. For the baseline, run a copy of the current audit script with the baseline app.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3100
npm run build
npm start -- --hostname 127.0.0.1 --port 3101
node scripts/audit.mjs sample
```

The script runs production first, then development. A port argument selects one server, for example `node scripts/audit.mjs second 3101`. Results, frame logs, screenshots, network resource lists and Chrome CPU profiles go into the ignored `reviews/perf/<label>/` directory. Open a .cpuprofile in Chrome DevTools. The instrumentation runs only in the test browser.

- **Environment** was local Chrome 159 on Linux, Mesa Intel ADL GT2 via ANGLE OpenGL, on battery, 1440 × 900 CSS pixels, default Auto, motion enabled, fresh browser instances and no artificial CPU or network throttling. The harness requests hardware graphics and bypasses the browser GPU blocklist for measurement. Development serves examples and includes development tools. Production uses the default production content. Compare each server with its own baseline.
- **Frame timing** counts top-level Three.js render submissions during ~4.5 seconds of continuous synthetic pointer movement after 3.3 seconds of warmup. Intervals use successive render start times. A compositor may present fewer frames. Draw and triangle counts describe the last active frame. Auto changed resolution, so these results include its workload savings. The transition table uses observed intervals between submissions in each first-cycle window. Those windows include routing, easing and intentional stops.
- **Load and blocking** use navigation-relative largest contentful paint, the stage's first live-ready indication and the sum of time above 50 ms in page long tasks starting before ready. This custom startup measure differs from Lighthouse TBT. The Chrome CPU profile uses a 2 ms sample interval. The load snapshot follows readiness by at least 1.3 seconds. The harness briefly holds the worker start message to install instrumentation.
- **Scripts** sum Resource Timing encoded and decoded body sizes for the initial page and its worker, including the Turbopack worker bootstrap with a URL fragment. These are browser-observed script sizes. Route chunks loaded later, headers, HTML, styles, images and source maps are excluded.
- **CPU and GPU** use Chrome DevTools Protocol task time and process CPU seconds divided by elapsed time. Renderer CPU includes the worker. Process values can exceed 100% across cores. GPU process CPU measures host work. Separate WebGL2 timer queries sampled GPU elapsed time after the optimized stress run only, discarding disjoint samples. No comparable baseline GPU timer data was collected.
- **Memory** uses summed Linux renderer RSS, which includes shared mappings and excludes the GPU process. JavaScript heap combines page and worker after explicit garbage collection. The texture estimate tracks immutable 2D allocations and mip levels using 4 bytes per texel except R8 and RGBA16F/32F. Driver memory, compression, cube maps, renderbuffers and total VRAM are outside this estimate. Listener counts cover the page. React DevTools hooks count committed roots, including the original fiber renderer, without enumerating individual component renders.

## Editorial interior comparison

Local Chrome, production builds, default content, no public entries, 1280 × 720, reduced motion. Used scripts/interiors.mjs with a fresh browser per build. Tested 4210983 from a separate checkout and the editorial branch at 235bee4. The script opens Projects directly, measures the first contentful paint and encoded script bytes after 1.3 seconds, then visits Learn, Writing, About and Projects three times. Timings measure the navigation click until the new route element appears plus one animation frame. The browser pauses 500 ms between visits. Chrome collects garbage before each memory sample.

| Measurement | 4210983 | Editorial |
| --- | ---: | ---: |
| First contentful paint | 516 ms | 352 ms |
| Encoded JS | 171,014 bytes | 173,244 bytes |
| Room asset requests on direct load | 1 | 0 |
| Median across 12 section changes | 62.5 ms | 62 ms |
| Slowest section change | 79 ms | 71 ms |
| Long tasks over the run | 124 ms | 107 and 59 ms |
| Listeners after cycles 1, 2, 3 | 337, 337, 337 | 341, 341, 341 |
| DOM nodes after cycles 1, 2, 3 | 133, 133, 133 | 156, 156, 156 |
| JS heap after cycles in bytes | 3,793,840 / 3,975,748 / 4,097,528 | 3,890,584 / 4,020,520 / 4,148,784 |

JS increased by 2,230 bytes (1.3%). The extra DOM nodes include the empty gallery illustration. The heap grew by 258,200 bytes across the final samples. Stable node and listener counts are encouraging, although a short run cannot rule out slow leaks. Paint varies with local load. These measurements exclude the 1.1 second room handoff, large archives and network latency.

A separate development browser test used a live worker with WebGL enabled. It counted indexed draws in the worker, verified a nonzero count, then recorded zero additional drawElements calls for 800 ms after Projects settled. The same canvas survived the case study and return trip. Context loss and retry passed. Direct Projects navigation without reduced motion created zero workers and requested no study assets. This check measures draw submissions and canvas reuse. GPU memory and React commit counts were not separately profiled in this phase. The room still has its existing startup cost.

## Follow-up on the Digital Study renderer

Local production Chrome, 1440 × 900, Intel ADL GT2 via ANGLE. Each row represents one fresh browser session. The baseline was recorded earlier on the same machine at bd4239c. The final runs were on battery. Timing can vary with power, background activity and driver caches. These samples are indicative.

| Run | Navigation to live ready | Active FPS | 95th percentile frame interval | Final buffer width | Draws per frame | Programs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original Auto | 20.40 s | 24.85 | 59.7 ms | 967 px | 340–341 | 46 |
| Optimized Auto | 9.95 s | 33.59 | 43.3 ms | 967 px | 258–259 | 32 |
| Optimized Balanced | 9.26 s | 28.02 | 61.3 ms | 1296 px | 258–259 | 32 |

Readiness is the page's live flag after the first render submission. FPS uses actual intervals between worker render calls during eight seconds of pointer movement. Browser presentation may be slower. The startup target is under 5 seconds and the 60 FPS frame budget is 16.7 ms. Both targets remain open. GPU timer samples averaged 15.1 ms in Balanced. This leaves little GPU headroom even before considering frame scheduling and other browser work. Idle and hidden-page limits remain intentional.

The worker overlaps shader linking with procedural painting, reuses texture samples on matching maps and uploads textures while programs link. Indexed merges in local coordinates reduce submissions while retaining moving parts and the original geometry. The rainy study still reaches 170,502 triangles. Texture sizes, camera settings, shadow budgets, lights and adaptive thresholds are unchanged. A 3.2 MB optional texture sheet showed no repeatable startup improvement and was discarded.

See [the renderer guide](3D_GUIDE.md) for the short profiling command. For future comparisons keep graphics settings fixed and record power state, frame intervals, drawing buffer size and several trials on each target device.

## Four-phase release review

Compared local Turbopack production builds of decee95 and the revised study in Chrome 159 on Intel ADL GT2 via ANGLE. Each pair uses fresh browser sessions in alternating order. Auto quality, no network throttling, local files, no hosted data. These are two samples per condition on a shared laptop. Other tests ran during parts of the measurements. The phone profile uses touch, a 390 × 844 viewport and device scale factor 2 on the same GPU.

| View and build | Live ready, seconds | Active FPS | LCP, ms | Frame interval p95, ms | Final buffer width, px |
| --- | --- | --- | --- | --- | --- |
| Desktop 1440 × 900 before | 5.66 / 5.55 | 30.0 / 29.5 | 648 / 592 | 71.5 / 77.6 | 967 / 967 |
| Desktop after | 5.87 / 5.85 | 33.0 / 34.2 | 552 / 504 | 71.8 / 72.1 | 967 / 967 |
| Phone before | 4.37 / 5.64 | 39.2 / 35.7 | 448 / 564 | 66.1 / 70.0 | 436 / 436 |
| Phone after | 4.56 / 6.77 | 43.5 / 30.7 | 424 / 636 | 51.6 / 69.2 | 643 / 319 |

The desktop mean rose from 29.7 to 33.6 submitted frames per second. Mean sampled GPU time fell from 23.7 to 21.9 ms across the desktop trials, using 40 timer queries per trial. Live readiness took about 0.25 seconds longer on desktop. The phone samples varied in resolution and timing, so no consistent phone improvement is established. The desktop targets of 60 FPS and startup below five seconds remain open. The fallback remains interactive while WebGL initializes.

The shader skips shadow sampling for direct light falling behind the surface. Batches retain their local transform, duplicate input and resize events avoid redundant work, and portrait requests overlap the engine import. The original quality thresholds, cameras, effects and geometry remain. Desktop runs reported 86 geometries, 70 textures, 32 programs and approximately 68.5 MiB of tracked texture storage in both builds. All 82 fallback views were regenerated and compared at 160 pixels wide. Mean absolute RGB difference was 0.41 on a 0–255 scale, with the largest per-image mean at 0.72. Projection files stayed identical.

Direct Projects loads requested zero room assets. Encoded scripts changed from 179,502 to 178,646 bytes. First contentful paint was 204 ms before and 284 ms after. Across three navigation cycles the revised page kept 351 event listeners and 197 DOM nodes. Sampled JS heap rose from 3.96 MB to 4.24 MB. Longer sessions and field data are still needed to assess leaks and real-user interaction latency.

Run `STUDY_PROFILE=auto node scripts/audit.mjs desktop 3131` and repeat with `STUDY_PHONE=1 STUDY_PROFILE=auto node scripts/audit.mjs phone 3131`. Screenshots and profiles are stored in reviews/perf by label. The two release runs use desktop-a, desktop-b, phone-a and phone-b. Port 3132 was the baseline and 3131 the revised build.

### Lighthouse and release checks

Final local production homepage scores were 95 mobile and 100 desktop for performance. Both profiles scored 100 for accessibility, best practices and SEO. Mobile LCP was 0.9 s, blocking time 260 ms and layout shift 0. Desktop LCP was 0.3 s, blocking time 0 ms and layout shift 0. An earlier mobile run alongside other tests scored 77 with 1,100 ms of blocking time. Scores vary with load. These lab checks used an empty file library. They do not measure hosted latency, field INP or physical handset rendering.

The final reports are reviews/launch/mobile-final.json and desktop-final.json. The study comparison is reviews/launch/before-after.png, with the earlier version on the left. The reviews directory is local and excluded from Git.
