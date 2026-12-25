import { expect, it } from "vitest";
import { boundedBody } from "../src/lib/cms/body";
import { meta, jsonLd } from "../src/lib/metadata";

it("caps streamed admin bodies by byte count without relying on Content-Length", async () => {
  const request = () =>
    new Request("https://example.org", { method: "POST", body: "abé" });
  expect(await (await boundedBody(request(), 4)).text()).toBe("abé");
  await expect(boundedBody(request(), 3)).rejects.toThrow("too large");
});
it("preserves multipart boundaries for private files", async () => {
  const data = new FormData();
  data.set("file", new File(["hello"], "test.txt"));
  const response = await boundedBody(
    new Request("https://example.org", { method: "POST", body: data }),
    4096,
  );
  const file = (await response.formData()).get("file") as File;
  expect(await file.text()).toBe("hello");
});
it("resolves social metadata and escapes structured data", () => {
  const info = {
    name: "Study",
    url: "https://example.org",
    settings: { sharingImage: "/media/cover", indexing: "Block" },
  };
  const tags = meta("/learn", "Learn", "Notes", false, info);
  expect(tags.openGraph?.images).toEqual(["https://example.org/media/cover"]);
  expect(tags.robots).toEqual({ index: false });
  expect(jsonLd({ name: "</script>" })).not.toContain("<");
});
