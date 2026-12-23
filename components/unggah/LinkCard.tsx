"use client";

import { Plus } from "@untitledui-pro/icons/line";

export function Wajib({ missing }: { missing: boolean }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${missing ? "bg-like-red/10 text-like-red" : "bg-regar-orange/10 text-regar-orange"}`}>
      Wajib
    </span>
  );
}

/** Slot tautan produk yang masih kosong: bergaris putus-putus, mengajak dengan komisi. */
export default function LinkCard({ missing, onOpen }: { missing: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-5 text-center ${
        missing ? "border-like-red bg-like-red/5 active:bg-like-red/10" : "border-regar-orange/60 active:bg-regar-orange/5"
      }`}
    >
      <span className={`flex size-10 items-center justify-center rounded-full ${missing ? "bg-like-red/10 text-like-red" : "bg-regar-orange/10 text-regar-orange"}`}>
        <Plus size={22} aria-hidden />
      </span>
      <span className={`text-[15px] font-semibold ${missing ? "text-like-red" : "text-ink"}`}>Tambahkan tautan produk</span>
      <span className="flex items-center gap-1.5 text-xs text-ink-muted">
        <Wajib missing={missing} />
        Dapat komisi tiap pesanan
      </span>
    </button>
  );
}
