import { cache } from "react";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { api, apiAktif, bacaToken, SESSION_COOKIE } from "@/lib/api";

export type Sesi = { token: string; maxAge: number };

/** Hanya dari Server Action atau Route Handler. */
export async function simpanSesi(sesi: Sesi) {
  (await cookies()).set(SESSION_COOKIE, sesi.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sesi.maxAge,
  });
}

/**
 * Sudah masuk? Dengan backend, tokennya diperiksa ke sana (sekali per permintaan halaman).
 * Tanpa backend sesinya tiruan: cukup ada cookie.
 */
export const isSignedIn = cache(async (): Promise<boolean> => {
  const token = await bacaToken();
  if (!token || !apiAktif()) return token !== null;
  try {
    return (await api<{ username: string | null }>("/v1/sesi")).username !== null;
  } catch (error) {
    unstable_rethrow(error); // Sinyal prerender milik Next, bukan galat.
    // Backend mati: halaman menampilkan galatnya sendiri saat mengambil data.
    console.error(error);
    return false;
  }
});
