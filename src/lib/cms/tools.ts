import { z } from "zod";
import { createHash } from "node:crypto";
import { XMLParser } from "fast-xml-parser";
import { all, media, write } from "./data";
import { database, limit } from "./server";
import { blank, rowSchema, rss, type Row } from "./model";
import { mergeFeed } from "@/lib/feed";
import { fromFiles } from "./migration";
export const assetInfo = z.object({
  name: z.string().trim().min(1).max(180),
  alt: z.string().max(500),
  caption: z.string().max(1200),
  folder: z.string().max(100),
  visible: z.boolean(),
});
const backup = z.object({
  format: z.literal("study-1"),
  items: z.array(rowSchema),
  assets: z.array(assetInfo.extend({ id: z.uuid(), path: z.string() })),
  history: z.array(
    z.object({
      item_id: z.uuid(),
      version: z.int32().positive(),
      snapshot: rowSchema,
      created_at: z.iso.datetime({ offset: true }),
    }),
  ),
});
async function restore(data: unknown, list: Row[], approval?: unknown) {
  const b = backup.parse(data);
  const files = await media();
  const assets = b.assets.flatMap((a) => {
    const existing = files.find((f) => f.id === a.id && f.path === a.path);
    return existing ? [{ ...existing, ...a, visible: existing.visible }] : [];
  });
  const changes = b.items.map((r) => {
    const current = list.find((v) => v.id === r.id);
    if (current && current.kind !== r.kind) throw Error("Item type differs.");
    for (const s of [r.live, r.queued])
      if (
        s &&
        (s.slug !== r.slug ||
          s.links.some((l) => l.hidden) ||
          s.parts.some((p) => p.hidden) ||
          s.fields.feed)
      )
        throw Error("Invalid public snapshot.");
    if (!r.version) throw Error("Invalid backup version.");
    return { ...r, version: current?.version || 0, restore_version: r.version };
  });
  const matching = b.history.filter(
    (h) =>
      h.item_id === h.snapshot.id &&
      h.version === h.snapshot.version &&
      b.items.some((i) => i.id === h.item_id && i.version > h.version),
  );
  if (matching.length !== b.history.length)
    throw Error("Invalid revision history.");
  const digest = createHash("sha256")
    .update(JSON.stringify([b, changes, assets]))
    .digest("hex");
  const summary = {
    digest,
    created: changes.filter((r) => !r.version).length,
    updated: changes.filter((r) => r.version).map((r) => r.work.title),
    media: assets.length,
    missing: b.assets.length - assets.length,
    history: matching.length,
    live: changes.filter((r) => r.live || r.queued).map((r) => r.work.title),
  };
  if (!approval) return summary;
  if (approval !== digest) throw Error("The preview changed. Review it again.");
  // Existing items retain their own history. Only rehydrate history for
  // newly inserted records, preserving the original version sequence.
  const revisions = matching.filter(
    (h) => !list.some((i) => i.id === h.item_id),
  );
  const { error } = await database().rpc("study_restore", {
    changes,
    revisions,
    assets,
  });
  if (error)
    throw Error(
      "Restore rolled back. Check versions, slugs and related items.",
    );
}
async function sync(list: Row[]) {
  const feed = rss.parse(
    list.find((r) => r.kind === "settings")?.work.fields.feed,
  );
  const response = await fetch(feed, {
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!response.ok || !response.body) throw Error("Cannot load feed.");
  const reader = response.body.getReader(),
    chunks: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > 2000000) {
      await reader.cancel();
      throw Error("Feed exceeds 2 MB.");
    }
    chunks.push(value);
  }
  const xml = Buffer.concat(chunks).toString();
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw Error("Unsupported feed.");
  const posts = mergeFeed([], xml);
  const meta = [
    new XMLParser({
      ignoreAttributes: false,
      processEntities: false,
      parseTagValue: false,
    }).parse(xml)?.rss?.channel?.item || [],
  ].flat();
  const rows: Row[] = [];
  for (const e of posts) {
    const u = new URL(e.original!);
    if (
      u.protocol !== "https:" ||
      list.some(
        (v) =>
          v.work.fields.original?.split(/[?#]/)[0].replace(/\/$/, "") ===
          e.original!.split(/[?#]/)[0].replace(/\/$/, ""),
      )
    )
      continue;
    const item = meta.find((v) => v.link === e.original);
    const cover = item?.enclosure?.["@_url"];
    const r = blank("article");
    r.slug = e.slug.slice(0, 130).replace(/-$/, "") || "post";
    if ([...list, ...rows].some((v) => v.slug === r.slug))
      r.slug += "-" + r.id.slice(0, 6);
    r.work.title = e.title;
    r.work.fields = {
      date: e.date,
      source: "Substack",
      original: e.original,
      category: "Substack",
      description: String(item?.description || "")
        .replace(/<[^>]*>/g, "")
        .slice(0, 420),
      cover:
        typeof cover === "string" && cover.startsWith("https://")
          ? cover
          : undefined,
    };
    rows.push(rowSchema.parse(r));
  }
  await write(rows);
  return { count: rows.length };
}
export async function tools(
  input: unknown,
  list: Row[],
): Promise<object | void> {
  const a = z
    .object({
      action: z.string(),
      id: z.uuid().optional(),
      data: z.unknown().optional(),
      approval: z.string().optional(),
    })
    .parse(input);
  if (!(await limit("tools", 40))) throw Error("Please wait a minute.");
  if (a.action === "sync") return sync(list);
  if (a.action === "backup")
    return {
      format: "study-1",
      items: list,
      history: await all("study_history"),
      assets: await media(),
    };
  if (a.action === "restore") return restore(a.data, list, a.approval);
  if (a.action === "files") return fromFiles(list, a.approval);
  if (!a.id) throw Error("Missing file.");
  const db = database();
  const m = (await media()).find((v) => v.id === a.id);
  if (!m) throw Error("File unavailable.");
  const info = a.action === "asset" ? assetInfo.parse(a.data) : null;
  if (!info || (!info.visible && m.visible)) {
    if (list.some((r) => JSON.stringify(r).includes(m.id)))
      throw Error(
        "This file is referenced by saved content. Remove those references first.",
      );
    if (
      !info &&
      (await all("study_history")).some((r) => JSON.stringify(r).includes(m.id))
    )
      throw Error(
        "This file is part of revision history. Keep it private instead.",
      );
  }
  if (info) {
    const { error } = await db
      .from("study_media")
      .update({ ...info, updated_at: new Date().toISOString() })
      .eq("id", m.id);
    if (error) throw Error("Could not update media.");
  } else if (a.action === "remove") {
    if (m.original_path) {
      const original = await db.storage
        .from("study-originals")
        .remove([m.original_path]);
      if (original.error) throw Error("Could not remove original.");
    }
    const { error } = await db.storage.from("study-files").remove([m.path]);
    if (error) throw Error("Could not remove storage object.");
    const removed = await db.from("study_media").delete().eq("id", m.id);
    if (removed.error) throw Error("Check the media metadata.");
  } else throw Error("Unknown operation.");
}
