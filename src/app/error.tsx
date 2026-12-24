"use client";
export default function Problem({ reset }: { reset: () => void }) {
  return (
    <div className="missing m-auto w-4/5 py-24">
      <h1>Unable to load this page.</h1>
      <button className="action" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
