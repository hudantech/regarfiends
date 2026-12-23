"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CameraOff, Camera01, Keyboard01, Zap, ZapOff, XClose } from "@untitledui-pro/icons/line";
import { CameraFailure, startBarcodeCamera, type CameraError, type CameraScan } from "@/lib/unggah/barcode-camera";
import { CodeForm } from "./BarcodeSheet";

type Props = {
  title: string;
  /** Petunjuk di bawah bingkai pindai. */
  hint: string;
  /** Keterangan di isian kode manual. */
  manualHint: string;
  /** Membaca kode; false bila tidak dikenali (pemindaian lanjut). */
  onRead: (code: string) => boolean;
  onClose: () => void;
};

type Status = "starting" | "scanning" | "found" | CameraError;

const CAMERA_MESSAGE: Record<CameraError, string> = {
  denied: "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau ketik kodenya.",
  unavailable: "Kamera tidak bisa dipakai di perangkat ini. Ketik kode pada label packing.",
};

/** Layar penuh pemindai barcode packing: kamera belakang + bingkai pindai, dengan cadangan ketik kode. */
export default function BarcodeScanner({ title, hint, manualHint, onRead, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const scanRef = useRef<CameraScan | null>(null);
  const [status, setStatus] = useState<Status>("starting");
  const [manual, setManual] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [torch, setTorch] = useState<{ available: boolean; on: boolean }>({ available: false, on: false });

  // Kode terbaru dari kamera ditangani lewat ref agar loop kamera tidak perlu dinyalakan ulang.
  const onReadRef = useRef(onRead);
  useEffect(() => {
    onReadRef.current = onRead;
  }, [onRead]);
  const lastMiss = useRef<{ code: string; at: number } | null>(null);
  const noticeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;

    const handle = (raw: string) => {
      const code = raw.trim();
      if (!code || cancelled) return;
      const miss = lastMiss.current;
      // Kode yang sama dan belum dikenali: jangan ulangi pesan setiap frame.
      if (miss && miss.code === code && Date.now() - miss.at < 2500) return;
      if (onReadRef.current(code)) {
        cancelled = true;
        navigator.vibrate?.(60);
        setStatus("found");
        scanRef.current?.stop();
        return;
      }
      lastMiss.current = { code, at: Date.now() };
      setNotice(`Kode ${code} tidak dikenali`);
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(null), 2500);
    };

    startBarcodeCamera(video, handle).then(
      (scan) => {
        if (cancelled) return scan.stop();
        scanRef.current = scan;
        setTorch({ available: Boolean(scan.setTorch), on: false });
        setStatus("scanning");
      },
      (e) => {
        if (cancelled) return;
        const reason = e instanceof CameraFailure ? e.reason : "unavailable";
        setStatus(reason);
        setManual(true);
      },
    );
    return () => {
      cancelled = true;
      scanRef.current?.stop();
      scanRef.current = null;
      clearTimeout(noticeTimer.current);
    };
  }, []);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    rootRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [onClose]);

  const cameraOk = status === "starting" || status === "scanning" || status === "found";

  async function toggleTorch() {
    const next = !torch.on;
    await scanRef.current?.setTorch?.(next).catch(() => {});
    setTorch((t) => ({ ...t, on: next }));
  }

  return createPortal(
    <div ref={rootRef} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} className="fixed inset-0 z-50 flex flex-col bg-black text-on-media outline-none">
      <video ref={videoRef} muted playsInline aria-hidden className="absolute inset-0 size-full object-cover" />

      <header className="relative z-20 flex h-14 shrink-0 items-center gap-1 pr-4 pl-1 pt-[env(safe-area-inset-top)]">
        <button type="button" onClick={onClose} aria-label="Tutup" className="flex size-11 items-center justify-center">
          <XClose size={24} aria-hidden />
        </button>
        <h2 className="text-[15px] font-medium">{title}</h2>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-5 px-6">
        {cameraOk ? (
          <>
            {/* Bingkai pindai: luar bingkai digelapkan, sudut oranye, garis pindai bergerak. */}
            <div data-testid="scan-frame" className="relative aspect-[3/2] w-[min(80vw,340px)] rounded-2xl shadow-[0_0_0_200vmax_rgb(0_0_0/0.55)]">
              <span className="absolute -top-0.5 -left-0.5 size-8 rounded-tl-2xl border-t-4 border-l-4 border-regar-orange" />
              <span className="absolute -top-0.5 -right-0.5 size-8 rounded-tr-2xl border-t-4 border-r-4 border-regar-orange" />
              <span className="absolute -bottom-0.5 -left-0.5 size-8 rounded-bl-2xl border-b-4 border-l-4 border-regar-orange" />
              <span className="absolute -right-0.5 -bottom-0.5 size-8 rounded-br-2xl border-r-4 border-b-4 border-regar-orange" />
              {status === "scanning" && (
                <span className="animate-scan-line absolute inset-x-4 h-0.5 rounded-full bg-regar-orange shadow-[0_0_12px_2px] shadow-regar-orange/70 motion-reduce:top-1/2 motion-reduce:animate-none" />
              )}
            </div>
            <p role="status" className="text-shadow-media relative max-w-72 text-center text-sm">
              {status === "starting" ? "Menyalakan kamera…" : status === "found" ? "Kode terbaca. Mengalihkan…" : hint}
            </p>
            {notice && <p className="relative rounded-full bg-like-red px-3 py-1.5 text-xs font-semibold">{notice}</p>}
          </>
        ) : (
          <div className="flex max-w-72 flex-col items-center gap-3 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-white/10">
              <CameraOff size={28} aria-hidden />
            </span>
            <p className="text-sm">{CAMERA_MESSAGE[status]}</p>
          </div>
        )}
      </div>

      {manual ? (
        <div className="animate-sheet-up relative z-20 rounded-t-2xl bg-canvas px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))] text-ink">
          <CodeForm description={manualHint} onRead={onRead} autoFocus={cameraOk} />
          {cameraOk && (
            <button type="button" onClick={() => setManual(false)} className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 text-sm font-semibold text-ink">
              <Camera01 size={18} aria-hidden />
              Pindai dengan kamera
            </button>
          )}
        </div>
      ) : (
        <div className="relative z-20 flex justify-center gap-3 px-4 pt-2 pb-[calc(24px+env(safe-area-inset-bottom))]">
          <button type="button" onClick={() => setManual(true)} className="flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold backdrop-blur">
            <Keyboard01 size={18} aria-hidden />
            Ketik kode
          </button>
          {torch.available && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-pressed={torch.on}
              className="flex min-h-11 items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-semibold backdrop-blur aria-pressed:bg-white aria-pressed:text-ink"
            >
              {torch.on ? <ZapOff size={18} aria-hidden /> : <Zap size={18} aria-hidden />}
              Senter
            </button>
          )}
        </div>
      )}
    </div>,
    document.body,
  );
}
