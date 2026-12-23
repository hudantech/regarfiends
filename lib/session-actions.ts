"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getCurrentUser, getReferrer } from "@/lib/data";
import { METODE_MASUK, type MetodeMasuk } from "@/lib/metode-masuk";
import { REGARMARKET_COOKIE, SESSION_COOKIE, UPLINE_COOKIE } from "@/lib/session";

// Mengubah cookie di Server Action otomatis me-render ulang halaman saat ini.
// revalidatePath membuang rute yang sudah di-prefetch dari cache klien, supaya
// halaman lain (/profil, /unggah, ...) tidak menampilkan status login yang lama.

const OPTIONS = { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 } as const;

/** Simpan pengajak bila username-nya kreator yang sah, bukan diri sendiri, dan belum punya pengajak. */
async function simpanPengajak(ref: string) {
  const jar = await cookies();
  if (jar.get(UPLINE_COOKIE)?.value) return;
  const [referrer, me] = await Promise.all([getReferrer(ref), getCurrentUser()]);
  if (referrer && referrer.username !== me.creator.username) jar.set(UPLINE_COOKIE, referrer.username, OPTIONS);
}

/** Masuk atau daftar tiruan: set cookie sesi, dan pengajaknya bila datang dari link referral. */
export async function masuk(metode: MetodeMasuk, ref?: string) {
  if (!METODE_MASUK.includes(metode)) throw new Error("Metode masuk tidak dikenal.");
  (await cookies()).set(SESSION_COOKIE, metode, OPTIONS);
  if (ref) await simpanPengajak(ref);
  revalidatePath("/", "layout");
}

/** Pengguna yang sudah masuk bergabung di bawah kreator pengajak. */
export async function gabungDiBawah(ref: string) {
  if (!(await cookies()).get(SESSION_COOKIE)?.value) throw new Error("Belum masuk.");
  await simpanPengajak(ref);
  revalidatePath("/", "layout");
}

/** SSO Regarmarket tiruan: tandai akun sudah terhubung. */
export async function hubungkanRegarmarket() {
  const jar = await cookies();
  if (!jar.get(SESSION_COOKIE)?.value) throw new Error("Belum masuk.");
  jar.set(REGARMARKET_COOKIE, "1", OPTIONS);
  revalidatePath("/", "layout");
}

/** Keluar: hapus semua cookie akun. */
export async function keluar() {
  const jar = await cookies();
  for (const name of [SESSION_COOKIE, REGARMARKET_COOKIE, UPLINE_COOKIE]) jar.delete(name);
  revalidatePath("/", "layout");
}
