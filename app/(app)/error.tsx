"use client";

import { useEffect } from "react";

/** Mis. backend sedang mati: pengguna tetap bisa pindah halaman lewat navigasi atau mencoba lagi. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-base font-semibold text-ink">Halaman belum bisa dimuat</p>
      <p className="text-sm text-ink-muted">Server sedang bermasalah. Coba lagi sebentar lagi.</p>
      <button type="button" onClick={() => retry()} className="min-h-11 rounded-full bg-regar-orange px-6 text-sm font-semibold text-on-media active:bg-regar-orange-pressed">
        Coba lagi
      </button>
    </div>
  );
}
