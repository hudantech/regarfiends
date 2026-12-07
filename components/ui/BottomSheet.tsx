"use client";

import { useEffect, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

export default function BottomSheet({ open, onClose, title, children }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 flex-col justify-end">
      <button type="button" aria-label="Tutup" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="animate-sheet-up relative flex max-h-[70%] flex-col rounded-t-2xl bg-canvas shadow-[0_-8px_24px_rgba(0,0,0,0.12)]"
      >
        <span aria-hidden className="mx-auto mt-2 h-1 w-9 rounded-full bg-hairline" />
        <h2 className="px-4 pt-3 pb-2 text-base leading-[1.4] font-semibold text-ink">{title}</h2>
        <div className="overflow-y-auto px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
