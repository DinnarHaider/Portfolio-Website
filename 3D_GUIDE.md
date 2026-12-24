# The Digital Study renderer

## How a visit works

The root layout keeps Stage mounted. The server sends a responsive picture, a heading and real links. On the home page the four points of light lead to the journal, laptop, mathematics book and typewriter. The picture frame and wire model provide secondary ways into About and Learn. The lamp switches off, the globe spins, the poem opens in a reader and the clock reveals Pakistan time. Keyboard focus reveals the same labels as pointer hover.

The compass menu also reaches the poem, clock and four close-ups, including objects beyond the phone crop. On the shelf, select a spine or use Left and Right to step through the sixteen titles. Escape or Room returns to the study. The board advances to 5. d3 and the cradle starts when the camera arrives. Both have a replay control. Accelerated rendering adds motion, a lamp switch and globe rotation. The still path provides the same text and close-up images.

The pathname selects the camera. Direct links and history navigation therefore work without a separate router for the room. Scene loads React Three Fiber after the room enters the viewport. It shares one canvas across section visits. Articles and lessons hide the room and set the frame loop to never. The inline lesson viewer in Diagram.tsx has independent Drei controls and supports a local GLB.

## Changing the study

Files below are in src/components/study.

| Area | Files and behavior |
| --- | --- |
| Scene assembly | room.ts creates the study and updates the clock, page, cursor, mechanism and plants. The desk group defines a common surface for its props. |
| Construction | furniture.ts, upholstery.ts, textile.ts, library.ts and walls.ts build the room, rug, chair, books, architectural details and prints. |
| Props | paper.ts makes the illustrated folios and curling page. machines.ts builds the laptop and typewriter. details.ts places the ink bottle, stationery and frame. mechanisms.ts models the chess pieces and pendulum pivots. titles.ts and verse.ts supply the book labels and poem. |
| Surfaces | studio.ts makes deterministic canvas textures, shared materials, contact shadows and local instance batches. batch.ts merges compatible opaque geometry in world space. reflections.ts generates a small indoor environment map and two crops of a desk contact-shadow atlas. Keep moving pivots out of the merge. |
| Atmosphere | outside.ts, ridges.ts, weather.ts and life.ts handle the mountain skyline, distant foliage, clouds, window droplets, rain, light shafts, motes and a falling leaf. lighting.ts mixes the four palettes in linear color space and adjusts actual lights, shadows and lamp power. |
| Direction | camera.ts defines positions, look targets, vertical field of view and off-axis projection. The journal is view 1, then Projects, Learn and Writing. View 5 captures the desk. Views 6–9 frame the shelves, window, board and cradle. Stage.tsx places DOM links using projected points. |
| Runtime | Scene.tsx runs the GSAP camera timeline, frame budget, lighting interpolation, highlights and resource cleanup. Each transition starts from the current pose so it can be interrupted. |

## Regenerating art

Run `node scripts/stills.mjs` from the package root with Chrome installed. This bundles the same TypeScript scene through esbuild and renders it in Playwright using WebGL. The script reads the optional local portrait. It writes the three home sizes for each time, both orientations of the sections and close-ups for each time, six centered detail renders and the projected coordinates in pins.json and shelf.json. Commit both the images and the coordinates when the art changes. The clock in a still records the time of capture.

For a single framing test, create reviews/study and run `node scripts/stills.mjs reviews/study/check:1440:900:2:3:1`. The fields are output stem, width, height, lighting index, camera index and optional layout flag. The example frames Learn in golden light beside the section panel. Omit the layout flag for a centered detail. Lighting indices run from 0 through 3 in the order rainy evening, morning, golden hour and midnight.

## Performance and recovery

The quality field in src/config/site.ts accepts auto, high, medium, low and still. High and medium cap the pixel ratio at 1.65 and 1.18. Slow frames lower it in steps to 0.82. Low requests updates at 20 Hz with smaller sun shadows. Software WebGL starts with the stills and can opt into on-demand rendering. On that path the camera goes directly to the selected pose. In a live accelerated view the camera eases over 1.04 seconds for sections and 1.13 seconds for close-ups. Images and conventional links stay available when WebGL is unavailable. A lost context offers retry. Pause unloads the scene.

Stored preferences use study-time for the room, effects for the motion override and theme for the reader. With no explicit override the OS reduced motion setting, data saver and slow connections keep the image path. Clear those keys to retest defaults.
