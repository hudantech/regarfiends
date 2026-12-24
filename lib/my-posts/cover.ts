// Sampul konten (rasio 3:4, seperti grid Profil). Disimpan sebagai pengaturan, bukan gambar jadi:
// foto ke-berapa / detik video / gambar sendiri, plus posisi potongan (object-position, persen).

/** `fit` (gambar saja): true/kosong = utuh di dalam 3:4 (Pas), false = memenuhi 3:4 dan bisa digeser (Penuh). Video selalu Penuh. */
export type Cover =
  | { kind: "media"; /** Foto ke-(index+1) pada carousel. */ index: number; /** Detik frame video. */ time: number; x: number; y: number; fit?: boolean }
  | { kind: "custom"; x: number; y: number; fit?: boolean };

export const DEFAULT_COVER: Cover = { kind: "media", index: 0, time: 0, x: 50, y: 50 };

/** Kunci penyimpanan gambar sampul sendiri (di samping media konten). */
export const coverKey = (postId: string) => `${postId}:cover`;

export const coverPosition = (c: { x: number; y: number }) => `${c.x}% ${c.y}%`;

export type CoverSource = { src: string; video: boolean; time: number };

/** Gambar ditampilkan utuh (Pas)? Video selalu memenuhi bingkai. */
export const coverFits = (cover: Cover, source: CoverSource | null) => Boolean(source && !source.video && cover.fit !== false);

/** Apa yang ditampilkan sebagai sampul; null bila medianya belum ada. Konten foto selalu bersampul salah satu fotonya. */
export function coverSource(cover: Cover, mediaKind: "video" | "carousel" | null, urls: string[], customUrl: string | null): CoverSource | null {
  if (cover.kind === "custom" && customUrl && mediaKind !== "carousel") return { src: customUrl, video: false, time: 0 };
  if (!mediaKind || urls.length === 0) return null;
  if (mediaKind === "video") return { src: urls[0], video: true, time: cover.kind === "media" ? cover.time : 0 };
  const index = cover.kind === "media" ? Math.min(cover.index, urls.length - 1) : 0;
  return { src: urls[index], video: false, time: 0 };
}

type Size = { w: number; h: number };

/** Kelebihan ukuran (px) gambar object-cover terhadap bingkainya: hanya sumbu ini yang bisa digeser. */
export function coverOverflow(natural: Size, frame: Size): { x: number; y: number } {
  if (!natural.w || !natural.h) return { x: 0, y: 0 };
  const scale = Math.max(frame.w / natural.w, frame.h / natural.h);
  return { x: Math.max(0, natural.w * scale - frame.w), y: Math.max(0, natural.h * scale - frame.h) };
}

/** Posisi baru setelah diseret sejauh `deltaPx`: seret ke kanan = gambar ikut ke kanan (persen turun). */
export function shiftPosition(pos: number, deltaPx: number, overflowPx: number): number {
  if (overflowPx <= 0) return pos;
  return Math.round(Math.min(100, Math.max(0, pos - (deltaPx / overflowPx) * 100)) * 10) / 10;
}
