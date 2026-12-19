"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import ProductThumb from "@/components/ui/ProductThumb";
import { formatRupiah } from "@/lib/format";
import type { Catalog, SegmentCoverage } from "@/lib/unggah/rules";

type Props = {
  catalog: Catalog;
  coverage: SegmentCoverage[];
  productCode: string;
  segmentId: string;
  po: string | null;
  onChoose: (segmentId: string) => void;
  onBack: () => void;
  onNext: () => void;
  error: string | null;
};

export default function StepSegmen({ catalog, coverage, productCode, segmentId, po, onChoose, onBack, onNext, error }: Props) {
  const product = catalog.products.find((p) => p.code === productCode);
  const categoryId = product?.categoryId ?? "";
  const category = catalog.categories.find((c) => c.id === categoryId)?.label ?? "";
  // Segmen milik produk; yang kategorinya belum punya konten didahulukan sebagai peluang.
  const options = coverage
    .filter((s) => product?.segmentIds?.includes(s.id))
    .map((s) => ({ ...s, open: s.missing.includes(categoryId) }))
    .sort((a, b) => Number(b.open) - Number(a.open) || a.label.localeCompare(b.label, "id"));

  return (
    <div className="flex flex-col gap-4">
      {product && (
        <section className="flex items-center gap-3 rounded-2xl bg-surface-chip p-3">
          <ProductThumb product={product} size={56} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-semibold text-ink">{product.name}</span>
            <span className="text-xs text-ink-muted">{[category, formatRupiah(product.price), po].filter(Boolean).join(" · ")}</span>
          </span>
          <button type="button" onClick={onBack} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-regar-orange">
            Ganti
          </button>
        </section>
      )}

      <div>
        <h2 className="text-base font-semibold text-ink">Pilih segmen kontenmu</h2>
        <p className="text-xs text-ink-muted">Segmen yang belum punya konten {category.toLowerCase()} lebih mudah ditemukan penonton.</p>
      </div>

      <ul aria-label="Segmen" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {options.map((s) => {
          const active = s.id === segmentId;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChoose(s.id)}
                className={`flex h-full w-full flex-col items-start gap-0.5 rounded-xl border p-3 text-left ${active ? "border-regar-orange bg-regar-orange/5" : "border-hairline"}`}
              >
                <span className="text-[11px] text-ink-muted">{s.group}</span>
                <span className="text-sm font-semibold text-ink">{s.label}</span>
                <span className={`mt-1 text-[11px] font-medium ${s.open ? "text-regar-orange" : "text-ink-muted"}`}>
                  {s.open ? "Belum ada konten · peluang" : "Sudah ada konten"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {error && (
        <p role="alert" className="text-sm text-like-red">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <button
          type="button"
          onClick={onNext}
          className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed"
        >
          Lanjut upload konten
          <ArrowRight size={18} aria-hidden />
        </button>
        <button type="button" onClick={onBack} className="flex min-h-11 items-center justify-center gap-1.5 text-sm font-semibold text-ink">
          <ArrowLeft size={16} aria-hidden />
          Kembali ke produk
        </button>
      </div>
    </div>
  );
}
