import { meta } from "@/lib/metadata";
import { notFound } from "next/navigation";
import "./archive.css";
import { site } from "@/config/site";
import { collections, type Collection } from "@/lib/schema";
import { entries } from "@/lib/content";
import { toResult } from "@/lib/search";
import Archive from "@/components/Archive";
import { ArrowUpRight } from "lucide-react";
export function generateStaticParams() {
  return collections.map((section) => ({ section }));
}
export const dynamicParams = false;
type Props = { params: Promise<{ section: Collection }> };
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  return meta(
    "/" + section,
    section[0].toUpperCase() + section.slice(1),
    {
      projects: "Project archive",
      writing: "Writing and publications",
      learn: "Lessons and collections",
    }[section] +
      " by " +
      site.name,
  );
}
export default async function Index({ params }: Props) {
  const { section } = await params;
  if (!collections.includes(section)) notFound();
  const rows = (await entries(section)).map((e) =>
    toResult({
      ...e,
      body: "",
      featured: e.featured || site.featured.includes(e.href),
    }),
  );
  return (
    <section className="index" data-section={section}>
      <div className="mast">
        <div className="label">
          {
            {
              projects: "Technical portfolio",
              learn: "Subject library",
              writing: "The literary journal",
            }[section]
          }
          {rows.some((r) => r.fixture) && " · Preview"}
        </div>
        <h1>{section}</h1>
        {section === "projects" && site.projectsIntro && (
          <p>{site.projectsIntro}</p>
        )}
        {section === "writing" && (
          <a href={site.subscription || site.substack} className="subscribe">
            Subscribe on Substack <ArrowUpRight />
          </a>
        )}
      </div>
      {rows.length ? (
        <Archive rows={rows} section={section} />
      ) : (
        <div className="empty">
          <span aria-hidden="true">✧</span>
          <p>
            {
              {
                projects: "Projects will appear here as they’re published.",
                learn: "The library is ready for its first lesson.",
                writing: "The first essay is yet to come.",
              }[section]
            }
          </p>
        </div>
      )}
    </section>
  );
}
