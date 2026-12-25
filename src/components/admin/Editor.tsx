"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import {
  GripVertical,
  ArrowUp,
  ArrowDown,
  X,
  Eye,
  History,
} from "lucide-react";
import { slugify } from "@/lib/schema";
import {
  publicationTime,
  single,
  paths,
  type Row,
  type Doc,
  type Field,
  type operations,
} from "@/lib/cms/model";
import { send } from "./client";
import { href, type Tools } from "./Dashboard";
import { Security, download } from "./Utilities";
const Writer = dynamic(() => import("./Writer"), {
  ssr: false,
  loading: () => <p>Opening editor…</p>,
});
const sets: Record<Row["kind"], Field[]> = {
  about: [
    "subtitle",
    "description",
    "photo",
    "signature",
    "cv",
    "email",
    "contact",
  ],
  project: [
    "description",
    "cover",
    "thumbnail",
    "category",
    "technologies",
    "tags",
    "year",
    "start",
    "completion",
    "status",
    "github",
    "demo",
    "writeup",
    "video",
    "related",
    "accent",
  ],
  lesson: [
    "description",
    "difficulty",
    "prerequisites",
    "tags",
    "cover",
    "author",
    "date",
    "related",
    "subject",
    "course",
    "chapter",
  ],
  subject: ["description", "accent", "icon", "cover"],
  course: ["description", "cover", "difficulty"],
  chapter: ["description"],
  article: [
    "subtitle",
    "description",
    "source",
    "original",
    "author",
    "date",
    "minutes",
    "cover",
    "category",
    "tags",
    "canonical",
    "seoTitle",
    "seoDescription",
    "related",
  ],
  settings: [
    "websiteTitle",
    "displayName",
    "description",
    "website",
    "favicon",
    "sharingImage",
    "email",
    "copyright",
    "lighting",
    "quality",
    "theme",
    "effects",
    "interactions",
    "featuredProject",
    "featuredArticle",
    "featuredLesson",
    "seoTitle",
    "seoDescription",
    "aboutDescription",
    "learnDescription",
    "writingDescription",
    "projectsDescription",
    "projectIntro",
    "indexing",
    "draftDefault",
    "timezone",
    "defaultAuthor",
    "feed",
    "preview",
  ],
  socials: ["email"],
};
const options: Partial<Record<Field, string[]>> = {
  theme: ["light", "dark", "sepia"],
  lighting: ["Rainy evening", "Morning", "Golden hour", "Midnight"],
  quality: ["auto", "balanced", "high", "low", "still"],
  effects: ["On", "Off"],
  interactions: ["On", "Off"],
  indexing: ["Allow", "Block"],
  draftDefault: ["Draft", "Draft with today’s date"],
  source: ["Local", "Substack", "External"],
  preview: ["On", "Off"],
};
const labels: Partial<Record<Field, string>> = {
  photo: "Profile photograph",
  cv: "CV (PDF)",
  signature: "Signature image",
  thumbnail: "Thumbnail",
  cover: "Cover or illustration",
  github: "GitHub URL",
  demo: "Live demonstration URL",
  writeup: "Documentation URL",
  minutes: "Reading time (minutes)",
  accent: "Accent color",
  original: "Original publication URL",
  source: "Publication type",
  description: "Short introduction or summary",
  tags: "Tags, comma separated",
  related: "Related slugs, comma separated",
  feed: "Substack RSS feed",
  preview: "Enable admin previews",
  effects: "Animated environment by default",
  interactions: "Decorative interactions",
  timezone: "Publication timezone",
  start: "Start date",
  completion: "Completion date",
  date: "Publication date",
  canonical: "Canonical URL",
  video: "Video URL",
  subject: "Standalone subject label",
  chapter: "Standalone chapter label",
  course: "Standalone course label",
};
const platforms =
  "GitHub|LinkedIn|Substack|Instagram|X / Twitter|YouTube|Goodreads|Medium|Kaggle|Hugging Face|LeetCode|Google Scholar|ResearchGate|ORCID|Email|Personal website|Custom".split(
    "|",
  );
const suggestions = {
  about:
    "Biography|Education|Academic timeline|Intellectual interests|Currently|Aspirations|Hobbies|Favorite books|Favorite quotations|Contact",
  project:
    "Overview|Motivation|Problem statement|Mathematical intuition|Architecture|Implementation|Experiments|Results|Challenges|Limitations|Lessons learned|Future improvements|References",
  lesson:
    "Learning objectives|Definitions|Theorem|Proof|Worked example|Exercises|References|Further reading",
};
function title(key: string) {
  return (
    key[0].toUpperCase() +
    key.slice(1).replace(/[A-Z]/g, (l) => " " + l.toLowerCase())
  );
}
function Ordered<T>({
  values,
  set,
  render,
}: {
  values: T[];
  set: (v: T[]) => void;
  render: (v: T, update: (x: T) => void) => React.ReactNode;
}) {
  const at = useRef(-1);
  const move = (from: number, to: number) => {
    if (from < 0 || to < 0 || to >= values.length) return;
    const n = values.slice();
    n.splice(to, 0, ...n.splice(from, 1));
    set(n);
  };
  return values.map((v, i) => (
    <div
      key={i}
      className="panel part"
      onDragOver={(e) => e.preventDefault()}
      onDrop={() => {
        move(at.current, i);
        at.current = -1;
      }}
    >
      <div className="actions">
        <span
          draggable
          onDragStart={() => (at.current = i)}
          onDragEnd={() => (at.current = -1)}
        >
          <GripVertical /> {i + 1}
        </span>
        <button
          aria-label="Move up"
          disabled={i === 0}
          onClick={() => move(i, i - 1)}
        >
          <ArrowUp />
        </button>
        <button
          aria-label="Move down"
          disabled={i === values.length - 1}
          onClick={() => move(i, i + 1)}
        >
          <ArrowDown />
        </button>
        <button
          aria-label="Remove"
          onClick={() =>
            confirm("Remove this entry?") &&
            set(values.filter((_, j) => j !== i))
          }
        >
          <X />
        </button>
      </div>
      {render(v, (x) => set(values.map((old, j) => (i === j ? x : old))))}
    </div>
  ));
}
type Revision = { snapshot: Row; created_at: string };
export default function Editor({
  initial,
  items,
  assets,
  zone,
  notify,
  mfa,
}: Tools & { initial: Row }) {
  const router = useRouter();
  const [r, set] = useState(initial),
    [dirty, mark] = useState(false),
    [offline, setOffline] = useState(false),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [due, date] = useState(""),
    [preview, show] = useState(false),
    [history, versions] = useState<Revision[]>(),
    [restoreCount, resetWriter] = useState(0),
    [focus, expand] = useState(false);
  const latest = useRef(r),
    writing = useRef(false),
    manual = useRef(!!initial.version),
    sequence = useRef(0);
  const { kind: k, work: d } = r;
  function edit(changes: Partial<Row>) {
    const n = { ...latest.current, ...changes };
    latest.current = n;
    sequence.current++;
    set(n);
    mark(true);
    fail("");
  }
  const update = (patch: Partial<Doc>) =>
    edit({ work: { ...latest.current.work, ...patch } });
  const field = (key: Field, value: string) =>
    update({
      fields: { ...latest.current.work.fields, [key]: value || undefined },
    });
  const save = useCallback(
    async (operation: (typeof operations)[number] = "save") => {
      if (writing.current) return;
      const item = latest.current;
      if (!item.slug) {
        fail("Enter a URL slug first.");
        return;
      }
      writing.current = true;
      wait(true);
      fail("");
      const seq = sequence.current;
      try {
        const result = await send({
          action: "save",
          operation,
          item,
          due:
            operation === "schedule" ? publicationTime(due, zone) : undefined,
        });
        const saved = result.item as Row;
        const changed = sequence.current !== seq;
        latest.current = changed
          ? {
              ...saved,
              work: latest.current.work,
              slug: latest.current.slug,
              parent_id: latest.current.parent_id,
              position: latest.current.position,
            }
          : saved;
        set(latest.current);
        mark(changed);
        if (!item.version && !single(item.kind))
          window.history.replaceState(null, "", href(saved));
        if (operation === "trash" && !changed) {
          setTimeout(() => router.replace("/admin/trash"), 100);
        }
        if (operation !== "save") notify("Saved · " + saved.state);
      } catch (e) {
        fail((e as Error).message);
      } finally {
        wait(false);
        writing.current = false;
      }
    },
    [due, zone, notify, router],
  );
  useEffect(() => {
    if (!dirty || busy || error || offline) return;
    const t = setTimeout(() => void save(), 1050);
    return () => clearTimeout(t);
  }, [dirty, busy, error, offline, r, save]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    const sync = () => setOffline(!navigator.onLine);
    sync();
    addEventListener("offline", sync);
    addEventListener("online", sync);
    addEventListener("beforeunload", warn);

    return () => {
      removeEventListener("beforeunload", warn);
      removeEventListener("online", sync);
      removeEventListener("offline", sync);
    };
  }, [dirty]);
  const p = items.filter(
    (v) =>
      v.state !== "trashed" &&
      (k === "course"
        ? v.kind === "subject"
        : k === "chapter"
          ? v.kind === "course"
          : ["subject", "course", "chapter"].includes(v.kind)),
  );
  const mediaList = (
    <datalist id="assets">
      {assets.map((v) => (
        <option key={v.id} value={"/media/" + v.id}>
          {v.name}
          {!v.visible ? " · Private" : ""}
        </option>
      ))}
    </datalist>
  );
  const choices = suggestions[k as keyof typeof suggestions];
  const allowed =
    items.find((x) => x.kind === "settings")?.work.fields.preview !== "Off";
  return (
    <div className={focus ? "focus" : ""}>
      <div className="actions sticky">
        <a href={"/admin/" + (single(k) ? "" : paths[k])}>← Back</a>
        <span role="status" className="spacer">
          {busy
            ? "Saving…"
            : error
              ? "Save failed"
              : dirty
                ? offline
                  ? "Offline · Keep this tab open until changes are saved"
                  : "Unsaved changes"
                : r.version
                  ? "Saved · " + r.state
                  : "New draft"}
          {r.live && " · Live"}
          {r.due &&
            " · " + new Date(r.due).toLocaleString("en-GB", { timeZone: zone })}
        </span>
        <button disabled={busy} onClick={() => save()}>
          Save draft
        </button>
        {allowed && k !== "settings" && (
          <button
            onClick={() => {
              show(!preview);
              if (!r.version || dirty) void save();
            }}
          >
            <Eye />
            Preview
          </button>
        )}
        <button
          className="primary"
          disabled={busy}
          onClick={() => save("publish")}
        >
          Publish
        </button>
      </div>
      {error && (
        <p role="alert" className="danger">
          {error} <button onClick={() => save()}>Retry</button>
        </p>
      )}
      {preview && r.version > 0 && (
        <iframe
          title="Saved draft preview"
          key={r.version}
          className="preview"
          src={"/preview/" + r.id}
        />
      )}
      {r.live && (
        <p>
          The public version stays live until you publish a replacement or
          unpublish it.
        </p>
      )}
      <div className="panel">
        {mediaList}
        {single(k) && k !== "about" ? (
          <h1>{d.title}</h1>
        ) : (
          <label>
            {k === "about" ? "Full name" : "Title"}
            <input
              className="title"
              value={d.title}
              onChange={(e) =>
                edit({
                  work: { ...d, title: e.target.value },
                  slug:
                    single(k) || manual.current || r.live || r.queued
                      ? r.slug
                      : slugify(e.target.value),
                })
              }
            />
          </label>
        )}
        {!single(k) && (
          <div className="grid2">
            <label>
              URL slug
              <input
                value={r.slug}
                disabled={!!r.live || !!r.queued}
                onChange={(e) => {
                  manual.current = true;
                  edit({ slug: e.target.value });
                }}
              />
            </label>
            <label>
              <input
                type="checkbox"
                checked={d.featured}
                onChange={() => update({ featured: !d.featured })}
              />{" "}
              Featured
            </label>
          </div>
        )}
        {["course", "chapter", "lesson"].includes(k) && (
          <div className="grid2">
            <label>
              Parent
              <select
                value={r.parent_id || ""}
                onChange={(e) => edit({ parent_id: e.target.value || null })}
              >
                <option value="">Standalone</option>
                {p.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.kind} · {v.work.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Display order
              <input
                type="number"
                value={r.position}
                onChange={(e) => edit({ position: Number(e.target.value) })}
              />
            </label>
          </div>
        )}
        <div className="grid2">
          {sets[k].map((key) => {
            const value = d.fields[key] || "",
              opts = options[key],
              change = (s: string) => field(key, s);
            return (
              <label key={key}>
                {labels[key] || title(key)}
                {opts ? (
                  <select
                    value={value || opts[0]}
                    onChange={(e) => change(e.target.value)}
                  >
                    {opts.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                ) : key === "description" ? (
                  <textarea
                    value={value}
                    onChange={(e) => change(e.target.value)}
                  />
                ) : (
                  <input
                    value={value}
                    list={
                      [
                        "photo",
                        "signature",
                        "cover",
                        "thumbnail",
                        "cv",
                        "sharingImage",
                        "favicon",
                      ].includes(key)
                        ? "assets"
                        : undefined
                    }
                    type={
                      ["date", "start", "completion"].includes(key)
                        ? "date"
                        : key === "accent"
                          ? "color"
                          : key === "email"
                            ? "email"
                            : "text"
                    }
                    onChange={(e) => change(e.target.value)}
                  />
                )}
              </label>
            );
          })}
        </div>
        {k === "about" && (
          <label>
            Detailed biography
            <textarea
              value={d.body}
              onChange={(e) => update({ body: e.target.value })}
            />
          </label>
        )}
      </div>
      {k === "settings" && <Security mfa={mfa} />}
      {k === "socials" && (
        <>
          <datalist id="platforms">
            {platforms.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </datalist>
          <Ordered
            values={d.links}
            set={(links) => update({ links })}
            render={(v, put) => (
              <div className="grid2">
                {(
                  [
                    "platform",
                    "label",
                    "username",
                    "url",
                    "icon",
                    "description",
                  ] as const
                ).map((key) => (
                  <label key={key}>
                    {key === "url" ? "URL (https:// or mailto:)" : title(key)}
                    <input
                      list={
                        key === "platform" || key === "icon"
                          ? "platforms"
                          : undefined
                      }
                      value={v[key]}
                      onChange={(e) => put({ ...v, [key]: e.target.value })}
                    />
                  </label>
                ))}
                {(["featured", "hidden"] as const).map((key) => (
                  <label key={key}>
                    <input
                      type="checkbox"
                      checked={v[key]}
                      onChange={() => put({ ...v, [key]: !v[key] })}
                    />
                    {title(key)}
                  </label>
                ))}
              </div>
            )}
          />
          <button
            onClick={() =>
              update({
                links: [
                  ...d.links,
                  {
                    platform: "",
                    label: "",
                    username: "",
                    url: "",
                    description: "",
                    icon: "",
                    featured: false,
                    hidden: false,
                  },
                ],
              })
            }
          >
            + Add profile
          </button>
        </>
      )}
      {!single(k) && (
        <>
          <div className="actions">
            <h2>Body</h2>
            <div className="spacer" />
            <button onClick={() => expand(!focus)}>
              {focus ? "Exit focus" : "Focus mode"}
            </button>
            <button
              onClick={() =>
                void (document.fullscreenElement
                  ? document.exitFullscreen()
                  : document.documentElement.requestFullscreen())
              }
            >
              Fullscreen
            </button>
            <button onClick={() => download(r.slug + ".md", d.body)}>
              Export Markdown
            </button>
          </div>
          <Writer
            key={r.id + ":" + restoreCount}
            body={d.body}
            set={(body) => update({ body })}
            assets={assets}
          />
        </>
      )}
      {choices && (
        <>
          <h2>Sections</h2>
          <datalist id="parts">
            {choices.split("|").map((v) => (
              <option key={v}>{v}</option>
            ))}
          </datalist>
          <Ordered
            values={d.parts}
            set={(parts) => update({ parts })}
            render={(v, put) => (
              <>
                <label>
                  Heading
                  <input
                    list="parts"
                    value={v.title}
                    onChange={(e) => put({ ...v, title: e.target.value })}
                  />
                </label>
                <label>
                  Content
                  <textarea
                    value={v.body}
                    onChange={(e) => put({ ...v, body: e.target.value })}
                  />
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={v.hidden}
                    onChange={() => put({ ...v, hidden: !v.hidden })}
                  />{" "}
                  Hide section
                </label>
              </>
            )}
          />
          <button
            onClick={() =>
              update({
                parts: [...d.parts, { title: "", body: "", hidden: false }],
              })
            }
          >
            + Add section
          </button>
        </>
      )}
      {k === "project" &&
        (["screenshots", "resources"] as const).map((key) => (
          <div key={key}>
            <h2>{title(key)}</h2>
            <Ordered
              values={d[key]}
              set={(v) => update({ [key]: v })}
              render={(v, put) => (
                <input
                  aria-label={key}
                  value={v}
                  list="assets"
                  onChange={(e) => put(e.target.value)}
                />
              )}
            />
            <button onClick={() => update({ [key]: [...d[key], ""] })}>
              + Add {key.slice(0, -1)}
            </button>
          </div>
        ))}
      <h2>Publication</h2>
      <div className="actions">
        <label>
          {zone}
          <input
            type="datetime-local"
            value={due}
            onChange={(e) => date(e.target.value)}
          />
        </label>
        <button disabled={!due || busy} onClick={() => save("schedule")}>
          Schedule
        </button>
        {(r.live || r.due) && (
          <button
            disabled={busy}
            onClick={() =>
              confirm("Remove the live and scheduled versions?") &&
              save("unpublish")
            }
          >
            Unpublish
          </button>
        )}
        {!single(k) && (
          <>
            <button
              disabled={busy}
              onClick={() =>
                confirm("Archive and remove from the website?") &&
                save("archive")
              }
            >
              Archive
            </button>
            <button
              className="danger"
              disabled={busy}
              onClick={() =>
                confirm("Move this item to trash?") && save("trash")
              }
            >
              Move to trash
            </button>
          </>
        )}
        {r.version > 0 && (
          <button
            onClick={async () => {
              try {
                versions(
                  (await send({ action: "history", id: r.id }))
                    .history as Revision[],
                );
              } catch (e) {
                notify((e as Error).message);
              }
            }}
          >
            <History />
            Revision history
          </button>
        )}
      </div>
      {history && (
        <div className="panel">
          <h2>Previous versions</h2>
          {!history.length && <p>No earlier versions.</p>}
          {history
            .sort((a, b) => b.snapshot.version - a.snapshot.version)
            .map(({ snapshot: s, created_at }) => (
              <details key={s.version}>
                <summary>
                  Version {s.version} ·{" "}
                  {new Date(created_at).toLocaleString("en-GB", {
                    timeZone: zone,
                  })}{" "}
                  · {s.work.title}
                </summary>
                <div className="grid2">
                  <pre>{JSON.stringify(s.work, null, 2)}</pre>
                  <pre>{JSON.stringify(d, null, 2)}</pre>
                </div>
                <button
                  disabled={busy || dirty}
                  onClick={() => {
                    if (
                      confirm(
                        "Restore this revision as a draft? The current version stays in history.",
                      )
                    ) {
                      edit({
                        work: s.work,
                        position: s.position,
                        parent_id: s.parent_id,
                      });
                      // Tiptap reads its initial content on mount. A restore must
                      // replace both the visible document and its undo history.
                      resetWriter((count) => count + 1);
                      versions(undefined);
                      void save();
                      location.hash = "restored";
                    }
                  }}
                >
                  Restore draft
                </button>
              </details>
            ))}
        </div>
      )}
    </div>
  );
}
