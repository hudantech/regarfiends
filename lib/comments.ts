"use client";

import { useMemo, useSyncExternalStore } from "react";

// Komentar yang ditulis pengguna (prototipe: disimpan di perangkat ini). Penulisnya selalu akun yang sedang masuk.

export type MyComment = {
  id: string;
  postId: string;
  /** Diisi bila ini balasan; selalu menunjuk komentar tingkat atas. */
  parentId?: string;
  text: string;
  /** Waktu tulis (ms). */
  at: number;
};

export const COMMENT_MAX = 300;

const KEY = "rf_komentar";
const EMPTY: MyComment[] = [];
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: MyComment[] } = { raw: null, value: EMPTY };

function read(): MyComment[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cached.raw) return cached.value;
  let value = EMPTY;
  try {
    value = raw ? (JSON.parse(raw) as MyComment[]) : EMPTY;
  } catch {
    value = EMPTY;
  }
  cached = { raw, value };
  return value;
}

function write(list: MyComment[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
  listeners.forEach((l) => l());
}

export function addComment(postId: string, text: string, parentId?: string): MyComment {
  const comment: MyComment = { id: `k-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, postId, text: text.trim().slice(0, COMMENT_MAX), at: Date.now() };
  if (parentId) comment.parentId = parentId;
  write([...read(), comment]);
  return comment;
}

/** Hapus komentar beserta balasannya. */
export function deleteComment(id: string) {
  write(read().filter((c) => c.id !== id && c.parentId !== id));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Komentar pengguna untuk satu konten, urut waktu tulis. Saat render server selalu kosong. */
export function useMyComments(postId: string): MyComment[] {
  const all = useSyncExternalStore(subscribe, read, () => EMPTY);
  return useMemo(() => all.filter((c) => c.postId === postId), [all, postId]);
}

/** "Baru saja", "5 mnt", "2 jam", "3 hari" — sama dengan format waktu di data contoh. */
export function relativeTime(at: number, now: number): string {
  const min = Math.floor((now - at) / 60000);
  if (min < 1) return "Baru saja";
  if (min < 60) return `${min} mnt`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} jam`;
  return `${Math.floor(hour / 24)} hari`;
}
