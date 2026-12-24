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
