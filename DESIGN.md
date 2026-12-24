# Continuum

A personal index built around a sculpture made from the edges of pages. An orange point closes the name like a printed full stop. The same ink marks the current destination. The sculpture belongs to the interface, but carries no essential text.

## Direction

| Study | Strength | Trade-off |
| --- | --- | --- |
| An architectural walk | Strong spatial memory and light | Camera paths cost mobile GPU time and complicate motion-free navigation |
| A live ink field | Bold, compact shader | Difficult to frame around long titles and less distinctive when still |
| Folded pages | A recognizable silhouette at any scale, even in a still | Needs careful edge sampling to keep fine lines clean |

Folded pages work as both an interactive object and a quiet illustration. They leave space for text, share one geometry generator and allow the GPU to rest while the reader concentrates. A knot introduces the person. The other studies change the rhythm, cross section and path of the leaves. Rotation is exploratory. Navigation always uses links.

Reference study included the explicit controls of [Bruno Simon](https://bruno-simon.com/), [Lusion's](https://lusion.co/) project hierarchy, and the pacing of [Apple product pages](https://www.apple.com/macbook-pro/). Keep the entry immediate, label the controls, and let a single object carry the scene. No reference assets are used.

## Composition

Newsreader sets the name and long text, with italic forms creating a change of voice. Manrope handles controls and short descriptions. IBM Plex Mono sets figure numbers and small labels. Warm paper and charcoal reverse in reading mode. Keep the orange accent sparse and darken it on paper. Use fine rules instead of card surfaces. The DH monogram is drawn from shared vertical strokes.

Use side-by-side type and sculpture on wide displays, a vertical composition on narrow displays and an unbroken text column for reading. A soft key light across the ridges and occlusion between leaves should make the object tactile. Interpolate between studies, damp pointer movement and never capture wheel scrolling. Provide a still version with identical framing. Reading pages remove the moving scene.

## Tokens and motion

The baseline is #121311 with #f3efe6 type and #ff774b accents. Light mode uses #f6f3eb paper, #21211d ink and #b13c14 accents. At 800 CSS pixels the index stacks. At 500 the art and margins tighten. Text uses relative sizes and fluid limits. The reader caps its measure at 66ch within a 740px column. Headings in lessons are sans serif. Essays open with a drop cap and an italic subtitle.

The 480ms page reveal uses Motion. It starts with readable text and does not intercept input. The 900ms GSAP shape transition uses a power curve with matching acceleration and deceleration. The pointer moves the work within a small arc unless the visitor deliberately drags. No audio or tracking is installed.

## Provenance

The monogram, sculpture paths, shaders and all four WebP studies were made for this site. No third-party models, photographs or environments are required.

Self-hosted [Newsreader](https://fontsource.org/fonts/newsreader), [Manrope](https://fontsource.org/fonts/manrope) and [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono) come from Fontsource under SIL OFL 1.1. Interface icons use [Lucide](https://lucide.dev/) under its ISC and inherited MIT terms. See public/licenses for their notices. KaTeX supplies mathematical glyphs with its installed package.
