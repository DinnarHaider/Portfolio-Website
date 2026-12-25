"use client";
import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { TableKit } from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import katex from "katex";
import "katex/dist/katex.min.css";
import { blocks, blockSchema, type Block } from "@/lib/cms/blocks";
import type { Media } from "@/lib/cms/model";
export default function Writer({
  body,
  set,
  assets,
}: {
  body: string;
  set: (s: string) => void;
  assets: Media[];
}) {
  const [source, raw] = useState(false),
    [menu, open] = useState(""),
    [block, choose] = useState<Block["type"]>(),
    [text, write] = useState(""),
    [error, warn] = useState("");
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ link: { openOnClick: false } }),
      TableKit,
      Image,
      Markdown,
    ],
    content: body,
    contentType: "markdown",
    editorProps: {
      attributes: { class: "writer", "aria-label": "Article or lesson body" },
    },
    onUpdate: ({ editor: e }) => {
      set(e.getMarkdown());
      const m =
        e.state.selection.$from.parent.textContent.match(
          /(?:^|\s)(\/[a-z]*)$/i,
        );
      open(m?.[1] || "");
    },
  });
  if (!editor) return <p>Opening editor…</p>;
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const chain = () => editor.chain().focus();
  const actions: Record<string, () => unknown> = {
    Heading: () => chain().toggleHeading({ level: 2 }).run(),
    Bold: () => chain().toggleBold().run(),
    Italic: () => chain().toggleItalic().run(),
    Underline: () => chain().toggleUnderline().run(),
    Quote: () => chain().toggleBlockquote().run(),
    Link: () => {
      const href = prompt("Link to https://…");
      if (href && /^https?:\/\//.test(href)) chain().setLink({ href }).run();
    },
    List: () => chain().toggleBulletList().run(),
    Numbered: () => chain().toggleOrderedList().run(),
    Code: () =>
      chain()
        .toggleCodeBlock({
          language:
            prompt("Language (js, ts, python, html, css, bash, json)") ||
            "text",
        })
        .run(),
    Table: () =>
      chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    Divider: () => chain().setHorizontalRule().run(),
    Undo: () => chain().undo().run(),
    Redo: () => chain().redo().run(),
  };
  const insert = (name: string) => {
    if (menu) {
      const to = editor.state.selection.from;
      chain()
        .deleteRange({ from: to - menu.length, to })
        .run();
      open("");
    }
    if (actions[name]) actions[name]();
    else {
      choose(name as Block["type"]);
      write("");
      warn("");
    }
  };
  const replace = (s: string) => {
    set(s);
    editor.commands.setContent(s, {
      contentType: "markdown",
      emitUpdate: false,
    });
  };
  return (
    <div className="panel">
      {!source && (
        <div className="actions toolbar">
          {Object.keys(actions).map((key) => (
            <button key={key} onClick={() => insert(key)}>
              {key}
            </button>
          ))}
          <select
            aria-label="Insert component"
            value=""
            onChange={(e) => insert(e.target.value)}
          >
            <option value="" disabled>
              + Insert
            </option>
            {blocks.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
      )}
      {menu && !source && (
        <div className="actions commands">
          {[...Object.keys(actions), ...blocks]
            .filter((n) =>
              n.toLowerCase().startsWith(menu.slice(1).toLowerCase()),
            )
            .map((n) => (
              <button key={n} onClick={() => insert(n)}>
                {n}
              </button>
            ))}
        </div>
      )}
      {block && (
        <form
          className="commands"
          onSubmit={(e) => {
            e.preventDefault();
            const values = Object.fromEntries(new FormData(e.currentTarget));
            const obj = blockSchema.safeParse({
              type: block,
              text,
              ...values,
              ...(block === "Quiz"
                ? {
                    options: String(values.options).split("\n"),
                    answer: Number(values.answer) - 1,
                  }
                : {}),
              ...(block === "Parabola" ? { value: Number(values.value) } : {}),
            });
            if (!obj.success) {
              warn("Check the values, URL or answer number.");
              return;
            }
            chain()
              .insertContent([
                {
                  type: "codeBlock",
                  attrs: { language: "study" },
                  content: [{ type: "text", text: JSON.stringify(obj.data) }],
                },
                { type: "paragraph" },
              ])
              .run();
            choose(undefined);
          }}
        >
          <h2>{block}</h2>
          {block === "Image" && (
            <>
              <label>
                Image URL
                <input list="illustrations" name="src" required />
              </label>
              <datalist id="illustrations">
                {assets
                  .filter((a) => a.mime.startsWith("image"))
                  .map((a) => (
                    <option value={"/media/" + a.id} key={a.id}>
                      {a.name}
                    </option>
                  ))}
              </datalist>
              <label>
                Caption
                <input name="caption" />
              </label>
            </>
          )}
          {block === "Parabola" ? (
            <label>
              Initial coefficient
              <input
                type="number"
                name="value"
                step=".1"
                min="-2"
                max="2"
                defaultValue="1"
              />
            </label>
          ) : (
            !["BinarySearch", "Orbit", "Visualization"].includes(block) && (
              <label>
                {block === "Equation"
                  ? "LaTeX"
                  : block === "Quiz"
                    ? "Question"
                    : block === "Image"
                      ? "Alternative text"
                      : "Text"}
                <textarea
                  value={text}
                  required
                  onChange={(e) => write(e.target.value)}
                />
              </label>
            )
          )}
          {block === "Equation" && (
            <div
              dangerouslySetInnerHTML={{
                __html: katex.renderToString(text, {
                  throwOnError: false,
                  trust: false,
                  maxSize: 20,
                  maxExpand: 500,
                }),
              }}
            />
          )}
          {block === "Quiz" && (
            <>
              <label>
                Choices, one per line
                <textarea name="options" required />
              </label>
              <label>
                Correct choice number
                <input type="number" min="1" name="answer" required />
              </label>
            </>
          )}
          <p role="alert">{error}</p>
          <div className="actions">
            <button className="primary">Insert {block}</button>
            <button type="button" onClick={() => choose(undefined)}>
              Cancel
            </button>
          </div>
        </form>
      )}
      {source ? (
        <textarea
          className="source"
          aria-label="Markdown"
          value={body}
          onChange={(e) => set(e.target.value)}
        />
      ) : (
        <EditorContent editor={editor} />
      )}
      <div className="actions">
        <small className="spacer">
          {words} words · {Math.max(1, Math.ceil(words / 210))} min · Type / for
          commands
        </small>
        <button
          onClick={() => {
            if (source) replace(body);
            raw(!source);
          }}
        >
          {source ? "Visual editor" : "Markdown"}
        </button>
        <label className="btn">
          Import Markdown
          <input
            hidden
            type="file"
            accept=".md,.markdown"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f && (!body || confirm("Replace the body with this file?"))) {
                replace(await f.text());
                raw(true);
              }
            }}
          />
        </label>
      </div>
    </div>
  );
}
