import { meta, jsonLd } from "@/lib/metadata";
import { SearchDialog } from "@/components/Search";
import "./globals.css";
import { publicSite } from "@/lib/cms/public";
import CallingCard from "@/components/CallingCard";
import Connection from "@/components/Connection";
import Header from "@/components/Header";
import Stage from "@/components/study/Stage";
export async function generateMetadata() {
  const p = await publicSite(),
    s = p.settings;
  const title = s.seoTitle || s.websiteTitle || p.name;
  return {
    ...meta("/", title, s.seoDescription || p.description, false, p),
    title: { default: title, template: "%s — " + (s.websiteTitle || p.name) },
    icons: s.favicon ? { icon: s.favicon } : undefined,
  };
}
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await publicSite(),
    { settings: s, links, name, email, photo } = site;
  const theme = ["dark", "sepia"].includes(s.theme || "") ? s.theme : "light";
  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{const t=localStorage.getItem('theme')||'${theme}';if(t)document.documentElement.dataset.theme=t}catch{}`,
        }}
      />
      <a href="#main" className="skip">
        Skip to content
      </a>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@type": "Person",
            name: site.name,
            sameAs: links
              .map((l) => l.url)
              .filter((url) => url?.startsWith("https://")),
            url: site.url || undefined,
          }),
        }}
      />
      <Header
        name={s.displayName || name}
        still={s.effects === "Off" || s.quality === "still"}
      />
      <CallingCard
        data={{ name, links, email, contact: site.about?.fields.contact }}
      />
      <SearchDialog />
      <Connection />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Stage
        photo={photo}
        defaults={{
          quality: s.quality,
          lighting: s.lighting,
          effects: s.effects,
          interactions: s.interactions,
        }}
      />
      {s.copyright && <small className="site-credit">{s.copyright}</small>}
    </>
  );
}
