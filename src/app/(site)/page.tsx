import { publicSite } from "@/lib/cms/public";
import { jsonLd } from "@/lib/metadata";
export default async function Home() {
  const p = await publicSite();
  return (
    <>
      <h1 className="sr-only">{p.name} — The Digital Study</h1>
      {p.url && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd({
              "@type": "WebSite",
              name: p.settings.websiteTitle || p.name,
              url: p.url,
              description: p.description,
              inLanguage: "en",
            }),
          }}
        />
      )}
    </>
  );
}
