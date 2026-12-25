"use client";
import { Saved } from "./content/Reading";
import Progress from "./content/Progress";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Search } from "lucide-react";
import { useState } from "react";
import { matches, type Result } from "@/lib/search";
import type { Collection } from "@/lib/schema";

function date(e: Result) {
  return e.date
    ? new Date(e.date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : e.year;
}
function Artwork({ entry: e, number }: { entry: Result; number: number }) {
  const src = e.thumbnail || e.cover;
  return src ? (
    <Image
      unoptimized={src.startsWith("/media/") || src.startsWith("http")}
      width={800}
      height={450}
      sizes="(max-width:760px) 90vw, 45vw"
      src={src}
      alt=""
    />
  ) : (
    <svg
      className="plate"
      viewBox="0 0 400 214"
      aria-hidden="true"
      style={{
        color: e.accent
          ? "color-mix(in srgb, " + e.accent + " 46%, var(--paper))"
          : "var(--accent)",
      }}
      fill="none"
      stroke="currentColor"
      strokeWidth=".85"
    >
      <path d="M14 20h12m-6 -6v12M374 194h12m-6 -6v12M14 194h12m-6 -6v12M374 20h12m-6 -6v12" />
      <g transform="translate(200 107)">
        {e.kind === "subject" ? (
          <g strokeWidth="1.45">
            {number % 3 === 0 ? (
              <>
                <circle r="82" />
                <path d="M0 -82L71 41H-71ZM0 82L71 -41H-71Z" />
                <circle r="41" />
                <circle r="6" fill="currentColor" />
              </>
            ) : number % 3 === 1 ? (
              <>
                {[0, 1, 2, 3].map((level) =>
                  Array.from({ length: 2 ** level }, (_, i) => {
                    const gap = 288 / 2 ** level,
                      x = (i + 0.5) * gap - 144,
                      y = level * 43 - 65;
                    return (
                      <g key={i}>
                        {level < 3 && (
                          <path
                            d={
                              "M" +
                              (x - gap / 4) +
                              " " +
                              (y + 43) +
                              " L" +
                              x +
                              " " +
                              y +
                              " l" +
                              gap / 4 +
                              " 43"
                            }
                          />
                        )}
                        <circle cx={x} cy={y} r="7" fill="var(--bg)" />
                      </g>
                    );
                  }),
                )}
              </>
            ) : (
              <>
                <path d="M-160 0H160M0 -85V85" strokeDasharray="3 3" />
                {[18, 40, 64].map((h) => (
                  <path
                    key={h}
                    d={
                      "M-150 0 C-100 " +
                      h * 3 +
                      " -50 " +
                      -h * 3 +
                      " 0 0 S100 " +
                      -h * 3 +
                      " 150 0"
                    }
                  />
                ))}
              </>
            )}
          </g>
        ) : (
          Array.from({ length: 40 }, (_, i) =>
            number % 3 === 0 ? (
              <ellipse
                key={i}
                rx="87"
                ry="39"
                transform={"rotate(" + i * 4.5 + ") translate(0 9)"}
              />
            ) : number % 3 === 1 ? (
              <rect
                key={i}
                x="-61"
                y="-61"
                width="122"
                height="122"
                transform={
                  "rotate(" + i * 2.25 + ") scale(" + (1 - i / 52) + ")"
                }
              />
            ) : (
              <path
                key={i}
                d={
                  "M-164 " +
                  (i * 3 - 60) +
                  " Q-102 " +
                  (i * 7 - 152) +
                  " 0 0 T164 " +
                  (60 - i * 3)
                }
              />
            ),
          )
        )}
      </g>
    </svg>
  );
}
function Project({
  entry: e,
  number,
  lead = false,
}: {
  entry: Result;
  number: number;
  lead?: boolean;
}) {
  return (
    <div className={lead ? "spotlight" : "project"}>
      <Link href={e.href} className="row">
        <Artwork entry={e} number={number} />
        <div>
          <div className="label">
            {[lead && "Featured", e.category, e.year, e.fixture && "Sample"]
              .filter(Boolean)
              .join(" · ")}
          </div>
          <h2>
            {e.icon} {e.title}
          </h2>
          <p>{e.description}</p>
          <div className="stack">
            {[e.status, ...e.technologies].filter(Boolean).join("  /  ")}
          </div>
          <span className="jump">
            View project <ArrowUpRight />
          </span>
        </div>
      </Link>
      {e.github && <a href={e.github}>GitHub ↗</a>}{" "}
      {e.demo && <a href={e.demo}>Live demo ↗</a>}
    </div>
  );
}
export default function Archive({
  rows,
  section,
}: {
  rows: Result[];
  section: Collection;
}) {
  const [q, query] = useState("");
  const [index, setIndex] = useState<Map<string, Result>>();
  const [filters, setFilters] = useState<Record<string, string>>({});
  const facets: Record<string, (e: Result) => Array<string | undefined>> =
    section === "projects"
      ? {
          Category: (e) => [e.category],
          Year: (e) => [e.year],
          Technology: (e) => e.technologies,
        }
      : section === "learn"
        ? {
            Subject: (e) => [
              e.subject || (e.kind === "subject" ? e.title : undefined),
            ],
            Course: (e) => [e.course],
          }
        : {
            Category: (e) => [e.category],
            Selection: (e) =>
              e.selected ? ["Selected essays"] : ["Other writing"],
          };
  const items = rows.filter(
    (e) =>
      matches(index?.get(e.href) || e, q) &&
      Object.entries(filters).every(
        ([k, v]) => !v || facets[k]?.(e).includes(v),
      ),
  );
  const lead =
    section !== "learn" && !q && !Object.values(filters).some(Boolean)
      ? items.find((e) => e.featured) || items[0]
      : undefined;
  const rest = items.filter((e) => e !== lead);
  const controls = (
    <div className="filters">
      <Search aria-hidden="true" />
      <input
        aria-label={"Search " + section}
        placeholder={"Search " + section}
        type="search"
        onFocus={() => {
          if (!index)
            fetch("/search.json")
              .then((r) => r.json())
              .then((results: Result[]) =>
                setIndex(new Map(results.map((e) => [e.href, e]))),
              )
              .catch(() => setIndex(new Map()));
        }}
        value={q}
        onChange={(e) => query(e.target.value)}
      />
      {rows.length >= 3 &&
        Object.entries(facets).map(([k, get]) => {
          const options = [...new Set(rows.flatMap(get).filter(Boolean))];
          return (
            options.length > 1 && (
              <select
                key={k}
                aria-label={k}
                value={filters[k] || ""}
                onChange={(e) =>
                  setFilters({ ...filters, [k]: e.target.value })
                }
              >
                <option value="">{k}</option>
                {options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            )
          );
        })}
    </div>
  );
  function line(e: Result) {
    return (
      <Link key={e.href} className="row" href={e.href}>
        <small>{date(e) || e.subject}</small>
        <div className="grow">
          <h2>
            {e.icon} {e.title}
          </h2>
          <small>
            {[
              e.fixture && "Sample",
              e.selected && "Selected",
              e.category,
              e.course,
              e.chapter,
              e.external ? "External ↗" : e.minutes + " min",
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
          {section === "learn" && <Progress compact path={e.href} />}
        </div>
        <ArrowUpRight />
      </Link>
    );
  }
  const subjects = rest.filter((e) => e.kind === "subject");
  const lessons = rest.filter((e) => e.kind !== "subject");
  return (
    <>
      {lead &&
        (section === "projects" ? (
          <Project lead entry={lead} number={rows.indexOf(lead)} />
        ) : (
          <Link className="editorial" href={lead.href}>
            <div className="label">
              {lead.featured ? "Featured" : "Latest"}{" "}
              {lead.category || "writing"} · {date(lead)}{" "}
              {lead.fixture && " · Sample"}
            </div>
            <h2>{lead.title}</h2>
            <p>{lead.description}</p>
            <span className="jump">
              {lead.external
                ? "Read original"
                : "Read " + (lead.category || "article").toLowerCase()}{" "}
              <ArrowUpRight />
            </span>
          </Link>
        ))}
      <Saved rows={rows} />
      {(rows.length > 1 || !lead) && controls}
      {!items.length && (
        <p role="status">No matches. Try another term or filter.</p>
      )}
      {section === "projects" ? (
        <div className="gallery">
          {rest.map((e) => (
            <Project key={e.href} entry={e} number={rows.indexOf(e)} />
          ))}
        </div>
      ) : section === "writing" ? (
        <div className="chronicle">
          {rest.length > 0 && <h2 className="label">Archive</h2>}
          {rest.map(line)}
        </div>
      ) : (
        <>
          <div className="gallery">
            {subjects.map((e) => (
              <Link className="subject" href={e.href} key={e.href}>
                <Artwork entry={e} number={rows.indexOf(e)} />
                <div className="label">
                  Subject ·{" "}
                  {
                    rows.filter(
                      (v) =>
                        v.subject === e.title &&
                        (!v.level || v.level === "lesson"),
                    ).length
                  }{" "}
                  {rows.filter(
                    (v) =>
                      v.subject === e.title &&
                      (!v.level || v.level === "lesson"),
                  ).length === 1
                    ? "lesson"
                    : "lessons"}
                  {e.fixture && " · Sample"}
                </div>
                <h2>
                  {e.icon} {e.title}
                </h2>
                <p>{e.description}</p>
              </Link>
            ))}
          </div>
          {lessons.length > 0 && (
            <div className="chronicle">
              <h2 className="label">Lessons</h2>
              {lessons
                .sort((a, b) =>
                  a.level || b.level
                    ? 0
                    : (b.date || "").localeCompare(a.date || ""),
                )
                .map(line)}
            </div>
          )}
        </>
      )}
    </>
  );
}
