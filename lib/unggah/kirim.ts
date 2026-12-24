import type { StoredPost } from "@/lib/my-posts/store";

/**
 * Simpan konten ke backend; mengembalikan id-nya. `draftId`: perbarui draf itu.
 * `files` kosong/undefined = pertahankan media draf yang sudah tersimpan.
 */
export async function kirimKonten(post: StoredPost, draftId?: string, files?: Blob[], coverFile?: Blob | null): Promise<string> {
  const { status, title, caption, productCode, commission, cover } = post;
  const form = new FormData();
  form.set("data", JSON.stringify({ status, title, caption, productCode, commission, cover }));
  for (const f of files ?? []) form.append("media", f);
  if (coverFile) form.set("cover", coverFile);

  const res = await fetch(draftId ? `/api/konten/${encodeURIComponent(draftId)}` : "/api/konten", { method: draftId ? "PUT" : "POST", body: form }).catch(() => null);
  if (!res) throw new Error("Koneksi terputus. Kontenmu belum tersimpan, coba lagi.");
  const data = (await res.json().catch(() => null)) as { id?: string; message?: string } | null;
  if (!res.ok || !data?.id) throw new Error(data?.message ?? "Konten belum tersimpan. Coba lagi.");
  return data.id;
}

/** Berkas draf dari backend. Kosong bila gagal: pengguna bisa memilih medianya lagi, dan yang lama tetap tersimpan. */
export async function unduh(urls: string[]): Promise<Blob[]> {
  try {
    return await Promise.all(
      urls.map(async (url) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(url);
        return res.blob();
      }),
    );
  } catch {
    return [];
  }
}
