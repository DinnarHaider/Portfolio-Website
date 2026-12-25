import { publicSite } from "@/lib/cms/public";

import { entries } from "@/lib/content";
import { XMLBuilder } from "fast-xml-parser";
export async function GET(request: Request) {
  const site = await publicSite();
  const base = site.url || new URL(request.url).origin;
  const item = (await entries("writing"))
    .filter((e) => !e.fixture)
    .map((e) => ({
      title: e.title,
      link: new URL(e.href, base).href,
      description: e.description,
      pubDate: e.date ? new Date(e.date).toUTCString() : undefined,
    }));
  const xml = new XMLBuilder({ ignoreAttributes: false }).build({
    rss: {
      "@_version": "2.0",
      channel: {
        title: site.name,
        description: site.description,
        link: base,
        item,
      },
    },
  });
  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
