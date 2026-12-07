"use client";

import { useEffect, useState } from "react";
import { getMedia } from "./media";

// URL blob per konten dibuat sekali per sesi dan dipakai ulang (feed, profil). Tidak dicabut saat
// komponen disembunyikan, karena Next menyembunyikan route alih-alih meng-unmount-nya.
const cache = new Map<string, Promise<string[]>>();
const ready = new Map<string, string[]>();

export function loadMediaUrls(id: string): Promise<string[]> {
  let p = cache.get(id);
  if (!p) {
    p = getMedia(id).then((files) => {
      const urls = files.map((f) => URL.createObjectURL(f));
      ready.set(id, urls);
      return urls;
    });
    cache.set(id, p);
  }
  return p;
}

export function forgetMediaUrls(id: string) {
  ready.get(id)?.forEach((u) => URL.revokeObjectURL(u));
  ready.delete(id);
  cache.delete(id);
}

/** URL media konten milik pengguna; null selama dimuat. */
export function useMediaUrls(id: string, enabled = true): string[] | null {
  const [urls, setUrls] = useState<string[] | null>(() => ready.get(id) ?? null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    loadMediaUrls(id).then((u) => alive && setUrls(u));
    return () => {
      alive = false;
    };
  }, [id, enabled]);
  return urls;
}
