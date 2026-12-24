import { site } from "@/config/site";
import type { Metadata } from "next";
export function meta(
  path: string,
  title: string,
  description = site.description,
  article = false,
): Metadata {
  const name = title === site.name ? title : title + " — " + site.name;
  const canonical = site.url ? site.url + path : undefined;
  const images = site.url
    ? [site.url + "/og?path=" + encodeURIComponent(path)]
    : undefined;
  return {
    title,
    description,
    alternates: { canonical, types: { "application/rss+xml": "/rss.xml" } },
    openGraph: {
      title: name,
      description,
      images,
      url: canonical,
      type: article ? "article" : "website",
    },
    twitter: { title: name, description, card: "summary_large_image", images },
    robots: site.preview ? { index: false } : undefined,
  };
}
export function jsonLd(value: object) {
  return JSON.stringify({
    "@context": "https://schema.org",
    ...value,
  }).replaceAll("<", "\\u003c");
}
