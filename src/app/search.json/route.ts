import { entries } from "@/lib/content";
import { collections } from "@/lib/schema";
import { toResult } from "@/lib/search";
export const dynamic = "force-static";
export async function GET() {
  return Response.json(
    (await Promise.all(collections.map(entries))).flat().map(toResult),
  );
}
