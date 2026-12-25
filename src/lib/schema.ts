import { z } from "zod";
import matter from "gray-matter";
export const collections = ["projects", "learn", "writing"] as const;
export type Collection = (typeof collections)[number];
export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{Letter}\p{Number}]+/gu, "-")
    .replace(/^-|-$/g, "");
}
const date = z
  .preprocess(
    (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : d),
    z.iso.date(),
  )
  .optional();
const url = z.url({ protocol: /^https?$/ }).optional();
const list = z.array(z.string()).default([]);
export const schema = z
  .strictObject({
    title: z.string().trim().min(1),
    description: z.string().default(""),
    subtitle: z.string().optional(),
    draft: z.boolean().default(true),
    featured: z.boolean().default(false),
    selected: z.boolean().default(false),
    accent: z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .optional(),
    canonical: url,
    category: z.string().optional(),
    tags: list,
    date,
    updated: date,
    cover: z.string().optional(),
    thumbnail: z.string().optional(),
    screenshots: list,
    video: z.string().optional(),
    scene: z.union([z.boolean(), z.string()]).optional(),
    year: z.coerce.string().optional(),
    status: z.string().optional(),
    technologies: list,
    github: url,
    demo: url,
    writeup: url,
    kind: z.enum(["subject", "lesson"]).optional(),
    subject: z.string().optional(),
    course: z.string().optional(),
    chapter: z.string().optional(),
    difficulty: z.string().optional(),
    prerequisites: list,
    order: z.number().default(0),
    related: list,
    original: url,
    external: z.boolean().default(false),
    minutes: z.number().positive().optional(),
  })
  .refine((v) => !v.external || v.original, {
    message: "External entries require original",
  });
export type Entry = z.infer<typeof schema> & {
  slug: string;
  section: Collection;
  body: string;
  fixture: boolean;
  href: string;
  stored?: boolean;
  author?: string;
  seoTitle?: string;
  seoDescription?: string;
  resources?: string[];
  icon?: string;
  start?: string;
  completion?: string;
  level?: string;
  ordering?: number[];
};
export function parseEntry(
  file: string,
  source: string,
  section: Collection,
  fixture = false,
): Entry {
  const { data, content } = matter(source);
  const meta = schema.safeParse(data);
  const slug = file.replace(/\.mdx?$/, "");
  if (!meta.success) throw Error(file + "\n" + z.prettifyError(meta.error));
  if (!slug || slug !== slugify(slug))
    throw Error(file + " must use a lowercase hyphenated slug");
  const v = meta.data;
  return {
    ...v,
    section,
    slug,
    fixture,
    body: content,
    minutes:
      v.minutes ??
      (v.external
        ? undefined
        : Math.max(1, Math.ceil(content.trim().split(/\s+/).length / 210))),
    href: v.external ? v.original! : "/" + section + "/" + slug,
  };
}
export function published(entries: Entry[], preview: boolean) {
  return entries.filter((e) => !e.draft && (!e.fixture || preview));
}
