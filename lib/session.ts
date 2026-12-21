import { cookies } from "next/headers";

// Sesi tiruan untuk prototipe: cookie ini menandai pengguna sudah masuk.
// Ganti dengan sesi asli (TITEN AI / RegarMarket) saat autentikasi tersedia.
export const SESSION_COOKIE = "rf_sesi";

export async function isSignedIn(): Promise<boolean> {
  // Cek nilainya, bukan has(): setelah delete() di Server Action cookie masih ada dengan nilai kosong.
  return Boolean((await cookies()).get(SESSION_COOKIE)?.value);
}
