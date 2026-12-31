"use client";

import { useState } from "react";
import { Share07 } from "@untitledui-pro/icons/line";

/** Bagikan tautan profil: menu bagikan HP bila ada, selain itu salin tautan. */
export default function ShareProfileButton({ path, title }: { path: string; title: string }) {
  const [status, setStatus] = useState("");
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus("Tautan profil disalin");
      setTimeout(() => setStatus(""), 2000);
    } catch {
      // Dibatalkan pengguna atau izin ditolak: diamkan.
    }
  }
  return (
    <>
      <button
        type="button"
        onClick={share}
        aria-label="Bagikan profil"
        title="Bagikan profil"
        className="-mr-2 flex size-10 items-center justify-center text-ink"
      >
        <Share07 size={22} aria-hidden />
      </button>
      <p role="status" className="sr-only">
        {status}
      </p>
      {status && (
        <span className="fixed top-16 left-1/2 z-30 -translate-x-1/2 rounded-md bg-ink px-3 py-2 text-xs font-semibold text-on-media" aria-hidden>
          {status}
        </span>
      )}
    </>
  );
}
