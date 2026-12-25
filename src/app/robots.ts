import { publicSite } from "@/lib/cms/public";
import { site } from "@/config/site";
export default async function robots() {
  const p = await publicSite();
  return {
    rules: {
      userAgent: "*",
      disallow:
        site.preview || p.settings.indexing === "Block"
          ? "/"
          : ["/search", "/admin", "/preview", "/api/admin"],
    },
    sitemap: p.url ? p.url + "/sitemap.xml" : undefined,
  };
}
