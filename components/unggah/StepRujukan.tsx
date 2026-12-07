"use client";

import { useState } from "react";
import { ArrowRight, Package, ScanBarcode, Sparkles } from "lucide-react";
import { formatRupiah } from "@/lib/format";
import type { Catalog, SegmentCoverage } from "@/lib/unggah/rules";
import type { KeranjangKind } from "@/lib/types";
import type { WizardState } from "./UnggahWizard";

const field = "h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-sm text-ink outline-none focus:border-regar-orange disabled:bg-surface-chip disabled:text-ink-muted";
const label = "text-sm font-medium text-ink";

const ROUTES = [
  { id: "content", title: "Buat konten produk", desc: "Mulai dari kategori yang belum tercakup", Icon: Sparkles },
  { id: "testimonial", title: "Testimoni pengguna", desc: "Untuk pemakai produk, termasuk bukan pembeli", Icon: Package },
] as const;

const KINDS: { id: KeranjangKind; title: string; desc: string }[] = [
  { id: "custom", title: "Custom Pakaian", desc: "Kategori harus sama" },
  { id: "ready", title: "Ready Stok", desc: "SKU harus sama" },
];

function coverageText(s: SegmentCoverage) {
  if (s.filled === 0) return "Belum ada konten keranjang";
  if (s.filled === s.total) return "Kategori lengkap";
  return `${s.filled}/${s.total} kategori tercakup`;
}

type Props = {
  catalog: Catalog;
  coverage: SegmentCoverage[];
  state: WizardState;
  set: (patch: Partial<WizardState>) => void;
  onReadCode: (code: string) => void;
  onNext: () => void;
  onPlain: () => void;
  error: string | null;
};

export default function StepRujukan({ catalog, coverage, state: s, set, onReadCode, onNext, onPlain, error }: Props) {
  const [code, setCode] = useState(s.barcode ?? "");
  const locked = s.route === "testimonial" && s.barcodeStatus === "ok";
  const segment = coverage.find((x) => x.id === s.segmentId);
  const complete = coverage.filter((x) => x.filled === x.total).length;
  const categoryLabel = (id: string) => catalog.categories.find((c) => c.id === id)?.label ?? id;
  const groups = [...new Set(catalog.segments.map((x) => x.group))];
  const categoryOptions = segment
    ? [...segment.missing, ...segment.categoryIds.filter((c) => !segment.missing.includes(c))]
    : [];
  const products = catalog.products.filter(
    (p) => p.segmentIds?.includes(s.segmentId) && p.categoryId === s.categoryId && p.kind === s.kind,
  );

  const chooseSegment = (id: string) => {
    const seg = coverage.find((x) => x.id === id);
    set({ segmentId: id, categoryId: seg ? (seg.missing[0] ?? seg.categoryIds[0]) : "", productCode: "", sku: null });
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2">
        {ROUTES.map(({ id, title, desc, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={s.route === id}
            onClick={() => set({ route: id })}
            className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left ${s.route === id ? "border-regar-orange bg-regar-orange/5" : "border-hairline"}`}
          >
            <Icon size={20} className={s.route === id ? "text-regar-orange" : "text-ink-muted"} aria-hidden />
            <span className="text-sm font-semibold text-ink">{title}</span>
            <span className="text-xs text-ink-muted">{desc}</span>
          </button>
        ))}
      </div>

      {s.route === "content" ? (
        <section className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-ink">Ide untuk konten berikutnya</h2>
              <p className="text-xs text-ink-muted">Dahulukan segmen dan kategori yang belum tercakup. Kamu tetap bebas memilih.</p>
            </div>
            <div className="flex shrink-0 flex-col items-end">
              <span className="text-base font-semibold text-ink">
                {complete}/{coverage.length}
              </span>
              <span className="text-[11px] text-ink-muted">segmen lengkap</span>
            </div>
          </div>
          <ul aria-label="Ide untuk konten berikutnya" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
            {coverage.slice(0, 6).map((x) => (
              <li key={x.id} className="w-36 shrink-0">
                <button
                  type="button"
                  onClick={() => chooseSegment(x.id)}
                  aria-pressed={s.segmentId === x.id}
                  className={`flex h-full w-full flex-col gap-1 rounded-xl border p-3 text-left ${s.segmentId === x.id ? "border-regar-orange" : "border-hairline"}`}
                >
                  <span className="text-[11px] text-ink-muted">{x.group}</span>
                  <span className="text-sm font-semibold text-ink">{x.label}</span>
                  <span className="mt-1 h-1 overflow-hidden rounded-full bg-surface-chip">
                    <span className="block h-full bg-regar-orange" style={{ width: `${(x.filled / x.total) * 100}%` }} />
                  </span>
                  <span className="text-[11px] text-ink-muted">{coverageText(x)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="flex flex-col gap-2 rounded-2xl border border-hairline p-3">
          <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
            <ScanBarcode size={20} className="text-regar-orange" aria-hidden />
            Kenali produk dari barcode
          </h2>
          <p className="text-xs text-ink-muted">Gunakan barcode produk/packing agar rujukan produk dan PO terbawa.</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onReadCode(code);
            }}
          >
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Kode barcode produk/packing"
              aria-label="Kode barcode produk/packing"
              className={`${field} uppercase placeholder:normal-case`}
            />
            <button type="submit" className="min-h-11 shrink-0 rounded-xl bg-ink px-4 text-sm font-semibold text-on-media">
              Baca kode
            </button>
          </form>
          <p className={`text-xs ${s.barcodeStatus === "fail" ? "text-like-red" : s.barcodeStatus === "ok" ? "font-medium text-ink" : "text-ink-muted"}`}>
            {s.barcodeStatus === "ok"
              ? `Rujukan terbaca: ${s.po} · ${categoryLabel(s.categoryId)}`
              : s.barcodeStatus === "fail"
                ? "Kode tidak dikenali. Rujukan produk dan PO belum bisa divalidasi."
                : "Kode tertera pada label produk atau packing pesananmu."}
          </p>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">{locked ? "Rujukan produk terbaca" : "Pilih rujukan kontenmu"}</h2>
          <span className="text-[11px] text-ink-muted">Almari Saya · seluruh katalog RegarMarket</span>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="segmen" className={label}>
            Segmen
          </label>
          <select id="segmen" className={field} value={s.segmentId} disabled={locked} onChange={(e) => chooseSegment(e.target.value)}>
            <option value="">Pilih segmen</option>
            {groups.map((g) => (
              <optgroup key={g} label={g}>
                {catalog.segments
                  .filter((x) => x.group === g)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.label}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kategori" className={label}>
            Kategori produk
          </label>
          <select
            id="kategori"
            className={field}
            value={s.categoryId}
            disabled={locked || !segment}
            onChange={(e) => set({ categoryId: e.target.value, productCode: "", sku: null })}
          >
            <option value="">Pilih kategori</option>
            {categoryOptions.map((id) => (
              <option key={id} value={id}>
                {categoryLabel(id)}
                {segment?.missing.includes(id) ? " · belum tercakup" : ""}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="flex flex-col gap-1">
          <legend className={`${label} mb-1`}>Jenis Keranjang RegarMarket</legend>
          <div className="grid grid-cols-2 gap-2">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                disabled={locked}
                aria-pressed={s.kind === k.id}
                onClick={() => set({ kind: k.id, productCode: "", sku: null, skuConfirmed: false })}
                className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left disabled:opacity-60 ${s.kind === k.id ? "border-regar-orange" : "border-hairline"}`}
              >
                <span className="text-sm font-semibold text-ink">{k.title}</span>
                <span className="text-xs text-ink-muted">{k.desc}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-1">
          <label htmlFor="produk" className={label}>
            Produk rujukan
          </label>
          <select
            id="produk"
            className={field}
            value={s.productCode}
            disabled={locked || !s.categoryId}
            onChange={(e) => {
              const p = catalog.products.find((x) => x.code === e.target.value);
              set({ productCode: e.target.value, sku: p?.sku ?? null, skuConfirmed: false });
            }}
          >
            <option value="">Pilih produk RegarMarket</option>
            {(locked ? catalog.products.filter((p) => p.code === s.productCode) : products).map((p) => (
              <option key={p.code} value={p.code}>
                {p.name} · {formatRupiah(p.price)}
              </option>
            ))}
          </select>
          {s.categoryId && !locked && products.length === 0 && (
            <p className="text-xs text-ink-muted">Belum ada produk untuk pilihan ini. Ganti jenis atau kategori.</p>
          )}
          <p className="text-xs text-ink-muted">
            {s.kind === "custom"
              ? "Custom: gambar, motif, warna, dan logo boleh berbeda; kategori produk harus sama."
              : "Ready stok: SKU dipilih sesuai produk yang ditampilkan pada konten."}
          </p>
        </div>
      </section>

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
          Lanjut buat konten
          <ArrowRight size={18} aria-hidden />
        </button>
        <button type="button" onClick={onPlain} className="min-h-11 text-sm font-semibold text-ink">
          Buat konten biasa tanpa keranjang
        </button>
      </div>
    </div>
  );
}
