# Implementation log

- Started from a clean main at 0b056d6 containing the original README. Work stays local on feature/immersive-personal-website.
- Selected the folded page study. Plan: foundation, navigation, sculpture, content pipeline, section and detail views, search and syndication, visual iteration, automated and production checks, handoff guides.
- Personal data restricted to the supplied name and Substack profile. No public deployment or remote push.

## Development

- Implemented the design system, four adaptive studies, controls, archive pages and reading views. Added trusted MDX, draft generation, local search, metadata and optional RSS import.
- Composition pass compared a round, hose-like profile against a thinner twisted cross-section. Kept the second study and loosened name tracking.
- Interaction pass checked the live renderer and keyboard, touch and still paths. Fixed direct URL generation, focus placement and mismatched control names.
- Initial local Lighthouse mobile fallback run measured 84 performance with 4.4 s LCP. Added responsive WebPs. Initial production inspection caught overbroad file tracing and a social image rendering failure. Both were revised.
- Remaining checks at this milestone include final build inspection, screenshots, memory sampling, verification after polishing and guide review.

## Final verification

- All planned implementation milestones are complete on the local feature branch. The working site has four primary destinations. The only personal data supplied is the name and Substack profile. No feed, published archive, domain or hosting account was assumed.
- The polish pass revisited the 320px, tablet, ultrawide and reading layouts. A motion-enabled capture revealed a misplaced footer link. It now anchors to the hero, with a browser regression check. Escape closes search even after typing. Software WebGL now starts on interaction and rests between inputs.
- ESLint, strict TypeScript, all 10 Vitest cases and all 6 Playwright scenarios passed on the final implementation. The four generators were also run against temporary copies of the templates. All created draft entries. Live RSS import was tested with local RSS samples only.
- Chrome tests used widths 320, 375, 390, 430, 768, 1024, 1440, 1920 and 2560. They covered direct navigation and history, links, keyboard search, touch menu, focus and theme controls, lesson interactions, completion, reduced motion, disabled WebGL, live WebGL and simulated context loss. Automated axe checks on nine routes reported no violations for the selected WCAG A and AA tags. This is not a conformance certification. Physical devices, Safari, Firefox and assistive technology still warrant manual review.
- An exploratory Chrome development run through three cycles of all four sections kept one canvas and removed it after disabling effects. Heap use after forced collections was 14.46, 15.17 and 15.54 MB. A short sample cannot rule out a long-term leak. The software renderer emitted a Three.js Clock deprecation warning from the renderer stack. No browser errors or failed HTTP responses were recorded during the final automated route audit.
- The default Next.js production build completed with 14 generated pages and no build warnings. Production checks found an empty search index and no fixture paths in route traces. Sample project, lesson and article URLs returned 404. Social image, RSS, sitemap, robots and search endpoints returned 200. A local set of 18 review captures and the performance reports are under reviews and excluded from version control.

### Local production measurements

Three simulated mobile runs of Lighthouse 13.9.1 on the home route in headless Chrome with SwiftShader enabled. These cover initial load on the software path before interactive 3D starts. The initial heavy continuous software loop had scored 57 in an earlier build, prompting the on-demand change.

| Run | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 92 | 100 | 100 | 100 | 2.19 s | 0.003 | 326 ms |
| 2 | 96 | 100 | 100 | 100 | 2.19 s | 0.003 | 186 ms |
| 3 | 95 | 100 | 100 | 100 | 2.19 s | 0.003 | 229 ms |

Median performance was 95. INP, real visitor metrics and sustained hardware GPU frame rates are unverified. There is no tracking.

### Owner inputs remaining

Supply the actual biography, work and writing when ready. Configure SITE_URL and optionally a verified publication feed at release. No remote push or deployment was performed.
