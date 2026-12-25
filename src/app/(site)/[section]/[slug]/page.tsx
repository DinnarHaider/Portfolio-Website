import {publicSite,enabled} from "@/lib/cms/public";
import Reader from "@/components/content/Reader";
import { meta } from "@/lib/metadata";
import "katex/dist/katex.min.css";
import "./reader.css";

import {notFound} from "next/navigation";import {collections,type Collection} from "@/lib/schema";import {entries} from "@/lib/content";type Props = { params: Promise<{ section: Collection; slug: string }> };
export async function generateStaticParams() {
 if(enabled)return [];
  return (await Promise.all(collections.map(entries)))
    .flat()
    .filter((e) => !e.external)
    .map(({ section, slug }) => ({ section, slug }));
}
async function resolveEntry({ params }: Props) {
  const { section, slug } = await params;
  if (!collections.includes(section)) notFound();
  const list = await entries(section);
  const e = list.find((v) => v.slug === slug && !v.external);
  if (!e) notFound();
  return { list, e };
}
export async function generateMetadata(props: Props) {
  const { e } = await resolveEntry(props);
  const metadata = meta(
    e.href,
    e.seoTitle||e.title,
    e.seoDescription||e.description || e.subtitle || e.title,
    true,await publicSite(),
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
 return <Reader e={e} list={list} name={(await publicSite()).name}/>
}
