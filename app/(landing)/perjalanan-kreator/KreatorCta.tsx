"use client";

import { useState } from "react";
import Link from "next/link";
import { Upload01 } from "@untitledui-pro/icons/line";
import MasukSheet from "@/components/session/MasukSheet";
import { useSignedIn, useSignedOut } from "@/lib/session-client";

/**
 * Satu tombol ajakan yang mengikuti status login, dipakai di semua CTA halaman Perjalanan kreator.
 * Belum masuk: "Daftar" (popup masuk/daftar, lalu lanjut ke Unggah). Sudah masuk: "Buat konten".
 */
export default function KreatorCta({ className, label = "Daftar" }: { className: string; /** Label saat belum masuk. */ label?: string }) {
  const signedIn = useSignedIn();
  const signedOut = useSignedOut();
  const [masukOpen, setMasukOpen] = useState(false);

  if (signedIn) {
    return (
      <Link href="/unggah" className={className}>
        <Upload01 size={18} aria-hidden />
        Buat konten
      </Link>
    );
  }
  return (
    <>
      {/* Saat status login belum diketahui, tombol disembunyikan agar tidak berganti tiba-tiba. */}
      <button type="button" onClick={() => setMasukOpen(true)} aria-hidden={!signedOut} className={`${className} ${signedOut ? "" : "invisible"}`}>
        {label}
      </button>
      <MasukSheet reason={signedOut && masukOpen ? "upload" : null} next="/unggah" onClose={() => setMasukOpen(false)} />
    </>
  );
}
