import Link from "next/link";
import { CoinsStacked01 } from "@untitledui-pro/icons/line";

/** Tombol melayang di pojok kanan atas Beranda: tawaran unggah konten untuk dapatkan royalti. Tampil untuk semua pengguna. */
export default function PeluangKreator() {
  return (
    <Link
      href="/perjalanan-kreator"
      aria-label="Unggah konten, dapatkan royalti"
      className="absolute top-[calc(3.5rem+env(safe-area-inset-top))] right-3 z-20 flex items-center gap-2 rounded-lg bg-canvas py-1.5 pr-3 pl-1.5 text-ink shadow-[0_4px_14px] shadow-black/25 active:bg-surface-chip md:top-2.5 md:right-6 md:border md:border-hairline md:shadow-sm md:hover:bg-surface-chip"
    >
      <span aria-hidden className="flex size-7 items-center justify-center rounded-md bg-regar-orange/10 text-regar-orange">
        <CoinsStacked01 size={18} />
      </span>
      <span aria-hidden className="flex flex-col leading-tight">
        <span className="text-[10px] font-medium text-ink-muted">Unggah konten</span>
        <span className="text-xs font-bold text-regar-orange">Dapatkan royalti</span>
      </span>
    </Link>
  );
}
