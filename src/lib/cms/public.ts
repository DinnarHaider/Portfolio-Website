import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { site } from "@/config/site";
import { schema, type Entry } from "../schema";
import {
  section,
  single,
  type Kind,
  type Snapshot,
  type Doc,
  snapshot,
  baseDoc,
} from "./model";
export const enabled = !!(
  process.env.SUPABASE_URL &&
  process.env.SUPABASE_SECRET_KEY &&
  process.env.SUPABASE_PUBLISHABLE_KEY &&
  process.env.ADMIN_USER_ID
);
export type Published = {
  id: string;
  kind: Kind;
  data: Snapshot;
  released: string | null;
};
export const catalog = cache(async (): Promise<Published[]> => {
  if (!enabled) return [];
  await connection();
  const { all } = await import("./data");
  const data = (await all("study_public")) as Published[];
  return data.map((r) => ({ ...r, data: snapshot.parse(r.data) }));
});
export function profile(list: Published[]) {
  const lookup = (kind: Kind) => list.find((r) => r.kind === kind)?.data;
  const settings = lookup("settings")?.fields || {};
  const about = lookup("about");
  const socials = lookup("socials") || baseDoc("socials");
  const links = socials.links.filter((l) => !l.hidden && l.url);
  const email =
    socials.fields.email ||
    about?.fields.email ||
    settings.email ||
    links.find((l) => l.url?.startsWith("mailto:"))?.url?.slice(7) ||
    site.email;
  const name = about?.title || settings.displayName || site.name;
  const substack = links.find(
    (l) => l.platform.toLowerCase() === "substack",
  )?.url;
  const url = (settings.website || site.url).replace(/\/$/, "");
  return {
    settings,
    about,
    links,
    email,
    name,
    substack,
    url,
    description: settings.description || site.description,
    photo: about?.fields.photo || site.photo,
  };
}
export const publicSite = cache(async () => {
  if (!enabled) return profile([]);
  await connection();
  const { database } = await import("./server");
  const { data, error } = await database()
    .from("study_public")
    .select("*")
    .in("kind", ["about", "socials", "settings"]);
  if (error) throw Error("Unable to load published site settings.");
  return profile(
    data.map((r) => ({ ...r, data: snapshot.parse(r.data) })) as Published[],
  );
});
function csv(value?: string) {
  return (
    value
      ?.split(",")
      .map((v) => v.trim())
      .filter(Boolean) || []
  );
}
export function indexLibrary(list: Published[]) {
  return {
    byId: new Map(list.map((row) => [row.id, row])),
    settings: profile(list).settings,
  };
}
export function entryFor(
  item: Published,
  { byId, settings }: ReturnType<typeof indexLibrary>,
  preview = false,
): Entry | undefined {
  const { kind, data: d } = item;
  if (single(kind)) return;
  const f = d.fields,
    group = section(kind);
  const levels: Partial<Record<Kind, string>> = {};
  let parent = d.parent;
  const ordering = [d.position];
  for (let i = 0; parent && i < 3; i++) {
    const p = byId.get(parent);
    if (!p) {
      if (!preview) return;
      break;
    }
    levels[p.kind] = p.data.title;
    parent = p.data.parent;
    ordering.unshift(p.data.position);
  }
  if (parent && !preview) return;

  const external = kind === "article" && !!f.source && f.source !== "Local";
  const meta = schema.parse({
    title: d.title || "Untitled",
    description: f.description,
    subtitle: f.subtitle,
    draft: false,
    featured:
      d.featured ||
      [
        settings.featuredProject,
        settings.featuredLesson,
        settings.featuredArticle,
      ][["projects", "learn", "writing"].indexOf(group)] === d.slug,
    category: f.category,
    tags: csv(f.tags),
    technologies: csv(f.technologies),
    prerequisites: csv(f.prerequisites),
    related: csv(f.related),
    year: f.year,
    date:
      f.date || (kind === "article" ? item.released?.slice(0, 10) : undefined),
    updated: f.updated,
    status: f.status,
    cover: f.cover,
    thumbnail: f.thumbnail,
    screenshots: d.screenshots,
    video: f.video,
    github: f.github,
    demo: f.demo,
    writeup: f.writeup,
    original: f.original,
    canonical: f.canonical,
    accent: f.accent,
    external,
    minutes:
      Number(f.minutes) ||
      Math.max(1, Math.ceil(d.body.split(/\s+/).length / 210)),
    kind:
      kind === "subject" ? "subject" : group === "learn" ? "lesson" : undefined,
    subject: levels.subject || f.subject,
    course: levels.course || f.course,
    chapter: levels.chapter || f.chapter,
    difficulty: f.difficulty,
    order: d.position,
  });
  return {
    ...meta,
    section: group,
    slug: d.slug,
    fixture: false,
    body: [
      d.body,
      ...d.parts
        .filter((p) => !p.hidden)
        .map((p) => "## " + p.title + "\n\n" + p.body),
    ].join("\n\n"),
    href: external ? f.original! : "/" + group + "/" + d.slug,
    stored: true,
    author: f.author,
    seoTitle: f.seoTitle,
    seoDescription: f.seoDescription,
    resources: d.resources,
    icon: f.icon,
    start: f.start,
    completion: f.completion,
    level: kind,
    ordering,
  };
}
export type ContactData = {
  name: string;
  links: Doc["links"];
  email: string;
  contact?: string;
};
