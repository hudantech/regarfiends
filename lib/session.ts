import { cookies } from "next/headers";

// Sesi tiruan untuk prototipe: cookie-cookie ini menandai status akun pengguna.
// Ganti dengan sesi asli (Regarfriends / SSO Regarmarket) saat autentikasi tersedia.
export const SESSION_COOKIE = "rf_sesi";
/** Akun Regarmarket sudah terhubung; syarat menyematkan keranjang kuning. */
export const REGARMARKET_COOKIE = "rf_regarmarket";
/** Username kreator yang mengajak (referral). */
export const UPLINE_COOKIE = "rf_pengajak";

// Cek nilainya, bukan has(): setelah delete() di Server Action cookie masih ada dengan nilai kosong.
async function read(name: string): Promise<string | null> {
  return (await cookies()).get(name)?.value || null;
}

export async function isSignedIn(): Promise<boolean> {
  return (await read(SESSION_COOKIE)) !== null;
}

export async function isRegarmarketConnected(): Promise<boolean> {
  return (await read(REGARMARKET_COOKIE)) !== null;
}

export async function getUpline(): Promise<string | null> {
  return read(UPLINE_COOKIE);
}
