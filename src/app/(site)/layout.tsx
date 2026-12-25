import { meta, jsonLd } from "@/lib/metadata";
import { SearchDialog } from "@/components/Search";
import "./globals.css";
import { site } from "@/config/site";
import Header from "@/components/Header";
import Stage from "@/components/study/Stage";
export const metadata = {
  ...meta("/", site.name),
  title: { default: site.name, template: "%s — " + site.name },
  description: site.description,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch{}`,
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
              sameAs: [site.substack],
              url: site.url || undefined,
            }),
          }}
        />
        <Header />
        <SearchDialog />
        <main id="main">{children}</main>
        <Stage />
      </>
  );
}