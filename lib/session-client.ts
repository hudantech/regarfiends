"use client";

import { useSyncExternalStore } from "react";
import { resetPilihan } from "@/lib/interaksi-store";
import { resetUtas } from "@/lib/komentar-store";

// Status login di klien. Diisi SessionSync (dari cookie sesi di server) agar
// halaman statis seperti Beranda tetap ter-prerender. null = belum diketahui.
let signedIn: boolean | null = null;
const listeners = new Set<() => void>();

export function setSignedIn(value: boolean) {
  if (signedIn === value) return;
  signedIn = value;
  if (!value) resetPilihan();
  // Milik siapa dan disukai atau tidaknya komentar bergantung pada akunnya.
  resetUtas();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Tampilkan username dan password? Hanya untuk akun dummy di lokal (LOGIN_PASSWORD=1).
let loginPassword = false;

export function setLoginPassword(value: boolean) {
  if (loginPassword === value) return;
  loginPassword = value;
  listeners.forEach((l) => l());
}

export function useLoginPassword(): boolean {
  return useSyncExternalStore(subscribe, () => loginPassword, () => false);
}

/** true bila sudah masuk; false atau null (belum diketahui) diperlakukan sebagai belum masuk. */
export function useSignedIn(): boolean {
  return useSyncExternalStore(subscribe, () => signedIn, () => null) === true;
}

/** true hanya bila sudah pasti belum masuk (bukan saat status belum diketahui), agar tidak berkedip bagi yang sudah masuk. */
export function useSignedOut(): boolean {
  return useSyncExternalStore(subscribe, () => signedIn, () => null) === false;
}
