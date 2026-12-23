"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Package, Scan, XClose } from "@untitledui-pro/icons/line";
import ProductThumb from "@/components/ui/ProductThumb";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/types";
import BarcodeScanner from "./BarcodeScanner";
import LinkCard, { Wajib } from "./LinkCard";

/** Pilihan komisi per pesanan: Rp1.000 sampai Rp10.000, kelipatan Rp1.000. */
export const COMMISSION_OPTIONS = Array.from({ length: 10 }, (_, i) => (i + 1) * 1000);

type Props = {
  product: Product | undefined;
  /** Nomor pesanan bila produk terisi dari barcode packing. */
  po: string | null;
  commission: number | null;
  onCommission: (value: number) => void;
  onOpenProduk: () => void;
  onUnlinkProduk: () => void;
  /** Kode packing untuk Tulis testimoni; false bila tidak dikenali. */
  onReadTestimoni: (code: string) => boolean;
  error: string | null;
  onNext: () => void;
};

/** Penanda langkah: Langkah n dari 3 dengan bar progres. */
function Steps({ active }: { active: number }) {
  return (
    <div className="flex flex-col gap-1.5 pt-4">
      <span className="text-xs font-medium text-ink-muted">Langkah {active + 1} dari 3</span>
      <span aria-hidden className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i <= active ? "bg-regar-orange" : "bg-surface-chip"}`} />
        ))}
      </span>
    </div>
  );
}

type CardProps = { product: Product; commission: number | null; onCommission: (value: number) => void; onOpen: () => void; onUnlink: () => void };

/** Satu kartu bersekat: produk (ketuk untuk ganti, × untuk lepas) → komisi per pesanan → total harga untuk pembeli. */
function ProductCard({ product, commission, onCommission, onOpen, onUnlink }: CardProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-hairline">
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Ganti tautan produk, ${product.name}`}
          className="flex w-full items-center gap-3 p-3 pr-14 text-left active:bg-surface-chip"
        >
          <ProductThumb product={product} size={64} rounded="rounded-lg" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[15px] font-semibold text-ink">{product.name}</span>
            <span className="text-xs text-ink-muted">Harga produk Start {formatRupiah(product.price)}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={onUnlink}
          aria-label="Lepas tautan produk"
          className="absolute top-1/2 right-1.5 flex size-11 -translate-y-1/2 items-center justify-center text-ink-muted"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-surface-chip">
            <XClose size={16} aria-hidden />
          </span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-hairline p-3">
        <label htmlFor="komisi" className="flex flex-col">
          <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            Komisi per pesanan
            <Wajib missing={false} />
          </span>
          <span className="text-xs text-ink-muted">Rp1.000 – Rp10.000</span>
        </label>
        <span className="relative shrink-0">
          <select
            id="komisi"
            value={commission ?? ""}
            onChange={(e) => onCommission(Number(e.target.value))}
            className={`h-10 appearance-none rounded-md border border-hairline bg-canvas pr-9 pl-3 text-[15px] outline-none focus:border-regar-orange focus:ring-2 focus:ring-regar-orange/20 ${
              commission ? "text-ink" : "text-ink-muted"
            }`}
          >
            <option value="" disabled>
              Pilih
            </option>
            {COMMISSION_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {formatRupiah(v)}
              </option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-ink-muted" aria-hidden />
        </span>
      </div>

      {/* Harga yang dibayar pembeli lewat konten ini: harga produk + komisi konten. */}
      <div aria-label="Total harga" role="group" className="flex items-center justify-between gap-3 border-t border-hairline bg-regar-orange/5 p-3">
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold text-ink">Total harga</span>
          <span className="text-xs text-ink-muted">{commission ? "Dibayar pembeli lewat kontenmu" : "Pilih komisi untuk melihat totalnya"}</span>
        </span>
        {commission ? (
          <span className="flex shrink-0 items-baseline gap-1 text-regar-orange">
            <span className="text-xs">Start</span>
            <span className="text-lg font-bold">{formatRupiah(product.price + commission)}</span>
          </span>
        ) : (
          <span className="shrink-0 text-lg font-bold text-ink-muted">–</span>
        )}
      </div>
    </div>
  );
}

/** Halaman 1: tautkan produk dulu, baru isi kontennya (media, lalu caption). */
export default function StepTautan({ product, po, commission, onCommission, onOpenProduk, onUnlinkProduk, onReadTestimoni, error, onNext }: Props) {
  const [testimoniOpen, setTestimoniOpen] = useState(false);

  // Setinggi layar (dikurangi bar atas 56px & jarak bawah 16px) agar Lanjut berada di dasar layar.
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-2xl flex-col">
      <Steps active={0} />
      <h2 className="pt-4 text-lg font-semibold text-ink">Produk di kontenmu</h2>
      <p className="text-sm text-ink-muted">{product ? "Atur komisimu, lihat harga untuk pembeli." : "Pilih produk Regar yang tampil di foto atau videomu."}</p>

      <div className="mt-4">
        {product ? (
          <ProductCard product={product} commission={commission} onCommission={onCommission} onOpen={onOpenProduk} onUnlink={onUnlinkProduk} />
        ) : (
          <LinkCard missing={false} onOpen={onOpenProduk} />
        )}
      </div>
      {po && (
        <p className="flex min-h-13 items-center gap-3 py-2">
          <Package size={22} className="shrink-0 text-ink" aria-hidden />
          <span className="text-[15px] font-medium text-ink">Pesanan</span>
          <span className="flex-1 text-right text-sm text-ink-muted">{po}</span>
        </p>
      )}

      {error && (
        <p role="alert" className="pt-3 text-sm text-like-red">
          {error}
        </p>
      )}

      {/*
        Cara lain membuat konten, terpisah dari alur tautkan produk: di dasar halaman, setelah pemisah "atau".
        Testimoni bukan unggahan di sini: pindai packing, lalu menulis ulasan di RegarMarket.
      */}
      <div className="mt-auto pt-10">
        <p className="flex items-center gap-3 text-xs text-ink-muted">
          <span aria-hidden className="h-px flex-1 bg-hairline" />
          atau buat konten lain
          <span aria-hidden className="h-px flex-1 bg-hairline" />
        </p>
        <button
          type="button"
          onClick={() => setTestimoniOpen(true)}
          className="mt-3 flex min-h-16 w-full items-center gap-3 rounded-xl border border-regar-orange/25 bg-regar-orange/5 p-3 text-left active:bg-regar-orange/10"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-canvas text-regar-orange shadow-sm">
            <Scan size={22} aria-hidden />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[15px] font-semibold text-ink">Tulis testimoni</span>
            <span className="text-xs text-ink-muted">Sudah menerima pesanan? Pindai barcode packing, lalu ulas di RegarMarket.</span>
          </span>
          <ChevronRight size={18} className="shrink-0 text-regar-orange" aria-hidden />
        </button>
      </div>
      {testimoniOpen && (
        <BarcodeScanner
          title="Tulis testimoni"
          hint="Arahkan kamera ke barcode pada label packing pesananmu."
          manualHint="Ketik kode pada label packing pesananmu. Setelah kode terbaca, kamu diarahkan ke halaman ulasan di RegarMarket."
          onRead={onReadTestimoni}
          onClose={() => setTestimoniOpen(false)}
        />
      )}

      <div className="h-6 shrink-0" />
      {/* Bar bawah menempel, sama dengan halaman lain (ruang sisa sudah diambil blok testimoni di atasnya). */}
      <div className="sticky bottom-0 -mx-4 -mb-4 flex gap-3 border-t border-hairline bg-canvas px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={!product || !commission}
          onClick={onNext}
          className="min-h-12 flex-1 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}
