"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { getMedia } from "@/lib/my-posts/media";
import { saveMyPost, useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import { categoryCoverage, readBarcode, validateBinding, type Barcode, type Catalog, type CoveragePost } from "@/lib/unggah/rules";
import type { KeranjangKind } from "@/lib/types";
import StepCerita from "./StepCerita";
import StepProduk from "./StepProduk";
import StepSegmen from "./StepSegmen";

export type PickedMedia = { kind: "video" | "carousel"; files: Blob[]; urls: string[] };

export type WizardState = {
  step: 1 | 2 | 3;
  route: "content" | "testimonial";
  segmentId: string;
  categoryId: string;
  kind: KeranjangKind;
  productCode: string;
  sku: string | null;
  po: string | null;
  barcode: string | null;
  barcodeStatus: "idle" | "ok" | "fail";
  title: string;
  caption: string;
};

const STEPS = ["Pilih produk", "Pilih segmen", "Upload konten"] as const;

const MAX_BYTES = 100 * 1024 * 1024;
const MAX_PHOTOS = 10;

function fromBarcode(b: Barcode): Partial<WizardState> {
  return {
    route: "testimonial",
    segmentId: b.segmentId,
    categoryId: b.categoryId,
    kind: b.kind,
    productCode: b.productCode,
    sku: b.sku,
    po: b.po,
    barcode: b.code,
    barcodeStatus: "ok",
  };
}

function initialState(catalog: Catalog, draft?: StoredPost, barcode?: string | null): WizardState {
  const base: WizardState = {
    step: 1,
    route: "content",
    segmentId: "",
    categoryId: "",
    kind: "custom",
    productCode: "",
    sku: null,
    po: null,
    barcode: null,
    barcodeStatus: "idle",
    title: "",
    caption: "",
  };
  if (draft) {
    return {
      ...base,
      step: draft.productCode ? 3 : 1,
      route: draft.route,
      segmentId: draft.segmentId,
      categoryId: draft.categoryId ?? "",
      kind: draft.kind,
      productCode: draft.productCode ?? "",
      sku: draft.sku,
      po: draft.po,
      barcode: draft.barcode,
      barcodeStatus: draft.barcode ? "ok" : "idle",
      title: draft.title,
      caption: draft.caption,
    };
  }
  const read = barcode ? readBarcode(catalog, barcode) : null;
  if (read) return { ...base, ...fromBarcode(read), step: 2 };
  return base;
}

/** Pesan galat jika berkas tidak bisa dipakai, atau media siap pakai. */
export function checkFiles(files: File[]): { error: string } | { kind: PickedMedia["kind"] } {
  if (files.some((f) => (!f.type.startsWith("image/") && !f.type.startsWith("video/")) || f.size > MAX_BYTES)) {
    return { error: "Pilih foto/video di bawah 100 MB." };
  }
  const videos = files.filter((f) => f.type.startsWith("video/")).length;
  if ((videos > 0 && files.length > 1) || files.length > MAX_PHOTOS) return { error: "Pilih satu video, atau hingga 10 foto." };
  return { kind: videos ? "video" : "carousel" };
}

type Props = {
  catalog: Catalog;
  ownPosts: CoveragePost[];
  draft?: StoredPost;
  barcode?: string | null;
  busy: boolean;
  onDone: (message: string, href: string) => void;
};

export default function UnggahWizard({ catalog, ownPosts, draft, barcode, busy, onDone }: Props) {
  const [s, setState] = useState(() => initialState(catalog, draft, barcode));
  const [media, setMedia] = useState<PickedMedia | null>(null);
  const [error, setError] = useState<string | null>(null);
  const myPosts = useMyPosts();
  const set = (patch: Partial<WizardState>) => {
    setError(null);
    setState((prev) => ({ ...prev, ...patch }));
  };

  const coverage = useMemo(
    () => categoryCoverage(catalog, [...ownPosts, ...myPosts.map((p) => ({ ...p, categoryId: p.categoryId ?? undefined }))]),
    [catalog, ownPosts, myPosts],
  );

  // Draft yang dilanjutkan: muat ulang foto/videonya dari browser.
  useEffect(() => {
    if (!draft?.media) return;
    const kind = draft.media.kind;
    let alive = true;
    getMedia(draft.id).then((files) => {
      if (!alive || files.length === 0) return;
      setMedia((m) => m ?? { kind, files, urls: files.map((f) => URL.createObjectURL(f)) });
    });
    return () => {
      alive = false;
    };
  }, [draft?.id, draft?.media]);

  function replaceMedia(next: PickedMedia | null) {
    setMedia((prev) => {
      prev?.urls.forEach((u) => URL.revokeObjectURL(u));
      return next;
    });
  }

  function pickFiles(files: File[]) {
    if (files.length === 0) return;
    const r = checkFiles(files);
    if ("error" in r) return setError(r.error);
    setError(null);
    replaceMedia({ kind: r.kind, files, urls: files.map((f) => URL.createObjectURL(f)) });
  }

  /** Barcode packing: produk, segmen, dan PO terisi; langsung ke pilih segmen. */
  function readCode(code: string): boolean {
    const b = readBarcode(catalog, code);
    if (!b) return false;
    set({ ...fromBarcode(b), step: 2 });
    return true;
  }

  function pickProduct(code: string) {
    const p = catalog.products.find((x) => x.code === code);
    if (!p) return;
    // Ganti produk = rujukan baru; segmen lama dipertahankan hanya jika masih cocok.
    const keepSegment = p.segmentIds?.includes(s.segmentId) ? s.segmentId : "";
    set({
      productCode: code,
      kind: p.kind ?? "custom",
      categoryId: p.categoryId ?? "",
      sku: p.sku ?? null,
      segmentId: keepSegment,
      route: "content",
      po: null,
      barcode: null,
      barcodeStatus: "idle",
    });
  }

  function toSegment() {
    if (!s.productCode) return setError("Pilih satu produk terlebih dahulu.");
    set({ step: 2 });
  }

  function toStory() {
    if (!s.segmentId) return setError("Pilih segmen untuk kontenmu.");
    const r = validateBinding(catalog, s, s.productCode);
    if (!r.ok) return setError(r.reason);
    set({ step: 3 });
  }

  async function submit(status: StoredPost["status"]) {
    if (!s.productCode) return setError("Pilih satu produk terlebih dahulu.");
    if (!s.title.trim()) return setError("Isi judul konten terlebih dahulu.");
    if (status === "published" && !media) return setError("Pilih foto atau video terlebih dahulu.");
    const r = validateBinding(catalog, s, s.productCode);
    if (!r.ok) return setError(r.reason);
    const now = Date.now();
    const post: StoredPost = {
      id: draft?.id ?? `rf-${now}`,
      status,
      createdAt: now,
      route: s.route,
      segmentId: s.segmentId,
      categoryId: s.categoryId || null,
      kind: s.kind,
      sku: s.kind === "ready" ? s.sku : null,
      productCode: s.productCode,
      withBasket: true,
      po: s.po,
      barcode: s.barcode,
      title: s.title.trim(),
      caption: s.caption.trim(),
      media: media ? { kind: media.kind, count: media.files.length } : (draft?.media ?? null),
    };
    try {
      await saveMyPost(post, media?.files);
    } catch {
      return setError("Foto/video belum berhasil disimpan. Coba berkas yang lebih kecil.");
    }
    if (status === "draft") return onDone("Draft tersimpan; belum dihitung sebagai kategori tercakup.", "/profil");
    onDone("Konten terbit dengan Keranjang RegarMarket.", `/#${post.id}`);
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-8">
      <header className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold tracking-wide text-regar-orange">LENGKAPI CERITA, BUKA PELUANG</p>
        <p className="text-sm text-ink-muted">Satu cerita. Satu produk. Banyak inspirasi.</p>
        <ol className="mt-3 flex items-start" aria-label="Langkah unggah">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const current = s.step === n;
            const done = s.step > n;
            return (
              <Fragment key={label}>
                {i > 0 && (
                  <li aria-hidden className={`mt-3.5 h-0.5 flex-1 rounded-full ${s.step >= n ? "bg-regar-orange" : "bg-hairline"}`} />
                )}
                <li aria-current={current ? "step" : undefined} className="flex w-20 shrink-0 flex-col items-center gap-1 text-center">
                  <span
                    className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold ${
                      current
                        ? "bg-regar-orange text-on-media"
                        : done
                          ? "border-2 border-regar-orange text-regar-orange"
                          : "border-2 border-hairline text-ink-muted"
                    }`}
                  >
                    {done ? <Check size={14} strokeWidth={3} aria-hidden /> : n}
                  </span>
                  <span className={`text-xs ${current ? "font-semibold text-ink" : done ? "font-medium text-ink" : "text-ink-muted"}`}>{label}</span>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </header>

      {s.step === 1 && (
        <StepProduk catalog={catalog} productCode={s.productCode} onPick={pickProduct} onReadCode={readCode} onNext={toSegment} error={error} />
      )}
      {s.step === 2 && (
        <StepSegmen
          catalog={catalog}
          coverage={coverage}
          productCode={s.productCode}
          segmentId={s.segmentId}
          po={s.po}
          onChoose={(segmentId) => set({ segmentId })}
          onBack={() => set({ step: 1 })}
          onNext={toStory}
          error={error}
        />
      )}
      {s.step === 3 && (
        <StepCerita
          catalog={catalog}
          state={s}
          set={set}
          media={media}
          onPickFiles={pickFiles}
          onBack={() => set({ step: 2 })}
          onSubmit={submit}
          busy={busy}
          error={error}
        />
      )}
    </div>
  );
}
