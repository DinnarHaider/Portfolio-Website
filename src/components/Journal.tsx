import { Engraving } from "@/components/Engraving";
import Link from "next/link";
import { sections, site } from "@/config/site";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { profile } from "@/lib/cms/public";
export default async function Journal({
  data,
}: {
  data: ReturnType<typeof profile>;
}) {
  const { about, name, photo, links, email, substack } = data,
    cv = about?.fields.cv || site.cv;
  const sample: Record<string, string> = site.preview
    ? (await import("../../fixtures/journal.json")).default
    : {};
  const info = about
    ? [
        ["Biography", about.body],
        ...about.parts.filter((p) => !p.hidden).map((p) => [p.title, p.body]),
      ]
    : [
        ["Biography", site.biography],
        ["Education", site.education],
        ["Interests", site.interests],
        ["Currently", site.now],
        ["Books", site.books],
        ["Philosophy", site.philosophy],
        ["Aspirations", site.aspirations],
      ];
  return (
    <section className="index journal">
      <div className="leaf identity">
        <div className="label">
          <i />
          Personal journal
        </div>
        {photo ? (
          <Image
            unoptimized={!!about}
            src={photo}
            alt={name}
            width={300}
            height={360}
            className="portrait"
          />
        ) : (
          <Engraving section="about" />
        )}
        <h1>{name}</h1>
        {about?.fields.subtitle && <h2>{about.fields.subtitle}</h2>}
        {about?.fields.signature && (
          <Image
            unoptimized
            src={about.fields.signature}
            width={160}
            height={60}
            alt="Signature"
          />
        )}
        {about?.fields.contact && <p>{about.fields.contact}</p>}
        <p>
          {about?.fields.description ||
            site.intro ||
            (substack ? "You can find my writing on Substack." : "")}
        </p>
        <div className="flex flex-wrap gap-x-5">
          {links.map((s) => (
            <a className="action" key={s.url} href={s.url}>
              {s.label || s.platform}
              <ArrowUpRight />
            </a>
          ))}
          {cv && (
            <a className="action" href={cv} download>
              Download CV
            </a>
          )}
          {email && (
            <a className="action" href={"mailto:" + email}>
              Email me
            </a>
          )}
        </div>
        <small>01</small>
      </div>
      <div className="leaf entries">
        <div className="label">About me {site.preview && " · Preview"}</div>
        {info.map(([title, real]) => {
          const value = real || (!about && sample[title]);
          return (
            value && (
              <div className="info" key={title}>
                <h2>{title}</h2>
                <p>{value}</p>
              </div>
            )
          );
        })}
        {!info.some(([, v]) => v) && !site.preview && (
          <div className="info">
            <h2>From the study</h2>
            <ol className="directory">
              {sections.slice(1).map((section) => (
                <li key={section}>
                  <Link href={"/" + section}>
                    {section}
                    <ArrowUpRight aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
        <small>02</small>
      </div>
    </section>
  );
}
