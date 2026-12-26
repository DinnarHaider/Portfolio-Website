import { publicSite } from "@/lib/cms/public";
import { ImageResponse } from "next/og";
import { sections } from "@/config/site";
import { entries } from "@/lib/content";
import { collections, type Collection } from "@/lib/schema";
export async function GET(request: Request) {
  const site = await publicSite();
  const path = new URL(request.url).searchParams.get("path") || "/";
  const [, section, slug] = path.split("/");
  const entry =
    slug && collections.includes(section as Collection)
      ? (await entries(section as Collection, false)).find(
          (e) => e.href === path && !e.fixture,
        )
      : undefined;
  const title =
    entry?.title ||
    sections.find((s) => s === section)?.toUpperCase() ||
    site.name;
  const accent =
    section === "projects"
      ? "#244e68"
      : section === "learn"
        ? "#255440"
        : "#81312d";
  const context = [
    entry?.subject || entry?.category,
    entry?.year || entry?.date?.slice(0, 4),
    entry?.minutes && entry.section !== "projects"
      ? entry.minutes + " min read"
      : null,
  ]
    .filter(Boolean)
    .join("   ·   ");
  const heading = title.length > 96 ? title.slice(0, 95) + "…" : title;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        height: "100%",
        width: "100%",
        padding: 32,
        backgroundColor: "#f3e6c7",
        backgroundImage: "linear-gradient(115deg,#ecdbb4,#fcf4df 50%,#f1deb6)",
        color: accent,
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          padding: 8,
          border: "2px solid " + accent,
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            border: "1px solid " + accent,
            padding: "34px 55px",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 28,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            {entry ? entry.section : "The Digital Study"}
            <svg
              width="82"
              height="58"
              viewBox="0 0 82 58"
              fill="none"
              stroke={accent}
              strokeWidth="2"
            >
              <path d="M41 51Q23 40 4 45V9Q20 3 41 15Q62 3 78 9V45Q59 40 41 51V15M10 15Q24 11 35 19M10 22Q24 18 35 26M10 29Q24 25 35 33M72 15Q58 11 47 19M72 22Q58 18 47 26M72 29Q58 25 47 33" />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              fontSize:
                heading.length > 55 ? 58 : heading.length > 30 ? 74 : 93,
              lineHeight: 1.08,
              letterSpacing: -2,
              color: "#372619",
              maxHeight: 300,
              overflow: "hidden",
              wordBreak: "break-word",
            }}
          >
            {heading}
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 28,
              borderTop: "1px solid " + accent,
              paddingTop: 21,
            }}
          >
            <span>
              {title === site.name
                ? "Projects   ·   Learn   ·   Writing"
                : site.name}
            </span>
            <span>{context.slice(0, 45)}</span>
          </div>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
