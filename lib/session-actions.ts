"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, safeNext } from "@/lib/session";

/** Masuk tiruan: set cookie sesi lalu kembali ke halaman asal (field `next`). */
export async function masuk(formData: FormData) {
  (await cookies()).set(SESSION_COOKIE, "demo", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect(safeNext(formData.get("next")));
}

/** Keluar: hapus cookie sesi lalu kembali ke halaman asal (field `next`). */
export async function keluar(formData: FormData) {
  (await cookies()).delete(SESSION_COOKIE);
  redirect(safeNext(formData.get("next")));
}
