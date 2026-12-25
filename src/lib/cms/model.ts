import { z } from "zod";
import { DateTime } from "luxon";
export const kinds = [
  "about",
  "project",
  "subject",
  "course",
  "chapter",
  "lesson",
  "article",
  "socials",
  "settings",
] as const;
export type Kind = (typeof kinds)[number];
export const names: Record<Kind, string> = {
  about: "About",
  project: "Projects",
  subject: "Subjects",
  course: "Courses",
  chapter: "Chapters",
  lesson: "Lessons",
  article: "Writing",
  socials: "Social links",
  settings: "Settings",
};
export const paths: Record<Kind, string> = {
  about: "about",
  project: "projects",
  subject: "learn/subjects",
  course: "learn/courses",
  chapter: "learn/chapters",
  lesson: "learn/lessons",
  article: "writing",
  socials: "socials",
  settings: "settings",
};
export const single = (k: Kind) => ["about", "socials", "settings"].includes(k);
export const section = (k: Kind) =>
  k === "project" ? "projects" : k === "article" ? "writing" : "learn";
export const states = [
  "draft",
  "scheduled",
  "published",
  "archived",
  "trashed",
] as const;
export const operations = [
  "save",
  "publish",
  "schedule",
  "unpublish",
  "archive",
  "trash",
  "restore",
] as const;
const text = z.string().max(500);
const url = z
  .url({ protocol: /^https?$/ })
  .max(2048)
  .refine(
    (v) => URL.canParse(v) && !new URL(v).username && !new URL(v).password,
  );
const optional = (v: z.ZodType<string>) => v.or(z.literal("")).optional();
const file = z.union([url, z.string().regex(/^\/(?!\/)[\w./%~-]+$/)]);
export const rss = z.url().refine((v) => {
  if (!URL.canParse(v)) return false;
  const u = new URL(v);
  return (
    u.protocol === "https:" &&
    /^[a-z0-9-]+\.substack\.com$/.test(u.hostname) &&
    !u.port &&
    !u.username &&
    !u.password &&
    u.pathname === "/feed" &&
    !u.search &&
    !u.hash
  );
}, "Use https://publication.substack.com/feed");
export const slugSchema = z
  .string()
  .max(160)
  .regex(
    /^[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*$/u,
    "Use lowercase words separated by hyphens",
  )
  .refine((v) => v.toLowerCase() === v);
const note = z.string().max(20000);
const link = z.strictObject({
  platform: text,
  label: text,
  username: text,
  url: optional(
    z.union([
      url,
      z
        .string()
        .regex(/^mailto:[^?\s]+$/)
        .refine((v) => z.email().safeParse(v.slice(7)).success),
    ]),
  ),
  icon: text,
  description: text,
  hidden: z.boolean(),
  featured: z.boolean(),
});
const part = z.strictObject({ title: text, body: note, hidden: z.boolean() });
const fields = z
  .strictObject({
    description: note,
    subtitle: text,
    author: text,
    category: text,
    tags: note,
    technologies: note,
    year: text,
    status: text,
    prerequisites: note,
    difficulty: text,
    icon: text,
    seoTitle: text,
    seoDescription: note,
    contact: text,
    copyright: text,
    displayName: text,
    websiteTitle: text,
    defaultAuthor: text,
    projectIntro: note,
    aboutDescription: note,
    learnDescription: note,
    projectsDescription: note,
    writingDescription: note,
    featuredProject: text,
    featuredArticle: text,
    featuredLesson: text,
    subject: text,
    course: text,
    chapter: text,
    related: note,
    cover: optional(file),
    thumbnail: optional(file),
    cv: optional(file),
    signature: optional(file),
    video: optional(file),
    favicon: optional(file),
    sharingImage: optional(file),
    photo: optional(file),
    github: optional(url),
    demo: optional(url),
    writeup: optional(url),
    canonical: optional(url),
    original: optional(url),
    website: optional(url),
    email: optional(z.email()),
    feed: optional(rss),
    date: optional(z.iso.date()),
    start: optional(z.iso.date()),
    completion: optional(z.iso.date()),
    updated: optional(z.iso.date()),
    accent: optional(z.string().regex(/^#[0-9a-f]{6}$/i)),
    minutes: optional(z.string().regex(/^[1-9]\d{0,4}$/)),
    timezone: optional(text.refine((v) => DateTime.now().setZone(v).isValid)),
    source: z.enum(["Local", "Substack", "External"]),
    theme: z.enum(["light", "dark", "sepia"]),
    quality: z.enum(["auto", "high", "balanced", "low", "still"]),
    lighting: z.enum(["Rainy evening", "Morning", "Golden hour", "Midnight"]),
    indexing: z.enum(["Allow", "Block"]),
    effects: z.enum(["On", "Off"]),
    interactions: z.enum(["On", "Off"]),
    preview: z.enum(["On", "Off"]),
    draftDefault: z.enum(["Draft", "Draft with today’s date"]),
  })
  .partial();
export const documentSchema = z.strictObject({
  title: text,
  body: z.string().max(350000),
  fields,
  featured: z.boolean(),
  parts: z.array(part),
  links: z.array(link),
  screenshots: z.array(file),
  resources: z.array(file),
});
export type Doc = z.infer<typeof documentSchema>;
export type Field = keyof Doc["fields"];
export const baseDoc = (kind: Kind): Doc => ({
  title: single(kind) ? (kind === "about" ? "Dinnar Haider" : names[kind]) : "",
  fields:
    kind === "settings"
      ? { timezone: "Asia/Karachi", displayName: "Dinnar Haider" }
      : {},
  body: "",
  featured: false,
  links:
    kind === "socials"
      ? [
          {
            platform: "Substack",
            label: "Substack",
            username: "@dinnarhaider",
            url: "https://substack.com/@dinnarhaider",
            icon: "Substack",
            hidden: false,
            featured: false,
            description: "",
          },
        ]
      : [],
  parts: [],
  resources: [],
  screenshots: [],
});
export const snapshot = documentSchema.extend({
  slug: slugSchema,
  parent: z.uuid().nullable(),
  position: z.int32(),
});
export type Snapshot = z.infer<typeof snapshot>;
export const rowSchema = z.object({
  id: z.uuid(),
  kind: z.enum(kinds),
  slug: slugSchema,
  parent_id: z.uuid().nullable(),
  position: z.int32(),
  state: z.enum(states),
  work: documentSchema,
  live: snapshot.nullable(),
  queued: snapshot.nullable(),
  due: z.iso.datetime({ offset: true }).nullable(),
  published_at: z.iso.datetime({ offset: true }).nullable(),
  version: z.int32().nonnegative(),
  updated_at: z.string().optional(),
  created_at: z.string().optional(),
});
export type Row = z.infer<typeof rowSchema>;
export type Media = {
  id: string;
  name: string;
  folder: string;
  mime: string;
  bytes: number;
  original_path?: string | null;
  original_bytes?: number;
  alt: string;
  caption: string;
  visible: boolean;
  created_at: string;
  path: string;
};
export function blank(kind: Kind): Row {
  return {
    id: crypto.randomUUID(),
    kind,
    slug: single(kind) ? kind : "",
    position: 0,
    parent_id: null,
    state: "draft",
    version: 0,
    live: null,
    queued: null,
    due: null,
    published_at: null,
    work: baseDoc(kind),
  };
}
export function effective(r: Row, now = Date.now()): Row {
  if (!r.due || Date.parse(r.due) > now) return r;
  return {
    ...r,
    state: r.state === "scheduled" ? "published" : r.state,
    live: r.queued,
    published_at: r.due,
    due: null,
    queued: null,
  };
}
export function visible(r: Row): Snapshot {
  const d = r.work;
  const fields = { ...d.fields };
  delete fields.feed;
  delete fields.defaultAuthor;
  delete fields.draftDefault;
  delete fields.timezone;
  delete fields.preview;
  return {
    ...d,
    fields,
    links: d.links.filter((l) => !l.hidden && l.url),
    parts: d.parts.filter((p) => !p.hidden),
    slug: r.slug,
    parent: r.parent_id,
    position: r.position,
  };
}
export function change(
  stored: Row,
  input: Row,
  action: (typeof operations)[number],
  due?: string,
  now = Date.now(),
): Row {
  const r = effective(stored, now);
  if (r.id !== input.id || r.version !== input.version || r.kind !== input.kind)
    throw Error("A newer version exists. Copy your changes and reload.");
  if ((r.live || r.queued) && r.slug !== input.slug)
    throw Error("Unpublish before changing the URL.");
  if (r.state === "trashed" && action !== "restore")
    throw Error("Restore this item first.");
  const next = {
    ...r,
    slug: input.slug,
    work: input.work,
    parent_id: input.parent_id,
    position: input.position,
  };
  if (action === "save") return { ...next, state: "draft" };
  if (action === "publish" || action === "schedule") {
    const { title, fields, links } = input.work;
    if ((r.kind === "course" || r.kind === "chapter") && !input.parent_id)
      throw Error("Choose the parent before publishing.");
    if (
      !title.trim() ||
      links.some((l) => !l.hidden && (!l.url || !l.platform.trim()))
    )
      throw Error("Complete the title and all visible links.");
    if (fields.source && fields.source !== "Local" && !fields.original)
      throw Error("Enter the original publication URL.");
    if (fields.completion && fields.start && fields.start > fields.completion)
      throw Error("Check the project dates.");
    if (action === "schedule") {
      if (!due || !(Date.parse(due) > now))
        throw Error("Choose a future publication time.");
      return { ...next, state: "scheduled", queued: visible(next), due };
    }
    return {
      ...next,
      state: "published",
      live: visible(next),
      published_at: new Date(now).toISOString(),
      queued: null,
      due: null,
    };
  }
  return {
    ...next,
    state:
      action === "trash"
        ? "trashed"
        : action === "archive"
          ? "archived"
          : "draft",
    queued: null,
    due: null,
    live: null,
    published_at: null,
  };
}
export function publicationTime(value: string, zone: string) {
  const d = DateTime.fromISO(value, { zone });
  if (
    !d.isValid ||
    d.toFormat("yyyy-MM-dd'T'HH:mm") !== value ||
    d.getPossibleOffsets().length !== 1
  )
    throw Error("Choose an unambiguous local time.");
  return d.toUTC().toISO()!;
}
