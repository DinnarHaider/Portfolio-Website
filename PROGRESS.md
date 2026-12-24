# The Digital Study review

The redesign lives on the local branch `feature/digital-study`, starting from `bc21866`. The earlier design is preserved on `feature/immersive-personal-website`. No push, pull request or deployment was made for the redesign.

## What changed

- The home page is a three-dimensional room. The journal, laptop, textbook and typewriter link to the four existing sections. The header provides conventional navigation. The clock, lamp, globe and chai are secondary interactions.
- The clock and live motion, camera positions, surfaces, weather, lighting, print designs and stills come from the study modules. Blender was unavailable on this machine. The models use procedural Three.js geometry.
- The only supplied identity details are Dinnar Haider and the Substack profile. Personal fields stay editable in src/config/site.ts. A framed star chart fills the photo slot until a local portrait is set. The sketch and typed lines are fictional set dressing.
- The site keeps its existing Markdown and MDX archives, search, local reading controls, lesson widgets, publication tools and optional feed. Development shows labeled samples. Production has no published entries yet.

## Visual verification

Playwright drove Google Chrome 159 on Linux. I reviewed the room during construction and after furnishing it. I inspected all four lighting modes and clicked through the four destinations with WebGL on Intel graphics. I checked dedicated desk and shelf renders, phone and tablet framing, warm and dark reading views, the lesson and writing samples, and room controls with WebGL disabled.

Review passes corrected a hidden archive under an animated layer, a journal leaf cutting through the cover, a mobile camera aimed below the visible region, and a layout shift during hydration. The final journal has a curling page and an illustrated landscape. The typewriter has individual legends. The learning spread has plotted functions and a labeled triangle. A crescent moon and changed light sources distinguish midnight.

The local screenshot archive in reviews/study includes production browser captures, live WebGL views, responsive and reading views, reduced-motion examples and six full-resolution detail renders. Development captures include sample content to exercise the layouts. The detail WebPs are separate WebGL camera views rendered in Chrome using scripts/stills.mjs. The review folder is ignored by Git. The production fallback files are tracked in public/study.

## Checks

| Check | Result |
| --- | --- |
| npm run lint | Passed |
| npm run typecheck | Passed |
| npm test | 17 passed across two files |
| npm run e2e | All 8 passed in 55.9 seconds |
| Automated accessibility checks | No axe violations for the configured WCAG A and AA tags on nine routes |
| npm run build | Passed with 14 static pages generated |
| Local production checks | Home, all four destinations, search, search data, robots, sitemap, RSS and social card returned 200 |
| Preview isolation | Three sample entry routes returned 404. Production search contained zero items. |

The tests include keyboard search and history, time persistence, mobile navigation, sizing from 320 to 2560 CSS pixels, lamp state, canvas identity, simulated context loss and retry, quiz interaction, KaTeX, focus mode and lesson progress. I also checked projected link positions without JavaScript at 390, 768 and 1440 CSS pixels.

## Local measurements and limitations

Single unthrottled Chrome runs on the local production server with the desktop GPU enabled through ANGLE and Mesa Intel Graphics ADL GT2. Browser performance observers measured the largest contentful paint and layout shift. These figures vary with hardware, caches and network conditions.

| Viewport | Rendering | Largest contentful paint | Cumulative layout shift |
| --- | --- | ---: | ---: |
| 1440 × 900 | Live WebGL after first paint | 140 ms | 0.00011 |
| 390 × 844 | Reduced motion | 268 ms | 0 |

The desktop page showed the room image first. The live scene signaled readiness after 5.75 seconds. After warmup, 278 browser animation callbacks in 6.027 seconds averaged 46.1 per second at an adaptive 0.75 pixel ratio. Median interval was 18.6 ms and the 95th percentile was 43.5 ms. This samples browser animation timing. It does not measure raw GPU throughput or guarantee 60 fps.

Phone and tablet results come from browser viewports. Physical devices and other browser engines remain untested. Software graphics use static views by default and input-driven rendering on explicit opt-in. The initial image remains available while the accelerated scene initializes. The linked room objects work even before the live renderer starts. Automatic accessibility checks only cover machine-testable rules.

The development console reports a Three.js clock deprecation from the installed React Three Fiber runtime. A deliberately lost WebGL context can also warn during disposal. The retry test passed. No third-party runtime files were modified.
