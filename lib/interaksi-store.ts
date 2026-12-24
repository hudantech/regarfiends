"use client";

import { useSyncExternalStore } from "react";

// Pilihan suka/simpan/ikuti yang baru ditekan, dibagi ke semua konten di layar:
// mengikuti kreator dari satu konten langsung terlihat di konten lainnya.
// Kuncinya "suka:<id>", "simpan:<id>", atau "ikuti:<username>".

const pilihan = new Map<string, boolean>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setPilihan(kunci: string, aktif: boolean) {
  pilihan.set(kunci, aktif);
  listeners.forEach((l) => l());
}

/** undefined = belum ditekan; pakai keadaan dari server. */
export function usePilihan(kunci: string): boolean | undefined {
  return useSyncExternalStore(
    subscribe,
    () => pilihan.get(kunci),
    () => undefined,
  );
}

export function resetPilihan() {
  pilihan.clear();
  listeners.forEach((l) => l());
}
