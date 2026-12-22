"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft } from "lucide-react";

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
      <header className="relative flex h-14 shrink-0 items-center justify-center border-b border-hairline px-14 pt-[env(safe-area-inset-top)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali"
          className="absolute left-1 flex size-11 items-center justify-center text-ink"
        >
          <ArrowLeft size={24} aria-hidden />
        </button>
        <h2 className="truncate text-lg font-bold text-ink">{title}</h2>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-[calc(16px+env(safe-area-inset-bottom))]">{children}</div>
    </div>,
    document.body,
  );
}
