"use client";
// Full document navigation rechecks the session and honors the editor's
// beforeunload guard. Do not prefetch protected documents.
/* eslint-disable @next/next/no-html-link-for-pages */
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { send } from "./client";
import type { Tools } from "./Dashboard";
import type { Media } from "@/lib/cms/model";
export function download(name: string, body: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
export function Security({ mfa }: { mfa: boolean }) {
  const [note, say] = useState(""),
    [id, factor] = useState("");
  return (
    <div className="panel">
      <h2>Authenticator app</h2>
      {mfa ? (
        <p>Two-step verification is enabled.</p>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const result = await send(
                id
                  ? {
                      action: "confirm",
                      factor: id,
                      code: new FormData(e.currentTarget).get("code"),
                    }
                  : { action: "enroll" },
                true,
              );
              if (id) {
                location.reload();
                return;
              }
              factor(String(result.factor));
              say(
                "Add this private setup key to your authenticator app. " +
                  result.secret,
              );
            } catch (e) {
              say((e as Error).message);
            }
          }}
        >
          {note && <p role="status">{note}</p>}
          {id && (
            <label>
              Six-digit code
              <input required name="code" inputMode="numeric" />
            </label>
          )}
          <button>{id ? "Verify code" : "Set up two-step verification"}</button>
        </form>
      )}
    </div>
  );
}
function upload(file: File, progress: (v: number) => void, replace?: string) {
  return new Promise<void>((resolve, reject) => {
    const req = new XMLHttpRequest(),
      body = new FormData();
    body.append("file", file);
    if (replace) body.append("replace", replace);
    req.open("POST", "/api/admin/media");
    req.setRequestHeader("X-Study", "1");
    req.responseType = "json";
    req.upload.onprogress = (e) =>
      progress(Math.round((100 * e.loaded) / e.total));
    req.onload = () =>
      req.status === 200
        ? resolve()
        : reject(Error(req.response?.error || "Upload failed. Sign in again."));
    req.onerror = () => reject(Error("Network interrupted."));
    req.send(body);
  });
}
const types = "image/png,image/jpeg,image/webp,application/pdf";
function Asset({
  m,
  run,
  notify,
  replace,
}: {
  m: Media;
  run: Tools["run"];
  notify: Tools["notify"];
  replace: (file: File) => void;
}) {
  const url = "/media/" + m.id;
  return (
    <form
      className="panel"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const visible = data.has("visible");
        if (
          visible &&
          !m.visible &&
          !confirm("Make this file accessible to anyone with its URL?")
        )
          return;
        void run({
          action: "asset",
          id: m.id,
          data: { ...Object.fromEntries(data), visible },
        });
      }}
    >
      {m.mime !== "application/pdf" && (
        <div className="gallery">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img decoding="async" loading="lazy" src={url} alt={m.alt} />
        </div>
      )}
      <small>
        {m.mime} · {Math.ceil(m.bytes / 1000)} KB ·{" "}
        {m.visible ? "Public" : "Private"}
      </small>
      {(["name", "folder", "alt", "caption"] as const).map((k) => (
        <label key={k}>
          {k === "alt" ? "Alternative text" : k[0].toUpperCase() + k.slice(1)}
          <input name={k} defaultValue={m[k]} />
        </label>
      ))}
      <label>
        <input type="checkbox" name="visible" defaultChecked={m.visible} />{" "}
        Public access
      </label>
      <div className="actions">
        <button className="primary">Save</button>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.origin + url);
              notify("URL copied.");
            } catch {
              notify(url);
            }
          }}
        >
          Copy URL
        </button>
        <a
          className="btn"
          href={url + "?download"}
          download={
            m.mime === "image/webp"
              ? m.name.replace(/\.\w+$/, "") + ".webp"
              : m.name
          }
        >
          Download
        </a>
        {m.original_path && (
          <a
            className="btn"
            href={url + "?original"}
            download={m.original_path}
          >
            Original file
          </a>
        )}
        <label className="btn">
          Replace
          <input
            hidden
            type="file"
            accept={types}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (
                file &&
                confirm(
                  "Replace this file everywhere, including published pages?",
                )
              )
                replace(file);
            }}
          />
        </label>
        <button
          type="button"
          className="danger"
          onClick={() =>
            confirm(
              "Delete this file permanently? Referenced files will be kept.",
            ) && run({ action: "remove", id: m.id })
          }
        >
          Delete
        </button>
      </div>
    </form>
  );
}
export default function Utilities({
  route,
  assets,
  items,
  notify,
  run,
}: Tools & { route: string }) {
  const router = useRouter();
  const [q, search] = useState(""),
    [type, filter] = useState(""),
    [percent, progress] = useState(-1),
    [page, more] = useState(1);
  const [preview, show] = useState<Record<string, unknown>>(),
    [backup, load] = useState<unknown>(),
    [message, say] = useState("");
  const action = async (fn: () => Promise<void>) => {
    try {
      say("");
      await fn();
    } catch (e) {
      say((e as Error).message);
    }
  };
  const files = (list: FileList | File[], id?: string) =>
    action(async () => {
      try {
        for (const f of Array.from(list)) {
          progress(0);
          await upload(f, progress, id);
        }
        location.reload();
      } finally {
        progress(-1);
      }
    });
  const library = useMemo(() => {
    if (route !== "media") return [];
    return assets
      .map((m) => ({
        asset: m,
        searchText: [m.name, m.folder, m.alt].join(" ").toLowerCase(),
      }))
      .sort((a, b) => b.asset.created_at.localeCompare(a.asset.created_at));
  }, [assets, route]);
  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    return library.filter(
      ({ asset, searchText }) =>
        asset.mime.includes(type) && searchText.includes(term),
    );
  }, [library, q, type]);
  if (route === "media")
    return (
      <>
        <h1>Media library</h1>
        <p>
          {assets.length} files ·{" "}
          {(
            assets.reduce((a, v) => a + v.bytes + (v.original_bytes || 0), 0) /
            1e6
          ).toFixed(2)}{" "}
          MB used
        </p>
        <div
          className="panel"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void files(e.dataTransfer.files);
          }}
        >
          <label>
            Drop photographs or documents here
            <input
              type="file"
              multiple
              accept={types}
              onChange={(e) => e.target.files && files(e.target.files)}
            />
          </label>
          <p>
            Private by default · JPEG, PNG, WebP or PDF · Up to 4 MB per file.
            Images are optimized to WebP. Original images stay private.
          </p>
          {percent >= 0 && <progress value={percent} max={100} />}
          <p role="alert">{message}</p>
        </div>
        <div className="actions">
          <input
            placeholder="Search files and folders"
            aria-label="Search media"
            onChange={(e) => {
              more(1);
              search(e.target.value);
            }}
          />
          <select
            aria-label="File type"
            onChange={(e) => {
              more(1);
              filter(e.target.value);
            }}
          >
            <option value="">All types</option>
            <option value="image">Images</option>
            <option value="pdf">PDF</option>
          </select>
        </div>
        <p role="status">
          {matches.length
            ? "Showing " +
              Math.min(matches.length, page * 16) +
              " of " +
              matches.length +
              " files"
            : assets.length
              ? "No files match these filters."
              : "No files uploaded yet."}
        </p>
        <div className="grid2">
          {matches.slice(0, page * 16).map(({ asset: m }) => (
            <Asset
              key={m.id}
              m={m}
              notify={notify}
              run={run}
              replace={(f) => files([f], m.id)}
            />
          ))}
        </div>
        {matches.length > page * 16 && (
          <button onClick={() => more(page + 1)}>More files</button>
        )}
      </>
    );
  if (route === "writing/substack")
    return (
      <>
        <h1>Substack</h1>
        <div className="panel">
          <p>
            Import titles, short descriptions, dates and original links as
            drafts. Review them in Writing before publishing.
          </p>
          <p>
            {items.find((v) => v.kind === "settings")?.work.fields.feed ||
              "Set your publication feed in Settings first."}
          </p>
          <div className="actions">
            <a className="btn" href="/admin/settings">
              Settings
            </a>
            <a className="btn" href="/admin/writing/new">
              Add manually
            </a>
            <button
              className="primary"
              onClick={() =>
                action(async () =>
                  say(
                    String((await send({ action: "sync" })).count) +
                      " new drafts imported.",
                  ),
                )
              }
            >
              Sync now
            </button>
          </div>
          <p role="status">{message}</p>
        </div>
      </>
    );
  return (
    <>
      <h1>Backups</h1>
      <div className="panel">
        <h2>Export your library</h2>
        <p>
          Includes content, settings, social profiles, file metadata and
          revisions. Download files separately from Media or back up the private
          storage bucket.
        </p>
        <div className="actions">
          <button
            className="primary"
            onClick={() =>
              action(async () =>
                download(
                  "study-" + new Date().toISOString().slice(0, 10) + ".json",
                  JSON.stringify(await send({ action: "backup" })),
                ),
              )
            }
          >
            Download JSON
          </button>
          <a href="/admin/media" className="btn">
            Download media
          </a>
        </div>
        <h2>Restore a backup</h2>
        <p>
          Only matching IDs are overwritten. Other records remain. Matching file
          metadata can be restored. Missing files, file visibility and login
          details are never changed.
        </p>
        <input
          aria-label="Select JSON backup"
          type="file"
          accept=".json"
          onChange={(e) => {
            show(undefined);
            const file = e.target.files?.[0];
            if (file)
              void action(async () => {
                const data = JSON.parse(await file.text());
                load(data);
                show(await send({ action: "restore", data }));
              });
          }}
        />
        <h2>Trusted repository files</h2>
        <p>
          Import compatible Markdown or MDX as drafts. Published repository
          files retain their URLs until the server switches to the database
          library.
        </p>
        <button
          onClick={() =>
            action(async () => {
              show(undefined);
              load(undefined);
              show(await send({ action: "files" }));
            })
          }
        >
          Review imports
        </button>
        {preview && (
          <>
            <h2>Review changes</h2>
            <pre>
              {JSON.stringify({ ...preview, digest: undefined }, null, 2)}
            </pre>
            <button
              className="danger"
              onClick={() =>
                confirm(
                  "Apply these changes, including any live publications and overwrites?",
                ) &&
                action(async () => {
                  await send({
                    action: backup ? "restore" : "files",
                    approval: preview.digest,
                    data: backup,
                  });
                  router.replace("/admin");
                })
              }
            >
              Confirm {backup ? "restore" : "import"}
            </button>
          </>
        )}
        <p role="status">{message}</p>
      </div>
    </>
  );
}
