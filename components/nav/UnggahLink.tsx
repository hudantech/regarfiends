"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import MasukSheet from "@/components/session/MasukSheet";
import { useSignedIn } from "@/lib/session-client";

type Props = { active: boolean; className: string; children: ReactNode };

/** Tombol + Unggah di navigasi. Belum masuk: buka ajakan masuk (seperti suka/komentar), bukan pindah halaman. */
export default function UnggahLink({ active, className, children }: Props) {
  const signedIn = useSignedIn();
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Link
        href="/unggah"
        aria-label="Unggah konten"
        aria-current={active ? "page" : undefined}
        className={className}
        onClick={(e) => {
          if (signedIn) return;
          e.preventDefault();
          setAsking(true);
        }}
      >
        {children}
      </Link>
      <MasukSheet reason={asking && !signedIn ? "upload" : null} next="/unggah" onClose={() => setAsking(false)} />
    </>
  );
}
