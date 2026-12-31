import type { FeedItem, Segment } from "@/lib/types";

/** Tab kategori Jelajahi, dipetakan ke grup segmen Almari Saya. */
export const KATEGORI = [
  { id: "pekerjaan", label: "Pekerjaan", groups: ["Pekerjaan"] },
  { id: "olahraga", label: "Olahraga", groups: ["Olahraga"] },
  { id: "hobi-komunitas", label: "Hobi & Komunitas", groups: ["Hobi", "Komunitas"] },
  { id: "instansi", label: "Instansi/Lembaga", groups: ["Sekolah/Kampus"] },
  { id: "event", label: "Event", groups: ["Event"] },
] as const;
export type KategoriId = (typeof KATEGORI)[number]["id"];

export const findKategori = (id: string | undefined) => KATEGORI.find((k) => k.id === id);

/** Segmen milik satu kategori. */
export function kategoriSegments(kategoriId: KategoriId, segments: Segment[]): Segment[] {
  const groups: readonly string[] = findKategori(kategoriId)!.groups;
  return segments.filter((s) => groups.includes(s.group));
}

/** Konten satu kategori; dengan `segment`, hanya sub-kategori itu. */
export function kategoriPosts(posts: FeedItem[], kategoriId: KategoriId, segments: Segment[], segment?: string | null): FeedItem[] {
  const ids = new Set(segment ? [segment] : kategoriSegments(kategoriId, segments).map((s) => s.id));
  return posts.filter((p) => p.segmentId && ids.has(p.segmentId));
}
