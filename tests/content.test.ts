import { it, expect } from "vitest";
import { parseEntry, slugify, published, schema } from "../src/lib/schema";
import { rank, recommendations, matches, toResult } from "../src/lib/search";
import { mergeFeed } from "../src/lib/feed";
import { readFileSync } from "node:fs";
const src =
  "---\ntitle: Entry\ndraft: false\ndate: 2026-01-04\ntags: [example]\n---\nAn equation.";
const entry = parseEntry("entry.mdx", src, "writing");
it("parses dates, content and links", () => {
  expect(entry.href).toBe("/writing/entry");
  expect(entry.date).toBe("2026-01-04");
  expect(entry.body.trim()).toBe("An equation.");
});
it("normalizes unicode slugs", () =>
  expect(slugify("  Café -- Test 1! ")).toBe("cafe-test-1"));
it("rejects invalid dates, fields, links and flags", () => {
  for (const extra of [
    { date: "2021-02-30" },
    { draf: true },
    { github: "javascript:alert()" },
    { draft: "true" },
    { external: true },
  ])
    expect(schema.safeParse({ title: "test", ...extra }).success).toBe(false);
  expect(() => parseEntry("a.mdx", "text", "learn")).toThrow(/a.mdx/);
});
it("omits drafts and production fixtures", () => {
  const all = [entry, { ...entry, draft: true }, { ...entry, fixture: true }];
  expect(published(all, false)).toEqual([entry]);
  expect(published(all, true)).toHaveLength(2);
});
it("matches terms across content, title and tags", () => {
  expect(matches(toResult(entry), "ENTRY equation example")).toBe(true);
  expect(matches(toResult(entry), "entry other")).toBe(false);
});
it("imports only metadata, deduplicating local and remote links", () => {
  const item =
    "<item><title>Post</title><link>https://example.org/p/1?ref=abc</link><description>Private</description></item>";
  const xml = "<rss><channel>" + item + item + "</channel></rss>";
  const imported = mergeFeed([], xml);
  expect(imported).toHaveLength(1);
  expect(JSON.stringify(imported)).not.toContain("Private");
  expect(
    mergeFeed([{ ...entry, original: "https://example.org/p/1/" }], xml),
  ).toHaveLength(1);
  expect(() => mergeFeed([], "bad")).toThrow();
});
it.each(["lesson", "project", "article", "subject"])(
  "starts %s templates as valid private drafts",
  (name) => {
    const file = readFileSync(
      "content/templates/" + name + ".mdx",
      "utf8",
    ).replace('""', '"Test"');
    expect(parseEntry("test.mdx", file, "learn").draft).toBe(true);
  },
);

it("preserves editorial metadata in archive projections", () => {
  const sample = parseEntry(
    "example.mdx",
    `---
title: Example
technologies: [SVG]
status: Concept
selected: true
accent: "#cc8855"
canonical: https://example.org/story
---
`,
    "projects",
  );
  expect(toResult(sample)).toMatchObject({
    technologies: ["SVG"],
    status: "Concept",
    selected: true,
    accent: "#cc8855",
  });
  expect(schema.safeParse({ title: "x", accent: "var(--bad)" }).success).toBe(
    false,
  );
  expect(
    schema.safeParse({ title: "x", canonical: "javascript:alert(1)" }).success,
  ).toBe(false);
});

it("orders title hits above tags and text and bounds fuzzy matches", () => {
  const title = toResult({ ...entry, title: "Résumé margins" });
  const body = toResult({ ...entry, body: "Margins in books" });
  const tag = toResult({ ...entry, tags: ["Margins"] });
  expect(rank([body, tag, title], "margins")).toEqual([title, tag, body]);
  for (const q of ["resume", "margnis", "marginss", "marins", "margens"])
    expect(rank([title], q)).toEqual([title]);
  expect(rank([title], "marjns")).toEqual([]);
  expect(rank([body], "margnis")).toEqual([]);
});
it("ranks deliberate cross-section references and omits unrelated pages", () => {
  const project = {
    ...entry,
    section: "projects" as const,
    slug: "ink",
    href: "/projects/ink",
    tags: [],
  };
  const shared = {
    ...entry,
    href: "/learn/research",
    slug: "research",
    section: "learn" as const,
  };
  const other = { ...project, slug: "other", href: "/projects/other" };
  expect(
    recommendations({ ...entry, related: ["projects/ink"] }, [
      entry,
      other,
      shared,
      project,
    ]),
  ).toEqual([project, shared]);
});
