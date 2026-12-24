"use client";

import { useRef } from "react";
import { Archive, Hash01, ImagePlus } from "@untitledui-pro/icons/line";
import { ArrowCircleUp } from "@untitledui-pro/icons/solid";
import CoverView from "@/components/ui/CoverView";
import { formatRupiah } from "@/lib/format";
import ProductThumb from "@/components/ui/ProductThumb";
import { coverFits, coverSource } from "@/lib/my-posts/cover";
import { segmentHashtag } from "@/lib/my-posts/feed-item";
import { MEDIA_HINT } from "@/lib/unggah/media";
import type { Product } from "@/lib/types";
import type { Catalog } from "@/lib/unggah/rules";
import type { CoverState } from "./CoverEditor";
import LinkCard from "./LinkCard";
import type { PickedMedia, WizardState } from "./UnggahWizard";

const MAX_STORY = 1000;

type Props = {
  catalog: Catalog;
  state: WizardState;
  set: (patch: Partial<WizardState>) => void;
  media: PickedMedia | null;
  cover: CoverState;
  /** Kembali ke halaman 1 untuk memilih media (bila belum ada). */
  onEditMedia: () => void;
  /** Buka Edit sampul. */
  onEditCover: () => void;
  /** Kembali ke halaman 1 untuk mengubah produk. */
  onOpenProduk: () => void;
  /** Setelah Unggah ditekan: sorot baris wajib yang masih kosong. */
  showMissing: boolean;
  onSubmit: (status: "published" | "draft") => void;
  busy: boolean;
  error: string | null;
};

/** Produk yang ditautkan di halaman 1; ketuk untuk kembali mengubahnya. Draf tanpa produk: slot kosong. */
function LinkedProduct({ product, commission, missing, onOpen }: { product: Product | undefined; commission: number | null; missing: boolean; onOpen: () => void }) {
  if (!product) return <LinkCard missing={missing} onOpen={onOpen} />;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Ubah produk, ${product.name}`}
      className="flex w-full items-center gap-3 rounded-xl border border-hairline p-2.5 text-left active:bg-surface-chip"
    >
      <ProductThumb product={product} size={56} rounded="rounded-md" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs text-ink-muted">Produk ditautkan{commission ? ` · Komisi ${formatRupiah(commission)}` : ""}</span>
        <span className="truncate text-sm font-semibold text-ink">{product.name}</span>
        {/* Total yang dibayar pembeli lewat konten ini: harga produk + komisi. */}
        {commission ? (
          <span className="flex items-baseline gap-1 text-regar-orange">
            <span className="text-xs">Total Start</span>
            <span className="text-sm font-bold">{formatRupiah(product.price + commission)}</span>
          </span>
        ) : null}
      </span>
      <span className="shrink-0 px-1 text-sm font-semibold text-regar-orange">Ubah</span>
    </button>
  );
}

/** Sampul di kanan atas (seperti TikTok): ketuk untuk Edit sampul; tanpa media, ketuk untuk memilih media. */
function MediaThumb({ media, cover, onEditMedia, onEditCover }: { media: PickedMedia | null; cover: CoverState; onEditMedia: () => void; onEditCover: () => void }) {
  const source = media ? coverSource(cover.cover, media.kind, media.urls, cover.custom?.url ?? null) : null;
  return (
    <button
      type="button"
      onClick={media ? onEditCover : onEditMedia}
      aria-label={media ? "Edit sampul" : "Pilih media"}
      className="relative flex aspect-[3/4] w-[104px] shrink-0 flex-col items-center justify-center gap-1 overflow-hidden rounded-lg bg-surface-chip text-center text-ink-muted"
    >
      {media ? (
        <span data-testid="preview" className={`absolute inset-0 ${source?.video ? "bg-media-black" : "bg-checker"}`}>
          {source && <CoverView {...source} x={cover.cover.x} y={cover.cover.y} fit={coverFits(cover.cover, source)} alt="Sampul" />}
          {media.kind === "carousel" && media.urls.length > 1 && (
            <span className="absolute top-1.5 right-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] text-on-media">{media.urls.length} foto</span>
          )}
          <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-xs font-semibold text-on-media">Edit sampul</span>
        </span>
      ) : (
        <>
          <ImagePlus size={24} aria-hidden />
          <span aria-hidden className="text-xs font-semibold text-ink">Pilih media</span>
          <span aria-hidden className="px-2 text-[11px] leading-tight">{MEDIA_HINT}</span>
        </>
      )}
    </button>
  );
}

/** Halaman 3 (caption) ala TikTok: caption di kiri, media di kanan, chip tagar, produk tertaut, Draf & Unggah di bawah. */
export default function StepCerita({
  catalog,
  state: s,
  set,
  media,
  cover,
  onEditMedia,
  onEditCover,
  onOpenProduk,
  showMissing,
  onSubmit,
  busy,
  error,
}: Props) {
  const segment = catalog.segments.find((x) => x.id === s.segmentId);
  const product = catalog.products.find((p) => p.code === s.productCode);

  const captionRef = useRef<HTMLTextAreaElement>(null);

  // Chip Tagar: sisipkan # di akhir caption, lalu lanjut mengetik.
  function insertHashtag() {
    const sep = s.caption && !/\s$/.test(s.caption) ? " " : "";
    set({ caption: `${s.caption}${sep}#`.slice(0, MAX_STORY) });
    requestAnimationFrame(() => {
      const el = captionRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  // Setinggi layar (dikurangi bar atas 56px & jarak bawah 16px) agar Draf/Terbitkan berada di dasar layar.
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-2xl flex-col pt-3">
      <div className="flex gap-3">
        <textarea
          ref={captionRef}
          aria-label="Caption"
          rows={5}
          maxLength={MAX_STORY}
          value={s.caption}
          onChange={(e) => set({ caption: e.target.value })}
          placeholder="Ceritakan pengalamanmu pakai produk Regar…"
          className="min-w-0 flex-1 resize-none bg-transparent text-[15px] leading-relaxed text-ink outline-none placeholder:text-ink-muted"
        />
        <MediaThumb media={media} cover={cover} onEditMedia={onEditMedia} onEditCover={onEditCover} />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={insertHashtag} className="flex h-8 items-center gap-1 rounded-md bg-surface-chip px-2.5 text-[13px] font-medium text-ink">
          <Hash01 size={14} aria-hidden />
          Tagar
        </button>
        <span className="ml-auto shrink-0 text-xs text-ink-muted">
          {s.caption.length}/{MAX_STORY}
        </span>
      </div>
      {segment && <p className="pt-2 text-xs text-ink-muted">Tagar otomatis: {segmentHashtag(segment.label)}</p>}

      <div className="my-4 h-px bg-hairline" />

      <LinkedProduct product={product} commission={s.commission} missing={showMissing && !product} onOpen={onOpenProduk} />

      {error && (
        <p role="alert" className="pt-3 text-sm text-like-red">
          {error}
        </p>
      )}

      <div className="h-6 shrink-0" />
      {/* Bar bawah menempel, sama dengan halaman 1: tombol sekunder bergaris di kiri, aksi utama melebar di kanan. */}
      <div className="sticky bottom-0 -mx-4 -mb-4 mt-auto flex gap-3 border-t border-hairline bg-canvas px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSubmit("draft")}
          className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md border border-hairline px-5 text-[15px] font-semibold text-ink active:bg-surface-chip disabled:text-ink-muted"
        >
          Draf
          <Archive size={18} aria-hidden />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onSubmit("published")}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
        >
          Unggah
          <ArrowCircleUp size={20} aria-hidden />
        </button>
      </div>
    </div>
  );
}
