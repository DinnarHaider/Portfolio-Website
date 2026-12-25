import "server-only";
import { database } from "./server";
import { rowSchema, type Row, type Media } from "./model";
export async function all(
  table: "study_items" | "study_history" | "study_media" | "study_public",
  item?: string,
) {
  const out: unknown[] = [];
  for (;;) {
    let query = database()
      .from(table)
      .select("*")
      .order("id")
      .range(out.length, out.length + 499);
    if (item) query = query.eq("item_id", item);
    const { data, error } = await query;
    if (error)
      throw Error(
        "Could not read stored data. Check migrations and permissions.",
      );
    out.push(...data);
    if (data.length < 500) return out;
  }
}
export async function rows() {
  return (await all("study_items")).map((r) => rowSchema.parse(r));
}
export async function media() {
  return (await all("study_media")) as Media[];
}
export async function write(items: Row[]) {
  if (!items.length) return;
  const { error } = await database().rpc("study_write", { changes: items });
  if (error)
    throw Error(
      error.code === "40001"
        ? "A newer version exists. Copy your changes and reload."
        : error.code === "23505"
          ? "That URL or record already exists."
          : "Save failed. Check the hierarchy and publication details.",
    );
}
