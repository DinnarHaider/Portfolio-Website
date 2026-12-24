import { meta } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { sections, site } from "@/config/site";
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
      <div className="label">
        <i />0{sections.indexOf(section) + 1} /{" "}
        {section === "projects"
          ? "Workspace"
          : section === "learn"
            ? "Library"
            : "Journal"}
      </div>
      <h1>
        {section}
        <span>.</span>
      </h1>
      {rows.length ? (
        <Archive rows={rows} section={section} />
      ) : (
        <p>
          {
            {
              projects: "Projects will appear here as they’re published.",
              learn: "This library is ready for its first lesson.",
              writing: "There are no entries in the archive yet.",
            }[section]
          }
        </p>
      )}
      {section === "writing" && (
        <a className="action" href={site.substack}>
          Substack <ArrowUpRight />
        </a>
      )}
    </section>
  );
}
