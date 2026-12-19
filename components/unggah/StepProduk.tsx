"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Check, ScanBarcode, Search } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import ProductThumb from "@/components/ui/ProductThumb";
import { formatRupiah } from "@/lib/format";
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
  /** Membaca kode barcode packing; mengembalikan false bila tidak dikenali. */
  onReadCode: (code: string) => boolean;
  onNext: () => void;
  error: string | null;
};

export default function StepProduk({ catalog, productCode, onPick, onReadCode, onNext, error }: Props) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [scanOpen, setScanOpen] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);

  const products = useMemo(() => pickableProducts(catalog), [catalog]);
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

  const selected = catalog.products.find((p) => p.code === productCode);
  const visible = results.slice(0, shown);
  const remaining = results.length - visible.length;

  function filterBy(id: string) {
    setCategoryId(id);
    setShown(PAGE);
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-hairline bg-surface-chip px-3 focus-within:border-regar-orange">
          <Search size={18} className="shrink-0 text-ink-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShown(PAGE);
            }}
            placeholder="Cari produk atau kode"
            aria-label="Cari produk"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
          />
        </label>
        <button
          type="button"
          aria-label="Pindai barcode packing"
          onClick={() => setScanOpen(true)}
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-hairline text-regar-orange active:bg-surface-chip"
        >
          <ScanBarcode size={22} aria-hidden />
        </button>
      </div>

      <ul aria-label="Kategori produk" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {["", ...chips].map((id) => (
          <li key={id || "semua"} className="shrink-0">
            <button
              type="button"
              aria-pressed={categoryId === id}
              onClick={() => filterBy(id)}
              className={`min-h-9 rounded-full border px-3.5 text-sm font-medium ${categoryId === id ? "border-regar-orange bg-regar-orange text-on-media" : "border-hairline text-ink"}`}
            >
              {id ? categoryLabel(id) : "Semua"}
            </button>
          </li>
        ))}
      </ul>

      <p className="text-sm text-ink-muted">
        Menampilkan <span className="font-semibold text-ink">{results.length}</span> produk
        {query.trim() && (
          <>
            {" "}untuk <span className="font-semibold text-ink">“{query.trim()}”</span>
          </>
        )}
      </p>

      {results.length === 0 ? (
        <p className="rounded-2xl bg-surface-chip p-4 text-center text-sm text-ink-muted">
          Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.
        </p>
      ) : (
        <ul aria-label="Hasil produk" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {visible.map((p) => {
            const active = p.code === productCode;
            return (
              <li key={p.code}>
                <button
                  type="button"
                  aria-pressed={active}
                  aria-label={`${p.name}, ${formatRupiah(p.price)}`}
                  onClick={() => onPick(p.code)}
                  className={`relative flex w-full flex-col gap-1.5 rounded-2xl p-1.5 text-left ${active ? "ring-2 ring-regar-orange" : "ring-1 ring-hairline"}`}
                >
                  <span className="block aspect-square overflow-hidden rounded-xl">
                    <ProductThumb product={p} rounded="rounded-xl" />
                  </span>
                  {active && (
                    <span className="absolute top-3 right-3 flex size-6 items-center justify-center rounded-full bg-regar-orange text-on-media">
                      <Check size={14} strokeWidth={3} aria-hidden />
                    </span>
                  )}
                  <span className="px-1 text-base leading-tight font-bold text-ink">{formatRupiah(p.price)}</span>
                  <span className="line-clamp-2 px-1 text-sm text-ink">{p.name}</span>
                  <span className="truncate px-1 pb-1 text-xs text-ink-muted">
                    {[groupOf(p), p.code].filter(Boolean).join(" · ")}
                  </span>
                </button>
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

      {error && (
        <p role="alert" className="text-sm text-like-red">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 -mx-4 mt-1 flex items-center gap-3 border-t border-hairline bg-canvas px-4 py-3">
        {selected ? (
          <>
            <ProductThumb product={selected} size={44} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm font-semibold text-ink">{selected.name}</span>
              <span className="text-xs text-ink-muted">{formatRupiah(selected.price)}</span>
            </span>
          </>
        ) : (
          <span className="flex-1 text-sm text-ink-muted">Pilih satu produk untuk disematkan</span>
        )}
        <button
          type="button"
          onClick={onNext}
          className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-regar-orange px-4 text-sm font-semibold text-on-media active:bg-regar-orange-pressed"
        >
          Lanjut pilih segmen
          <ArrowRight size={16} aria-hidden />
        </button>
      </div>

      <BottomSheet open={scanOpen} onClose={() => setScanOpen(false)} title="Pindai barcode packing">
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (onReadCode(code)) {
              setScanOpen(false);
              setCodeError(false);
            } else setCodeError(true);
          }}
        >
          <p className="text-sm text-ink-muted">Kode tertera pada label produk atau packing pesananmu. Produk dan PO terisi otomatis.</p>
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setCodeError(false);
            }}
            placeholder="Kode barcode produk/packing"
            aria-label="Kode barcode produk/packing"
            className="h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-sm text-ink uppercase outline-none placeholder:normal-case focus:border-regar-orange"
          />
          {codeError && (
            <p role="alert" className="text-xs text-like-red">
              Kode tidak dikenali. Periksa lagi kode pada packing.
            </p>
          )}
          <button type="submit" className="min-h-11 rounded-full bg-ink text-sm font-semibold text-on-media">
            Baca kode
          </button>
        </form>
      </BottomSheet>
    </div>
  );
}
