"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft } from "@untitledui-pro/icons/line";

type Props = { title: string; onClose: () => void; children: ReactNode };

/** Layar penuh di atas form Posting (mis. Keranjang belanja, Segmen), dengan tombol kembali ←. */
export default function FullPanel({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => previous?.focus();
  }, []);

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      className="fixed inset-0 z-40 flex flex-col bg-canvas outline-none"
    >
      <header className="flex h-14 shrink-0 items-center gap-1 border-b border-hairline pr-4 pl-1 pt-[env(safe-area-inset-top)]">
        <button type="button" onClick={onClose} aria-label="Kembali" className="flex size-11 shrink-0 items-center justify-center text-regar-orange">
          <ArrowLeft size={24} aria-hidden />
        </button>
        <h2 className="truncate text-[15px] font-medium text-ink">{title}</h2>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]">{children}</div>
    </div>,
    document.body,
  );
}
