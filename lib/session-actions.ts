"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { api, apiAktif, ApiError, loginPasswordAktif, SESSION_COOKIE } from "@/lib/api";
import { simpanSesi } from "@/lib/session";
import { mulaiSso } from "@/lib/sso-mulai";

// Mengubah cookie di Server Action otomatis me-render ulang halaman saat ini.
// revalidatePath membuang rute yang sudah di-prefetch dari cache klien, supaya
// halaman lain (/profil, /unggah, ...) tidak menampilkan status login yang lama.

export type HasilMasuk = { error: string; username: string } | null;

/**
 * Masuk lewat TITEN, atau dengan password akun dummy di lokal. Tanpa backend: sesi tiruan, langsung berhasil.
 * Field `next` (path internal) opsional: lanjut ke halaman itu setelah masuk.
 */
export async function masuk(_sebelumnya: HasilMasuk, formData: FormData): Promise<HasilMasuk> {
  const next = formData.get("next");
  if (apiAktif() && !loginPasswordAktif()) redirect(await mulaiSso(typeof next === "string" ? next : null));
  let sesi = { token: "demo", maxAge: 60 * 60 * 24 * 30 };
  if (apiAktif()) {
    const username = String(formData.get("username") ?? "");
    try {
      sesi = await api("/v1/sesi", "POST", { username, password: String(formData.get("password") ?? "") });
    } catch (error) {
      if (error instanceof ApiError && error.status < 500) return { error: error.message, username };
      console.error(error);
      return { error: "Belum bisa masuk. Coba lagi sebentar lagi.", username };
    }
  }
  await simpanSesi(sesi);
  revalidatePath("/", "layout");
  if (typeof next === "string" && next.startsWith("/") && !next.startsWith("//")) redirect(next);
  return null;
}

/** Keluar: akhiri sesi di backend, hapus cookie-nya, lalu kembali ke Beranda. */
export async function keluar() {
  if (apiAktif()) await api("/v1/sesi", "DELETE").catch((error) => console.error(error));
  (await cookies()).delete(SESSION_COOKIE);
  revalidatePath("/", "layout");
  redirect("/");
}
