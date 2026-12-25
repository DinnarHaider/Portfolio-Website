import { notFound } from "next/navigation";
import { authorized } from "@/lib/cms/server";
import { rows } from "@/lib/cms/data";
import { indexLibrary, entryFor, profile } from "@/lib/cms/public";
import { visible } from "@/lib/cms/model";
import Journal from "@/components/Journal";
import Reader from "@/components/content/Reader";
import CallingCard from "@/components/CallingCard";
import "../../(site)/globals.css";
import "../../(site)/about/journal.css";
import "../../(site)/[section]/[slug]/reader.css";
import "katex/dist/katex.min.css";
export const metadata = {
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default async function Preview({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await authorized())) notFound();
  const records = await rows();
  if (records.find((r) => r.kind === "settings")?.work.fields.preview === "Off")
    notFound();
  const id = (await params).id;
  const library = records.map((r) => ({
    id: r.id,
    kind: r.kind,
    data: visible(r),
    released: null,
  }));
  const item = library.find((v) => v.id === id);
  if (!item) notFound();
  const p = profile(library);
  if (item.kind === "about") return <Journal data={p} />;
  if (item.kind === "socials")
    return (
      <CallingCard
        preview
        data={{
          name: p.name,
          email: p.email,
          links: p.links,
          contact: p.about?.fields.contact,
        }}
      />
    );
  const e = entryFor(item, indexLibrary(library), true);
  if (!e) notFound();
  return <Reader e={e} list={[e]} name={p.name} />;
}
