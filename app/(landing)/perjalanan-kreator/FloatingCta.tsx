"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Tombol melayang yang baru muncul setelah bagian pembuka (`showAfter`) tergulir sampai tertutup.
 * Disembunyikan saat elemen `avoid` (ajakan penutup) sampai di bagian bawah layar, tempat tombol ini berada,
 * agar tidak menutupinya. HP: bilah bawah; desktop: kartu di tengah bawah.
 */
export default function FloatingCta({ showAfter, avoid, children }: { showAfter: string; avoid: string; children: ReactNode }) {
  const [pastOpening, setPastOpening] = useState(false);
  const [overlaps, setOverlaps] = useState(false);

  useEffect(() => {
    const opening = document.getElementById(showAfter);
    const closing = document.getElementById(avoid);
    if (typeof IntersectionObserver === "undefined") return;
    const observers: IntersectionObserver[] = [];
    if (opening) {
      const o = new IntersectionObserver(([e]) => setPastOpening(!e.isIntersecting && e.boundingClientRect.top < 0));
      o.observe(opening);
      observers.push(o);
    }
    if (closing) {
      // Hanya 15% bawah layar yang dihitung: area tempat tombol melayang berada.
      const o = new IntersectionObserver(([e]) => setOverlaps(e.isIntersecting), { rootMargin: "-85% 0px 0px 0px" });
      o.observe(closing);
      observers.push(o);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, [showAfter, avoid]);

  const show = pastOpening && !overlaps;

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      data-show={show}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-hairline bg-canvas/95 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] backdrop-blur transition-[translate,opacity] duration-300 ease-out data-[show=false]:pointer-events-none data-[show=false]:translate-y-full data-[show=false]:opacity-0 motion-reduce:transition-none md:inset-x-auto md:bottom-6 md:left-1/2 md:-translate-x-1/2 md:rounded-xl md:border md:p-2 md:shadow-[0_8px_30px] md:shadow-black/15 md:data-[show=false]:translate-y-[calc(100%+1.5rem)]"
    >
      <div className="flex">{children}</div>
    </div>
  );
}
