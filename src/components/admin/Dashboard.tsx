"use client";
// Full document navigation rechecks the session and honors the editor's
// beforeunload guard. Do not prefetch protected documents.
/* eslint-disable @next/next/no-html-link-for-pages */
import { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  LayoutGrid,
  Contact,
  Layers,
  GraduationCap,
  Feather,
  Images,
  Link2,
  Settings,
  Archive,
  Trash2,
  LogOut,
  PanelLeft,
  SunMoon,
  ArrowUpRight,
  Plus,
  Clock,
  GripVertical,
  ChevronRight,
} from "lucide-react";
import {
  blank,
  kinds,
  names,
  paths,
  single,
  states,
  type Kind,
  type Row,
  type Media,
} from "@/lib/cms/model";
import { send } from "./client";
import dynamic from "next/dynamic";
const loading = () => <p role="status">Opening workspace…</p>;
const Editor = dynamic(() => import("./Editor"), { loading });
const Utilities = dynamic(() => import("./Utilities"), { loading });

const links = [
  ["", "Overview", LayoutGrid],
  ["about", "About", Contact],
  ["projects", "Projects", Layers],
  ["learn", "Learn", GraduationCap],
  ["writing", "Writing", Feather],
  ["media", "Media library", Images],
  ["socials", "Social links", Link2],
  ["settings", "Settings", Settings],
  ["backups", "Backups", Archive],
  ["trash", "Trash", Trash2],
] as const;
export const href = (r: Row) =>
  "/admin/" + paths[r.kind] + (single(r.kind) ? "" : "/" + r.id + "/edit");
export type Tools = {
  items: Row[];
  assets: Media[];
  run: (a: object) => Promise<void>;
  notify: (msg: string) => void;
  mfa: boolean;
  zone: string;
};
export default function Dashboard({
  path,
  mfa,
}: {
  path: string[];
  mfa: boolean;
}) {
  const [tiny, collapse] = useState(false),
    [dark, theme] = useState(false),
    [msg, say] = useState(""),
    [error, fail] = useState("");
  const [data, set] = useState<{ items: Row[]; assets: Media[] }>();
  const reload = useCallback(async () => {
    const d = await send({ action: "list" });
    set({ items: d.items as Row[], assets: d.assets as Media[] });
  }, []);
  useEffect(() => {
    queueMicrotask(() => {
      void reload().catch((e) => fail(e.message));
      try {
        theme(localStorage.getItem("admin-theme") === "dark");
      } catch {}
    });
  }, [reload]);
  useEffect(() => {
    const t = setTimeout(() => say(""), 5500);
    return () => clearTimeout(t);
  }, [msg]);
  const run = async (a: object) => {
    try {
      await send(a);
      await reload();
      say("Changes saved.");
    } catch (e) {
      say((e as Error).message);
    }
  };
  const route = path.join("/"),
    active = path[0] || "";
  const zone =
    data?.items.find((r) => r.kind === "settings")?.work.fields.timezone ||
    "Asia/Karachi";
  return (
    <div className={"desk" + (tiny ? " fold" : "")} data-dark={dark}>
      <aside>
        <a className="wordmark" href="/admin">
          <BookOpen />
          <span>The Study</span>
        </a>
        <small>Workspace</small>
        {links.map(([url, label, Icon]) => (
          <a
            key={url}
            title={label}
            aria-current={url === active ? "page" : undefined}
            href={"/admin/" + url}
          >
            <Icon />
            <span>{label}</span>
          </a>
        ))}
        <button
          title="Sign out"
          onClick={async () => {
            try {
              await send({ action: "logout" }, true);
              location.replace("/admin/login");
            } catch {
              say("Sign out failed. Check your connection and try again.");
            }
          }}
        >
          <LogOut />
          <span>Sign out</span>
        </button>
      </aside>
      <div className="workspace">
        <div className="bar">
          <button
            aria-label="Toggle navigation"
            onClick={() => collapse(!tiny)}
          >
            <PanelLeft />
          </button>
          <span>Workspace</span>
          <ChevronRight />
          {links.find((l) => l[0] === active)?.[1]}
          <div className="spacer" />
          <button
            aria-label="Switch theme"
            onClick={() => {
              theme(!dark);
              try {
                localStorage.setItem("admin-theme", dark ? "light" : "dark");
              } catch {}
            }}
          >
            <SunMoon />
          </button>
          <a href="/" target="_blank">
            Website <ArrowUpRight />
          </a>
        </div>
        <main>
          {error ? (
            <p role="alert">
              {error}{" "}
              <button
                onClick={() => {
                  fail("");
                  void reload().catch((e) => fail(e.message));
                }}
              >
                Try again
              </button>{" "}
              <a href="/admin/login">Sign in</a>
            </p>
          ) : !data ? (
            <div
              className="skeleton"
              role="status"
              aria-label="Loading workspace"
            />
          ) : (
            <Workspace
              {...data}
              zone={zone}
              run={run}
              mfa={mfa}
              notify={say}
              route={route}
            />
          )}
        </main>
      </div>
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}
function Workspace(props: Tools & { route: string }) {
  const { items, assets, route, zone, run } = props;
  const [q, search] = useState(""),
    [state, filter] = useState(""),
    [sort, order] = useState("Recent"),
    [page, go] = useState(0);
  const kind = kinds.find(
    (k) => route === paths[k] || route.startsWith(paths[k] + "/"),
  );
  const row = items.find((r) =>
    single(r.kind)
      ? kind === r.kind
      : r.id === route.split("/").at(-2) && r.kind === kind,
  );
  const [fresh] = useState(() => {
    if (!kind) return;
    const r = blank(kind);
    const s = items.find((r) => r.kind === "settings")?.work.fields;
    if (kind === "article") {
      r.work.fields.author = s?.defaultAuthor || "";
      if (s?.draftDefault === "Draft with today’s date")
        r.work.fields.date = new Date().toISOString().slice(0, 10);
    }
    return r;
  });
  const active = items.filter((r) => r.state !== "trashed");
  const recent = active
    .slice()
    .sort((a, b) => b.updated_at!.localeCompare(a.updated_at!));
  const metric = (k: Kind) =>
    active.filter((r) => r.kind === k && (k === "subject" || r.live)).length;
  const list = (title: string, rows: Row[], date = "updated_at") => (
    <div className="panel">
      <h2>{title}</h2>
      {!rows.length && <p>Nothing here yet.</p>}
      {rows.slice(0, 5).map((r) => (
        <a className="line" href={href(r)} key={r.id}>
          <span>
            {r.work.title || "Untitled"}
            <small>{names[r.kind]}</small>
          </span>
          <small>
            {new Date(
              (date === "due"
                ? r.due
                : date === "published_at"
                  ? r.published_at
                  : r.updated_at)!,
            ).toLocaleString("en-GB", {
              timeZone: zone,
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </small>
        </a>
      ))}
    </div>
  );
  const upcoming = active
    .filter((r) => r.due)
    .sort((a, b) => a.due!.localeCompare(b.due!));
  const drafts = active.filter((r) => r.state === "draft");
  if (!route)
    return (
      <>
        <div className="eyebrow">Personal publishing</div>
        <h1>Overview</h1>
        <div className="metrics">
          {[
            ["Projects", metric("project")],
            ["Subjects", metric("subject")],
            ["Lessons", metric("lesson")],
            ["Articles", metric("article")],
            ["Drafts", drafts.length],
            ["Scheduled", upcoming.length],
            [
              "Media",
              (
                assets.reduce(
                  (n, m) => n + m.bytes + (m.original_bytes || 0),
                  0,
                ) / 1e6
              ).toFixed(2) + " MB",
            ],
          ].map(([label, value]) => (
            <div key={label} className="panel">
              <small>{label}</small>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        <h2>Quick actions</h2>
        <div className="actions">
          {[
            ["projects/new", "New project"],
            ["writing/new", "New article"],
            ["learn/lessons/new", "New lesson"],
            ["learn/subjects/new", "New subject"],
            ["media", "Upload media"],
            ["about", "Edit biography"],
            ["socials", "Manage links"],
          ].map(([p, title]) => (
            <a className="btn" key={p} href={"/admin/" + p}>
              <Plus />
              {title}
            </a>
          ))}
        </div>
        <div className="grid2">
          {list("Recently edited", recent)}
          {list("Upcoming · " + zone, upcoming, "due")}
          {list("Unfinished drafts", drafts)}
          {list(
            "Published",
            recent
              .filter((r) => r.live)
              .sort((a, b) => b.published_at!.localeCompare(a.published_at!)),
            "published_at",
          )}
          <div className="panel">
            <h2>Latest uploads</h2>
            {!assets.length && (
              <p>Upload an image or a PDF to start your library.</p>
            )}
            {assets
              .slice()
              .sort((a, b) => b.created_at.localeCompare(a.created_at))
              .slice(0, 5)
              .map((m) => (
                <a className="line" href="/admin/media" key={m.id}>
                  {m.name}
                  <small>{m.folder || "Library"}</small>
                </a>
              ))}
          </div>
        </div>
      </>
    );
  if (["media", "backups", "writing/substack"].includes(route))
    return <Utilities {...props} />;
  if (kind && (row || single(kind) || route.endsWith("/new")) && fresh)
    return <Editor {...props} initial={row || fresh} />;
  const learn = route.startsWith("learn");
  const trash = route === "trash";
  const records = items
    .filter(
      (r) =>
        (trash
          ? r.state === "trashed"
          : r.state !== "trashed" &&
            (kind
              ? r.kind === kind
              : learn && paths[r.kind].startsWith("learn"))) &&
        (!state || r.state === state) &&
        [r.work.title, r.slug, r.work.fields.category, r.work.fields.tags]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Title"
        ? a.work.title.localeCompare(b.work.title)
        : sort === "Order"
          ? a.position - b.position
          : b.updated_at!.localeCompare(a.updated_at!),
    );
  return (
    <>
      <div className="actions">
        <h1>{trash ? "Trash" : kind ? names[kind] : "Learn"}</h1>
        <div className="spacer" />
        {kind && (
          <a className="primary" href={"/admin/" + paths[kind] + "/new"}>
            <Plus />
            New {kind}
          </a>
        )}
      </div>
      {learn && (
        <div className="actions">
          {kinds
            .filter((k) => paths[k].startsWith("learn"))
            .map((k) => (
              <a
                key={k}
                className={kind === k ? "primary" : "btn"}
                href={"/admin/" + paths[k]}
              >
                {names[k]}
              </a>
            ))}
        </div>
      )}
      {kind === "article" && (
        <a className="btn" href="/admin/writing/substack">
          Manage Substack ↗
        </a>
      )}
      <div className="actions">
        <input
          placeholder="Search titles, tags or categories"
          aria-label="Search content"
          value={q}
          onChange={(e) => {
            search(e.target.value);
            go(0);
          }}
        />
        {!trash && (
          <select
            aria-label="Filter state"
            onChange={(e) => {
              filter(e.target.value);
              go(0);
            }}
          >
            <option value="">All states</option>
            {states.slice(0, 4).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <select
          aria-label="Sort content"
          onChange={(e) => order(e.target.value)}
        >
          {["Recent", "Title", "Order"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {kind === "lesson" && (
        <p>
          Choose Order and clear filters to drag lessons into a new public
          order. Change the parent in the lesson editor.
        </p>
      )}
      <div className="panel">
        {!records.length && (
          <p>
            No items here.{" "}
            {trash
              ? "Removed items can be recovered here."
              : "Create a draft or change the filters."}
          </p>
        )}
        {records.slice(page * 20, page * 20 + 20).map((r) => {
          const drag = kind === "lesson" && sort === "Order" && !q && !state;
          return (
            <div
              key={r.id}
              className="line"
              draggable={drag}
              onDragStart={(e) => e.dataTransfer.setData("text/plain", r.id)}
              onDragOver={(e) => drag && e.preventDefault()}
              onDrop={(e) => {
                if (!drag) return;
                e.preventDefault();
                const ids = records.map((v) => v.id),
                  i = ids.indexOf(e.dataTransfer.getData("text/plain"));
                if (i < 0) return;
                const j = ids.indexOf(r.id);
                ids.splice(j, 0, ...ids.splice(i, 1));
                void run({
                  action: "order",
                  ids,
                  versions: Object.fromEntries(
                    records.map((v) => [v.id, v.version]),
                  ),
                });
              }}
            >
              {drag && <GripVertical />}
              <a className="spacer" href={href(r)}>
                {r.work.title || "Untitled"}
                <small>
                  {names[r.kind]} · /{r.slug}
                </small>
              </a>
              <span className="pill">
                {r.due && <Clock />}
                {r.state}
                {r.live && r.state !== "published" ? " · live" : ""}
              </span>
              {trash ? (
                <>
                  <button
                    onClick={() =>
                      run({ action: "save", item: r, operation: "restore" })
                    }
                  >
                    Restore
                  </button>
                  <button
                    className="danger"
                    onClick={() =>
                      confirm(
                        "Permanently delete this item and all its revisions?",
                      ) &&
                      run({ action: "delete", id: r.id, version: r.version })
                    }
                  >
                    Delete forever
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    const copy = blank(r.kind);
                    copy.work = { ...r.work, title: r.work.title + " (copy)" };
                    copy.slug = r.slug + "-" + copy.id.slice(0, 6);
                    copy.parent_id = r.parent_id;
                    void run({ action: "save", operation: "save", item: copy });
                  }}
                >
                  Duplicate
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className="actions">
        {page > 0 && <button onClick={() => go(page - 1)}>Previous</button>}
        {records.length > (page + 1) * 20 && (
          <button onClick={() => go(page + 1)}>Next</button>
        )}
      </div>
    </>
  );
}
