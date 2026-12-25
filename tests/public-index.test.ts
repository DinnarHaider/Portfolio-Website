import { it, expect, vi } from "vitest";
import { baseDoc } from "../src/lib/cms/model";
import { catalog, type Published } from "../src/lib/cms/public";
import { publicIndex } from "../src/lib/content";
vi.mock("server-only", () => ({}));
vi.mock("../src/lib/cms/public", async (original) => ({
  ...(await original<typeof import("../src/lib/cms/public")>()),
  catalog: vi.fn(),
}));
it("reads a single catalog per index and drops lessons as soon as a parent is unpublished", async () => {
  const item = (
    kind: Published["kind"],
    parent: string | null = null,
  ): Published => ({
    kind,
    id: crypto.randomUUID(),
    released: null,
    data: {
      ...baseDoc(kind),
      title: kind,
      slug: "check-" + kind,
      position: 0,
      parent,
    },
  });
  const subject = item("subject"),
    lesson = item("lesson", subject.id);
  vi.mocked(catalog)
    .mockResolvedValueOnce([subject, lesson])
    .mockResolvedValueOnce([lesson]);
  const first = await publicIndex();
  expect(catalog).toHaveBeenCalledTimes(1);
  expect(first.rows.find((row) => row.slug === lesson.data.slug)?.subject).toBe(
    subject.data.title,
  );
  expect(
    (await publicIndex()).rows.some((row) => row.slug === lesson.data.slug),
  ).toBe(false);
  expect(catalog).toHaveBeenCalledTimes(2);
});
