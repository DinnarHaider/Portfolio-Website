import { boundedBody } from "@/lib/cms/body";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import {
  authorized,
  database,
  denied,
  limit,
  reply,
  sameSite,
} from "@/lib/cms/server";
import { all, media, rows, write } from "@/lib/cms/data";
import {
  blank,
  change,
  effective,
  operations,
  rowSchema,
} from "@/lib/cms/model";
import { tools } from "@/lib/cms/tools";
export async function POST(req: Request) {
  if (!sameSite(req) || !(await authorized())) return denied();
  try {
    if (!(await limit("dashboard", 240)))
      return reply({ error: "Too many requests. Wait a minute." }, 429);
    const a = await (await boundedBody(req, 4000000)).json();
    if (a.action === "history")
      return reply({
        history: await all("study_history", z.uuid().parse(a.id)),
      });
    if (a.action === "save") {
      const input = rowSchema.parse(a.item);
      const { data, error } = await database()
        .from("study_items")
        .select("*")
        .eq("id", input.id)
        .maybeSingle();
      if (error) throw Error("Could not load the current version.");
      const prev = data
        ? rowSchema.parse(data)
        : {
            ...blank(input.kind),
            id: input.id,
          };
      const item = change(
        prev,
        input,
        z.enum(operations).parse(a.operation),
        z.iso.datetime().optional().parse(a.due),
      );
      if (a.operation === "publish" || a.operation === "schedule") {
        const text = JSON.stringify(
          a.operation === "schedule" ? item.queued : item.live,
        );
        const referenced = [...text.matchAll(/\/media\/([a-f\d-]{36})/gi)].map(
          (m) => m[1],
        );
        if (referenced.length) {
          const allowed = new Set(
            (await media()).filter((m) => m.visible).map((m) => m.id),
          );
          if (referenced.some((id) => !allowed.has(id)))
            throw Error(
              "Make referenced files public in Media before releasing this item.",
            );
        }
      }
      await write([item]);
      if (a.operation !== "save") revalidatePath("/", "layout");
      return reply({
        item: {
          ...item,
          version: item.version + 1,
          updated_at: new Date().toISOString(),
        },
      });
    }
    if (a.action === "list") {
      const [items, assets] = await Promise.all([rows(), media()]);
      return reply({ items: items.map((r) => effective(r)), assets });
    }
    const current = (await rows()).map((r) => effective(r));
    if (a.action === "delete") {
      const id = z.uuid().parse(a.id);
      const { data, error } = await database()
        .from("study_items")
        .delete()
        .eq("id", id)
        .eq("state", "trashed")
        .eq("version", z.int32().parse(a.version))
        .select("id");
      if (error || !data?.length)
        throw Error("Restore or move dependent items first, then refresh.");
    } else if (a.action === "order") {
      const ids = z.array(z.uuid()).parse(a.ids);
      await write(
        ids.map((id, i) => {
          const r = current.find((v) => v.id === id);
          if (!r || r.kind !== "lesson" || r.version !== a.versions[id])
            throw Error("Lesson changed. Refresh first.");
          return {
            ...r,
            position: i,
            live: r.live && { ...r.live, position: i },
            queued: r.queued && { ...r.queued, position: i },
          };
        }),
      );
    } else {
      const result = await tools(a, current);
      if (result) return reply(result);
    }
    revalidatePath("/", "layout");
    return reply({ ok: true });
  } catch (e) {
    const message =
      e instanceof z.ZodError
        ? e.issues
            .slice(0, 3)
            .map((v) => v.path.join(".") + " – " + v.message)
            .join(" · ")
        : e instanceof Error
          ? e.message
          : "Could not complete the request.";
    return reply({ error: message.slice(0, 400) }, 400);
  }
}
