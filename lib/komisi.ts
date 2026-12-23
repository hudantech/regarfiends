// Klaim kreator Regarsport: kreator menentukan sendiri penghasilannya per pesanan, dalam rentang ini.
export const KOMISI_MIN = 1_000;
export const KOMISI_MAX = 10_000;
export const KOMISI_DEFAULT = 5_000;
export const KOMISI_STEP = 500;

/** Nilai di luar rentang atau bukan angka dikembalikan ke rentang yang sah. */
export function clampKomisi(n: number): number {
  if (!Number.isFinite(n)) return KOMISI_DEFAULT;
  const stepped = Math.round(n / KOMISI_STEP) * KOMISI_STEP;
  return Math.min(KOMISI_MAX, Math.max(KOMISI_MIN, stepped));
}
