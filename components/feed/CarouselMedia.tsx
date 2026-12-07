"use client";

import { useState } from "react";

export default function CarouselMedia({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);

  return (
    <div className="absolute inset-0 bg-media-black">
      <div
        className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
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
      <span className="absolute top-14 right-3 rounded-full bg-black/50 px-2.5 py-1 text-xs text-on-media">
        {index + 1}/{images.length}
      </span>
      <div className="pointer-events-none absolute inset-x-0 bottom-44 flex justify-center gap-1.5">
        {images.map((src, i) => (
          <span
            key={src + i}
            data-testid="carousel-dot"
            className={`h-1.5 rounded-full bg-on-media transition-all ${i === index ? "w-4" : "w-1.5 opacity-60"}`}
          />
        ))}
      </div>
    </div>
  );
}
