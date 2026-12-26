# The Digital Study renderer

## How a visit works

The root layout keeps Stage mounted. The server sends a responsive picture, a heading and real links. On the home page the four points of light lead to the journal, laptop, mathematics book and typewriter. The picture frame and wire model provide secondary ways into About and Learn. The lamp switches off, the globe spins, the poem opens in a reader and the clock keeps Pakistan time. Keyboard focus reveals the same labels as pointer hover.

The compass opens the framed poem, the bookshelves and Advanced settings for graphics quality. Select a spine or use Left and Right to step through sixteen titles. Escape or Room returns to the study. The chessboard, moving cradle and clock remain decorative. The first visit displays a brief exploration hint.

The pathname selects the camera. Direct links and history navigation therefore work without a separate router for the room. Scene starts the worker on the home route when motion is enabled. The worker loads the Three.js engine following a WebGL2 capability check using the actual transferred canvas. It shares one canvas across section visits. Articles and lessons hide the room and suspend the worker loop. The inline lesson viewer in Diagram.tsx has independent Drei controls and supports a local GLB.

## Changing the study

Files below are in src/components/study.

| Area | Files and behavior |
| --- | --- |
| Scene assembly | room.ts creates the study and updates the clock, page, cursor, mechanism and plants. The desk group defines a common surface for its props. |
| Construction | furniture.ts, upholstery.ts, textile.ts, library.ts and walls.ts build the room, rug, chair, books, architectural details and prints. |
| Props | paper.ts makes the illustrated folios and curling page. machines.ts builds the laptop and typewriter. details.ts places the ink bottle, stationery and frame. mechanisms.ts models the chess pieces and pendulum pivots. titles.ts and verse.ts supply the book labels and poem. |
| Surfaces | studio.ts makes deterministic canvas textures, shared materials, contact shadows and local instance batches. batch.ts merges compatible indexed geometry relative to each moving group. reflections.ts generates a small indoor environment map and two crops of a desk contact-shadow atlas. Keep moving pivots out of the merge. |
| Atmosphere | The gallery wall carries a gilt print with an engraved mountain motif. life.ts animates dust and a falling leaf. lighting.ts blends the four palettes and adjusts lights, shadows and lamp power. |
| Direction | camera.ts defines positions, look targets, vertical field of view and off-axis projection. The journal is view 1, then Projects, Learn and Writing. View 5 captures the desk. View 6 frames the shelves and view 7 frames the envelope. Stage.tsx places DOM links using projected points. |
| Runtime | Scene.tsx bridges input, resize and visibility. study.worker.ts owns the context and engine.ts runs the cubic camera interpolation, lighting, frame scheduler and cleanup. Each transition starts from the current pose so it can be interrupted. |

## Regenerating art

Run `node scripts/stills.mjs` from the package root with Chrome installed. This bundles the same TypeScript scene through esbuild and renders it in Playwright using WebGL. The script reads the optional local portrait. It writes the three home sizes for each time, both orientations of the sections and close-ups for each time, six centered detail renders and the projected coordinates in pins.json and shelf.json. Commit both the images and the coordinates when the art changes. The clock in a still records the time of capture. The 828 × 2184 phone image includes vertical overscan for unusually tall screens. Use the same camera projection when changing the image aspect ratio.

The same command bakes the six reflection faces and their roughness levels into `public/study/reflection.bin`. To regenerate just that file run `node scripts/stills.mjs probe`. The worker fetches it alongside the engine. If the file is unavailable or the browser lacks gzip stream support, Three.js can calculate the reflections from the indoor panorama.

For a single framing test, create reviews/study and run `node scripts/stills.mjs reviews/study/check:1440:900:2:3:1`. The fields are output stem, width, height, lighting index, camera index and optional layout flag. The example frames Learn in golden light beside the section panel. Omit the layout flag for a centered detail. Lighting indices run from 0 through 3 in the order evening, morning, golden hour and midnight.

## Performance and recovery

On hardware with parallel shader compilation, programs.ts starts compiling the common surface and light combinations while the worker builds the room. Its temporary materials stay alive until the real scene acquires the programs. Keep the light counts and shadow flags in sync with room.ts and lighting.ts. New combinations will compile on demand. The neutral white texture and default vertex color let plain and painted surfaces share a program. The roughness shortcut assumes a shared texture also shares its UV transform. Recheck the shader chunks and the visual comparisons when upgrading Three.js.

Run `STUDY_PROFILE=balanced node scripts/audit.mjs study-balanced 3133` with the local production server on port 3133. Use `STUDY_PROFILE=auto` to exercise the adaptive tier. The script records navigation to live readiness, then measures eight seconds of continuous pointer input. It saves frame timestamps, draw counts, GPU samples and a screenshot under reviews/perf. Compare the drawing buffer widths when reviewing adaptive results.

Open the compass and use **Graphics**. The default is Auto. The choice persists in `study-quality`. An explicit setting change replaces the worker and its canvas to apply the new antialiasing, texture and mesh budgets. The responsive picture remains usable during initialization. Ordinary route changes and automatic adjustments reuse the existing renderer.

| Setting | Maximum pixel ratio | Maximum pixels | Sun and lamp maps |
| --- | ---: | ---: | --- |
| High | 1.65 | 4.2 million | 2048 and 1024 |
| Balanced | 1.12 | 1.05 million | 1280 and 768 |
| Low | 0.82 | 585,000 | 768 and 512 |

Auto begins with the Balanced mesh and texture budget, or Low on devices with four or fewer logical cores. It measures groups of 24 consecutive active frames, or 12 when Balanced averages over 48 ms per frame, and changes canvas and shadow resolution with a cooldown. High explicitly selects full mesh and texture detail. Software rendering is opt-in, with the Low budget and direct camera cuts. Unsupported browsers stay on the image path. The development configuration also accepts the legacy `medium` setting for Balanced and `still` for static startup.

A single worker scheduler handles interactions and camera moves. Sun and desk shadows have separate dirty flags. The curtains, dust and clock run more slowly at rest. After nine quiet seconds on the home view, only the minute refresh remains unless High was selected. The section camera move lasts 520 ms and the room finishes fading after 720 ms. Close-ups take 1.13 seconds. A settled section, a hidden document, an open reader or a search overlay stops the loop. Context loss offers retry. Pause terminates the worker. Reduced motion, data saver and slow connections select the static path by default. The stored keys `study-time`, `effects` and `theme` retain the existing time, motion and reader preferences.

See [PERFORMANCE.md](PERFORMANCE.md) for the benchmark procedure, results and limitations.

## Room interactions and sound

The four lights label destinations on the first touch visit. The compass opens object controls and the Study sounds switch. Audio starts off and loads on demand. The preference uses the local storage key `study-sound`. Room ambience pauses while the page is hidden, when reading the poem, in dialogs and away from the room. A browser may require another gesture on a return visit.

The original recordings in `public/sounds` cover room tone with ticking, paper, keys and a switch. Preserve the silent first visit. In automatic mode, compact screens enter the idle schedule after 5.5 seconds of inactivity, with an upper limit of six frames per second while idling. Check both the still and live scenes after changing framing.
