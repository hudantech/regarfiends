"use client";

import { Check } from "lucide-react";
import type { Catalog, SegmentCoverage } from "@/lib/unggah/rules";

type Props = {
  catalog: Catalog;
  coverage: SegmentCoverage[];
  productCode: string;
  segmentId: string;
  onChoose: (segmentId: string) => void;
};

/** Isi panel "Segmen": hanya segmen milik produk yang ditautkan; yang belum punya konten didahulukan. */
export default function StepSegmen({ catalog, coverage, productCode, segmentId, onChoose }: Props) {
  const product = catalog.products.find((p) => p.code === productCode);
  const categoryId = product?.categoryId ?? "";
  const category = catalog.categories.find((c) => c.id === categoryId)?.label ?? "";
  const options = coverage
    .filter((s) => product?.segmentIds?.includes(s.id))
    .map((s) => ({ ...s, open: s.missing.includes(categoryId) }))
    .sort((a, b) => Number(b.open) - Number(a.open) || a.label.localeCompare(b.label, "id"));

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-3">
      <p className="text-sm text-ink-muted">
        Segmen yang belum punya konten {category.toLowerCase()} lebih mudah ditemukan penonton.
      </p>
      <ul aria-label="Segmen" className="flex flex-col divide-y divide-hairline">
        {options.map((s) => {
          const active = s.id === segmentId;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChoose(s.id)}
                className="flex min-h-16 w-full items-center gap-3 py-3 text-left"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-xs text-ink-muted">{s.group}</span>
                  <span className="text-base font-semibold text-ink">{s.label}</span>
                  <span className={`text-xs font-medium ${s.open ? "text-regar-orange" : "text-ink-muted"}`}>
                    {s.open ? "Belum ada konten · peluang" : "Sudah ada konten"}
                  </span>
                </span>
                <span
                  aria-hidden
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full ${active ? "bg-regar-orange text-on-media" : "border-2 border-hairline"}`}
                >
                  {active && <Check size={14} strokeWidth={3} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
