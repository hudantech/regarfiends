"use client";

import { useSyncExternalStore } from "react";
import { hapusKomentar, tulisKomentar } from "@/lib/feed-actions";
import { formatSelang } from "@/lib/format";
import type { CommentItem, KomentarApi, KomentarPage } from "@/lib/types";

// Komentar dari backend, dibagi antara rail aksi, bar komentar, dan sheet-nya. Komentar dummy ada di lib/comments.ts.

/** Komentar siap tampil. `mine` = milik pengguna saat ini, bisa dihapus. */
export type Komentar = Omit<CommentItem, "replies"> & { mine?: boolean; liked?: boolean; /** Jumlah balasan di server; `replies` berisi yang sudah dimuat. */ replyCount?: number; replies: Komentar[] };

type Utas = {
  items: Komentar[];
  cursor: string | null;
  /** Jumlah komentar terbaru dari server, termasuk balasan. */
  total?: number;
  /** Sudah pernah berhasil dimuat? Sebelum itu daftarnya belum boleh disebut kosong. */
  siap: boolean;
  /** Komentar yang baru dikirim pengguna. */
  terbaru?: string;
};

const KOSONG: Utas = { items: [], cursor: null, siap: false };
const utas = new Map<string, Utas>();
const sedangMuat = new Set<string>();
/** Naik setiap menulis, menghapus, atau ganti akun: jawaban yang diminta sebelumnya sudah basi. */
let versi = 0;
const listeners = new Set<() => void>();

const ambil = (postId: string) => utas.get(postId) ?? KOSONG;
function ubah(postId: string, isi: Partial<Utas>) {
  utas.set(postId, { ...ambil(postId), ...isi });
  listeners.forEach((l) => l());
}

export function resetUtas() {
  versi++;
  utas.clear();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useUtas(postId: string): Utas {
  return useSyncExternalStore(
    subscribe,
    () => ambil(postId),
    () => KOSONG,
  );
}

const toKomentar = (c: KomentarApi): Komentar => ({
  id: c.id,
  author: { username: c.username, displayName: c.displayName, avatar: c.avatar, verified: c.verified },
  text: c.body,
  time: formatSelang(c.createdAt),
  likes: c.likes,
  liked: c.liked,
  mine: c.own,
  replyCount: c.replies,
  replies: [],
});

const gabung = (lama: Komentar[], baru: Komentar[]) => {
  const ada = new Set(lama.map((c) => c.id));
  return [...lama, ...baru.filter((c) => !ada.has(c.id))];
};

async function halaman(param: Record<string, string>, cursor: string | null): Promise<KomentarPage> {
  const res = await fetch(`/api/komentar?${new URLSearchParams({ ...param, ...(cursor ? { cursor } : {}) })}`);
  if (!res.ok) throw new Error("Komentar gagal dimuat");
  return res.json();
}

/** Muat dari awal, atau halaman berikutnya bila `lanjut`. Gagal: isi yang ada dibiarkan, dicoba lagi saat sheet dibuka ulang. */
export async function muatKomentar(postId: string, lanjut = false): Promise<void> {
  const { cursor } = ambil(postId);
  if (sedangMuat.has(postId) || (lanjut && !cursor)) return;
  sedangMuat.add(postId);
  const awal = versi;
  let basi = false;
  try {
    const page = await halaman({ konten: postId }, lanjut ? cursor : null);
    basi = awal !== versi;
    const items = page.items.map(toKomentar);
    if (!basi) ubah(postId, { items: lanjut ? gabung(ambil(postId).items, items) : items, cursor: page.nextCursor, total: page.total, siap: true });
  } catch (error) {
    console.error(error);
  } finally {
    sedangMuat.delete(postId);
  }
  if (basi) await muatKomentar(postId, lanjut);
}

const ubahSatu = (postId: string, id: string, fn: (c: Komentar) => Komentar) => ubah(postId, { items: ambil(postId).items.map((c) => (c.id === id ? fn(c) : c)) });

/** Semua balasan sebuah komentar. */
export async function muatBalasan(postId: string, id: string): Promise<void> {
  const kunci = `balasan:${id}`;
  if (sedangMuat.has(kunci)) return;
  sedangMuat.add(kunci);
  try {
    let replies: Komentar[];
    let awal: number;
    // Ada yang dikirim atau dihapus selama memuat: ambil lagi, supaya yang dihapus tidak muncul kembali.
    do {
      awal = versi;
      replies = [];
      let cursor: string | null = null;
      do {
        const page = await halaman({ balasan: id }, cursor);
        replies = gabung(replies, page.items.map(toKomentar));
        cursor = page.nextCursor;
      } while (cursor);
    } while (awal !== versi);
    ubahSatu(postId, id, (c) => ({ ...c, replies, replyCount: replies.length }));
  } catch (error) {
    console.error(error);
  } finally {
    sedangMuat.delete(kunci);
  }
}

/** "masuk" = sesinya sudah berakhir, perlu masuk lagi. */
export type HasilKomentar = "ok" | "gagal" | "masuk";
const alasan = (hasil: { status?: number } | null): HasilKomentar => (hasil?.status === 401 ? "masuk" : "gagal");

/** Kirim komentar atau balasan. Bila tidak "ok", tulisannya jangan dibuang. */
export async function kirimKomentar(postId: string, text: string, replyTo?: string): Promise<HasilKomentar> {
  const hasil = await tulisKomentar(postId, text, replyTo).catch(() => null);
  if (!hasil?.ok) return alasan(hasil);
  versi++;
  const { komentar } = hasil;
  const baru = toKomentar(komentar);
  const { items } = ambil(postId);
  ubah(postId, {
    items: komentar.parentId ? items.map((c) => (c.id === komentar.parentId ? { ...c, replies: [...c.replies, baru], replyCount: (c.replyCount ?? 0) + 1 } : c)) : [baru, ...items],
    total: komentar.total,
    terbaru: baru.id,
  });
  return "ok";
}

/** Hapus komentar sendiri beserta balasannya. Gagal: komentarnya tetap tampil. */
export async function buangKomentar(postId: string, id: string): Promise<HasilKomentar> {
  const hasil = await hapusKomentar(id).catch(() => null);
  if (!hasil?.ok) return alasan(hasil);
  versi++;
  ubah(postId, {
    items: ambil(postId)
      .items.filter((c) => c.id !== id)
      .map((c) => (c.replies.some((r) => r.id === id) ? { ...c, replies: c.replies.filter((r) => r.id !== id), replyCount: (c.replyCount ?? 1) - 1 } : c)),
    total: hasil.total,
  });
  return "ok";
}
