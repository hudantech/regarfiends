"use client";

import { LogIn } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import { regarmarketSignupUrl } from "@/lib/links";
import { masuk } from "@/lib/session-actions";

/** Tamu menekan Suka/Komentar/Simpan/Ikuti: minta masuk dulu. Menonton tetap bebas tanpa akun. */
export default function MasukSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Masuk untuk melanjutkan">
      <div className="flex flex-col gap-3 pb-2">
        <p className="text-sm text-ink-muted">Suka, simpan, komentar, dan ikuti kreator butuh akun Regarfriends.</p>
        <form action={masuk}>
          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed"
          >
            <LogIn size={18} aria-hidden />
            Masuk
          </button>
        </form>
        <a
          href={regarmarketSignupUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center rounded-full border border-hairline text-sm font-semibold text-ink"
        >
          Belum punya akun? Daftar lewat Regarmarket
        </a>
      </div>
    </BottomSheet>
  );
}
