import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import { poem } from "./verse";
export function Poem({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const d = ref.current!;
    const opener = document.activeElement;
    d.showModal();
    return () => {
      d.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);
  return (
    <dialog
      className="poem"
      ref={ref}
      aria-labelledby="poem-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <button aria-label="Close poem" onClick={close}>
          <X />
        </button>
        <h2 id="poem-title">If—</h2>
        <small>Rudyard Kipling · 1910</small>
        {poem.split("\n\n").map((verse, i) => (
          <p key={i}>
            {verse.split("\n").map((line, j) => (
              <span key={j}>{line.trim()}</span>
            ))}
          </p>
        ))}
      </div>
    </dialog>
  );
}
