"use client";

import { useEffect, useMemo, useState } from "react";
import { getMedia } from "@/lib/my-posts/media";
import { saveMyPost, useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import { categoryCoverage, readBarcode, validateBinding, type Barcode, type Catalog, type CoveragePost } from "@/lib/unggah/rules";
import type { KeranjangKind } from "@/lib/types";
import StepCerita from "./StepCerita";
import StepRujukan from "./StepRujukan";

export type PickedMedia = { kind: "video" | "carousel"; files: Blob[]; urls: string[] };

export type WizardState = {
  step: 1 | 2;
  route: "content" | "testimonial";
  segmentId: string;
  categoryId: string;
  kind: KeranjangKind;
  productCode: string;
  plain: boolean;
  sku: string | null;
  po: string | null;
  barcode: string | null;
  barcodeStatus: "idle" | "ok" | "fail";
  title: string;
  caption: string;
  withBasket: boolean;
  skuConfirmed: boolean;
};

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
    plain: false,
    sku: null,
    po: null,
    barcode: null,
    barcodeStatus: "idle",
    title: "",
    caption: "",
    withBasket: true,
    skuConfirmed: false,
  };
  if (draft) {
    return {
      ...base,
      step: 2,
      route: draft.route,
      segmentId: draft.segmentId,
      categoryId: draft.categoryId ?? "",
      kind: draft.kind,
      productCode: draft.productCode ?? "",
      plain: !draft.productCode,
      sku: draft.sku,
      po: draft.po,
      barcode: draft.barcode,
      barcodeStatus: draft.barcode ? "ok" : "idle",
      title: draft.title,
      caption: draft.caption,
      withBasket: draft.productCode ? draft.withBasket : true,
    };
  }
  const read = barcode ? readBarcode(catalog, barcode) : null;
  if (barcode) return { ...base, route: "testimonial", ...(read ? fromBarcode(read) : { barcodeStatus: "fail" }) };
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

  function readCode(code: string) {
    const b = readBarcode(catalog, code);
    set(b ? fromBarcode(b) : { barcodeStatus: "fail", barcode: null, po: null });
  }

  function next() {
    if (!s.productCode) return setError("Pilih satu produk rujukan terlebih dahulu.");
    const r = validateBinding(catalog, s, s.productCode);
    if (!r.ok) return setError(r.reason);
    set({ step: 2, plain: false });
  }

  function plain() {
    if (!s.segmentId) return setError("Pilih segmen untuk mengelompokkan konten biasa.");
    set({ step: 2, plain: true });
  }

  async function submit(status: StoredPost["status"]) {
    if (!s.title.trim()) return setError("Isi judul konten terlebih dahulu.");
    if (!catalog.segments.some((x) => x.id === s.segmentId)) return setError("Segmen belum valid.");
    if (status === "published" && !media) return setError("Pilih foto atau video terlebih dahulu.");
    const productCode = s.plain ? null : s.productCode || null;
    const withBasket = Boolean(productCode && s.withBasket);
    if (status === "published" && withBasket) {
      if (s.kind === "ready" && !s.skuConfirmed) return setError("Konfirmasi bahwa SKU pada konten sama dengan produk sematan.");
      const r = validateBinding(catalog, s, productCode!);
      if (!r.ok) return setError(r.reason);
    }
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
      productCode,
      withBasket,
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
    onDone(
      withBasket ? "Konten terbit dengan Keranjang RegarMarket." : "Konten terbit; rujukan kategori tersimpan untuk sematan berikutnya.",
      `/#${post.id}`,
    );
  }

  return (
    <div className="flex flex-col gap-4 px-4 pb-8">
      <header className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold tracking-wide text-regar-orange">LENGKAPI CERITA, BUKA PELUANG</p>
        <p className="text-sm text-ink-muted">Satu cerita. Satu produk. Banyak inspirasi.</p>
        <ol className="mt-2 flex gap-2" aria-label="Langkah unggah">
          {(["Segmen & produk", "Cerita & terbitkan"] as const).map((label, i) => {
            const current = s.step === i + 1;
            return (
              <li
                key={label}
                aria-current={current ? "step" : undefined}
                className={`flex flex-1 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${current ? "border-regar-orange text-ink" : "border-hairline text-ink-muted"}`}
              >
                <span className={current ? "text-regar-orange" : ""}>0{i + 1}</span>
                {label}
              </li>
            );
          })}
        </ol>
      </header>

      {s.step === 1 ? (
        <StepRujukan
          catalog={catalog}
          coverage={coverage}
          state={s}
          set={set}
          onReadCode={readCode}
          onNext={next}
          onPlain={plain}
          error={error}
        />
      ) : (
        <StepCerita
          catalog={catalog}
          state={s}
          set={set}
          media={media}
          onPickFiles={pickFiles}
          onBack={() => set({ step: 1 })}
          onSubmit={submit}
          busy={busy}
          error={error}
        />
      )}
    </div>
  );
}
