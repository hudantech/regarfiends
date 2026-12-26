"use server";

import { refresh, revalidatePath } from "next/cache";
import { api, ApiError } from "@/lib/api";

// Interaksi yang disimpan ke backend. Siapa penggunanya selalu dibaca dari sesi, bukan dari browser.

export type Hasil = { ok: true } | { ok: false; message: string };

async function coba(kerja: () => Promise<unknown>): Promise<Hasil> {
  try {
    await kerja();
    return { ok: true };
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) return { ok: false, message: error.message };
    console.error(error);
    return { ok: false, message: "Belum tersimpan. Coba lagi." };
  }
}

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
