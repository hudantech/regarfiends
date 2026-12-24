"use client";

import { useEffect, useRef } from "react";
import { coverPosition, type CoverSource } from "@/lib/my-posts/cover";

type Props = CoverSource & {
  x: number;
  y: number;
  /** Gambar utuh di dalam bingkai (object-contain), tanpa latar tambahan. */
  fit?: boolean;
  alt?: string;
  className?: string;
  /** Ukuran asli gambar/video (untuk menghitung seberapa jauh potongan bisa digeser) dan durasi video. */
  onMeta?: (meta: { w: number; h: number; duration: number }) => void;
};

/** Sampul 3:4: gambar atau frame video (pada detik `time`). Penuh: object-cover di posisi x/y; Pas (`fit`): gambar utuh. */
export default function CoverView({ src, video, time, x, y, fit = false, alt = "", className = "size-full", onMeta }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const style = { objectPosition: coverPosition({ x, y }) };

  useEffect(() => {
    const v = ref.current;
    if (!video || !v) return;
    const seek = () => {
      if (Math.abs(v.currentTime - time) > 0.04) v.currentTime = time;
    };
    if (v.readyState >= 1) seek();
    else v.addEventListener("loadedmetadata", seek, { once: true });
    return () => v.removeEventListener("loadedmetadata", seek);
  }, [video, src, time]);

  if (video) {
    return (
      <video
        ref={ref}
        src={src}
        muted
        playsInline
        preload="auto"
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        onLoadedMetadata={(e) => onMeta?.({ w: e.currentTarget.videoWidth, h: e.currentTarget.videoHeight, duration: e.currentTarget.duration || 0 })}
        className={`${className} object-cover`}
        style={style}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable={false}
      onLoad={(e) => onMeta?.({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight, duration: 0 })}
      className={`${className} ${fit ? "object-contain" : "object-cover"}`}
      style={fit ? undefined : style}
    />
  );
}
