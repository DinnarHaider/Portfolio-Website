import { expect, it, vi, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { blank, type Row } from "../src/lib/cms/model";
import { tools } from "../src/lib/cms/tools";
import { fromFiles } from "../src/lib/cms/migration";

const written = vi.hoisted(() => [] as Row[]);
vi.mock("server-only", () => ({}));
vi.mock("@/lib/feed", () => import("../src/lib/feed"));
vi.mock("../src/lib/cms/server", () => ({ limit: async () => true }));
vi.mock("../src/lib/cms/data", () => ({
  write: async (rows: Row[]) => written.push(...rows),
}));
afterEach(() => {
  written.length = 0;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("imports only new feed metadata as private drafts and skips repeat syncs", async () => {
  const settings = blank("settings");
  settings.work.fields.feed = "https://example.substack.com/feed";
  const post = `<item><title>Notebook</title><link>https://example.substack.com/p/notes</link>
    <pubDate>Tue, 10 Feb 2026 12:00:00 GMT</pubDate><description>Excerpt</description>
    <enclosure url="https://example.org/image.jpg" /><content:encoded>Full article</content:encoded></item>`;
  const fetchFeed = vi.fn(
    async () => new Response(`<rss><channel>${post}${post}</channel></rss>`),
  );
  vi.stubGlobal("fetch", fetchFeed);
  const sync = () => tools({ action: "sync" }, [settings, ...written]);
  expect(await sync()).toEqual({ count: 1 });
  expect(await sync()).toEqual({ count: 0 });
  expect(written).toHaveLength(1);
  expect(written[0]).toMatchObject({
    kind: "article",
    state: "draft",
    live: null,
    work: {
      title: "Notebook",
      body: "",
      fields: {
        source: "Substack",
        date: "2026-02-10",
        description: "Excerpt",
        cover: "https://example.org/image.jpg",
        original: "https://example.substack.com/p/notes",
      },
    },
  });
  expect(JSON.stringify(written)).not.toContain("Full article");
});

it("reviews repository imports, skips unsupported JSX and rejects a changed plan", async () => {
  const root = mkdtempSync(join(tmpdir(), "study-import-"));
  try {
    for (const section of ["projects", "learn", "writing"])
      mkdirSync(join(root, "content", section), { recursive: true });
    const file = join(root, "content", "learn", "example.mdx");
    const front = "---\ntitle: Lesson\nkind: lesson\n---\n";
    writeFileSync(file, front + "<Parabola />");
    writeFileSync(
      join(root, "content", "learn", "skip.mdx"),
      front + "<Unknown />",
    );
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const plan = await fromFiles([]);
    expect(plan?.slugs).toEqual(["learn/example"]);
    expect(plan?.skipped).toHaveLength(1);
    expect(written).toHaveLength(0);
    writeFileSync(file, front + "Revised\n\n<Parabola />");
    await expect(fromFiles([], plan?.digest)).rejects.toThrow(/Source changed/);
    await fromFiles([], (await fromFiles([]))?.digest);
    expect(written).toHaveLength(1);
    expect(written[0].state).toBe("draft");
    expect(written[0].work.body).toContain('"type":"Parabola"');
    expect((await fromFiles(written))?.slugs).toEqual([]);
  } finally {
    vi.restoreAllMocks();
    rmSync(root, { recursive: true, force: true });
  }
});
