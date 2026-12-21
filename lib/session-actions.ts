"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";

// Mengubah cookie di Server Action otomatis me-render ulang halaman saat ini.
// revalidatePath membuang rute yang sudah di-prefetch dari cache klien, supaya
// halaman lain (/profil, /unggah, ...) tidak menampilkan status login yang lama.

/** Masuk tiruan: set cookie sesi. */
export async function masuk() {
  (await cookies()).set(SESSION_COOKIE, "demo", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  revalidatePath("/", "layout");
}

/** Keluar: hapus cookie sesi. */
export async function keluar() {
  (await cookies()).delete(SESSION_COOKIE);
  revalidatePath("/", "layout");
}
