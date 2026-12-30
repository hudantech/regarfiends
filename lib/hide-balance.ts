"use client";

import { useSyncExternalStore } from "react";

// Saldo tersembunyi secara default; pilihan "tampilkan" diingat di perangkat ini (localStorage).
const KEY = "rf_tampilkan_saldo";
const listeners = new Set<() => void>();
/** Nilai terakhir yang diset di tab ini; null = baca ulang dari localStorage. */
let memory: boolean | null = null;

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== "1";
  } catch {
    return true;
  }
}

export function setBalanceHidden(hidden: boolean) {
  try {
    if (hidden) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "1");
  } catch {
    // Penyimpanan tidak tersedia: pilihan berlaku sampai halaman dimuat ulang saja.
  }
  memory = hidden;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      memory = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** true bila nominal saldo disembunyikan (default). Saat render server: tersembunyi, jadi nominal tidak pernah berkedip. */
export function useBalanceHidden(): boolean {
  return useSyncExternalStore(subscribe, () => memory ?? read(), () => true);
}
