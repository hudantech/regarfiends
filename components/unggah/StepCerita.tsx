"use client";

import { ArrowLeft, ImagePlus, ShoppingCart } from "lucide-react";
import { segmentHashtag } from "@/lib/my-posts/feed-item";
import type { Catalog } from "@/lib/unggah/rules";
import type { PickedMedia, WizardState } from "./UnggahWizard";

const MAX_TITLE = 80;
const MAX_STORY = 1000;
const input =
  "w-full rounded-xl border border-hairline bg-canvas p-3 text-sm text-ink outline-none placeholder:text-ink-muted focus:border-regar-orange";

type Props = {
  catalog: Catalog;
  state: WizardState;
  set: (patch: Partial<WizardState>) => void;
  media: PickedMedia | null;
  onPickFiles: (files: File[]) => void;
  onBack: () => void;
  onSubmit: (status: "published" | "draft") => void;
  busy: boolean;
  error: string | null;
};

export default function StepCerita({
  catalog,
  state: s,
  set,
  media,
  onPickFiles,
  onBack,
  onSubmit,
  busy,
  error,
}: Props) {
  const segment = catalog.segments.find((x) => x.id === s.segmentId);
  const category = catalog.categories.find((c) => c.id === s.categoryId);
  const product = catalog.products.find((p) => p.code === s.productCode);

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onBack}
        className="flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-ink"
      >
        <ArrowLeft size={18} aria-hidden />
        Kembali ke segmen
      </button>

      <section className="flex flex-col gap-0.5 rounded-2xl bg-surface-chip p-3">
        <span className="text-[11px] text-ink-muted">{segment?.group}</span>
        <span className="text-sm font-semibold text-ink">
          {segment?.label}
          {category ? ` · ${category.label}` : ""}
        </span>
        <span className="flex items-center gap-1.5 text-sm text-ink">
          <ShoppingCart size={16} className="text-regar-orange" aria-hidden />
          {product?.name}
        </span>
        {s.po && <span className="text-xs text-ink-muted">{s.po}</span>}
      </section>

      {/* Layar lebar: pratinjau media di kiri, form cerita di kanan. */}
      <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:items-start md:gap-8">
        <div className="flex flex-col gap-1 md:sticky md:top-16">
          <label className="relative flex aspect-[4/3] md:aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-hairline text-ink-muted">
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              aria-label="Pilih foto atau video"
              className="sr-only"
              onChange={(e) => {
                onPickFiles(Array.from(e.target.files ?? []));
                e.target.value = "";
              }}
            />
            {media ? (
              <div
                data-testid="preview"
                className="absolute inset-0 bg-media-black"
              >
                {media.kind === "video" ? (
                  <video
                    src={media.urls[0]}
                    className="size-full object-contain"
                    muted
                    playsInline
                    controls
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={media.urls[0]}
                    alt="Pratinjau foto pertama"
                    className="size-full object-contain"
                  />
                )}
                {media.kind === "carousel" && media.urls.length > 1 && (
                  <span className="absolute top-2 right-2 rounded-full bg-black/50 px-2.5 py-1 text-xs text-on-media">
                    {media.urls.length} foto
                  </span>
                )}
              </div>
            ) : (
              <>
                <ImagePlus size={36} aria-hidden />
                <span className="text-sm font-medium text-ink">
                  Pilih foto atau video
                </span>
                <span className="px-6 text-center text-xs">
                  Gambar/desain boleh berbeda selama kategori produknya sama.
                </span>
              </>
            )}
          </label>
          <span className="text-xs text-ink-muted">
            1 video atau hingga 10 foto · maks. 100 MB per berkas
            {media ? " · ketuk untuk mengganti" : ""}
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="judul" className="text-sm font-medium text-ink">
              Judul cerita{" "}
              <span className="text-regar-orange" aria-hidden>
                *
              </span>
            </label>
            <input
              id="judul"
              maxLength={MAX_TITLE}
              value={s.title}
              onChange={(e) => set({ title: e.target.value })}
              placeholder="Momen bersama komunitasku"
              className={`${input} h-11 py-0`}
            />
            <span className="self-end text-xs text-ink-muted">
              {s.title.length}/{MAX_TITLE}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cerita" className="text-sm font-medium text-ink">
              Ceritakan pengalamanmu
            </label>
            <textarea
              id="cerita"
              rows={4}
              maxLength={MAX_STORY}
              value={s.caption}
              onChange={(e) => set({ caption: e.target.value })}
              placeholder="Apa yang membuat momen ini berarti?"
              className={`${input} resize-none`}
            />
            <span className="flex justify-between text-xs text-ink-muted">
              <span>
                {segment && `Tagar otomatis: ${segmentHashtag(segment.label)}`}
              </span>
              <span>
                {s.caption.length}/{MAX_STORY}
              </span>
            </span>
          </div>

          {error && (
            <p role="alert" className="text-sm text-like-red">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => onSubmit("published")}
              className="min-h-12 rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
            >
              Terbitkan konten
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onSubmit("draft")}
              className="min-h-11 rounded-full border border-hairline text-sm font-semibold text-ink disabled:text-ink-muted"
            >
              Simpan draft
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
