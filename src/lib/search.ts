import type { Entry } from "./schema";
export function toResult(e: Entry) {
  const {
    icon,
    level,
    title,
    href,
    section,
    description,
    fixture,
    category,
    subject,
    course,
    chapter,
    tags,
    year,
    date,
    thumbnail,
    technologies,
    status,
    github,
    demo,
    accent,
    selected,
    cover,
    minutes,
    kind,
    featured,
    external,
  } = e;
  const text = [
    icon,
    level,
    title,
    description,
    e.subtitle,
    subject,
    course,
    chapter,
    category,
    ...tags,
    ...e.technologies,
    e.body.replace(/<[^>]*>|[\x60#*_]/g, " "),
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ");
  return {
    icon,
    level,
    title,
    href,
    section,
    description,
    fixture,
    category,
    subject,
    course,
    chapter,
    tags,
    year,
    date,
    thumbnail,
    technologies,
    status,
    github,
    demo,
    accent,
    selected,
    cover,
    minutes,
    kind,
    featured,
    external,
    text,
  };
}
export type Result = ReturnType<typeof toResult>;
export function matches(row: Result, q: string) {
  const text = row.text.toLowerCase();
  return q
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => text.includes(term));
}
