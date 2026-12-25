import { publicSite } from "@/lib/cms/public";
export default async function Home() {
  return (
    <h1 className="sr-only">{(await publicSite()).name} — The Digital Study</h1>
  );
}
