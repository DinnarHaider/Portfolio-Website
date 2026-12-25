import { meta } from "@/lib/metadata";
import { notFound } from "next/navigation";
import "./archive.css";
import { site as defaults } from "@/config/site";
import { publicSite } from "@/lib/cms/public";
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
  const profile = await publicSite();
  const site = {
    ...defaults,
    ...profile,
    projectsIntro: profile.settings.projectIntro || defaults.projectsIntro,
  };
  return meta(
    "/" + section,
    section[0].toUpperCase() + section.slice(1),
    profile.settings[
      section === "learn"
        ? "learnDescription"
        : section === "writing"
          ? "writingDescription"
          : "projectsDescription"
    ] ||
      {
        projects: "Project archive",
        writing: "Writing and publications",
        learn: "Lessons and collections",
      }[section] +
        " by " +
        site.name,
    false,
    profile,
  );
}
export default async function Index({ params }: Props) {
  const { section } = await params;
  const profile = await publicSite();
  const site = {
    ...defaults,
    ...profile,
    projectsIntro: profile.settings.projectIntro || defaults.projectsIntro,
  };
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
        {section === "writing" && site.substack && (
          <a href={site.subscription || site.substack} className="subscribe">
            Subscribe on Substack <ArrowUpRight />
          </a>
        )}
      </div>
      {rows.length ? (
        <Archive rows={rows} section={section} />
      ) : (
        <div className="empty">
          {section === "writing" ? (
            <span aria-hidden="true">❦</span>
          ) : (
            <svg
              className="bookplate"
              viewBox="-180 -98 360 196"
              stroke="currentColor"
              strokeWidth=".9"
              fill="none"
              aria-hidden="true"
            >
              {section === "projects" ? (
                Array.from({ length: 25 }, (_, i) => (
                  <path
                    key={i}
                    d={
                      "M-170 " +
                      (35 - i * 3) +
                      " C-65 " +
                      (165 - i * 6) +
                      " 65 " +
                      (-165 + i * 6) +
                      " 170 " +
                      (i * 3 - 35)
                    }
                  />
                ))
              ) : (
                <>
                  <circle r="80" />
                  <circle r="50" />
                  <path d="M0 -80L69 40H-69ZM0 80L69 -40H-69Z" />
                  <path strokeDasharray="3 3" d="M-130 0H130M0 -95V95" />
                </>
              )}
            </svg>
          )}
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
