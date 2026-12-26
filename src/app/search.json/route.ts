import { entries, publicIndex } from "@/lib/content";
import { collections } from "@/lib/schema";
import { toResult } from "@/lib/search";

export async function GET(request: Request) {
  const scope = new URL(request.url).searchParams.get("section");
  if (scope !== null) {
    const section = collections.find((name) => name === scope);
    if (!section) return new Response(null, { status: 400 });
    // Archive cards already contain their metadata. Only request missing body text.
    const rows = await entries(section, false);
    return Response.json(
      rows
        .filter((row) => !row.external && row.body)
        .map((row) => ({
          href: row.href,
          text: toResult(row).text,
        })),
    );
  }
  const { rows } = await publicIndex();
  return Response.json(rows.map(toResult));
}
