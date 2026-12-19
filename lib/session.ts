import { cookies } from "next/headers";

// Sesi tiruan untuk prototipe: cookie ini menandai pengguna sudah masuk.
// Ganti dengan sesi asli (TITEN AI / RegarMarket) saat autentikasi tersedia.
export const SESSION_COOKIE = "rf_sesi";

export async function isSignedIn(): Promise<boolean> {
  return (await cookies()).has(SESSION_COOKIE);
}
