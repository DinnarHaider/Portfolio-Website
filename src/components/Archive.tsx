"use client";
import Progress from "./content/Progress";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { matches, type Result } from "@/lib/search";
import type { Collection } from "@/lib/schema";
export default function Archive({
  rows,
  section,
}: {
  rows: Result[];
  section: Collection;
}) {
  const [q, query] = useState("");
  const [index, setIndex] = useState<Map<string, Result>>();
  const [filter, select] = useState("");
  const options = [
    ...new Set(
      rows
        .flatMap((e) => [e.category, e.subject, e.course, ...e.tags])
        .filter(Boolean),
    ),
  ];
  const items = rows.filter(
    (e) =>
      matches(index?.get(e.href) || e, q) &&
      (!filter ||
        [e.category, e.subject, e.course, ...e.tags].includes(filter)),
  );
  function study(index: number) {
    if (section === "projects")
      window.dispatchEvent(new CustomEvent("study", { detail: index }));
  }
  function row(e: Result) {
    const i = rows.indexOf(e);
    return (
      <Link
        key={e.href}
        href={e.href}
        className="row"
        onFocus={() => study((i + 1) % 4)}
        onMouseEnter={() => study((i + 1) % 4)}
      >
        {section === "projects" && (e.thumbnail || e.fixture) && (
          <Image
            width={84}
            height={84}
            src={e.thumbnail || "/art/" + ((i + 1) % 4) + ".webp"}
            alt=""
          />
        )}
        <div className="grow">
          {section === "learn" && (
            <small>
              {[e.subject, e.course, e.chapter].filter(Boolean).join(" / ")}
            </small>
          )}
          <h2>{e.title}</h2>
          <small>
            {[
              e.fixture ? "Placeholder" : "",
              e.category,
              e.year,
              e.date,
              e.kind === "subject"
                ? "Subject"
                : section !== "projects" && e.minutes
                  ? e.minutes + " min"
                  : "",
              e.external ? "External" : "",
            ]
              .filter(Boolean)
              .join("  ·  ")}
          </small>
          {section === "learn" && e.kind !== "subject" && (
            <Progress path={e.href} compact />
          )}
          {e.description && <p>{e.description}</p>}
        </div>
        <ArrowUpRight className="shrink-0" />
      </Link>
    );
  }
  const featured = items.filter((e) => e.featured);
  return (
    <>
      {(rows.length >= 3 || options.length > 0) && (
        <div className="filters">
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
          {options.length > 0 && (
            <select
              aria-label="Filter"
              value={filter}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">All</option>
              {options.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          )}
        </div>
      )}
      {featured.length > 0 && (
        <>
          <h2 className="label my-5">Featured</h2>
          {featured.map(row)}
          <h2 className="label my-5">Archive</h2>
        </>
      )}
      {items.map(row)}
      {!items.length && (
        <p role="status">No matches. Try another term or filter.</p>
      )}
    </>
  );
}
