import {
  catalog,
  profile,
  indexLibrary,
  entryFor,
  enabled,
} from "./cms/public";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/config/site";
import { collections, type Collection, parseEntry, published } from "./schema";
import { mergeFeed } from "./feed";
import { cache } from "react";
// Build each published entry once per render, even on multi-section pages.
function projectEntries(library: Awaited<ReturnType<typeof catalog>>) {
  const index = indexLibrary(library);
  return library.flatMap((item) => {
    const entry = entryFor(item, index);
    return entry ? [entry] : [];
  });
}
const publishedLibrary = cache(async () => projectEntries(await catalog()));
// Route handlers run outside React's render cache. Share one release snapshot
// across the three sections so scheduled changes cannot split an index.
export async function publicIndex() {
  const library = await catalog();
  const projected = projectEntries(library);
  const rows = (
    await Promise.all(
      collections.map((section) => loadEntries(section, projected)),
    )
  ).flat();
  return { rows, site: profile(library) };
}
async function loadEntries(
  section: Collection,
  library: ReturnType<typeof projectEntries>,
  includeFeed = true,
) {
  const dbOnly = enabled && process.env.CMS_LIBRARY === "database";
  const all = (
    dbOnly ? [] : site.preview ? ["content", "fixtures"] : ["content"]
  ).flatMap((root) => {
    const dir =
      root === "content"
        ? join(process.cwd(), "content", section)
        : join(process.cwd(), "fixtures", section);
    return readdirSync(dir)
      .filter((f) => /\.mdx?$/.test(f))
      .map((f) =>
        parseEntry(
          f,
          readFileSync(join(dir, f), "utf8"),
          section,
          root === "fixtures",
        ),
      );
  });
  if (new Set(all.map((e) => e.slug)).size !== all.length)
    throw Error("Duplicate slug in " + section);
  let merged = all;
  if (includeFeed && section === "writing" && site.feed && !enabled) {
    const res = await fetch(site.feed, {
      cache: "force-cache",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw Error("Feed returned " + res.status);
    merged = mergeFeed(all, await res.text());
  }
  const db = library.filter((entry) => entry.section === section);
  const stored = new Set(db.map((entry) => entry.slug));
  const available = published(merged, site.preview).filter(
    (v) => !v.fixture || !stored.has(v.slug),
  );
  const local = new Set(available.map((entry) => entry.slug));
  return [...available, ...db.filter((r) => !local.has(r.slug))].sort((a, b) =>
    section === "learn"
      ? compareOrder(a.ordering || [a.order], b.ordering || [b.order])
      : (b.date || b.year || "").localeCompare(a.date || a.year || ""),
  );
}

export const entries = cache(async (section: Collection, includeFeed = true) =>
  loadEntries(section, await publishedLibrary(), includeFeed),
);

function compareOrder(a: number[], b: number[]) {
  for (let i = 0; i < Math.min(a.length, b.length); i++)
    if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
