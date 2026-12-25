import { catalog, entryFor, enabled } from "./cms/public";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/config/site";
import { type Collection, parseEntry, published } from "./schema";
import { mergeFeed } from "./feed";
import { cache } from "react";
async function loadEntries(section: Collection) {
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
  if (section === "writing" && site.feed && !enabled) {
    const res = await fetch(site.feed, {
      cache: "force-cache",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw Error("Feed returned " + res.status);
    merged = mergeFeed(all, await res.text());
  }
  const library = await catalog();
  const db = library.flatMap((item) => {
    const e = entryFor(item, library);
    return e?.section === section ? [e] : [];
  });
  const available = published(merged, site.preview).filter(
    (v) => !v.fixture || !db.some((r) => r.slug === v.slug),
  );
  return [
    ...available,
    ...db.filter((r) => !available.some((f) => f.slug === r.slug)),
  ].sort((a, b) =>
    section === "learn"
      ? compareOrder(a.ordering || [a.order], b.ordering || [b.order])
      : (b.date || b.year || "").localeCompare(a.date || a.year || ""),
  );
}

export const entries = cache(loadEntries);

function compareOrder(a: number[], b: number[]) {
  for (let i = 0; i < Math.min(a.length, b.length); i++)
    if (a[i] !== b[i]) return a[i] - b[i];
  return a.length - b.length;
}
