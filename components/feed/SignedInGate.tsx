"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Promise status login dari server; default "belum masuk" untuk pemakai tanpa sesi (mis. test). */
export const GUEST: Promise<boolean> = Promise.resolve(false);

/** Status login dari promise server: null selama belum diketahui. */
export function useSignedIn(signedIn: Promise<boolean> = GUEST): boolean | null {
  const [state, setState] = useState<{ from: Promise<boolean>; value: boolean } | null>(null);

  useEffect(() => {
    let alive = true;
    signedIn.then((value) => alive && setState({ from: signedIn, value }));
    return () => {
      alive = false;
    };
  }, [signedIn]);

  // Hasil dari promise lama diabaikan sampai promise baru selesai.
  return state && state.from === signedIn ? state.value : null;
}

/**
 * Hanya untuk tamu (belum masuk). Status login di-stream dari server sebagai promise;
 * selama belum diketahui, isinya tidak dirender (tanpa menahan feed).
 */
export function GuestOnly({ signedIn = GUEST, children }: { signedIn?: Promise<boolean>; children: ReactNode }) {
  return useSignedIn(signedIn) === false ? children : null;
}
