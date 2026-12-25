"use client";
import { useRef, useState, useEffect } from "react";
import {
  ArrowUpRight,
  Mail,
  Copy,
  Globe,
  AtSign,
  X,
  BookOpen,
  Code2,
  GraduationCap,
  Video,
  Camera,
} from "lucide-react";
import type { ContactData } from "@/lib/cms/public";
function Emblem({ name }: { name: string }) {
  if (name.toLowerCase() === "substack")
    return (
      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 2h18v2H3zm0 4h18v2H3zm0 4h18v12l-9-5-9 5z" />
      </svg>
    );
  const Icon = /email/i.test(name)
    ? Mail
    : /github|leetcode|kaggle/i.test(name)
      ? Code2
      : /youtube/i.test(name)
        ? Video
        : /instagram/i.test(name)
          ? Camera
          : /google scholar|researchgate|orcid/i.test(name)
            ? GraduationCap
            : /medium|goodreads/i.test(name)
              ? BookOpen
              : /linkedin|twitter/i.test(name)
                ? AtSign
                : Globe;
  return <Icon aria-hidden />;
}
export default function CallingCard({
  data,
  preview = false,
}: {
  data: ContactData;
  preview?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [status, say] = useState("");
  useEffect(() => {
    const show = () => {
      say("");
      dialog.current?.showModal();
    };
    if (preview) dialog.current?.showModal();
    window.addEventListener("study-contact", show);
    return () => window.removeEventListener("study-contact", show);
  }, [preview]);
  return (
    <dialog
      ref={dialog}
      className="calling"
      aria-labelledby="calling-name"
      onClose={() => window.dispatchEvent(new Event("study-return"))}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close();
      }}
    >
      <div className="stationery">
        <button
          className="dismiss"
          aria-label="Close calling card"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <div aria-hidden className="imprint">
          <i />
          <span>
            D<em>H</em>
          </span>
          <i />
        </div>
        <h2 id="calling-name">{data.name}</h2>
        <p>Elsewhere on the internet.</p>
        <div className="addresses">
          {data.links.map((l, i) => (
            <a
              key={i}
              href={l.url}
              rel="noopener noreferrer"
              target={l.url?.startsWith("mailto:") ? undefined : "_blank"}
            >
              <Emblem name={l.icon || l.platform} />
              <span>
                {l.label || l.platform}
                {l.featured && " ✦"}
                <small>
                  {[l.username, l.description].filter(Boolean).join(" · ")}
                </small>
              </span>
              <ArrowUpRight aria-hidden />
            </a>
          ))}
        </div>
        {data.contact && <p>{data.contact}</p>}
        {data.email && (
          <div className="copy-address">
            <a href={"mailto:" + data.email}>{data.email}</a>
            <button
              aria-label="Copy email"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(data.email);
                  say("Email copied");
                } catch {
                  say("Select the address to copy it");
                }
              }}
            >
              <Copy />
            </button>
            <small role="status">{status}</small>
          </div>
        )}
        {!data.email && !data.links.length && !data.contact && (
          <p>No public profiles at present.</p>
        )}
      </div>
    </dialog>
  );
}
