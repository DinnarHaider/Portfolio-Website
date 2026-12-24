import { site } from "@/config/site";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: site.preview ? "/" : "/search",
      allow: site.preview ? undefined : "/",
    },
    sitemap: site.url ? site.url + "/sitemap.xml" : undefined,
  };
}
