import { meta } from "@/lib/metadata";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
export const metadata = meta(
  "/about",
  "About",
  "About " + site.name + " and where to follow along.",
);
export default function About() {
  const info = [
    ["Biography", site.biography],
    ["Education", site.education],
    ["Interests", site.interests],
    ["Currently", site.now],
    ["Philosophy", site.philosophy],
  ];
  return (
    <section className="index">
      <div className="label">
        <i />
        Personal journal
      </div>
      <h1>
        {site.name}
        <span>.</span>
      </h1>
      {site.photo && (
        <Image
          src={site.photo}
          alt={site.name}
          width={300}
          height={360}
          className="mb-6"
        />
      )}
      <p>
        {site.intro ||
          "You can find my writing on Substack."}
      </p>
      {info.map(
        ([title, value]) =>
          value && (
            <div className="info" key={title}>
              <h2>{title}</h2>
              <p>{value}</p>
            </div>
          ),
      )}
      <div className="flex flex-wrap gap-x-5">
        {[{ name: "Substack", url: site.substack }, ...site.socials].map(
          (s) => (
            <a className="action" key={s.url} href={s.url}>
              {s.name}
              <ArrowUpRight />
            </a>
          ),
        )}
        {site.cv && (
          <a className="action" href={site.cv} download>
            Download CV
          </a>
        )}
        {site.email && (
          <a className="action" href={"mailto:" + site.email}>
            Email me
          </a>
        )}
      </div>
    </section>
  );
}
