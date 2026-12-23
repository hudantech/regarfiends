"use client";

import { useEffect, useMemo, useState } from "react";
import { History, ImagePlus, LayoutTemplate, ScanBarcode, Trash2 } from "lucide-react";
import HubungkanRegarmarketSheet from "@/components/akun/HubungkanRegarmarketSheet";
import BottomSheet from "@/components/ui/BottomSheet";
import { KOMISI_DEFAULT } from "@/lib/komisi";
import { getMedia } from "@/lib/my-posts/media";
import { saveMyPost, useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import { categoryCoverage, readBarcode, validateBinding, type Barcode, type Catalog, type CoveragePost } from "@/lib/unggah/rules";
import type { KeranjangKind } from "@/lib/types";
import FullPanel from "./FullPanel";
import ScanBarcodeForm from "./ScanBarcodeForm";
import StepCerita from "./StepCerita";
import StepProduk from "./StepProduk";
import StepSegmen from "./StepSegmen";

export type PickedMedia = { kind: "video" | "carousel"; files: Blob[]; urls: string[] };

export type WizardState = {
  /** media: pilih foto/video dulu; post: layar Posting. */
  screen: "media" | "post";
  route: "content" | "testimonial";
  segmentId: string;
  categoryId: string;
  kind: KeranjangKind;
  productCode: string;
  sku: string | null;
  po: string | null;
  barcode: string | null;
  barcodeStatus: "idle" | "ok" | "fail";
  /** Penghasilan per pesanan yang dipilih kreator. */
  komisi: number;
  /** Satu kolom caption; baris pertama disimpan sebagai judul konten. */
  caption: string;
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
    screen: "media",
    route: "content",
    segmentId: "",
    categoryId: "",
    kind: "custom",
    productCode: "",
    sku: null,
    po: null,
    barcode: null,
    barcodeStatus: "idle",
    komisi: KOMISI_DEFAULT,
    caption: "",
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
      komisi: draft.komisi ?? KOMISI_DEFAULT,
      caption: [draft.title, draft.caption].filter(Boolean).join("\n"),
    };
  }
  const read = barcode ? readBarcode(catalog, barcode) : null;
  if (read) return { ...base, ...fromBarcode(read), screen: "post" };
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
  /** Akun Regarmarket sudah terhubung; tanpa ini keranjang kuning belum bisa disematkan. */
  regarmarketConnected: boolean;
  busy: boolean;
  onDone: (message: string, href: string) => void;
};

export default function UnggahWizard({ catalog, ownPosts, draft, barcode, regarmarketConnected, busy, onDone }: Props) {
  const [s, setState] = useState(() => initialState(catalog, draft, barcode));
  const [media, setMedia] = useState<PickedMedia | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [panel, setPanel] = useState<null | "sumber" | "produk" | "pernah" | "scan" | "segmen">(null);
  /** Yang dilanjutkan setelah akun Regarmarket terhubung; null = sheet tertutup. */
  const [connectFor, setConnectFor] = useState<null | "sumber" | "terbit">(null);

  const [showMissing, setShowMissing] = useState(false);
  const myPosts = useMyPosts();
  const set = (patch: Partial<WizardState>) => {
    setError(null);
    setState((prev) => ({ ...prev, ...patch }));
  };

  const coverage = useMemo(
    () => categoryCoverage(catalog, [...ownPosts, ...myPosts.map((p) => ({ ...p, categoryId: p.categoryId ?? undefined }))]),
    [catalog, ownPosts, myPosts],
  );

  /** Produk yang pernah disematkan di konten sendiri (server + browser ini), terbaru dulu, tanpa duplikat. */
  const pinnedCodes = useMemo(
    () => [...new Set([...myPosts, ...ownPosts].flatMap((p) => (p.withBasket && p.productCode ? [p.productCode] : [])))],
    [ownPosts, myPosts],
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
    set({ screen: "post" });
  }

  /** Barcode packing: produk, segmen, dan PO terisi sekaligus. */
  function readCode(code: string): boolean {
    const b = readBarcode(catalog, code);
    if (!b) return false;
    set({ ...fromBarcode(b), screen: "post" });
    setPanel(null);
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
    setPanel(null);
  }

  /** Konten boleh terbit tanpa keranjang kuning. */
  function removeProduct() {
    set({ productCode: "", segmentId: "", categoryId: "", kind: "custom", sku: null, route: "content", po: null, barcode: null, barcodeStatus: "idle", komisi: KOMISI_DEFAULT });
    setPanel(null);
  }

  function afterConnect() {
    const next = connectFor;
    setConnectFor(null);
    if (next === "sumber") setPanel("sumber");
    if (next === "terbit") void submit("published", true);
  }

  async function submit(status: StoredPost["status"], isConnected = regarmarketConnected) {
    if (status === "published") {
      setShowMissing(true);
      if (!media) return setError("Pilih foto atau video terlebih dahulu.");
      if (s.productCode && !s.segmentId) return setError("Pilih segmen untuk kontenmu.");
    }
    // Draf boleh belum lengkap; yang sudah diisi tetap harus cocok.
    if (s.productCode && s.segmentId) {
      const r = validateBinding(catalog, s, s.productCode);
      if (!r.ok) return setError(r.reason);
    }
    if (!s.caption.trim()) return setError("Tulis caption terlebih dahulu.");
    // Produk bisa sudah terisi dari barcode packing atau draft, jadi dicek lagi saat terbit.
    if (status === "published" && s.productCode && !isConnected) return setConnectFor("terbit");
    const [first = "", ...rest] = s.caption.trim().split("\n");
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
      komisi: s.productCode ? s.komisi : null,
      po: s.po,
      barcode: s.barcode,
      title: first.trim().slice(0, 80),
      caption: rest.join("\n").trim(),
      media: media ? { kind: media.kind, count: media.files.length } : (draft?.media ?? null),
    };
    try {
      await saveMyPost(post, media?.files);
    } catch {
      return setError("Foto/video belum berhasil disimpan. Coba berkas yang lebih kecil.");
    }
    if (status === "draft") return onDone("Draft tersimpan; belum dihitung sebagai kategori tercakup.", "/profil");
    onDone("Konten terbit.", `/#${post.id}`);
  }

  return (
    <div className="flex flex-col px-4 pb-4">
      {s.screen === "media" ? (
        <MediaScreen onPickFiles={pickFiles} error={error} />
      ) : (
        <StepCerita
          catalog={catalog}
          state={s}
          set={set}
          media={media}
          onPickFiles={pickFiles}
          onOpenProduk={() => (regarmarketConnected ? setPanel("sumber") : setConnectFor("sumber"))}
          onOpenSegmen={() => setPanel("segmen")}
          showMissing={showMissing}
          onSubmit={submit}
          busy={busy}
          error={error}
        />
      )}

      {/* Sumber produk, sejajar seperti "Tambah dari" di TikTok. */}
      <BottomSheet open={panel === "sumber"} onClose={() => setPanel(null)} title="Tambah dari">
        <ul className="-mx-4 flex flex-col">
          {[
            { label: "Template desain", Icon: LayoutTemplate, to: "produk" as const },
            { label: "Pernah saya sematkan", Icon: History, to: "pernah" as const },
            { label: "Scan barcode", Icon: ScanBarcode, to: "scan" as const },
          ].map(({ label, Icon, to }) => (
            <li key={to} className="border-b border-hairline last:border-b-0">
              <button
                type="button"
                onClick={() => setPanel(to)}
                className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-base font-semibold text-ink active:bg-surface-chip"
              >
                <Icon size={22} aria-hidden />
                {label}
              </button>
            </li>
          ))}
          {s.productCode && (
            <li className="border-t border-hairline">
              <button
                type="button"
                onClick={removeProduct}
                className="flex min-h-14 w-full items-center gap-3 px-4 text-left text-base font-semibold text-like-red active:bg-surface-chip"
              >
                <Trash2 size={22} aria-hidden />
                Hapus tautan
              </button>
            </li>
          )}
        </ul>
      </BottomSheet>
      <HubungkanRegarmarketSheet open={connectFor !== null} onClose={() => setConnectFor(null)} onConnected={afterConnect} />
      <BottomSheet open={panel === "scan"} onClose={() => setPanel(null)} title="Pindai barcode packing">
        <ScanBarcodeForm onReadCode={readCode} />
      </BottomSheet>

      {panel === "produk" && (
        <FullPanel title="Keranjang belanja" onClose={() => setPanel(null)}>
          <StepProduk catalog={catalog} productCode={s.productCode} onPick={pickProduct} />
        </FullPanel>
      )}
      {panel === "pernah" && (
        <FullPanel title="Pernah saya sematkan" onClose={() => setPanel(null)}>
          <StepProduk catalog={catalog} productCode={s.productCode} onPick={pickProduct} only={pinnedCodes} />
        </FullPanel>
      )}
      {panel === "segmen" && (
        <FullPanel title="Pilih segmen" onClose={() => setPanel(null)}>
          <StepSegmen
            catalog={catalog}
            coverage={coverage}
            productCode={s.productCode}
            segmentId={s.segmentId}
            onChoose={(segmentId) => {
              set({ segmentId });
              setPanel(null);
            }}
          />
        </FullPanel>
      )}
    </div>
  );
}

/** Layar awal: pilih foto/video dulu, seperti memulai posting biasa. */
function MediaScreen({ onPickFiles, error }: { onPickFiles: (files: File[]) => void; error: string | null }) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3 pt-4">
      <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-hairline text-ink-muted active:bg-surface-chip">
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
        <span className="flex size-16 items-center justify-center rounded-full bg-regar-orange text-on-media">
          <ImagePlus size={28} aria-hidden />
        </span>
        <span className="text-base font-semibold text-ink">Unggah konten</span>
        <span className="text-sm">Pilih foto atau video</span>
        <span className="text-xs">1 video atau hingga 10 foto · maks. 100 MB per berkas</span>
      </label>
      {error && (
        <p role="alert" className="text-sm text-like-red">
          {error}
        </p>
      )}
    </div>
  );
}
