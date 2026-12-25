import { publicIndex } from "@/lib/content";
import { toResult } from "@/lib/search";
export async function GET() {
  const { rows } = await publicIndex();
  return Response.json(rows.map(toResult));
}
