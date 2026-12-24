import "@fontsource/noto-nastaliq-urdu/arabic-400.css";
import { meta, jsonLd } from "@/lib/metadata";
import { SearchDialog } from "@/components/Search";
import "@fontsource-variable/newsreader/wght.css";
import "@fontsource-variable/newsreader/wght-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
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
    <html lang="en" data-theme={site.theme} suppressHydrationWarning>
      <body>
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
      </body>
    </html>
  );
}
