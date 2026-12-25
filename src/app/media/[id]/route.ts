import { configured, database, authorized } from "@/lib/cms/server";
import { z } from "zod";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const missing = () =>
    new Response(null, {
      status: 404,
      headers: { "Cache-Control": "private,no-store" },
    });
  if (!configured || !z.uuid().safeParse(id).success) return missing();
  const original = new URL(req.url).searchParams.has("original");
  if (original && !(await authorized())) return missing();
  const db = database();
  const { data: m } = await db
    .from("study_media")
    .select("mime,path,visible,original_path")
    .eq("id", id)
    .maybeSingle();
  if (!m || (original ? !m.original_path : !m.visible && !(await authorized())))
    return missing();
  const { data } = await db.storage
    .from(original ? "study-originals" : "study-files")
    .download(original ? m.original_path : m.path);
  if (!data) return missing();
  return new Response(data, {
    headers: {
      "Cache-Control": "private,no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": original ? "application/octet-stream" : m.mime,
      "Content-Disposition":
        original ||
        m.mime === "application/pdf" ||
        new URL(req.url).searchParams.has("download")
          ? "attachment"
          : "inline",
    },
  });
}
