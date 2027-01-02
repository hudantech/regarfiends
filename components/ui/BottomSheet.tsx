"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { XClose } from "@untitledui-pro/icons/line";

/**
 * Ponsel & tablet (sentuh): bottom sheet yang naik dari bawah, bisa diseret turun.
 * Desktop (layar lebar + mouse, varian `desktop:` di globals.css): modal di tengah dengan tombol tutup.
 */
type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Sembunyikan judul bawaan (tetap terbaca pembaca layar) bila isi sheet punya judul sendiri. */
  hideTitle?: boolean;
  children: ReactNode;
  /** Bagian tetap di bawah sheet (mis. kolom tulis komentar), di luar area gulir. */
  footer?: ReactNode;
  /** Tinggi tetap (bukan mengikuti isi), untuk daftar panjang seperti komentar. */
  tall?: boolean;
};

const SWIPE_CLOSE_PX = 80;

export default function BottomSheet({ open, onClose, title, hideTitle = false, children, footer, tall = false }: Props) {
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

  // Portal ke <body>: sheet yang dibuka dari dalam elemen ber-z-index (mis. rail aksi reel)
  // tidak boleh terperangkap di bawah lapisan saudaranya (kartu keranjang).
  return createPortal(
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-end desktop:justify-center desktop:p-6">
      <button type="button" aria-label="Tutup" className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`animate-sheet-up relative flex max-h-[70%] w-full ${tall ? "h-[70%] desktop:h-[80%]" : ""} max-w-[430px] flex-col rounded-t-2xl bg-canvas shadow-[0_-8px_24px_rgba(0,0,0,0.12)] outline-none md:max-w-[560px] desktop:animate-modal-in desktop:max-h-[80%] desktop:max-w-[480px] desktop:rounded-2xl desktop:shadow-[0_16px_48px_rgba(0,0,0,0.2)]`}
      >
        <div
          data-testid="sheet-handle"
          className="relative touch-none"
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
          <span aria-hidden className="mx-auto mt-2 block h-1 w-9 rounded-full bg-hairline desktop:hidden" />
          <h2 className={hideTitle ? "sr-only" : "px-4 pt-3 pb-2 text-base leading-[1.4] font-semibold text-ink desktop:pt-4 desktop:pr-14"}>{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title}`}
            className="absolute top-2 right-2 hidden size-10 items-center justify-center rounded-full text-ink-muted hover:bg-surface-chip hover:text-ink desktop:flex"
          >
            <XClose size={20} aria-hidden />
          </button>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto px-4 ${footer ? "pb-4" : "pb-[calc(16px+env(safe-area-inset-bottom))]"}`}>{children}</div>
        {footer}
      </div>
    </div>,
    document.body,
  );
}
