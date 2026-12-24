"use client";

import { useSignedIn } from "@/lib/session-client";
import KreatorCta from "./KreatorCta";

/** Isi panel "Siap berbagi ceritamu?": kalimat dan satu tombol yang mengikuti status login. */
export default function AjakanPenutup() {
  const signedIn = useSignedIn();
  return (
    <>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl leading-tight font-bold text-on-media md:text-3xl">Siap berbagi ceritamu?</h2>
        <p className="text-base text-on-media/90">
          {signedIn ? "Unggah kontenmu dan sematkan produk RegarMarket." : "Daftar atau masuk pakai akun RegarMarket-mu."}
        </p>
      </div>
      <KreatorCta className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-md bg-canvas px-6 text-base font-semibold text-ink hover:bg-surface-chip active:bg-surface-chip" />
    </>
  );
}
