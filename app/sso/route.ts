import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { api, apiAktif, ApiError } from "@/lib/api";
import { simpanSesi, type Sesi } from "@/lib/session";
import { arahkan, pathAman, SSO_COOKIE, type SsoGagal } from "@/lib/sso";

const gagal = (alasan: SsoGagal) => arahkan(`/masuk-gagal?alasan=${alasan}`);

/** Kembali dari TITEN dengan token login; ditukar dengan sesi Regarfriends. */
export async function GET(request: NextRequest) {
  if (!apiAktif()) return arahkan("/");
  const { searchParams } = request.nextUrl;
  const jar = await cookies();
  const tersimpan = jar.get(SSO_COOKIE)?.value ?? "";
  jar.set(SSO_COOKIE, "", { path: "/sso", maxAge: 0 });

  // Kodenya harus dari browser ini sendiri: tautan /sso kiriman orang lain tidak bisa memasukkan pengguna ke akun si pengirim.
  const [kode, tujuan] = [tersimpan.slice(0, 32), tersimpan.slice(32)];
  const token = searchParams.get("token");
  if (kode.length !== 32 || searchParams.get("pathquery") !== kode || !token) return gagal("sesi");

  try {
    await simpanSesi(await api<Sesi>("/v1/sesi/sso", "POST", { token }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return gagal("sesi");
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) return gagal("akun");
    console.error(error);
    return gagal("server");
  }
  revalidatePath("/", "layout");
  return arahkan(pathAman(tujuan));
}
