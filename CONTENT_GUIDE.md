# Publishing guide

## Publishing from the dashboard

For day-to-day changes follow [the administration guide](ADMIN_GUIDE.md). The remaining file instructions apply to trusted repository files. New database work starts as a draft. Public content always uses the released copy. A database draft never overrides an existing published file.

Backups → Review imports reads the content folders on the server. It imports supported entries as drafts under their original slugs and leaves the originals untouched. Plain Markdown, mathematical notation and simple self-closing Orbit, Parabola, BinarySearch and Visualization blocks can migrate. Advanced metadata, JSX and other unsupported MDX require review. Keep every skipped original. Rich editor imports cover the body only. Compare metadata, tags, links and rendered equations before a cutover.

By default a published repository entry wins a slug collision. After reviewing and publishing each migrated draft, set CMS_LIBRARY=database in the intended environment and rebuild once to switch library authority. This hides all local library entries, including skipped files, so complete the review first. To roll back, restore the previous environment setting and rebuild. Without service configuration the file library remains available. The legacy SUBSTACK_FEED option is for file mode only. Managed imports are selected manually and never automatically publish a full essay.

## Profile

Edit src/config/site.ts. Use short copy in intro for the personal journal on About. The default points to Substack. Longer material belongs in biography, education, interests, now or philosophy. Newlines are preserved. Empty fields, CV, portrait and contact links disappear. Use a local path such as /images/portrait.webp for photo after adding the file under public/images. Set cv to a local PDF path, email to a plain email address and socials to an array of objects with name and url. The supplied Substack profile is independent of any feed.

The desk frame also uses photo. It shows an astronomical drawing until a photo is provided. Run `node scripts/stills.mjs` after changing the photo to update the fallback images. Only use portraits cleared for public display.

## Drafts and examples

Run one command from the project root. Each uses a template in content/templates and refuses to overwrite an existing file.

```sh
npm run new:project -- "Project Title"
npm run new:subject -- "Subject Title"
npm run new:lesson -- "Lesson Title"
npm run new:article -- "Article Title"
```

The file name without .mdx or .md becomes the URL slug. Keep lowercase, hyphenated names and avoid duplicating preview slugs. Frontmatter is YAML between two lines containing three hyphens. Quote dates and text containing punctuation. Unknown keys and invalid values stop validation. Check src/lib/schema.ts for the accepted fields.

Set draft to false to include an entry. Missing draft flags default to private. To inspect a draft locally, change that flag temporarily in your working copy and restore it before committing. Unpublished drafts are excluded from lists, URLs, metadata and search. A public repository still exposes source files. Keep private material out of Git and public/.

Set PREVIEW_CONTENT=false in .env.local and restart to hide all sample entries. Production excludes them by default. Never set PREVIEW_CONTENT=true on a public host. Fixtures can be removed from their folders once sample-specific tests are updated. Do not move them into content. Build again after changing published material.

## Projects

Use description for the short summary and the MDX body for the case study. The template includes headings for the problem, approach, architecture, implementation, results, limitations, improvements and technical writing. Remove irrelevant headings. Use year, category, status, technologies, thumbnail, cover, screenshots, video, github, demo and writeup when available. Images are paths under public. Use scene with a local GLB path for a 3D preview. A boolean true shows the built-in cube. Prefer descriptive inline figures when the image conveys information. Use category, year and technologies to enable filters. Tags are searchable.

## Lessons

Subjects and lessons live in content/learn. Set kind to subject for an overview. Set subject on each associated lesson to the exact overview title. Assign course and chapter labels and increasing numeric order values within a path. Lessons appear in order, with previous and next links within the same subject and course. Leave the hierarchy out for standalone lessons. Set difficulty, prerequisites, tags, related (an array of sibling slugs), and optional minutes. Otherwise the site estimates minutes from word count. The completion button stores a per-path flag on that browser only.

Use Markdown level-two headings for the contents list. Add inline math with `$a^2+b^2$` and display math between lines of `$$`. Use fenced code blocks with a language such as ts, js, python, html, css, bash or json. GFM tables and footnotes use Markdown syntax. Link citations to numbered notes or a References block. Use standard HTML video with controls and captions for inline media.

```mdx
## Example section

<Definition title="Term">Add a definition here.</Definition>

<Equation tex={String.raw`\frac{a}{b}`} />

<Exercise>Ask a question.</Exercise>
<Solution>Explain the steps.</Solution>
<Quiz question="Choose the second item" options={["One", "Two"]} answer={1} />

<InteractiveDemo />
<Scene3D alt="A cube with six square faces" />
<Figure caption="A caption">
  <img src="/images/example.webp" alt="Describe the figure" width="800" height="400" />
</Figure>
```

Quiz answers start at zero. Theorem, Proof, Example, Callout and References accept the same props as Definition. Visualization supplies the adjustable square grid. InteractiveDemo accepts children or defaults to that grid. Add new widgets to src/components/content and register them once in the components map in mdx.tsx. Provide a text equivalent and keyboard controls. MDX executes code on the server. Only use material you trust.

## Writing and Substack

Use content/writing for essays, observations and external publication metadata. Set category, tags, subtitle, cover, date and updated as needed. Dates use YYYY-MM-DD. The archive sorts newest first. Use featured or add a URL path to the featured list in site.ts. Related entries use common tags or explicit related slugs. Articles support the same MDX as lessons.

For a link-only entry, supply original with the full article URL and set external to true. For your own local article keep external false and optionally add original for attribution. Only publish local text you have rights to use.

To opt into RSS import, verify the public publication feed yourself and set SUBSTACK_FEED to that HTTPS URL. Rebuild. The importer expects RSS 2.0, reads title, date and link, and ignores article bodies. Local original URLs take priority. Query strings, fragments and a final slash are ignored for duplicate detection. Failed feeds stop the build so a missing archive is visible. Unset the variable to return to manual entries. No profile scraping, scheduler or feed discovery runs.

## Editorial pages

Start the preview with `npm run dev -- --hostname 127.0.0.1 --port 3100`. Development includes examples unless PREVIEW_CONTENT is false. Production excludes examples unless explicitly enabled. Check the public state with `npm run build` and `npm start -- -H 127.0.0.1 -p 3131`, leaving PREVIEW_CONTENT unset. Use the four draft commands above to add real work.

- About uses the optional books and aspirations fields in addition to the profile fields above. Local sample notes live in fixtures/journal.json and fill only missing fields during preview.
- Use projectsIntro in src/config/site.ts for the portfolio introduction. The first featured item opens the gallery, followed by the remaining entries. Without a featured item the first entry leads. Each project can use any combination of Markdown level-two headings. The reader numbers them in order and builds its contents from them. Category, year and technology filters appear with three or more records and at least two different values per filter. Tags remain searchable.
- For a subject, set thumbnail to an image in public or accent to a quoted six-digit hex color for the default illustration. Use descriptive subject and course names and sequential order values. A lesson without these fields is standalone. Use the lesson body for objectives, misconceptions, practice and further reading.
- Use category to label an Essay, Observation or Reflection. Set selected to true for selected writing and featured to true for the lead piece. Use original for an attribution link, external for a link-only entry and canonical for an optional absolute preferred URL on a local article. The subscription field in site.ts accepts a verified signup URL. It falls back to the confirmed Substack profile. No feed is assumed.
- Readers can save local entries, resume partway through a page, change type size and mark lessons complete. Saved entries appear under Saved in each collection. These settings and positions belong to the current browser and origin. Changing a slug creates a new storage key.

### Additional MDX

Use Hint and Solution for expandable explanations and PullQuote for large editorial excerpts. Parabola, Orbit and BinarySearch are interactive examples. The preview lessons and sample case study show their use. Code fences automatically get a copy button. Use Markdown headings for permanent links.

```mdx
<Hint>Start with the sign of the coefficient.</Hint>

<Parabola />

<PullQuote>Place a short excerpt here.</PullQuote>
```

For a derivation, wrap separate Markdown paragraphs in `<Steps>` and `</Steps>`, with blank lines between paragraphs. The reader reveals one paragraph per click. See fixtures/learn/lesson-02.mdx.

## Notes and related reading

Use ordinary Markdown footnotes for numbered references. The reader offers a short text preview and retains the full endnote. For a standalone expandable note in trusted MDX, use `<Footnote title="Source">…</Footnote>`. The dashboard retains its own validated Footnote block.

Use a qualified reference such as `learn/lesson-slug` in the `related` list to identify a particular section. The reader also recognizes incoming references and shared topics across public entries. Keep titles and descriptions concise for the generated paper sharing card. The running page count reflects the reading viewport and changes with text size.
