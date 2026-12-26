import { expect, test } from "vitest";
import { contentFiles } from "../src/lib/content-files";

test("an omitted directory is an empty collection", () => {
  expect(contentFiles("content/missing-collection")).toEqual([]);
});

test("a file in place of a directory still raises an error", () => {
  expect(() => contentFiles("package.json")).toThrow(/ENOTDIR/);
});
