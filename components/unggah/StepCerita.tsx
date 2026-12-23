"use client";

import { useState, type ReactNode } from "react";
import { ChevronRight, Hash, ImagePlus, Package, ShoppingCart, Wallet } from "lucide-react";
import CarouselMedia, { CarouselDots } from "@/components/feed/CarouselMedia";
import ProductThumb from "@/components/ui/ProductThumb";
import { segmentHashtag } from "@/lib/my-posts/feed-item";
import { formatRupiah } from "@/lib/format";
import { clampKomisi, KOMISI_MAX, KOMISI_MIN, KOMISI_STEP } from "@/lib/komisi";
import type { Catalog } from "@/lib/unggah/rules";
import type { PickedMedia, WizardState } from "./UnggahWizard";

const MAX_STORY = 1000;

type Props = {
  catalog: Catalog;
  state: WizardState;
  set: (patch: Partial<WizardState>) => void;
  media: PickedMedia | null;
  onPickFiles: (files: File[]) => void;
  onOpenProduk: () => void;
  onOpenSegmen: () => void;
  /** Setelah Terbitkan ditekan: sorot baris wajib yang masih kosong. */
  showMissing: boolean;
  onSubmit: (status: "published" | "draft") => void;
  busy: boolean;
  error: string | null;
};

function Wajib({ missing }: { missing: boolean }) {
  return (
    <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${missing ? "bg-like-red/10 text-like-red" : "bg-regar-orange/10 text-regar-orange"}`}>
      Wajib
    </span>
  );
}

type RowProps = { icon: ReactNode; label: string; value: ReactNode; onClick?: () => void; disabled?: boolean; missing?: boolean };

function Row({ icon, label, value, onClick, disabled, missing }: RowProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex min-h-14 w-full items-center gap-3 py-2 text-left disabled:opacity-50"
      >
        <span className={`shrink-0 ${missing ? "text-like-red" : "text-ink"}`}>{icon}</span>
        <span className={`shrink-0 text-base font-medium ${missing ? "text-like-red" : "text-ink"}`}>{label}</span>
        <span className="flex min-w-0 flex-1 items-center justify-end gap-2 text-sm text-ink-muted">{value}</span>
        <ChevronRight size={20} className="shrink-0 text-ink-muted" aria-hidden />
      </button>
    </li>
  );
}

/** Kreator memilih sendiri penghasilannya per pesanan. */
function KomisiRow({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <li className="flex flex-col gap-1 py-3">
      <div className="flex items-center gap-3">
        <Wallet size={22} className="shrink-0 text-ink" aria-hidden />
        <span className="flex-1 text-base font-medium text-ink">Penghasilan per pesanan</span>
        <span className="text-base font-bold text-ink">{formatRupiah(value)}</span>
      </div>
      <input
        type="range"
        aria-label="Penghasilan per pesanan"
        aria-valuetext={formatRupiah(value)}
        min={KOMISI_MIN}
        max={KOMISI_MAX}
        step={KOMISI_STEP}
        value={value}
        onChange={(e) => onChange(clampKomisi(Number(e.target.value)))}
        className="h-11 w-full accent-regar-orange"
      />
      <span aria-hidden className="flex justify-between text-xs text-ink-muted">
        <span>{formatRupiah(KOMISI_MIN)}</span>
        <span>{formatRupiah(KOMISI_MAX)}</span>
      </span>
    </li>
  );
}

/** Layar Posting: konten (media) di depan, caption, lalu keranjang kuning (opsional) dengan segmen dan penghasilannya. */
export default function StepCerita({
  catalog,
  state: s,
  set,
  media,
  onPickFiles,
  onOpenProduk,
  onOpenSegmen,
  showMissing,
  onSubmit,
  busy,
  error,
}: Props) {
  const segment = catalog.segments.find((x) => x.id === s.segmentId);
  const product = catalog.products.find((p) => p.code === s.productCode);
  const [slide, setSlide] = useState(0);
  const fileInput = (
    <input
      type="file"
      accept="image/*,video/*"
      multiple
      aria-label="Pilih foto atau video"
      className="sr-only"
      onChange={(e) => {
        setSlide(0);
        onPickFiles(Array.from(e.target.files ?? []));
        e.target.value = "";
      }}
    />
  );

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col">
      {media ? (
        <div className="flex flex-col items-center gap-2">
          <div data-testid="preview" className="relative aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-2xl bg-media-black">
            {media.kind === "video" ? (
              <video src={media.urls[0]} className="size-full object-contain" muted playsInline controls />
            ) : (
              <CarouselMedia key={media.urls[0]} images={media.urls} alt="Pratinjau foto" onIndexChange={setSlide} counterClassName="top-2 right-2" />
            )}
            <label className="absolute bottom-2 left-2 cursor-pointer rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-on-media">
              {fileInput}
              Ganti
            </label>
          </div>
          {media.kind === "carousel" && media.urls.length > 1 && (
            <>
              <CarouselDots count={media.urls.length} index={slide} />
              <span className="text-xs text-ink-muted">Geser untuk melihat semua foto</span>
            </>
          )}
        </div>
      ) : (
        <label className="relative mx-auto flex aspect-[3/4] w-full max-w-[280px] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-surface-chip text-ink-muted">
          {fileInput}
          <ImagePlus size={32} aria-hidden />
          <span className="text-sm font-semibold text-ink">Pilih media</span>
          <span className="text-xs">1 video atau hingga 10 foto · maks. 100 MB</span>
        </label>
      )}

      <textarea
        aria-label="Deskripsi"
        rows={4}
        maxLength={MAX_STORY}
        value={s.caption}
        onChange={(e) => set({ caption: e.target.value })}
        placeholder="Tulis caption… ceritakan pengalamanmu"
        className="mt-4 w-full resize-none bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
      />
      <p className="flex justify-between gap-2 pb-2 text-xs text-ink-muted">
        <span>{segment ? `Tagar otomatis: ${segmentHashtag(segment.label)}` : ""}</span>
        <span className="shrink-0">
          {s.caption.length}/{MAX_STORY}
        </span>
      </p>

      <ul aria-label="Pengaturan posting" className="flex flex-col divide-y divide-hairline border-y border-hairline">
        <Row
          icon={<ShoppingCart size={22} aria-hidden />}
          label="Tambahkan tautan"
          onClick={onOpenProduk}
          value={
            product ? (
              <>
                <ProductThumb product={product} size={28} rounded="rounded" />
                <span className="truncate text-ink">{product.name}</span>
              </>
            ) : (
              <span>Opsional</span>
            )
          }
        />
        <Row
          icon={<Hash size={22} aria-hidden />}
          label="Segmen"
          onClick={onOpenSegmen}
          disabled={!product}
          missing={showMissing && !!product && !segment}
          value={
            segment ? (
              <span className="truncate text-ink">{segment.label}</span>
            ) : product ? (
              <Wajib missing={showMissing} />
            ) : (
              <span>Pilih produk dulu</span>
            )
          }
        />
        {product && <KomisiRow value={s.komisi} onChange={(komisi) => set({ komisi })} />}
        {s.po && (
          <li className="flex min-h-14 items-center gap-3 py-2">
            <Package size={22} className="shrink-0 text-ink" aria-hidden />
            <span className="text-base font-medium text-ink">Pesanan</span>
            <span className="flex-1 text-right text-sm text-ink-muted">{s.po}</span>
          </li>
        )}
      </ul>

      {error && (
        <p role="alert" className="pt-3 text-sm text-like-red">
          {error}
        </p>
      )}

      <div className="sticky bottom-0 mt-6 flex gap-3 bg-canvas py-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSubmit("draft")}
          className="min-h-12 flex-1 rounded-md bg-surface-chip text-base font-semibold text-ink disabled:text-ink-muted"
        >
          Draf
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onSubmit("published")}
          className="min-h-12 flex-1 rounded-md bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
        >
          Terbitkan
        </button>
      </div>
    </div>
  );
}
