import "./journal.css";
import Journal from "@/components/Journal";
import { publicSite } from "@/lib/cms/public";
import { meta } from "@/lib/metadata";
export async function generateMetadata() {
  const p = await publicSite();
  return meta(
    "/about",
    "About",
    p.settings.aboutDescription ||
      "About " + p.name + " and where to follow along.",
    false,
    p,
  );
}
export default async function About() {
  return <Journal data={await publicSite()} />;
}
