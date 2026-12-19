"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/session";

/** Masuk tiruan: set cookie sesi lalu kembali ke halaman unggah. */
export async function masuk() {
  (await cookies()).set(SESSION_COOKIE, "demo", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/unggah");
}

/** Keluar: hapus cookie sesi. */
export async function keluar() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/unggah");
}
