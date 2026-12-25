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
      ? (await entries(section as Collection)).find(
          (e) => e.href === path && !e.fixture,
        )
      : undefined;
  const title =
    entry?.title ||
    sections.find((s) => s === section)?.toUpperCase() ||
    site.name;
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        background: "#173d35",
        color: "#f3efe6",
        padding: 82,
      }}
    >
      <div style={{ display: "flex", fontSize: 34, color: "#eabe7f" }}>
        DH / {site.name}
      </div>
      <div
        style={{
          fontSize: title.length > 35 ? 64 : 108,
          letterSpacing: "-3px",
          maxHeight: 370,
          overflow: "hidden",
        }}
      >
        {title.slice(0, 106)}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
