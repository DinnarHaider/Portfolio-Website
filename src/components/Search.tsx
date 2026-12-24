"use client";
import Link from "next/link";
import { useRef, useEffect, useState } from "react";
import { matches, type Result } from "@/lib/search";
import { X } from "lucide-react";
function hit(value: string, term: string) {
  const i = value.toLowerCase().indexOf(term.toLowerCase());
  return i < 0 || !term ? (
    value
  ) : (
    <>
      {value.slice(0, i)}
      <mark>{value.slice(i, i + term.length)}</mark>
      {value.slice(i + term.length)}
    </>
  );
}
export function SearchPanel({ close }: { close?: () => void }) {
  const [rows, set] = useState<Result[]>();
  const [error, fail] = useState(false);
  const [q, query] = useState("");
  const [type, select] = useState("");
  const [index, choose] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const items =
    rows?.filter((e) => (!type || type === e.section) && matches(e, q)) || [];
  useEffect(() => {
    fetch("/search.json")
      .then((r) => r.json())
      .then(set)
      .catch(() => fail(true));
    ref.current?.querySelector("input")?.focus();
  }, []);
  useEffect(() => {
    ref.current
      ?.querySelector("[aria-current=true]")
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);
  return (
    <div className="lookup" ref={ref}>
      <div className="flex justify-between">
        <h1>Search</h1>
        {close && (
          <button aria-label="Close search" onClick={close}>
            <X />
          </button>
        )}
      </div>
      <div className="filters">
        <input
          type="search"
          aria-label="Search content"
          placeholder="Search the index…"
          value={q}
          onChange={(e) => {
            query(e.target.value);
            choose(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape" && close) {
              e.preventDefault();
              close();
            }
            if (e.key === "Enter")
              ref.current
                ?.querySelector<HTMLAnchorElement>("[aria-current=true]")
                ?.click();
            if (
              items.length &&
              (e.key === "ArrowDown" || e.key === "ArrowUp")
            ) {
              e.preventDefault();
              choose(
                (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                  items.length,
              );
            }
          }}
        />
        <select
          value={type}
          aria-label="Content type"
          onChange={(e) => {
            select(e.target.value);
            choose(0);
          }}
        >
          <option value="">All sections</option>
          <option value="projects">Projects</option>
          <option value="learn">Learn</option>
          <option value="writing">Writing</option>
        </select>
      </div>
      <p className="label" role="status">
        {error
          ? "Search unavailable. Reload to retry."
          : !rows
            ? "Loading…"
            : !rows.length
              ? "No published entries yet"
              : !items.length
                ? "No matches. Try a shorter phrase."
                : items.length +
                  (items.length === 1 ? " result" : " results") +
                  (items[index] ? " / " + items[index].title : "")}
      </p>
      {items.map((e, i) => {
        const term = q.trim().split(/\s/)[0];
        const start = Math.max(
          0,
          e.text.toLowerCase().indexOf(term.toLowerCase()) - 32,
        );
        return (
          <Link
            key={e.href}
            className="row"
            aria-current={index === i}
            href={e.href}
            onClick={close}
          >
            <div>
              <small>
                {e.section}
                {e.fixture ? " / Placeholder" : ""}
              </small>
              <h2>{hit(e.title, term)}</h2>
              {term && <p>{hit(e.text.slice(start, start + 105), term)}</p>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
export function SearchDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    function show() {
      dialog.current?.showModal();
      setOpen(true);
    }
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show();
      }
    }
    window.addEventListener("keydown", key);
    window.addEventListener("lookup", show);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("lookup", show);
    };
  }, []);
  return (
    <dialog
      aria-label="Site search"
      ref={dialog}
      onClose={() => setOpen(false)}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      {open && <SearchPanel close={() => dialog.current?.close()} />}
    </dialog>
  );
}
