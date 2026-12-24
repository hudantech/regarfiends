"use client";

import { useEffect, useRef, useState } from "react";
import { Play, VolumeMax, VolumeX } from "@untitledui-pro/icons/line";

type Props = {
  src: string;
  isActive: boolean;
  muted: boolean;
  onToggleMute: () => void;
};

export default function VideoMedia({ src, isActive, muted, onToggleMute }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (isActive) {
      // Browser boleh menolak autoplay; tampilkan tombol putar alih-alih error.
      video.play()?.catch(() => setPaused(true));
    } else {
      video.pause();
    }
    // Next 16 menyembunyikan route lama (bukan unmount): video harus berhenti saat Beranda ditinggalkan.
    return () => video.pause();
  }, [isActive]);

  function togglePlay() {
    const video = ref.current;
    if (!video) return;
    if (paused) {
      setPaused(false);
      video.play()?.catch(() => setPaused(true));
    } else {
      video.pause();
      setPaused(true);
    }
  }

  return (
    <div className="absolute inset-0 bg-media-black">
      <video
        ref={ref}
        src={src}
        className="size-full object-cover"
        playsInline
        loop
        muted={muted}
        preload={isActive ? "auto" : "metadata"}
        onPlay={() => setPaused(false)}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) setProgress(v.currentTime / v.duration);
        }}
      />
      <button
        type="button"
        data-testid="video-tap"
        aria-label={paused ? "Putar video" : "Jeda video"}
        onClick={togglePlay}
        className="absolute inset-0 flex items-center justify-center"
      >
        {paused && (
          <Play size={64} className="icon-shadow-media fill-on-media/50 text-on-media/50" aria-hidden />
        )}
      </button>
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? "Nyalakan suara" : "Matikan suara"}
        className="absolute top-14 left-2 flex size-11 items-center justify-center text-on-media"
      >
        {muted ? (
          <VolumeX size={22} className="icon-shadow-media" aria-hidden />
        ) : (
          <VolumeMax size={22} className="icon-shadow-media" aria-hidden />
        )}
      </button>
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-on-media/20">
        <div className="h-full bg-on-media" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
