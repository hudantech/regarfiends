"use client";

import { useState } from "react";

type Props = { images: string[]; alt: string; onIndexChange?: (index: number) => void; counterClassName?: string };

export function CarouselDots({ count, index }: { count: number; index: number }) {
  return (
    <div className="flex justify-center gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          data-testid="carousel-dot"
          className={`icon-shadow-media h-1.5 rounded-full bg-on-media transition-all ${i === index ? "w-4" : "w-1.5 opacity-60"}`}
        />
      ))}
    </div>
  );
}

export default function CarouselMedia({ images, alt, onIndexChange, counterClassName = "top-14 right-3" }: Props) {
  const [index, setIndex] = useState(0);

  return (
    <div className="absolute inset-0 bg-media-black">
      <div
        className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (!el.clientWidth) return;
          const next = Math.round(el.scrollLeft / el.clientWidth);
          if (next !== index) {
            setIndex(next);
            onIndexChange?.(next);
          }
        }}
      >
        {images.map((src, i) => (
          <div key={src + i} className="relative size-full shrink-0 snap-center overflow-hidden">
            {/* Latar blur dari foto yang sama agar foto 4:5 tampil utuh tanpa dipotong. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover blur-2xl brightness-[.7]" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${alt} ${i + 1} dari ${images.length}`}
              className="relative size-full object-contain"
              loading={i === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}
      </div>
      <span className={`absolute ${counterClassName} rounded-full bg-black/50 px-2.5 py-1 text-xs text-on-media`}>
        {index + 1}/{images.length}
      </span>
    </div>
  );
}
