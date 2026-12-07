"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode };

const SWIPE_CLOSE_PX = 80;

export default function BottomSheet({ open, onClose, title, children }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Pindahkan fokus ke sheet saat dibuka, kembalikan ke pemicunya saat ditutup.
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => previous?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-y-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 flex-col justify-end">
      <button type="button" aria-label="Tutup" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="animate-sheet-up relative flex max-h-[70%] flex-col rounded-t-2xl bg-canvas shadow-[0_-8px_24px_rgba(0,0,0,0.12)] outline-none"
      >
        <div
          data-testid="sheet-handle"
          className="touch-none"
          onTouchStart={(e) => {
            touchStartY.current = e.touches[0]?.clientY ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStartY.current;
            const end = e.changedTouches[0]?.clientY;
            touchStartY.current = null;
            if (start != null && end != null && end - start > SWIPE_CLOSE_PX) onClose();
          }}
        >
          <span aria-hidden className="mx-auto mt-2 block h-1 w-9 rounded-full bg-hairline" />
          <h2 className="px-4 pt-3 pb-2 text-base leading-[1.4] font-semibold text-ink">{title}</h2>
        </div>
        <div className="overflow-y-auto px-4 pb-[calc(16px+env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  );
}
