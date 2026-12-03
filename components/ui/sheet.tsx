"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/**
 * A bottom sheet on a phone, a centred card on a laptop. Built on <dialog>, so
 * focus trapping, Esc and the backdrop come from the browser.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="bottom-sheet"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={title}
    >
      <div className="flex max-h-[88svh] flex-col rounded-t-[1.75rem] bg-white pb-[max(env(safe-area-inset-bottom),1rem)] md:rounded-[1.75rem]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-slate-200 md:hidden" aria-hidden />
        <div className="flex items-center gap-2 px-5 pb-2 pt-3">
          <h2 className="flex-1 text-lg font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 cursor-pointer place-items-center rounded-full text-slate-500 hover:bg-slate-100 active:bg-slate-200"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-3 pb-2">{children}</div>
      </div>
    </dialog>
  );
}
