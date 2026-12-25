import { meta, jsonLd } from "@/lib/metadata";
import "katex/dist/katex.min.css";
import "./reader.css";
import { site } from "@/config/site";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { collections, type Collection } from "@/lib/schema";
import { entries } from "@/lib/content";
import { render } from "@/components/content/mdx";
import { Scene3D } from "@/components/content/Demo";
import Progress from "@/components/content/Progress";
import Controls from "@/components/content/Controls";
type Props = { params: Promise<{ section: Collection; slug: string }> };
export async function generateStaticParams() {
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
    e.title,
    e.description || e.subtitle || e.title,
    true,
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
  const { element, toc } = await render(e.body);
  const siblings = list.filter(
    (v) =>
      e.section !== "learn" ||
      (v.subject === e.subject && v.course === e.course && v.kind === e.kind),
  );
  const idx = siblings.indexOf(e);
  const related = list.filter(
    (v) =>
      v !== e &&
      (e.related.includes(v.slug) ||
        v.tags.some((t) => e.tags.includes(t)) ||
        (e.kind === "subject" && v.subject === e.title)),
  );
  const meta = [
    e.fixture ? "Placeholder" : null,
    e.year,
    e.status,
    e.category,
    e.date &&
      new Date(e.date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    e.updated && "Updated " + e.updated,
    e.difficulty,
    e.minutes && e.minutes + " min read",
    ...e.technologies,
    ...e.tags,
  ].filter(Boolean);
  const chapters = (expanded: boolean) =>
    e.section === "learn" && e.kind !== "subject" ? (
      <details className="chapters" open={expanded}>
        <summary>{e.course || e.subject || "Lessons"}</summary>
        {siblings.map((v, i) => (
          <div key={v.href}>
            {v.chapter && siblings[i - 1]?.chapter !== v.chapter && (
              <strong>{v.chapter}</strong>
            )}
            <Link href={v.href} aria-current={v === e ? "page" : undefined}>
              {v.title}
            </Link>
          </div>
        ))}
      </details>
    ) : null;
  return (
    <div className={"reading-layout " + e.section + "-layout"}>
      {e.section === "learn" && (
        <aside className="rail">{chapters(true)}</aside>
      )}
      <article className={"reader " + e.section}>
        {!e.fixture && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: jsonLd({
                "@type": "Article",
                headline: e.title,
                datePublished: e.date,
                dateModified: e.updated,
                author: { "@type": "Person", name: site.name },
              }),
            }}
          />
        )}
        <Link href={"/" + e.section} className="label">
          ← {e.section}
        </Link>
        <h1>{e.title}</h1>
        <div className="dek">{e.subtitle || e.description}</div>
        <p className="byline">{meta.join("  ·  ")}</p>
        <Controls title={e.title} path={e.href} />
        {e.section === "learn" && (
          <div className="compact-chapters">{chapters(false)}</div>
        )}
        {e.cover && (
          <Image
            loading="eager"
            src={e.cover}
            alt=""
            width="1400"
            height="800"
            sizes="(max-width:800px) 90vw, 760px"
            className="cover"
          />
        )}
        <div className="prose">
          {e.subject && (
            <p>
              {[e.subject, e.course, e.chapter].filter(Boolean).join(" / ")}
            </p>
          )}
          {!!e.prerequisites.length && (
            <p>Prerequisites — {e.prerequisites.join(", ")}</p>
          )}
          {toc.length > 1 && (
            <details className="contents-menu">
              <summary>Contents</summary>
              {toc.map((t) => (
                <a key={t.id} href={"#" + t.id} className="block">
                  {t.title}
                </a>
              ))}
            </details>
          )}
          {element}
          {e.screenshots.map((s, i) => (
            <Image
              key={s}
              src={s}
              alt={e.title + " screenshot " + (i + 1)}
              width={1400}
              height={800}
            />
          ))}
          {e.video && <video controls preload="metadata" src={e.video} />}
          {e.scene && (
            <Scene3D
              src={typeof e.scene === "string" ? e.scene : undefined}
              alt={e.title + " interactive model"}
            />
          )}
          {[
            [e.github, "GitHub"],
            [e.demo, "Live demo"],
            [e.writeup, "Technical write-up"],
            [e.original, "Original publication"],
          ].map(
            ([url, title]) =>
              url && (
                <p key={title}>
                  <a href={url}>{title} ↗</a>
                </p>
              ),
          )}
          {!!related.length && (
            <>
              <h2>{e.kind === "subject" ? "Lessons" : "Related"}</h2>
              {related.map((v) => (
                <a className="block" key={v.href} href={v.href}>
                  {v.title}
                </a>
              ))}
            </>
          )}
        </div>
        {e.section === "learn" && e.kind !== "subject" && (
          <Progress path={e.href} />
        )}
        <div className="neighbors flex justify-between gap-6">
          {siblings[idx - 1] && (
            <Link href={siblings[idx - 1].href}>
              ← Previous
              <br />
              {siblings[idx - 1].title}
            </Link>
          )}
          {siblings[idx + 1] && (
            <Link className="ml-auto text-right" href={siblings[idx + 1].href}>
              Next →<br />
              {siblings[idx + 1].title}
            </Link>
          )}
        </div>
      </article>
      {e.section !== "writing" && toc.length > 1 && (
        <aside className="section-links">
          <strong>On this page</strong>
          {toc.map((t) => (
            <a key={t.id} href={"#" + t.id}>
              {t.title}
            </a>
          ))}
        </aside>
      )}
    </div>
  );
}
