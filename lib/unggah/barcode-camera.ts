// Membaca barcode/QR dari kamera belakang. Pakai BarcodeDetector bawaan browser bila ada (Chrome Android),
// selain itu (mis. Safari iPhone) memakai ZXing yang dimuat saat dibutuhkan.

export type CameraError = "denied" | "unavailable";

/** Kamera tidak bisa dipakai: izin ditolak, atau tidak ada kamera/dukungan (mis. bukan HTTPS). */
export class CameraFailure extends Error {
  constructor(readonly reason: CameraError) {
    super(`camera ${reason}`);
  }
}

export type CameraScan = {
  stop: () => void;
  /** Senter, bila kamera mendukung. */
  setTorch?: (on: boolean) => Promise<void>;
};

type DetectedBarcode = { rawValue: string };
type BarcodeDetectorLike = { detect: (source: HTMLVideoElement) => Promise<DetectedBarcode[]> };
type BarcodeDetectorCtor = {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<string[]>;
};

// Label packing bisa berupa barcode 1D (Code 128/39, EAN) atau QR.
const FORMATS = ["code_128", "code_39", "ean_13", "ean_8", "upc_a", "qr_code", "data_matrix"];
const INTERVAL_MS = 250;

function cameraError(e: unknown): CameraError {
  const name = e instanceof DOMException || e instanceof Error ? e.name : "";
  return name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unavailable";
}

/**
 * Nyalakan kamera di `video` dan panggil `onCode` untuk setiap kode yang terbaca (bisa berulang).
 * Gagal dengan CameraFailure bila kamera tidak bisa dipakai.
 */
export async function startBarcodeCamera(video: HTMLVideoElement, onCode: (code: string) => void): Promise<CameraScan> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) throw new CameraFailure("unavailable");

  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
  } catch (e) {
    throw new CameraFailure(cameraError(e));
  }

  const track = stream.getVideoTracks()[0];
  const stopStream = () => stream.getTracks().forEach((t) => t.stop());
  const torch = (track?.getCapabilities?.() as { torch?: boolean } | undefined)?.torch
    ? (on: boolean) => track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] })
    : undefined;

  const Native = (globalThis as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (Native) {
    video.srcObject = stream;
    await video.play().catch(() => {});
    const supported = (await Native.getSupportedFormats?.().catch(() => null)) ?? FORMATS;
    const detector = new Native({ formats: FORMATS.filter((f) => supported.includes(f)) });
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      if (!alive) return;
      if (video.readyState >= 2) {
        const [hit] = await detector.detect(video).catch(() => []);
        if (alive && hit?.rawValue) onCode(hit.rawValue);
      }
      if (alive) timer = setTimeout(tick, INTERVAL_MS);
    };
    tick();
    return {
      stop: () => {
        alive = false;
        clearTimeout(timer);
        stopStream();
      },
      setTorch: torch,
    };
  }

  try {
    const { BrowserMultiFormatReader } = await import("@zxing/browser");
    const reader = new BrowserMultiFormatReader(undefined, { delayBetweenScanAttempts: INTERVAL_MS });
    const controls = await reader.decodeFromStream(stream, video, (result) => {
      if (result) onCode(result.getText());
    });
    return {
      stop: () => {
        controls.stop();
        stopStream();
      },
      setTorch: torch,
    };
  } catch {
    stopStream();
    throw new CameraFailure("unavailable");
  }
}
