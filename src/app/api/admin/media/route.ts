import { boundedBody } from "@/lib/cms/body";
import {
  authorized,
  denied,
  sameSite,
  database,
  reply,
  limit,
} from "@/lib/cms/server";
import { fileTypeFromBuffer } from "file-type";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { z } from "zod";
export async function POST(req: Request) {
  if (!sameSite(req) || !(await authorized())) return denied();
  if (!(await limit("upload", 30)))
    return reply({ error: "Wait a minute before more uploads." }, 429);
  try {
    const form = await (await boundedBody(req, 4150000)).formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > 4000000)
      throw Error();
    let buffer: Uint8Array = new Uint8Array(await file.arrayBuffer());
    const original = buffer;
    const type = await fileTypeFromBuffer(buffer);
    if (
      !type ||
      !["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(
        type.mime,
      ) ||
      type.mime !== file.type
    )
      throw Error();
    const pdf = type.mime === "application/pdf",
      mime = pdf ? type.mime : "image/webp";
    if (pdf) {
      const doc = await PDFDocument.load(buffer);
      if (!doc.getPageCount()) throw Error();
    } else
      buffer = await sharp(buffer, { limitInputPixels: 30000000 })
        .rotate()
        .resize({
          width: 2560,
          height: 2560,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 90 })
        .toBuffer();
    if (buffer.byteLength > 4000000) throw Error();
    const db = database(),
      bucket = db.storage.from("study-files");
    const replace = form.get("replace");
    const old = replace
      ? (
          await db
            .from("study_media")
            .select("*")
            .eq("id", z.uuid().parse(replace))
            .single()
        ).data
      : null;
    if (replace && (!old || mime !== old.mime)) throw Error();
    const path = crypto.randomUUID() + (pdf ? ".pdf" : ".webp");
    const { error } = await bucket.upload(path, buffer, {
      contentType: mime,
      upsert: false,
    });
    if (error) throw Error();
    const originals = db.storage.from("study-originals");
    const original_path = pdf ? null : crypto.randomUUID() + "." + type.ext;
    if (original_path) {
      const result = await originals.upload(original_path, original, {
        contentType: type.mime,
        upsert: false,
      });
      if (result.error) {
        await bucket.remove([path]);
        throw Error();
      }
    }
    const info = {
      original_path,
      original_bytes: pdf ? 0 : original.byteLength,
      path,
      bytes: buffer.byteLength,
      mime,
      updated_at: new Date().toISOString(),
    };
    const table = db.from("study_media");
    const result = await (
      old
        ? table.update(info).eq("id", old.id).eq("path", old.path)
        : table.insert({ ...info, name: file.name.slice(0, 180) })
    )
      .select("id")
      .single();
    if (result.error) {
      if (original_path) await originals.remove([original_path]);
      await bucket.remove([path]);
      throw Error();
    }
    if (old) await bucket.remove([old.path]);
    if (old?.original_path) await originals.remove([old.original_path]);
    return reply(result.data);
  } catch {
    return reply(
      {
        error:
          "Upload failed. Use a valid JPEG, PNG, WebP or PDF up to 4 MB. Replacement must match the stored type.",
      },
      400,
    );
  }
}
