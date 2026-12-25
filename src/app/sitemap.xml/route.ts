import { publicSite } from "@/lib/cms/public";
import { sections } from "@/config/site";
import { entries } from "@/lib/content";
import { collections } from "@/lib/schema";
import { XMLBuilder } from "fast-xml-parser";
export async function GET(request: Request) {
  const site = await publicSite();
  const base = site.url || new URL(request.url).origin;
  const rows = (await Promise.all(collections.map(entries))).flat();
  const paths = [
    "/",
    ...sections.map((s) => "/" + s),
    ...rows.filter((e) => !e.fixture && !e.external).map((e) => e.href),
  ];
  const xml = new XMLBuilder({ ignoreAttributes: false }).build({
    urlset: {
      "@_xmlns": "http://www.sitemaps.org/schemas/sitemap/0.9",
      url: paths.map((p) => ({ loc: new URL(p, base).href })),
    },
  });
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
