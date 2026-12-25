import { site } from "@/config/site";
import type { Metadata } from "next";
export function meta(
  path: string,
  title: string,
  description = site.description,
  article = false,
  info?: {
    name: string;
    url: string;
    settings: { indexing?: string; sharingImage?: string };
  },
): Metadata {
  const base = info?.url || site.url,
    display = info?.name || site.name;
  const name = title === display ? title : title + " — " + display;
  const canonical = base ? base + path : undefined;
  const images = info?.settings.sharingImage
    ? [
        base
          ? new URL(info.settings.sharingImage, base).href
          : info.settings.sharingImage,
      ]
    : base
      ? [base + "/og?path=" + encodeURIComponent(path)]
      : undefined;
  return {
    title,
    description,
    alternates: {
      canonical,
      types: { "application/rss+xml": (base || "") + "/rss.xml" },
    },
    openGraph: {
      title: name,
      description,
      images,
      url: canonical,
      type: article ? "article" : "website",
    },
    twitter: { title: name, description, card: "summary_large_image", images },
    robots:
      site.preview || info?.settings.indexing === "Block"
        ? { index: false }
        : undefined,
  };
}
export function jsonLd(value: object) {
  return JSON.stringify({
    "@context": "https://schema.org",
    ...value,
  }).replaceAll("<", "\\u003c");
}
