import { cache } from "react";
import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { api, apiAktif, bacaToken, SESSION_COOKIE } from "@/lib/api";
import type { CommentAuthor } from "@/lib/types";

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

/** Akun pemilik sesi di backend; null untuk tamu. Diminta sekali per permintaan halaman. */
export const getAkun = cache(async (): Promise<CommentAuthor | null> => {
  if (!apiAktif() || !(await bacaToken())) return null;
  try {
    const akun = await api<CommentAuthor | { username: null }>("/v1/sesi");
    return akun.username === null ? null : akun;
  } catch (error) {
    unstable_rethrow(error); // Sinyal prerender milik Next, bukan galat.
    // Backend mati: halaman menampilkan galatnya sendiri saat mengambil data.
    console.error(error);
    return null;
  }
});

/**
 * Sudah masuk? Dengan backend, tokennya diperiksa ke sana (sekali per permintaan halaman).
 * Tanpa backend sesinya tiruan: cukup ada cookie.
 */
export const isSignedIn = cache(async (): Promise<boolean> => {
  if (!apiAktif()) return (await bacaToken()) !== null;
  return (await getAkun()) !== null;
});
