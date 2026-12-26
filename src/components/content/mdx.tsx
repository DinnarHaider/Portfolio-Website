import { CopyCode } from "./Reading";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import gfm from "remark-gfm";
import math from "remark-math";
import tex from "rehype-katex";
import slug from "rehype-slug";
import shiki from "@shikijs/rehype";
import katex from "katex";
import type { Root, RootContent } from "hast";
import type { MDXComponents } from "mdx/types";
import {
  Steps,
  Orbit,
  Parabola,
  BinarySearch,
  Quiz,
  Scene3D,
  Visualization,
} from "./Demo";
type Block = { children: React.ReactNode; title?: string };
function box(name: string) {
  return function Box({ children, title }: Block) {
    return (
      <aside className="note">
        <strong>{title || name}</strong>
        {children}
      </aside>
    );
  };
}
export const components: MDXComponents = {
  pre: (props) => (
    <CopyCode>
      <pre {...props} />
    </CopyCode>
  ),
  h2: ({ id, children }) => (
    <h2 id={id}>
      {children}{" "}
      {id && (
        <a className="anchor" href={"#" + id} aria-label={"Permalink to " + id}>
          #
        </a>
      )}
    </h2>
  ),
  Footnote: ({ children, title }: Block) => (
    <details className="margin-note">
      <summary>{title || "Footnote"}</summary>
      {children}
    </details>
  ),
  Hint: ({ children }: Block) => (
    <details className="note">
      <summary>Hint</summary>
      {children}
    </details>
  ),
  PullQuote: ({ children }: Block) => (
    <blockquote className="pull">{children}</blockquote>
  ),
  Steps,
  Definition: box("Definition"),
  Theorem: box("Theorem"),
  Proof: box("Proof"),
  Example: box("Example"),
  Exercise: box("Exercise"),
  Callout: box("Note"),
  References: box("References"),
  Solution: ({ children, title }: Block) => (
    <details className="note">
      <summary>{title || "Show solution"}</summary>
      {children}
    </details>
  ),
  Quiz,
  Orbit,
  Parabola,
  BinarySearch,
  Visualization,
  Scene3D,
  InteractiveDemo: ({ children }: { children?: React.ReactNode }) =>
    children || <Visualization />,
  Figure: ({
    children,
    caption,
  }: {
    children: React.ReactNode;
    caption: string;
  }) => (
    <figure>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  ),
  Equation: ({ tex }: { tex: string }) => (
    <div
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(tex, { displayMode: true }),
      }}
    />
  ),
  // Local MDX can use relative or remote images without hard-coded dimensions.
  // eslint-disable-next-line @next/next/no-img-element
  img: ({ alt, ...props }) => <img loading="lazy" alt={alt || ""} {...props} />,
};
function text(node: RootContent): string {
  return node.type === "text"
    ? node.value
    : "children" in node
      ? node.children.map(text).join("")
      : "";
}
export async function render(body: string) {
  const toc: { id: string; title: string }[] = [];
  const collect = () => (root: Root) => {
    for (const node of root.children)
      if (node.type === "element" && node.tagName === "h2")
        toc.push({ id: String(node.properties.id), title: text(node) });
  };
  const { default: Content } = await evaluate(body, {
    ...runtime,
    remarkPlugins: [gfm, math],
    rehypePlugins: [
      slug,
      collect,
      tex,
      ...(body.includes("```")
        ? [
            [
              shiki,
              {
                theme: "github-light",
                langs: ["js", "ts", "python", "html", "css", "bash", "json"],
              },
            ] as [typeof shiki, Parameters<typeof shiki>[0]],
          ]
        : []),
    ],
  });
  return { toc, element: <Content components={components} /> };
}
