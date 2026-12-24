import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";
export default function Home() {
  const [first, ...last] = site.name.split(" ");
  return (
    <div className="hero">
      <div className="intro">
        <div className="label">
          <i />
          Personal index
        </div>
        <h1>
          {first}
          <br />
          <em>{last.join(" ")}</em>
          <span>.</span>
        </h1>
        <p>{site.intro || site.description}</p>
        <Link href="/about" className="action">
          About me <ArrowUpRight />
        </Link>
      </div>
      <a className="substack" href={site.substack}>
        <svg width="15" viewBox="0 0 16 18" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 0h16v2H0zm0 4h16v2H0zm0 4h16v10l-8-4-8 4z"
          />
        </svg>
        Substack <ArrowUpRight />
      </a>
    </div>
  );
}
