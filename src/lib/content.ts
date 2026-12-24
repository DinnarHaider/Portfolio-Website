import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/config/site";
import { type Collection, parseEntry, published } from "./schema";
import { mergeFeed } from "./feed";
import { cache } from "react";
async function loadEntries(section: Collection) {
  const all = (site.preview ? ["content", "fixtures"] : ["content"]).flatMap(
    (root) => {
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
    },
  );
  if (new Set(all.map((e) => e.slug)).size !== all.length)
    throw Error("Duplicate slug in " + section);
  let merged = all;
  if (section === "writing" && site.feed) {
    const res = await fetch(site.feed, {
      cache: "force-cache",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw Error("Feed returned " + res.status);
    merged = mergeFeed(all, await res.text());
  }
  return published(merged, site.preview).sort((a, b) =>
    section === "learn"
      ? a.order - b.order
      : (b.date || b.year || "").localeCompare(a.date || a.year || ""),
  );
}

export const entries = cache(loadEntries);
