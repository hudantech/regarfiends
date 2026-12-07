"use client";

import { useState } from "react";

// jsdom tidak bisa mengukur overflow, jadi "panjang" ditentukan dari jumlah karakter.
const LONG_CAPTION = 90;

export default function PostInfo({ caption }: { caption: string }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = caption.length > LONG_CAPTION;

  if (expanded) {
    return (
      <div className="max-h-48 overflow-y-auto rounded-xl bg-black/40 p-2 text-sm text-on-media">
        <p className="whitespace-pre-line">{caption}</p>
        <button type="button" onClick={() => setExpanded(false)} className="mt-1 min-h-8 font-semibold">
          tutup
        </button>
      </div>
    );
  }

  return (
    <div className="text-shadow-media text-sm text-on-media">
      <p className="line-clamp-2">{caption}</p>
      {isLong && (
        <button type="button" onClick={() => setExpanded(true)} className="min-h-8 font-semibold">
          lihat selengkapnya
        </button>
      )}
    </div>
  );
}
