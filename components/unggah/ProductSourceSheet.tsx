"use client";

import type { ComponentType, SVGProps } from "react";
import { ArrowUpRight, Zap } from "@untitledui-pro/icons/line";
import { Heart as HeartSolid, ShoppingBag01 as ShoppingBag01Solid } from "@untitledui-pro/icons/solid";
import BottomSheet from "@/components/ui/BottomSheet";
import { regarmarketFavoritesUrl, regarmarketSearchUrl } from "@/lib/links";

type Props = {
  open: boolean;
  onClose: () => void;
  favoriteCount: number;
  /** Khusus prototipe: isi produk langsung, tanpa bolak-balik ke RegarMarket. Hapus saat terhubung ke RegarMarket. */
  onPrototypeFill?: () => void;
};

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

/** Pilihan yang membuka situs RegarMarket di tab baru, agar isian unggah di sini tidak hilang. */
function SiteOption({ href, Icon, tone, title, desc }: { href: string; Icon: Icon; tone: string; title: string; desc: string }) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-hairline p-3 text-left active:bg-surface-chip"
      >
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>
          <Icon size={22} aria-hidden />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[15px] font-semibold text-ink">{title}</span>
          <span className="text-xs text-ink-muted">{desc}</span>
        </span>
        <ArrowUpRight size={20} className="shrink-0 text-ink-muted" aria-hidden />
      </a>
    </li>
  );
}

/**
 * Popup "Tambahkan tautan produk": produk dipilih di situs RegarMarket (favorit atau pencarian).
 * Dari sana pengguna kembali ke /unggah?produk=<kode>, dan produknya langsung tertaut.
 */
export default function ProductSourceSheet({ open, onClose, favoriteCount, onPrototypeFill }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Tambahkan tautan produk">
      <ul aria-label="Sumber produk" className="flex flex-col gap-2">
        <SiteOption
          href={regarmarketFavoritesUrl()}
          Icon={HeartSolid}
          tone="bg-like-red/10 text-like-red"
          title="Produk favorit saya"
          desc={favoriteCount > 0 ? `${favoriteCount} produk yang kamu simpan di RegarMarket` : "Belum ada produk favorit di RegarMarket"}
        />
        <SiteOption
          href={regarmarketSearchUrl()}
          Icon={ShoppingBag01Solid}
          tone="bg-regar-orange/10 text-regar-orange"
          title="Semua produk RegarMarket"
          desc="Cari produk di situs RegarMarket"
        />
      </ul>
      <p className="pt-3 text-center text-xs text-ink-muted">Pilih produk di RegarMarket, lalu tautkan ke kontenmu dari sana.</p>
      {onPrototypeFill && (
        // Prototipe: pintas untuk mencoba alur unggah tanpa RegarMarket. Sengaja tampil beda (garis putus-putus + label).
        <button
          type="button"
          onClick={onPrototypeFill}
          className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-dashed border-ink-muted/50 text-sm font-semibold text-ink-muted active:bg-surface-chip"
        >
          <Zap size={16} aria-hidden />
          Isi produk otomatis
          <span className="rounded bg-surface-chip px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase">Prototipe</span>
        </button>
      )}
    </BottomSheet>
  );
}
