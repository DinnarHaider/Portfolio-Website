# Sculpture system

## Rendering path

The server lays out real text, links and a transparent image. Header.tsx reads motion, data-saving and stored preferences, then checks WebGL 2 availability. Stage.tsx sits in the root layout and owns the current study, input, intersection observer and fallback. Scene.tsx is lazy and keeps the same canvas across section changes. It pauses while offscreen and on detail routes. Browsers suspend animation frames in background tabs.

The index of each study matches the order of sections in src/config/site.ts. The previous and next controls select artwork independently of navigation. Project focus and hover request a different study through the study event. Drag capture and the left and right arrow keys set rotation targets. A damped transform limits abrupt changes. Vertical touch scrolling remains native. The perspective camera backs away for narrow containers.

## Geometry, material and timeline

geometry.ts samples a closed parametric curve, constructs a local frame, twists an ellipse and repeats a six-point crest profile. All four shapes use compatible indices. Ambient shading estimates occlusion from nearby parts of each curve. The vertex shader blends positions, normals and occlusion through four weights. GSAP tweens those weights over 0.9 seconds and cancels the previous tween on interruption.

material.ts defines a double-sided paper shader. Adjust the angled key, side fill and rim terms in the fragment program. Color is calculated in linear space before display conversion. Grain breaks up smooth highlights. There are no texture downloads, HDR maps or postprocessing passes.

To change a study, edit its path and frame in geometry.ts, preserving the same vertex ordering across all four. Check the loop seam, grazing angles, drag limits and intermediate shapes. Run `node scripts/render.mjs` with Chrome installed. The script loads local Three.js in Playwright, renders transparent 1800px WebPs and makes 640, 800 and 1080px variants using Sharp. Use `node scripts/render.mjs --resize` to resize existing originals. Check public/art and compare live and still framing before committing.

## Performance and recovery

| Tier | Leaves | Segments per ring | Behavior |
| --- | ---: | ---: | --- |
| High | 288 | 88 | Continuous, DPR up to 2 |
| Medium | 240 | 64 | Continuous, DPR up to 2 |
| Low | 180 | 40 | On demand, DPR 1 |
| Still | — | — | Responsive WebP and working figure controls |

Set quality in site.ts to auto, high, medium, low or still. Auto uses renderer and logical processor hints. Known software renderers wait for interaction before loading the scene. Continuous modes measure windows of 55 frames and lower pixel ratio after slow windows. The geometry is drawn by one mesh. Use the cube to release the scene. WebGL initialization or context loss leaves the artwork visible and provides retry on renderer error. Clear the effects preference in browser storage to retest OS defaults.

The lesson viewer is independent. Diagram.tsx uses Drei controls, a demand loop and an optional local GLB. Keep models centered, scale to roughly two units, simplify meshes and compress textures before adding files to public. Provide a meaningful alt description and an equivalent explanation in the text.
