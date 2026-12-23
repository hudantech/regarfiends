"use client";

import { useState, useTransition } from "react";
import { gabungDiBawah } from "@/lib/session-actions";

/** Pengguna yang sudah masuk memilih bergabung di bawah kreator pengajak. */
export default function GabungDiBawah({ username }: { username: string }) {
  const [busy, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          startTransition(async () => {
            try {
              setFailed(false);
              await gabungDiBawah(username);
            } catch {
              setFailed(true);
            }
          })
        }
        className="flex min-h-12 w-full items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:opacity-60"
      >
        {busy ? "Memproses…" : `Gabung di bawah @${username}`}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-like-red">
          Belum berhasil bergabung. Coba lagi.
        </p>
      )}
    </>
  );
}
