"use client";

import { useRef } from "react";
import type { Hasil } from "@/lib/feed-actions";
import { setPilihan, usePilihan } from "@/lib/interaksi-store";

/** Tombol nyala/mati: langsung berubah, disimpan ke backend, dan dikembalikan bila gagal. */
export function useSakelar(kunci: string, dariServer: boolean, isSignedIn: boolean, simpan: ((aktif: boolean) => Promise<Hasil>) | null) {
  const pilihan = usePilihan(kunci);
  const aktif = isSignedIn && (pilihan ?? dariServer);
  /** Selisih terhadap hitungan server, yang sudah memuat keadaan `dariServer`. */
  const selisih = isSignedIn ? Number(aktif) - Number(dariServer) : 0;
  const terakhir = useRef(0);

  async function ganti() {
    const baru = !aktif;
    const nomor = ++terakhir.current;
    setPilihan(kunci, baru);
    if (!simpan) return;
    const hasil = await simpan(baru).catch((): Hasil => ({ ok: false, message: "Belum tersimpan. Periksa koneksimu." }));
    // Ketukan yang lebih baru sudah menentukan keadaan akhirnya.
    if (!hasil.ok && nomor === terakhir.current) setPilihan(kunci, !baru);
  }
  return { aktif, selisih, ganti };
}
