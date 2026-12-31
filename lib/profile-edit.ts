"use client";

import { useSyncExternalStore } from "react";

// Perubahan profil dari halaman Edit profil (prototipe: disimpan di perangkat ini, menimpa data akun demo).

export type ProfileEdit = {
  username: string;
  displayName: string;
  bio: string;
  /** Foto profil sebagai data URL (sudah diperkecil); null = pakai inisial. */
  photo: string | null;
};

const KEY = "rf_profil";
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: ProfileEdit | null } = { raw: null, value: null };

function read(): ProfileEdit | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return null;
  }
  // Snapshot harus stabil antar panggilan agar useSyncExternalStore tidak render berulang.
  if (raw === cached.raw) return cached.value;
  let value: ProfileEdit | null = null;
  try {
    value = raw ? (JSON.parse(raw) as ProfileEdit) : null;
  } catch {
    value = null;
  }
  cached = { raw, value };
  return value;
}

export function saveProfileEdit(edit: ProfileEdit) {
  localStorage.setItem(KEY, JSON.stringify(edit));
  listeners.forEach((l) => l());
}

export function clearProfileEdit() {
  localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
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

/** Perubahan profil tersimpan, atau null (pakai data akun). Saat render server selalu null. */
export function useProfileEdit(): ProfileEdit | null {
  return useSyncExternalStore(subscribe, read, () => null);
}

/** Perkecil gambar jadi persegi `size`px (potong tengah) supaya muat di localStorage. */
export async function resizePhoto(file: Blob, size = 320): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia");
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}
