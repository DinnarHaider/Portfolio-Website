import { XMLParser, XMLValidator } from "fast-xml-parser";
import { schema, slugify, type Entry } from "./schema";
function key(url: string) {
  const u = new URL(url);
  return u.origin + u.pathname.replace(/\/$/, "");
}
export function mergeFeed(local: Entry[], xml: string) {
  if (!xml) return local;
  if (XMLValidator.validate(xml) !== true) throw Error("Invalid RSS XML");
  const channel = new XMLParser({
    processEntities: false,
    parseTagValue: false,
  }).parse(xml)?.rss?.channel;
  if (!channel) throw Error("Expected a publication RSS channel");
  const known = new Set(
    local.flatMap((e) => (e.original ? [key(e.original)] : [])),
  );
  const slugs = new Set(local.map((e) => e.slug));
  const result = local.slice();
  for (const item of [channel.item ?? []].flat()) {
    const link = item.link;
    if (
      typeof link !== "string" ||
      !/^https?:\/\//.test(link) ||
      typeof item.title !== "string" ||
      !item.title.trim() ||
      known.has(key(link))
    )
      continue;
    const date = Date.parse(item.pubDate);
    const base = slugify(item.title) || "post";
    let slug = base,
      n = 1;
    while (slugs.has(slug)) slug = base + "-" + n++;
    const meta = schema.parse({
      title: item.title.replaceAll("&amp;", "&"),
      original: link,
      date: Number.isFinite(date)
        ? new Date(date).toISOString().slice(0, 10)
        : undefined,
      external: true,
      draft: false,
      category: "Substack",
    });
    result.push({
      ...meta,
      slug,
      section: "writing",
      body: "",
      fixture: false,
      href: link,
    });
    known.add(key(link));
    slugs.add(slug);
  }
  return result;
}
