"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, RefreshCw01, XClose } from "@untitledui-pro/icons/line";
import { regarmarketReviewUrl } from "@/lib/links";
import { coverKey, DEFAULT_COVER } from "@/lib/my-posts/cover";
import { getMedia } from "@/lib/my-posts/media";
import { saveMyPost, useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import { kirimKonten, unduh } from "@/lib/unggah/kirim";
import { postPath } from "@/lib/share";
import { MAX_BYTES, MAX_PHOTOS, MEDIA_HINT } from "@/lib/unggah/media";
import {
  categoryCoverage,
  pickableProducts,
  pickSegment,
  readBarcode,
  validateBinding,
  type Barcode,
  type Catalog,
  type CoveragePost,
  type SegmentCoverage,
} from "@/lib/unggah/rules";
import type { KeranjangKind, Product } from "@/lib/types";
import CoverEditor, { type CoverState } from "./CoverEditor";
import FullPanel from "./FullPanel";
import ProductSourceSheet from "./ProductSourceSheet";
import StepCerita from "./StepCerita";
import StepTautan from "./StepTautan";
import UnggahTopBar from "./UnggahTopBar";

export type PickedMedia = { kind: "video" | "carousel"; files: Blob[]; urls: string[] };

export type WizardState = {
  /** produk: tautkan produk dulu; media: pilih foto/video; post: caption. */
  screen: "produk" | "media" | "post";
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
  /** Caption (wajib). */
  caption: string;
  /** Komisi per pesanan (Rp1.000–Rp10.000), dipilih di halaman 1. */
  commission: number | null;
};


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

/** Tautkan produk (rujukan baru); segmennya dipilih otomatis dari produk. */
function fromProduct(p: Product, coverage: SegmentCoverage[]): Partial<WizardState> {
  return {
    productCode: p.code,
    kind: p.kind ?? "custom",
    categoryId: p.categoryId ?? "",
    sku: p.sku ?? null,
    segmentId: pickSegment(coverage, p),
    route: "content",
    po: null,
    barcode: null,
    barcodeStatus: "idle",
  };
}

/** Produk dari ?produk=<kode> (huruf besar/kecil sama saja) yang boleh ditautkan. */
function findPickable(catalog: Catalog, code?: string | null): Product | undefined {
  const c = code?.trim().toUpperCase();
  return c ? pickableProducts(catalog).find((p) => p.code === c) : undefined;
}

function initialState(catalog: Catalog, posts: CoveragePost[], draft?: StoredPost, barcode?: string | null, produk?: string | null): WizardState {
  const base: WizardState = {
    screen: "produk",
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
    commission: null,
  };
  if (draft) {
    return {
      ...base,
      screen: "post",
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
      commission: draft.commission ?? null,
    };
  }
  const read = barcode ? readBarcode(catalog, barcode) : null;
  // Barcode di tautan: produk & pesanan sudah terisi di halaman 1, tinggal Lanjut.
  if (read) return { ...base, ...fromBarcode(read) };
  // Kembali dari RegarMarket dengan ?produk=<kode>: produknya langsung tertaut di halaman 1.
  const picked = findPickable(catalog, produk);
  if (picked) return { ...base, ...fromProduct(picked, categoryCoverage(catalog, posts)) };
  return base;
}

/** Pesan galat jika berkas tidak bisa dipakai, atau media siap pakai. */
export function checkFiles(files: Blob[]): { error: string } | { kind: PickedMedia["kind"] } {
  if (files.some((f) => (!f.type.startsWith("image/") && !f.type.startsWith("video/")) || f.size > MAX_BYTES)) {
    return { error: "Pilih foto/video di bawah 100 MB." };
  }
  const videos = files.filter((f) => f.type.startsWith("video/")).length;
  if (videos > 0 && files.length > 1) return { error: "Video cukup 1 saja, tanpa foto lain." };
  if (files.length > MAX_PHOTOS) return { error: `Pilih hingga ${MAX_PHOTOS} foto.` };
  return { kind: videos ? "video" : "carousel" };
}

type Props = {
  catalog: Catalog;
  ownPosts: CoveragePost[];
  /** Produk favorit pengguna di RegarMarket. */
  favoriteCodes?: string[];
  draft?: StoredPost;
  barcode?: string | null;
  /** Kode produk yang dipilih di RegarMarket (?produk=). */
  produk?: string | null;
  /** Simpan ke backend, bukan di browser. */
  online?: boolean;
  busy: boolean;
  onDone: (message: string, href: string) => void;
};

export default function UnggahWizard({ catalog, ownPosts, favoriteCodes = [], draft, barcode, produk, online = false, busy, onDone }: Props) {
  const myPosts = useMyPosts();
  // Segmen produk dari ?produk= mengikuti cakupan kategori, termasuk konten yang sudah diunggah di browser ini.
  const [s, setState] = useState(() =>
    initialState(catalog, [...ownPosts, ...myPosts.map((p) => ({ ...p, categoryId: p.categoryId ?? undefined }))], draft, barcode, produk),
  );
  const [media, setMedia] = useState<PickedMedia | null>(null);
  // ?produk= yang tidak dikenali: beri tahu, jangan diam-diam diabaikan.
  const [error, setError] = useState<string | null>(() =>
    !draft && !barcode && produk?.trim() && !findPickable(catalog, produk)
      ? `Produk ${produk.trim()} tidak bisa ditautkan. Pilih produk lain di RegarMarket.`
      : null,
  );
  // sumber: popup ke situs RegarMarket (favorit/semua); sampul: Edit sampul.
  const [panel, setPanel] = useState<null | "sumber" | "sampul">(null);
  // Dari backend, kode favorit sudah pasti bisa ditautkan dan katalognya tidak memuat semuanya.
  const favoriteCount = useMemo(
    () => (online ? favoriteCodes.length : pickableProducts(catalog).filter((p) => favoriteCodes.includes(p.code)).length),
    [online, catalog, favoriteCodes],
  );
  const [sending, setSending] = useState(false);
  /** Berkas draf yang dimuat ulang dari backend; selama belum diubah, tidak perlu dikirim lagi. */
  const savedFiles = useRef<Blob[] | null>(null);
  const [cover, setCover] = useState<CoverState>(() => ({ cover: draft?.cover ?? DEFAULT_COVER, custom: null }));
  const [showMissing, setShowMissing] = useState(false);
  const router = useRouter();
  const set = (patch: Partial<WizardState>) => {
    setError(null);
    setState((prev) => ({ ...prev, ...patch }));
  };

  // Draft yang dilanjutkan: muat ulang foto/videonya dari browser atau backend.
  useEffect(() => {
    if (!draft?.media) return;
    const kind = draft.media.kind;
    let alive = true;
    (draft.urls ? unduh(draft.urls) : getMedia(draft.id)).then((files) => {
      if (!alive || files.length === 0) return;
      if (draft.urls) savedFiles.current = files;
      setMedia((m) => m ?? { kind, files, urls: files.map((f) => URL.createObjectURL(f)) });
    });
    return () => {
      alive = false;
    };
  }, [draft?.id, draft?.media, draft?.urls]);

  // Draft dengan sampul sendiri: muat ulang gambarnya.
  const draftId = draft?.id;
  const draftCoverUrl = draft?.coverUrl;
  const draftCustomCover = draft?.cover?.kind === "custom";
  useEffect(() => {
    if (!draftId || !draftCustomCover) return;
    let alive = true;
    (draftCoverUrl ? unduh([draftCoverUrl]) : getMedia(coverKey(draftId))).then(([file]) => {
      if (!alive) return;
      setCover((c) => (c.custom ? c : file ? { ...c, custom: { file, url: URL.createObjectURL(file) } } : { ...c, cover: DEFAULT_COVER }));
    });
    return () => {
      alive = false;
    };
  }, [draftId, draftCustomCover, draftCoverUrl]);

  function replaceMedia(next: PickedMedia | null) {
    setMedia((prev) => {
      prev?.urls.forEach((u) => URL.revokeObjectURL(u));
      return next;
    });
  }

  /** Tambah foto ke pilihan yang sudah ada (tetap maks. MAX_PHOTOS, tanpa video). */
  function addPhotos(files: File[]) {
    if (files.length === 0 || media?.kind !== "carousel") return;
    const all = [...media.files, ...files];
    const r = checkFiles(all);
    if ("error" in r) return setError(r.error);
    setError(null);
    setMedia({ kind: "carousel", files: all, urls: [...media.urls, ...files.map((f) => URL.createObjectURL(f))] });
  }

  /** Hapus satu foto; bila habis, kembali ke pilih media. */
  function removePhoto(i: number) {
    if (media?.kind !== "carousel") return;
    setError(null);
    URL.revokeObjectURL(media.urls[i]);
    const files = media.files.filter((_, j) => j !== i);
    const urls = media.urls.filter((_, j) => j !== i);
    setMedia(files.length > 0 ? { kind: "carousel", files, urls } : null);
    // Sampul ikut bergeser; bila foto sampulnya yang dihapus, kembali ke foto pertama.
    setCover(({ cover: c, custom }) => ({
      custom,
      cover: c.kind !== "media" || c.index < i ? c : c.index === i ? DEFAULT_COVER : { ...c, index: c.index - 1 },
    }));
  }

  /** Pilihan baru (mengganti yang lama). true bila berhasil. */
  function pickFiles(files: File[]): boolean {
    if (files.length === 0) return false;
    const r = checkFiles(files);
    if ("error" in r) {
      setError(r.error);
      return false;
    }
    setError(null);
    replaceMedia({ kind: r.kind, files, urls: files.map((f) => URL.createObjectURL(f)) });
    // Media baru: sampul kembali ke awal. Gambar sampul sendiri hanya untuk video, jadi tetap dipakai bila videonya diganti.
    setCover(({ cover: c, custom }) => ({ custom, cover: c.kind === "custom" && r.kind === "video" ? c : DEFAULT_COVER }));
    return true;
  }

  /** Tulis testimoni: barcode packing dikenali → ke halaman ulasan pesanan di RegarMarket. */
  function readTestimoni(code: string): boolean {
    const b = readBarcode(catalog, code);
    if (!b) return false;
    router.push(regarmarketReviewUrl(b.po, b.productCode));
    return true;
  }

  async function submit(status: StoredPost["status"]) {
    if (status === "published") {
      setShowMissing(true);
      if (!media) return setError("Pilih foto atau video terlebih dahulu.");
      if (!s.productCode) return setError("Tambahkan tautan produk terlebih dahulu.");
      if (catalog.segments.length > 0 && !s.segmentId) return setError("Produk ini belum bisa ditautkan. Pilih produk lain.");
      if (!s.commission) return setError("Pilih komisi terlebih dahulu.");
    }
    // Draf boleh belum lengkap; yang sudah diisi tetap harus cocok.
    if (s.productCode && s.segmentId) {
      const r = validateBinding(catalog, s, s.productCode);
      if (!r.ok) return setError(r.reason);
    }
    if (!s.caption.trim()) return setError("Tulis caption terlebih dahulu.");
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
      productCode: s.productCode || null,
      withBasket: Boolean(s.productCode),
      po: s.po,
      barcode: s.barcode,
      // Judul tidak lagi diisi di form; draf lama tetap membawa judulnya.
      title: s.title.trim(),
      caption: s.caption.trim(),
      commission: s.commission,
      media: media ? { kind: media.kind, count: media.files.length } : (draft?.media ?? null),
      cover: cover.cover,
    };
    const coverFile = cover.cover.kind === "custom" ? cover.custom?.file : null;
    if (online) {
      setError(null);
      setSending(true);
      try {
        const id = await kirimKonten(post, draft?.id, media?.files === savedFiles.current ? undefined : media?.files, coverFile);
        return onDone(status === "draft" ? "Draft tersimpan." : "Konten terbit.", status === "draft" ? "/profil" : postPath(id));
      } catch (e) {
        return setError((e as Error).message);
      } finally {
        setSending(false);
      }
    }
    try {
      await saveMyPost(post, media?.files, coverFile);
    } catch {
      return setError("Foto/video belum berhasil disimpan. Coba berkas yang lebih kecil.");
    }
    if (status === "draft") return onDone("Draft tersimpan; belum dihitung sebagai kategori tercakup.", "/profil");
    onDone("Konten terbit.", `/#${post.id}`);
  }

  /** Prototipe: tautkan produk berikutnya (favorit dulu, lalu semua produk) tanpa ke RegarMarket. */
  function fillPrototypeProduct() {
    const pickable = pickableProducts(catalog);
    const favorites = pickable.filter((p) => favoriteCodes.includes(p.code));
    const pool = favorites.length > 0 ? favorites : pickable;
    if (pool.length === 0) return;
    const next = pool[(pool.findIndex((p) => p.code === s.productCode) + 1) % pool.length];
    const posts = [...ownPosts, ...myPosts.map((p) => ({ ...p, categoryId: p.categoryId ?? undefined }))];
    set(fromProduct(next, categoryCoverage(catalog, posts)));
    setPanel(null);
  }

  const unlinkProduk = () =>
    set({ productCode: "", segmentId: "", categoryId: "", kind: "custom", sku: null, route: "content", po: null, barcode: null, barcodeStatus: "idle", commission: null });

  // Halaman 1: tautkan produk (keluar lewat Kembali) → 2: pilih media → 3: caption. Kembali mundur satu halaman.
  const top = {
    produk: { title: "Tautkan produk", back: undefined },
    media: { title: "Unggah konten", back: () => set({ screen: "produk" }) },
    post: { title: "Caption", back: () => set({ screen: "media" }) },
  }[s.screen];

  return (
    <>
      <UnggahTopBar title={top.title} onBack={top.back} />
    <div className="flex flex-col px-4 pb-4">
      {s.screen === "produk" ? (
        <StepTautan
          product={catalog.products.find((p) => p.code === s.productCode)}
          po={s.po}
          commission={s.commission}
          onCommission={(commission) => set({ commission })}
          onOpenProduk={() => setPanel("sumber")}
          onUnlinkProduk={unlinkProduk}
          onReadTestimoni={readTestimoni}
          error={error}
          onNext={() => set({ screen: "media" })}
        />
      ) : s.screen === "media" ? (
        <MediaScreen
          media={media}
          onPickFiles={pickFiles}
          onAddPhotos={addPhotos}
          onRemovePhoto={removePhoto}
          error={error}
          onNext={() => set({ screen: "post" })}
        />
      ) : (
        <StepCerita
          catalog={catalog}
          state={s}
          set={set}
          media={media}
          cover={cover}
          onEditMedia={() => set({ screen: "media" })}
          onEditCover={() => setPanel("sampul")}
          onOpenProduk={() => set({ screen: "produk" })}
          showMissing={showMissing}
          onSubmit={submit}
          busy={busy || sending}
          error={error}
        />
      )}

      <ProductSourceSheet
        open={panel === "sumber"}
        onClose={() => setPanel(null)}
        favoriteCount={favoriteCount}
        onPrototypeFill={fillPrototypeProduct}
      />
      {panel === "sampul" && media && (
        <FullPanel title="Edit sampul" onClose={() => setPanel(null)}>
          <CoverEditor
            media={media}
            value={cover}
            onSave={(next) => {
              if (cover.custom && cover.custom.url !== next.custom?.url) URL.revokeObjectURL(cover.custom.url);
              setCover(next);
              setPanel(null);
            }}
          />
        </FullPanel>
      )}
    </div>
    </>
  );
}

function FileInput({ onPickFiles, photosOnly = false, label = "Pilih foto atau video" }: { onPickFiles: (files: File[]) => void; photosOnly?: boolean; label?: string }) {
  return (
    <input
      type="file"
      accept={photosOnly ? "image/*" : "image/*,video/*"}
      multiple
      aria-label={label}
      className="sr-only"
      onChange={(e) => {
        onPickFiles(Array.from(e.target.files ?? []));
        e.target.value = "";
      }}
    />
  );
}

type MediaScreenProps = {
  media: PickedMedia | null;
  onPickFiles: (files: File[]) => boolean;
  onAddPhotos: (files: File[]) => void;
  onRemovePhoto: (index: number) => void;
  error: string | null;
  onNext: () => void;
};

/** Halaman 2: pilih foto/video, lihat pratinjaunya, lalu Lanjut ke caption. */

/** Ruang frame: mengisi sisa tinggi & lebar panel; frame 9:16 di dalamnya sebesar mungkin (container query). */
function FrameArea({ children }: { children: ReactNode }) {
  return <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">{children}</div>;
}
const FRAME = "aspect-[9/16] w-[min(100cqw,calc(100cqh*9/16))]";

function MediaScreen({ media, onPickFiles, onAddPhotos, onRemovePhoto, error, onNext }: MediaScreenProps) {
  const [shown, setShown] = useState(0);
  const index = media && shown < media.urls.length ? shown : 0;
  // Pilihan baru selalu dimulai dari foto pertama (index 0).
  const pickNew = (files: File[]) => {
    if (onPickFiles(files)) setShown(0);
  };

  return (
    // Tepat setinggi panel (layar dikurangi bar atas 56px & jarak bawah 16px): frame mengambil sisa ruang, Lanjut di dasar.
    <div className="mx-auto flex h-[calc(100dvh-72px)] w-full max-w-2xl flex-col gap-3 pt-4">
      {media ? (
        <>
          <FrameArea>
            <div data-testid="preview" className={`relative ${FRAME} overflow-hidden rounded-2xl ${media.kind === "video" ? "bg-media-black" : "bg-checker"}`}>
              {media.kind === "video" ? (
                <video src={media.urls[0]} className="size-full object-contain" muted playsInline controls />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={media.urls[index]} alt={`Pratinjau foto ${index + 1}`} className="size-full object-contain" />
              )}
              {media.kind === "carousel" && media.urls.length > 1 && (
                <span className="absolute top-2 right-2 rounded-full bg-black/55 px-2.5 py-1 text-xs text-on-media">
                  {index + 1}/{media.urls.length}
                </span>
              )}
            </div>
          </FrameArea>
          {media.kind === "carousel" && (
            <ul aria-label="Foto terpilih" className="flex shrink-0 justify-center gap-2 pt-1.5">
              {media.urls.map((url, i) => (
                <li key={url} className="relative">
                  <button
                    type="button"
                    aria-label={`Lihat foto ${i + 1}`}
                    aria-pressed={i === index}
                    onClick={() => setShown(i)}
                    className={`block size-12 overflow-hidden rounded-lg bg-checker ring-2 ${i === index ? "ring-regar-orange" : "ring-transparent"}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="size-full object-cover" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus foto ${i + 1}`}
                    onClick={() => {
                      onRemovePhoto(i);
                      // Tetap menyorot foto yang sama (atau tetangganya) setelah satu foto dihapus.
                      setShown((s) => (s > i ? s - 1 : Math.min(s, media.urls.length - 2)));
                    }}
                    className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full bg-ink text-on-media ring-2 ring-canvas"
                  >
                    <XClose size={12} strokeWidth={3} aria-hidden />
                  </button>
                </li>
              ))}
              {media.urls.length < MAX_PHOTOS && (
                <li>
                  <label className="flex size-12 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-ink-muted/40 text-ink-muted active:bg-surface-chip">
                    <FileInput onPickFiles={onAddPhotos} photosOnly label="Tambah foto" />
                    <Plus size={16} aria-hidden />
                    <span className="text-[10px] leading-none">
                      {media.urls.length}/{MAX_PHOTOS}
                    </span>
                  </label>
                </li>
              )}
            </ul>
          )}
        </>
      ) : (
        <FrameArea>
          <label className={`${FRAME} flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-ink-muted/40 px-4 text-center text-ink-muted active:bg-surface-chip`}>
            <FileInput onPickFiles={pickNew} />
            <span className="flex size-16 items-center justify-center rounded-full bg-regar-orange text-on-media">
              <ImagePlus size={28} aria-hidden />
            </span>
            <span className="text-base font-semibold text-ink">Pilih foto atau video</span>
            <span className="text-xs">{MEDIA_HINT} · maks. 100 MB per berkas</span>
          </label>
        </FrameArea>
      )}
      {error && (
        <p role="alert" className="shrink-0 text-sm text-like-red">
          {error}
        </p>
      )}
      {/* Bar bawah menempel di dasar layar (melebar ke tepi panel): Ganti media (ikon) + Lanjut. */}
      <div className="-mx-4 -mb-4 flex shrink-0 gap-3 border-t border-hairline bg-canvas px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
        {media && (
          <label
            title="Ganti media"
            className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-md border border-hairline text-ink active:bg-surface-chip has-focus-visible:ring-2 has-focus-visible:ring-regar-orange"
          >
            <FileInput onPickFiles={pickNew} label="Ganti media" />
            <RefreshCw01 size={20} aria-hidden />
          </label>
        )}
        <button
          type="button"
          disabled={!media}
          onClick={onNext}
          className="min-h-12 flex-1 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
        >
          Lanjut
        </button>
      </div>
    </div>
  );
}
