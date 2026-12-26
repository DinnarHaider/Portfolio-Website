import { recommendations } from "@/lib/search";
import { jsonLd } from "@/lib/metadata";
import { Stored } from "./Stored";
import Link from "next/link";
import Image from "next/image";

import { type Entry } from "@/lib/schema";

import { render } from "@/components/content/mdx";
import { Scene3D } from "@/components/content/Demo";
import Progress from "@/components/content/Progress";
import Controls from "@/components/content/Controls";
export default async function Reader({
  e,
  list,
  library,
  name,
}: {
  e: Entry;
  list: Entry[];
  library?: Entry[];
  name: string;
}) {
  const { element, toc } = e.stored
    ? { element: <Stored body={e.body} />, toc: [] }
    : await render(e.body);
  const siblings = list.filter(
    (v) =>
      e.section !== "learn" ||
      (v.subject === e.subject && v.course === e.course && v.kind === e.kind),
  );
  const idx = siblings.indexOf(e);
  const suggestions = recommendations(e, library || list);
  const lessons =
    e.kind === "subject"
      ? list.filter((v) => v.kind === "lesson" && v.subject === e.title)
      : [];
  const related = suggestions.filter((v) => !lessons.includes(v)).slice(0, 4);
  const chapter = e.section === "learn" && e.kind !== "subject";
  const meta = [
    e.fixture ? "Placeholder" : null,
    e.author,
    e.year,
    [e.start, e.completion].filter(Boolean).join(" – "),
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
                author: { "@type": "Person", name: e.author || name },
              }),
            }}
          />
        )}
        <Link href={"/" + e.section} className="label">
          ← {e.section}
        </Link>
        <div className="opening">
          {chapter && (
            <p className="chapter-title">
              {[e.course || e.subject, e.chapter || "Lesson " + (idx + 1)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
          <h1>{e.title}</h1>
          <div className="dek">{e.subtitle || e.description}</div>
          <p className="byline">{meta.join("  ·  ")}</p>
        </div>
        <Controls title={e.title} path={e.href} />
        {e.section === "learn" && (
          <div className="compact-chapters">{chapters(false)}</div>
        )}
        {e.cover && (
          <Image
            unoptimized={e.stored}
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
          {e.subject && !chapter && (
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
              unoptimized={e.stored}
              key={s}
              src={s}
              alt={e.title + " screenshot " + (i + 1)}
              width={1400}
              height={800}
            />
          ))}
          {e.resources?.map((url, i) => (
            <p key={url}>
              <a href={url} download>
                Download resource {i + 1}
              </a>
            </p>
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
          {!!lessons.length && (
            <>
              <h2>Lessons</h2>
              {lessons.map((v) => (
                <Link key={v.href} className="block" href={v.href}>
                  {v.title}
                </Link>
              ))}
            </>
          )}
        </div>
        {e.section === "learn" && e.kind !== "subject" && (
          <Progress path={e.href} />
        )}
        {!!related.length && (
          <aside className="related" aria-label="Related reading">
            <h2>Related reading</h2>
            {related.map((v) => (
              <Link key={v.href} href={v.href}>
                <small>{v.section}</small>
                {v.title}
              </Link>
            ))}
          </aside>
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
