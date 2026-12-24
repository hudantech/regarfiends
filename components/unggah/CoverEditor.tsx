"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Move, Upload01 } from "@untitledui-pro/icons/line";
import CoverView from "@/components/ui/CoverView";
import { coverFits, coverOverflow, coverSource, shiftPosition, type Cover } from "@/lib/my-posts/cover";
import { MAX_BYTES } from "@/lib/unggah/media";
import type { PickedMedia } from "./UnggahWizard";

/** Sampul yang sedang disunting: pengaturannya + gambar sampul sendiri (bila pernah diunggah). */
export type CoverState = {
  cover: Cover;
  custom: { file: Blob; url: string } | null;
};

type Props = {
  media: PickedMedia;
  value: CoverState;
  onSave: (next: CoverState) => void;
};

type Source = { kind: "media"; index: number; time: number } | { kind: "custom" };

const TILE = "relative block aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg bg-checker ring-2";
const ring = (on: boolean) => (on ? "ring-regar-orange" : "ring-transparent");

function formatTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Isi panel Edit sampul: pratinjau 3:4 yang bisa digeser, pilihan sumber sampul, dan Simpan. */
export default function CoverEditor({ media, value, onSave }: Props) {
  const [cover, setCover] = useState<Cover>(value.cover);
  const [custom, setCustom] = useState(value.custom);
  const [meta, setMeta] = useState({ w: 0, h: 0, duration: 0 });
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);

  // Gambar sendiri yang diunggah di panel ini tapi tidak disimpan: lepaskan URL-nya saat panel ditutup.
  const committedUrl = value.custom?.url;
  const latest = useRef(custom);
  useEffect(() => {
    latest.current = custom;
  }, [custom]);
  const saved = useRef(false);
  useEffect(
    () => () => {
      const c = latest.current;
      if (!saved.current && c && c.url !== committedUrl) URL.revokeObjectURL(c.url);
    },
    [committedUrl],
  );

  const source = coverSource(cover, media.kind, media.urls, custom?.url ?? null);
  const time = cover.kind === "media" ? cover.time : 0;
  const isImage = Boolean(source && !source.video);
  const fit = coverFits(cover, source);

  /** Sumber baru: potongan kembali ke tengah; pilihan Pas/Penuh dipertahankan. */
  const choose = (next: Source) => setCover({ ...next, x: 50, y: 50, fit: cover.fit });

  function move(dx: number, dy: number, from = cover) {
    const r = frameRef.current?.getBoundingClientRect();
    if (!r) return;
    const o = coverOverflow(meta, { w: r.width, h: r.height });
    setCover({
      ...from,
      x: shiftPosition(from.x, dx, o.x),
      y: shiftPosition(from.y, dy, o.y),
    });
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (fit) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: cover.x, y: cover.y };
  }
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    move(e.clientX - d.px, e.clientY - d.py, { ...cover, x: d.x, y: d.y });
  }
  const endDrag = () => {
    drag.current = null;
  };

  // Keyboard: panah menggeser potongan 5% per tekan.
  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = {
      ArrowLeft: [-5, 0],
      ArrowRight: [5, 0],
      ArrowUp: [0, -5],
      ArrowDown: [0, 5],
    }[e.key];
    if (!step || fit) return;
    e.preventDefault();
    const clamp = (n: number) => Math.min(100, Math.max(0, n));
    setCover({
      ...cover,
      x: clamp(cover.x + step[0]),
      y: clamp(cover.y + step[1]),
    });
  }

  function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_BYTES) return setError("Pilih gambar di bawah 100 MB.");
    setError(null);
    if (custom && custom.url !== committedUrl) URL.revokeObjectURL(custom.url);
    setCustom({ file, url: URL.createObjectURL(file) });
    setCover({ kind: "custom", x: 50, y: 50, fit: cover.fit });
  }

  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col gap-4">
      <div className="flex min-h-0 flex-1 items-center justify-center [container-type:size]">
        <div
          ref={frameRef}
          data-testid="cover-frame"
          tabIndex={fit ? -1 : 0}
          aria-label={fit ? "Pratinjau sampul" : "Posisi sampul. Geser gambar atau pakai tombol panah."}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          className={`relative aspect-[3/4] w-[min(100cqw,calc(100cqh*3/4))] overflow-hidden rounded-2xl bg-checker outline-offset-2 select-none ${fit ? "" : "cursor-grab touch-none active:cursor-grabbing"}`}
        >
          {source && (
            <CoverView
              {...source}
              x={cover.x}
              y={cover.y}
              fit={fit}
              alt="Pratinjau sampul"
              className="pointer-events-none size-full"
              onMeta={(m) => {
                setMeta(m);
                if (source.video) setDuration(m.duration);
              }}
            />
          )}
          {!fit && (
            <span className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs whitespace-nowrap text-on-media">
              <Move size={14} aria-hidden />
              Geser untuk atur posisi
            </span>
          )}
        </div>
      </div>

      {isImage && (
        // Gambar: Pas (utuh di 3:4) atau Penuh (memenuhi 3:4, bisa digeser).
        <div role="group" aria-label="Tampilan sampul" className="flex shrink-0 self-center rounded-md bg-surface-chip p-1 text-sm font-semibold">
          {(
            [
              [true, "Pas"],
              [false, "Penuh"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={fit === value}
              onClick={() => setCover({ ...cover, fit: value, x: 50, y: 50 })}
              className={`min-h-9 rounded px-5 ${fit === value ? "bg-canvas text-ink shadow-[0_1px_4px_rgb(0_0_0/0.1)]" : "text-ink-muted"}`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {media.kind === "video" && (
        <div className="flex shrink-0 flex-col gap-1">
          <label htmlFor="cover-time" className="flex justify-between text-sm font-medium text-ink">
            Pilih frame
            <span className="text-ink-muted tabular-nums">{formatTime(time)}</span>
          </label>
          <input
            id="cover-time"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            disabled={!duration}
            onChange={(e) => choose({ kind: "media", index: 0, time: Number(e.target.value) })}
            className="w-full accent-regar-orange"
          />
        </div>
      )}

      <div className="flex shrink-0 flex-col gap-2">
        <p className="text-sm font-medium text-ink">{media.kind === "video" ? "Atau pakai gambar" : "Pilih sampul"}</p>
        <ul aria-label="Sumber sampul" className="flex gap-2 overflow-x-auto p-0.5 no-scrollbar">
          {media.kind === "carousel" &&
            media.urls.map((url, i) => {
              const on = cover.kind === "media" && cover.index === i;
              return (
                <li key={url + i}>
                  <button
                    type="button"
                    aria-label={`Sampul foto ${i + 1}`}
                    aria-pressed={on}
                    onClick={() => choose({ kind: "media", index: i, time: 0 })}
                    className={`${TILE} ${ring(on)}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="size-full object-cover" />
                  </button>
                </li>
              );
            })}
          {/* Sampul dari gambar sendiri hanya untuk video; konten foto memakai salah satu fotonya. */}
          {media.kind === "video" && custom && (
            <li>
              <button
                type="button"
                aria-label="Gambar sendiri"
                aria-pressed={cover.kind === "custom"}
                onClick={() => choose({ kind: "custom" })}
                className={`${TILE} ${ring(cover.kind === "custom")}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={custom.url} alt="" className="size-full object-cover" />
              </button>
            </li>
          )}
          {media.kind === "video" && (
            <li>
              <label className="flex aspect-[3/4] w-12 shrink-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg border border-dashed border-ink-muted/40 text-ink-muted active:bg-surface-chip">
                <input
                  type="file"
                  accept="image/*"
                  aria-label="Unggah sampul"
                  className="sr-only"
                  onChange={(e) => {
                    upload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <Upload01 size={16} aria-hidden />
                <span className="text-[10px] leading-none">Unggah</span>
              </label>
            </li>
          )}
        </ul>
        {error && (
          <p role="alert" className="text-sm text-like-red">
            {error}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          saved.current = true;
          onSave({ cover, custom });
        }}
        className="min-h-12 w-full shrink-0 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed"
      >
        Simpan
      </button>
    </div>
  );
}
