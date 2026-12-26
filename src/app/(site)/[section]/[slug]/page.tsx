import { publicSite } from "@/lib/cms/public";
import Reader from "@/components/content/Reader";
import { meta } from "@/lib/metadata";
import "katex/dist/katex.min.css";
import "./reader.css";

import { notFound } from "next/navigation";
import { collections, type Collection } from "@/lib/schema";
import { entries } from "@/lib/content";
type Props = { params: Promise<{ section: Collection; slug: string }> };
// Runtime slugs must resolve on first request after a database publication.
export const dynamic = "force-dynamic";
async function resolveEntry({ params }: Props) {
  const { section, slug } = await params;
  if (!collections.includes(section)) notFound();
  // External posts have no local detail route. Keep reading independent of RSS.
  const list = await entries(section, false);
  const e = list.find((v) => v.slug === slug && !v.external);
  if (!e) notFound();
  return { list, e };
}
export async function generateMetadata(props: Props) {
  const { e } = await resolveEntry(props);
  const metadata = meta(
    e.href,
    e.seoTitle || e.title,
    e.seoDescription || e.description || e.subtitle || e.title,
    true,
    await publicSite(),
  );
  return e.canonical
    ? {
        ...metadata,
        alternates: { ...metadata.alternates, canonical: e.canonical },
        openGraph: { ...metadata.openGraph, url: e.canonical },
      }
    : metadata;
}
export default async function Detail(props: Props) {
  const { list, e } = await resolveEntry(props);
  const library = (
    await Promise.all(
      collections.map(async (section) => {
        if (section === e.section) return list;
        try {
          // Related reading should never wait for an external feed.
          return await entries(section, false);
        } catch {
          return [];
        }
      }),
    )
  ).flat();
  return (
    <Reader
      library={library}
      e={e}
      list={list}
      name={(await publicSite()).name}
    />
  );
}
