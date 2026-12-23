"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Search, ShoppingBasket, X } from "lucide-react";
import ProductThumb from "@/components/ui/ProductThumb";
import { formatRupiah } from "@/lib/format";
import { KOMISI_MAX, KOMISI_MIN } from "@/lib/komisi";
import type { Product } from "@/lib/types";
import type { Catalog } from "@/lib/unggah/rules";

const PAGE = 12;

/** Produk yang bisa disematkan: custom pakaian yang punya segmen. Ready stok tidak lagi ditawarkan. */
export function pickableProducts(catalog: Catalog): Product[] {
  return catalog.products.filter((p) => p.kind !== "ready" && (p.segmentIds?.length ?? 0) > 0);
}

type Props = {
  catalog: Catalog;
  productCode: string;
  onPick: (code: string) => void;
  /** Hanya produk ini (mis. yang pernah disematkan); kosong berarti tampilkan pesan belum ada. */
  only?: string[];
};

/** Isi panel "Keranjang belanja": cari, filter kategori, lalu Tambah untuk menautkan produk. */
export default function StepProduk({ catalog, productCode, onPick, only }: Props) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [bannerOpen, setBannerOpen] = useState(true);

  const products = useMemo(
    () => pickableProducts(catalog).filter((p) => !only || only.includes(p.code)),
    [catalog, only],
  );
  const categoryLabel = (id?: string) => catalog.categories.find((c) => c.id === id)?.label ?? "";
  const groupOf = (p: Product) => catalog.segments.find((s) => s.id === p.segmentIds?.[0])?.group ?? "";

  const chips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products) if (p.categoryId) counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  }, [products]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryId && p.categoryId !== categoryId) return false;
      if (!q) return true;
      const segs = catalog.segments.filter((s) => p.segmentIds?.includes(s.id));
      const cat = catalog.categories.find((c) => c.id === p.categoryId)?.label ?? "";
      const hay = [p.name, p.code, cat, ...segs.flatMap((s) => [s.label, s.group])].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [products, query, categoryId, catalog]);

  const visible = results.slice(0, shown);
  const remaining = results.length - visible.length;

  function filterBy(id: string) {
    setCategoryId(id);
    setShown(PAGE);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <label className="flex h-11 shrink-0 items-center gap-2 rounded-lg bg-surface-chip px-3 focus-within:ring-2 focus-within:ring-regar-orange">
          <Search size={20} className="shrink-0 text-ink" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShown(PAGE);
            }}
            placeholder="Cari produk"
            aria-label="Cari produk"
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
          />
      </label>

      {bannerOpen && (
        <div role="note" className="relative flex gap-3 rounded-lg border border-regar-orange/30 bg-regar-orange/10 p-3 pr-10">
          <ShoppingBasket size={32} className="shrink-0 text-regar-orange" aria-hidden />
          <p className="text-sm text-ink-muted">
            <span className="block text-base font-semibold text-ink">Pakai produk Regar yang menarik?</span>
            Sematkan ke kontenmu dan pilih sendiri penghasilanmu untuk setiap pesanan.{" "}
            <Link href="/perjalanan-kreator" className="font-semibold text-ink">
              Pelajari lebih lanjut
            </Link>
          </p>
          <button
            type="button"
            aria-label="Tutup info"
            onClick={() => setBannerOpen(false)}
            className="absolute top-0 right-0 flex size-11 items-center justify-center text-ink-muted"
          >
            <X size={20} aria-hidden />
          </button>
        </div>
      )}

      <ul aria-label="Kategori produk" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {["", ...chips].map((id) => (
          <li key={id || "semua"} className="shrink-0">
            <button
              type="button"
              aria-pressed={categoryId === id}
              onClick={() => filterBy(id)}
              className={`min-h-8 rounded-full px-3 text-sm font-medium ${categoryId === id ? "bg-ink text-on-media" : "bg-surface-chip text-ink"}`}
            >
              {id ? categoryLabel(id) : "Semua"}
            </button>
          </li>
        ))}
      </ul>

      {only && products.length === 0 ? (
        <p className="rounded-lg bg-surface-chip p-4 text-center text-sm text-ink-muted">
          Belum ada produk yang pernah kamu sematkan. Pilih dari Template desain dulu.
        </p>
      ) : results.length === 0 ? (
        <p className="rounded-lg bg-surface-chip p-4 text-center text-sm text-ink-muted">
          Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.
        </p>
      ) : (
        <ul aria-label="Hasil produk" className="flex flex-col">
          {visible.map((p) => {
            const active = p.code === productCode;
            return (
              <li key={p.code} data-testid="product-row" className="flex gap-3 py-3">
                <span className="size-28 shrink-0 overflow-hidden rounded-md border border-hairline">
                  <ProductThumb product={p} rounded="rounded-none" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="line-clamp-2 text-sm text-ink">{p.name}</p>
                  {p.kind === "custom" && <p className="mt-0.5 text-sm font-semibold text-ink">Custom</p>}
                  <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-ink-muted">
                    {groupOf(p) && (
                      <>
                        <span className="truncate">{groupOf(p)}</span>
                        <span aria-hidden className="h-2.5 w-px shrink-0 bg-hairline" />
                      </>
                    )}
                    <span className="shrink-0">{p.code}</span>
                  </p>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                    <div className="flex min-w-0 flex-col">
                      <span className="text-lg leading-tight font-bold text-ink">{formatRupiah(p.price)}</span>
                      <span className="text-xs text-ink-muted">Peroleh {formatRupiah(KOMISI_MIN)}–{formatRupiah(KOMISI_MAX)}</span>
                    </div>
                    <button
                      type="button"
                      aria-pressed={active}
                      aria-label={`${p.name}, ${formatRupiah(p.price)}`}
                      onClick={() => onPick(p.code)}
                      className={`flex min-h-9 shrink-0 items-center gap-1 rounded-md px-5 text-sm font-semibold ${
                        active ? "border border-regar-orange text-regar-orange" : "bg-regar-orange text-on-media active:bg-regar-orange-pressed"
                      }`}
                    >
                      {active && <Check size={16} strokeWidth={3} aria-hidden />}
                      {active ? "Dipilih" : "Tambah"}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {remaining > 0 && (
        <button
          type="button"
          onClick={() => setShown((n) => n + PAGE)}
          className="min-h-11 rounded-full border border-hairline text-sm font-semibold text-ink"
        >
          Tampilkan lebih banyak (sisa {remaining})
        </button>
      )}

    </div>
  );
}
