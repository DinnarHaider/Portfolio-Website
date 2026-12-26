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

function fold(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().trim();
}
// One missing, extra, swapped or mistyped letter. Keep short terms exact.
function nearby(query: string, word: string) {
  if (
    query.length < 4 ||
    query.length > 42 ||
    Math.abs(query.length - word.length) > 1
  )
    return false;
  let i = 0;
  while (i < query.length && query[i] === word[i]) i++;
  if (query.length !== word.length) {
    const [long, short] =
      query.length > word.length ? [query, word] : [word, query];
    return long.slice(i + 1) === short.slice(i);
  }
  return (
    query.slice(i + 1) === word.slice(i + 1) ||
    (query[i] === word[i + 1] &&
      query[i + 1] === word[i] &&
      query.slice(i + 2) === word.slice(i + 2))
  );
}

const fields = new WeakMap<
  Result,
  { title: string; topics: string; body: string; words: string[] }
>();
function score(row: Result, query: string, terms: string[]) {
  let data = fields.get(row);
  if (!data) {
    const title = fold(row.title);
    const topics = fold(
      [
        row.section,
        row.subject,
        row.course,
        row.category,
        row.chapter,
        ...row.tags,
        ...row.technologies,
      ].join(" "),
    );
    const body = fold(row.text);
    data = {
      title,
      topics,
      body,
      words: (title + " " + topics + " " + fold(row.description)).split(
        /[^\p{L}\p{N}]+/u,
      ),
    };
    fields.set(row, data);
  }
  let value =
    data.title === query
      ? 100
      : data.title.startsWith(query)
        ? 45
        : data.title.includes(query)
          ? 25
          : 0;
  for (const term of terms) {
    if (data.title.includes(term)) value += 16;
    else if (data.topics.includes(term)) value += 9;
    else if (data.body.includes(term)) value += 4;
    else if (data.words.some((w) => nearby(term, w))) value += 1;
    else return 0;
  }
  return value;
}
export function rank(rows: Result[], q: string, index?: Map<string, Result>) {
  const query = fold(q);
  if (!query) return rows;
  const terms = query.split(/\s+/);
  return rows
    .map((row) => ({
      row,
      score: score(index?.get(row.href) || row, query, terms),
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.row);
}
export function matches(row: Result, q: string) {
  return rank([row], q).length > 0;
}

export function recommendations(entry: Entry, rows: Entry[]) {
  const topics = (e: Entry) =>
    [
      ...e.tags,
      ...e.technologies,
      e.category,
      e.subject,
      e.course,
      e.kind === "subject" ? e.title : null,
    ]
      .filter((v): v is string => !!v)
      .map(fold);
  const tags = new Set(topics(entry));
  function links(a: Entry, b: Entry) {
    return a.related.some(
      (ref) =>
        ref === b.href || ref === b.section + "/" + b.slug || ref === b.slug,
    );
  }
  return rows
    .filter((v) => v.href !== entry.href)
    .map((v) => {
      const sameSubject =
        entry.kind === "subject" &&
        v.section === "learn" &&
        v.subject === entry.title;
      const score = sameSubject
        ? 1000
        : links(entry, v)
          ? 100
          : links(v, entry)
            ? 70
            : topics(v).filter((t) => tags.has(t)).length * 5;
      return { v, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ v }) => v);
}
