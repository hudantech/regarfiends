"use server";

import { refresh, revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";
import type { KomentarApi } from "@/lib/types";

// Interaksi yang disimpan ke backend. Siapa penggunanya selalu dibaca dari sesi, bukan dari browser.

type Gagal = { ok: false; message: string; status?: number };
export type Hasil = { ok: true } | Gagal;

async function cobaIsi<T extends object>(kerja: () => Promise<T>): Promise<({ ok: true } & T) | Gagal> {
  try {
    return { ok: true, ...(await kerja()) };
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) return { ok: false, message: error.message, status: error.status };
    console.error(error);
    return { ok: false, message: "Belum tersimpan. Coba lagi." };
  }
}

const coba = (kerja: () => Promise<unknown>): Promise<Hasil> =>
  cobaIsi(async () => {
    await kerja();
    return {};
  });

const konten = (id: string, aksi = "") => `/v1/posts/${encodeURIComponent(id)}${aksi}`;

export async function aturSuka(id: string, aktif: boolean): Promise<Hasil> {
  return coba(() => api(konten(id, "/like"), aktif ? "PUT" : "DELETE"));
}

export async function aturSimpan(id: string, aktif: boolean): Promise<Hasil> {
  return coba(() => api(konten(id, "/save"), aktif ? "PUT" : "DELETE"));
}

export async function aturIkuti(username: string, aktif: boolean): Promise<Hasil> {
  return coba(() => api(`/v1/users/${encodeURIComponent(username)}/follow`, aktif ? "PUT" : "DELETE"));
}

/** `replyTo` = komentar yang dibalas. `total` = jumlah komentar konten itu sekarang. */
export async function tulisKomentar(id: string, body: string, replyTo?: string): Promise<{ ok: true; komentar: KomentarApi & { total: number } } | Gagal> {
  return cobaIsi(async () => ({ komentar: await api<KomentarApi & { total: number }>(konten(id, "/comments"), "POST", { body, replyTo }) }));
}

export async function hapusKomentar(id: string): Promise<{ ok: true; total: number } | Gagal> {
  return cobaIsi(() => api<{ total: number }>(`/v1/comments/${encodeURIComponent(id)}`, "DELETE"));
}

export async function aturSukaKomentar(id: string, aktif: boolean): Promise<Hasil> {
  return coba(() => api(`/v1/comments/${encodeURIComponent(id)}/like`, aktif ? "PUT" : "DELETE"));
}

/** Hanya yang diisi yang berubah. `photo`: data URL foto baru, atau null untuk menghapus fotonya. */
export type UbahProfil = { displayName?: string; username?: string; bio?: string; photo?: string | null };

export async function simpanProfil({ displayName, username, bio, photo }: UbahProfil): Promise<Hasil> {
  const hasil = await coba(async () => {
    const form = new FormData();
    if (displayName !== undefined) form.set("nama", displayName);
    if (username !== undefined) form.set("username", username);
    if (bio !== undefined) form.set("bio", bio);
    if (photo === null) form.set("hapusFoto", "1");
    else if (photo !== undefined) form.set("foto", new Blob([Buffer.from(photo.slice(photo.indexOf(",") + 1), "base64")]), "foto.jpg");
    await api("/v1/me/profil", "PUT", form);
  });
  if (hasil.ok) revalidatePath("/", "layout");
  return hasil;
}

export async function catatBagikan(id: string): Promise<Hasil> {
  return coba(() => api(konten(id, "/share"), "POST"));
}

export async function hapusKonten(id: string): Promise<Hasil> {
  const hasil = await coba(() => api(konten(id), "DELETE"));
  revalidatePath("/", "layout");
  return hasil;
}

/** Dipanggil saat halaman Notif tampil. refresh() memperbarui angka di menu. */
export async function tandaiNotifDibaca(sampai: string): Promise<Hasil> {
  const hasil = await coba(() => api("/v1/notifikasi/dibaca", "PUT", { sampai }));
  if (hasil.ok) refresh();
  return hasil;
}

/** Setelah unggah: buang halaman yang tersimpan di browser supaya Beranda dan Profil memuat konten baru. */
export async function segarkanHalaman(): Promise<void> {
  revalidatePath("/", "layout");
}
