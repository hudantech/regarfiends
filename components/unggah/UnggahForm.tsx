"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Search, ShoppingCart, X } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import ProductThumb from "@/components/ui/ProductThumb";
import { formatRupiah } from "@/lib/format";
import type { Product } from "@/lib/types";

const MAX_CAPTION = 2200;
const MAX_PHOTOS = 10;

type Picked = { kind: "video" | "photo"; urls: string[] };

function validate(files: File[]): { picked?: Picked; error?: string } {
  if (files.length === 0) return {};
  if (files.some((f) => !f.type.startsWith("video/") && !f.type.startsWith("image/"))) {
    return { error: "Hanya video atau foto yang bisa diunggah." };
  }
  const videos = files.filter((f) => f.type.startsWith("video/"));
  if (videos.length > 0 && (videos.length > 1 || files.length > 1)) {
    return { error: "Pilih satu video, atau hingga 10 foto." };
  }
  if (files.length > MAX_PHOTOS) return { error: `Maksimal ${MAX_PHOTOS} foto.` };
  return { picked: { kind: videos.length ? "video" : "photo", urls: files.map((f) => URL.createObjectURL(f)) } };
}

export default function UnggahForm({ products }: { products: Product[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [posted, setPosted] = useState(false);

  // URL preview dicabut hanya saat diganti atau form direset. Bukan di cleanup effect,
  // karena Next 16 menyembunyikan route (bukan unmount) dan preview harus tetap hidup.
  function replacePicked(next: Picked | null) {
    setPicked((prev) => {
      prev?.urls.forEach((u) => URL.revokeObjectURL(u));
      return next;
    });
  }

  useEffect(() => {
    if (!posted) return;
    const t = setTimeout(() => {
      replacePicked(null);
      setCaption("");
      setSelected([]);
      setError(null);
      setPosted(false);
      router.push("/");
    }, 1500);
    return () => clearTimeout(t);
  }, [posted, router]);

  function onFiles(list: FileList | null) {
    const { picked: next, error: err } = validate(Array.from(list ?? []));
    setError(err ?? null);
    if (next) replacePicked(next);
    else if (err) replacePicked(null);
  }

  const toggle = (code: string) =>
    setSelected((s) => (s.includes(code) ? s.filter((c) => c !== code) : [...s, code]));
  const q = query.trim().toLowerCase();
  const shown = products.filter((p) => !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q));
  const chosen = products.filter((p) => selected.includes(p.code));

  return (
    <div className="flex flex-col gap-4 px-4 pb-6">
      <label className="relative flex aspect-[3/4] max-h-80 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-hairline bg-canvas text-ink-muted">
        <input
          type="file"
          accept="video/*,image/*"
          multiple
          aria-label="Pilih video atau foto"
          className="sr-only"
          onChange={(e) => onFiles(e.target.files)}
        />
        {picked ? (
          <div data-testid="preview" className="absolute inset-0 bg-media-black">
            {picked.kind === "video" ? (
              <video src={picked.urls[0]} className="size-full object-cover" muted playsInline autoPlay loop />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={picked.urls[0]} alt="Pratinjau foto pertama" className="size-full object-contain" />
            )}
            {picked.kind === "photo" && picked.urls.length > 1 && (
              <span className="absolute top-2 right-2 rounded-full bg-black/50 px-2.5 py-1 text-xs text-on-media">
                {picked.urls.length} foto
              </span>
            )}
          </div>
        ) : (
          <>
            <ImagePlus size={40} aria-hidden />
            <span className="text-sm font-medium text-ink">Pilih video atau foto</span>
            <span className="text-xs">1 video, atau hingga 10 foto</span>
          </>
        )}
      </label>
      {error && (
        <p role="alert" className="-mt-2 text-sm text-like-red">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="caption" className="text-sm font-medium text-ink">
          Caption
        </label>
        <div className="relative">
          <textarea
            id="caption"
            rows={3}
            maxLength={MAX_CAPTION}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Ceritakan kontenmu… #regarfriends"
            className="w-full resize-none rounded-xl border border-hairline bg-canvas p-3 pb-6 text-sm text-ink outline-none placeholder:text-ink-muted focus:border-regar-orange"
          />
          <span className="absolute right-3 bottom-2 text-xs text-ink-muted">
            {caption.length}/{MAX_CAPTION}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex min-h-11 items-center gap-2 rounded-xl border border-hairline px-3 text-sm font-medium text-ink"
        >
          <ShoppingCart size={20} className="text-regar-orange" aria-hidden />
          Sertakan keranjang
          {chosen.length > 0 && <span className="ml-auto text-xs text-ink-muted">{chosen.length} produk</span>}
        </button>
        {chosen.map((p) => (
          <div key={p.code} className="flex items-center gap-3">
            <ProductThumb product={p} size={48} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm text-ink">{p.name}</span>
              <span className="text-sm font-bold text-ink">{formatRupiah(p.price)}</span>
            </div>
            <button
              type="button"
              onClick={() => toggle(p.code)}
              aria-label={`Hapus ${p.name} dari keranjang`}
              className="flex size-11 items-center justify-center text-ink-muted"
            >
              <X size={20} aria-hidden />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={!picked || posted}
        onClick={() => setPosted(true)}
        className="min-h-12 rounded-full bg-regar-orange text-base font-semibold text-on-media transition-transform active:scale-[.98] active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
      >
        Posting
      </button>

      {posted && (
        <p role="status" className="fixed inset-x-0 top-4 z-50 mx-auto w-fit rounded-full bg-ink px-4 py-2 text-sm text-on-media">
          Prototype: konten tidak disimpan
        </p>
      )}

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Sertakan keranjang">
        <label className="mb-3 flex h-11 items-center gap-2 rounded-xl border border-hairline px-3 focus-within:border-regar-orange">
          <Search size={20} className="text-ink-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama atau kode produk"
            aria-label="Cari produk"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-muted"
          />
        </label>
        <ul className="flex flex-col gap-2">
          {shown.map((p) => (
            <li key={p.code}>
              <label className="flex min-h-11 items-center gap-3">
                <ProductThumb product={p} size={48} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-sm text-ink">{p.name}</span>
                  <span className="text-xs text-ink-muted">
                    {formatRupiah(p.price)} · {p.code}
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={selected.includes(p.code)}
                  onChange={() => toggle(p.code)}
                  aria-label={p.name}
                  className="size-5 accent-regar-orange"
                />
              </label>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => setSheetOpen(false)}
          className="mt-4 min-h-11 w-full rounded-full bg-regar-orange text-sm font-semibold text-on-media active:bg-regar-orange-pressed"
        >
          Selesai
        </button>
      </BottomSheet>
    </div>
  );
}
