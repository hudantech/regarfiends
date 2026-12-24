"use client";

import { useSyncExternalStore } from "react";
import type { KeranjangKind } from "@/lib/types";
import { coverKey, type Cover } from "./cover";
import { deleteMedia, putMedia } from "./media";
import { forgetMediaUrls } from "./media-urls";

// Konten milik pengguna (terbit & draft) di browser ini. Metadata di localStorage, berkas di IndexedDB.

export type StoredPost = {
  id: string;
  status: "published" | "draft";
  createdAt: number;
  route: "content" | "testimonial";
  segmentId: string;
  categoryId: string | null;
  kind: KeranjangKind;
  sku: string | null;
  productCode: string | null;
  withBasket: boolean;
  po: string | null;
  barcode: string | null;
  title: string;
  caption: string;
  media: { kind: "video" | "carousel"; count: number } | null;
  /** Komisi per pesanan yang dipilih kreator (Rp1.000–Rp10.000). Konten lama: tidak ada. */
  commission?: number | null;
  /** Sampul (grid Profil & draf). Tanpa ini: foto pertama / awal video, potongan di tengah. */
  cover?: Cover;
  /** Draf dari backend: alamat media dan gambar sampulnya. Tanpa ini, berkasnya ada di browser. */
  urls?: string[];
  coverUrl?: string;
};

const KEY = "regarfriends:posts";
const EMPTY: StoredPost[] = [];
const listeners = new Set<() => void>();
let cache: StoredPost[] | null = null;

function read(): StoredPost[] {
  if (typeof localStorage === "undefined") return EMPTY;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function getMyPosts(): StoredPost[] {
  cache ??= read();
  return cache;
}

export function subscribeMyPosts(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function write(next: StoredPost[]) {
  localStorage.setItem(KEY, JSON.stringify(next)); // melempar jika storage penuh
  cache = next;
  listeners.forEach((l) => l());
}

/**
 * Simpan atau perbarui konten. `files` kosong/undefined = pertahankan media yang sudah tersimpan.
 * `coverFile`: gambar sampul sendiri (bila sampulnya "custom"); sampul lain menghapus gambar lama.
 */
export async function saveMyPost(post: StoredPost, files?: Blob[], coverFile?: Blob | null): Promise<void> {
  if (files?.length) {
    await putMedia(post.id, files);
    forgetMediaUrls(post.id);
  }
  if (post.cover?.kind === "custom" && coverFile) {
    await putMedia(coverKey(post.id), [coverFile]);
    forgetMediaUrls(coverKey(post.id));
  } else if (post.cover?.kind !== "custom") {
    await deleteMedia(coverKey(post.id));
    forgetMediaUrls(coverKey(post.id));
  }
  const rest = getMyPosts().filter((p) => p.id !== post.id);
  write([post, ...rest].sort((a, b) => b.createdAt - a.createdAt));
}

export async function deleteMyPost(id: string): Promise<void> {
  await deleteMedia(id);
  forgetMediaUrls(id);
  await deleteMedia(coverKey(id));
  forgetMediaUrls(coverKey(id));
  write(getMyPosts().filter((p) => p.id !== id));
}

export function useMyPosts(): StoredPost[] {
  return useSyncExternalStore(subscribeMyPosts, getMyPosts, () => EMPTY);
}
