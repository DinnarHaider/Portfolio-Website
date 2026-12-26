import Markdown from "react-markdown";
import gfm from "remark-gfm";
import math from "remark-math";
import tex from "rehype-katex";
import slug from "rehype-slug";
import katex from "katex";
import { codeToHtml } from "shiki";
import { blockSchema } from "@/lib/cms/blocks";
import { Quiz, Orbit, BinarySearch, Visualization, Parabola } from "./Demo";
import { CopyCode } from "./Reading";
import { isValidElement, type ReactNode } from "react";
function Component({ raw }: { raw: string }) {
  let b;
  try {
    b = blockSchema.parse(JSON.parse(raw));
  } catch {
    return <p>Invalid study block</p>;
  }
  switch (b.type) {
    case "Quiz":
      return <Quiz question={b.text} options={b.options!} answer={b.answer!} />;
    case "Equation":
      return (
        <div
          dangerouslySetInnerHTML={{
            __html: katex.renderToString(b.text, {
              displayMode: true,
              trust: false,
              throwOnError: false,
              maxSize: 20,
              maxExpand: 500,
            }),
          }}
        />
      );
    case "Image":
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" src={b.src} alt={b.text} />
          <figcaption>{b.caption}</figcaption>
        </figure>
      );
    case "Orbit":
      return <Orbit />;
    case "Parabola":
      return <Parabola initial={b.value} />;
    case "BinarySearch":
      return <BinarySearch />;
    case "Visualization":
      return <Visualization />;
    case "Hint":
    case "Solution":
      return (
        <details className="note">
          <summary>{b.type}</summary>
          {b.text}
        </details>
      );
    case "Pull quote":
      return <blockquote className="pull">{b.text}</blockquote>;
    case "Footnote":
      return (
        <details className="margin-note">
          <summary>Footnote</summary>
          {b.text}
        </details>
      );
    default:
      return (
        <aside className="note">
          <strong>{b.type}</strong>
          <p>{b.text}</p>
        </aside>
      );
  }
}
async function Code({ lang, source }: { lang: string; source: string }) {
  const html = await codeToHtml(source, {
    theme: "github-light",
    lang: ["js", "ts", "python", "html", "css", "bash", "json"].includes(lang)
      ? lang
      : "text",
  });
  return (
    <CopyCode>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </CopyCode>
  );
}
// Stored text never enters MDX evaluation. HTML is discarded, with only
// Tiptap's literal underline marks translated to React elements.
export function Stored({ body }: { body: string }) {
  return (
    <Markdown
      skipHtml
      remarkPlugins={[gfm, math]}
      rehypePlugins={[
        slug,
        [tex, { trust: false, maxSize: 20, maxExpand: 500 }],
      ]}
      components={{
        pre: ({ children }) => {
          if (
            !isValidElement<{ className?: string; children: ReactNode }>(
              children,
            )
          )
            return <pre>{children}</pre>;
          const lang =
              children.props.className?.replace("language-", "") || "text",
            source = String(children.props.children);
          return lang === "study" ? (
            <Component raw={source} />
          ) : (
            <Code lang={lang} source={source} />
          );
        },
        p: ({ children }) => (
          <p>
            {Array.isArray(children)
              ? children.map((c, i) => underline(c, i))
              : underline(children, 0)}
          </p>
        ),
      }}
    >
      {body.replace(/<u>([^<>\n]+)<\/u>/g, "⟦$1⟧")}
    </Markdown>
  );
}
function underline(v: ReactNode, i: number) {
  return typeof v === "string"
    ? v
        .split(/(⟦[^⟧]*⟧)/)
        .map((s, j) => (j % 2 ? <u key={i + "-" + j}>{s.slice(1, -1)}</u> : s))
    : v;
}
