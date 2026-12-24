import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { poem } from "./verse";
export function Poem({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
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
          <p key={i}>{verse}</p>
        ))}
      </div>
    </dialog>
  );
}
