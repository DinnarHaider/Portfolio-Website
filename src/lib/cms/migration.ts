import { readFileSync } from "node:fs";
import { contentFiles } from "../content-files";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { collections, parseEntry } from "../schema";
import { blank, rowSchema, section, type Row } from "./model";
import { write } from "./data";
// Only parse front matter from the repository's trusted content directory.
export async function fromFiles(items: Row[], approval?: string) {
  const rows: Row[] = [],
    skipped: string[] = [];
  for (const collection of collections) {
    const root = join(process.cwd(), "content", collection);
    for (const name of contentFiles(root)) {
      const e = parseEntry(
        name,
        readFileSync(join(root, name), "utf8"),
        collection,
      );
      if (
        items.some(
          (r) => section(r.kind) === collection && r.slug === e.slug,
        ) ||
        e.scene ||
        e.selected
      ) {
        skipped.push(name + " — duplicate or advanced metadata");
        continue;
      }
      const body = e.body.replace(
        /<(Parabola|Orbit|BinarySearch|Visualization)\s*\/>/g,
        (_, type) =>
          "\n\n~~~study\n" + JSON.stringify({ type, text: "" }) + "\n~~~\n\n",
      );
      if (/<[a-zA-Z/]|^\s*(import|export)\s/m.test(body)) {
        skipped.push(name + " — review MDX manually");
        continue;
      }
      const r = blank(
        collection === "projects"
          ? "project"
          : collection === "writing"
            ? "article"
            : e.kind || "lesson",
      );
      r.slug = e.slug;
      r.position = e.order;
      const {
        title,
        featured,
        screenshots,
        description,
        subtitle,
        category,
        accent,
        date,
        updated,
        year,
        cover,
        thumbnail,
        status,
        github,
        demo,
        writeup,
        canonical,
        original,
        minutes,
        subject,
        course,
        chapter,
        difficulty,
        video,
      } = e;
      r.work = {
        ...r.work,
        title,
        featured,
        screenshots,
        body,
        fields: {
          description,
          subtitle,
          category,
          accent,
          date,
          updated,
          year,
          cover,
          thumbnail,
          status,
          github,
          demo,
          writeup,
          canonical,
          original,
          minutes: minutes?.toString(),
          source: e.external ? "External" : "Local",
          subject,
          course,
          chapter,
          difficulty,
          video,
          tags: e.tags.join(", "),
          technologies: e.technologies.join(", "),
          related: e.related.join(", "),
          prerequisites: e.prerequisites.join(", "),
        },
      };
      rows.push(rowSchema.parse(r));
    }
  }
  const slugs = rows.map((r) => section(r.kind) + "/" + r.slug);
  const digest = createHash("sha256")
    .update(JSON.stringify(rows.map((r) => [r.kind, r.slug, r.work])))
    .digest("hex");
  if (!approval) return { slugs, skipped, digest };
  if (approval !== digest) throw Error("Source changed. Review again.");
  await write(rows);
}
