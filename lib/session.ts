import { cookies } from "next/headers";

// Sesi tiruan untuk prototipe: cookie ini menandai pengguna sudah masuk.
// Ganti dengan sesi asli (TITEN AI / RegarMarket) saat autentikasi tersedia.
export const SESSION_COOKIE = "rf_sesi";

export async function isSignedIn(): Promise<boolean> {
  return (await cookies()).has(SESSION_COOKIE);
}

/** Tujuan redirect setelah masuk/keluar: hanya path internal, selain itu ke beranda. */
export function safeNext(value: unknown): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/";
}
