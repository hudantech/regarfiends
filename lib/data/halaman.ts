import { apiAktif } from "@/lib/api";
import { getAkun, isSignedIn } from "@/lib/session";
import type { Creator, FeedPage, FeedTab, Notification } from "@/lib/types";
import type { Catalog } from "@/lib/unggah/rules";
import * as backend from "./backend";
import * as dummy from "./dummy";
import { getCatalog, getFeed, getFollowingFeed, getFriendsFeed, getNotifications } from "./index";

// Data siap pakai per halaman, dari backend atau dummy.

/** Satu halaman sebuah tab. Data dummy selalu utuh dalam satu halaman. */
export async function getFeedPage(tab: FeedTab, cursor?: string): Promise<FeedPage> {
  if (apiAktif()) return backend.getFeedPage(tab, cursor);
  return { items: await { untukmu: getFeed, mengikuti: getFollowingFeed, teman: getFriendsFeed }[tab]() };
}

/** Pengguna saat ini sebagai penulis komentar. Untuk tamu isinya tidak pernah tampil. */
async function getSaya(): Promise<Creator> {
  if (!apiAktif()) return dummy.creators.find((c) => c.username === dummy.currentUsername)!;
  const akun = (await getAkun()) ?? { username: "kamu", displayName: "Kamu" };
  return { bio: "", followers: 0, following: 0, likes: 0, ...akun };
}

/** Katalog hanya dipakai konten yang tersimpan di browser (data dummy). */
const KATALOG_KOSONG: Catalog = { segments: [], categories: [], products: [], barcodes: [] };

/** Pengguna dan katalog untuk <Feed> berisi daftar tetap: hasil cari dan kategori Jelajahi. */
export async function getTontonanProps() {
  return { me: await getSaya(), catalog: apiAktif() ? KATALOG_KOSONG : await getCatalog() };
}

/** Isi awal <Feed>: halaman pertama ketiga tab. `cursors` hanya ada bila datanya dari backend. */
export async function getFeedProps() {
  const [friends, following, untukmu, me] = await Promise.all([getFeedPage("teman"), getFeedPage("mengikuti"), getFeedPage("untukmu"), getSaya()]);
  const lists = { items: untukmu.items, following: following.items, friends: friends.items, me };
  if (!apiAktif()) return { ...lists, catalog: await getCatalog() };
  const cursors = { Teman: friends.nextCursor ?? null, Mengikuti: following.nextCursor ?? null, Untukmu: untukmu.nextCursor ?? null };
  return { ...lists, cursors, catalog: KATALOG_KOSONG };
}

/**
 * Halaman Notif; kosong untuk tamu. `sampai` = notifikasi terbaru, bila ada yang belum dibaca di backend.
 * Notifikasi dummy sama untuk semua orang.
 */
export async function getNotifPage(): Promise<{ items: Notification[]; sampai?: string }> {
  if (!apiAktif()) return { items: await getNotifications() };
  if (!(await isSignedIn())) return { items: [] };
  const items = await getNotifications();
  return { items, sampai: items.some((n) => !n.read) ? items[0].id : undefined };
}

/** Konten yang halamannya disiapkan saat build; konten lain dirender saat dibuka. */
export function getStaticPostIds(): string[] {
  return dummy.posts.map((p) => p.id);
}

/** Sama seperti getStaticPostIds, untuk profil kreator. */
export function getStaticUsernames(): string[] {
  return dummy.creators.map((c) => c.username);
}

/**
 * Katalog untuk halaman unggah. Dari backend isinya hanya yang dibutuhkan: produk berkode `codes` dan template terbaru.
 * Segmen tidak dipakai lagi, jadi kosong.
 */
export async function getUnggahCatalog(codes: string[]): Promise<Catalog> {
  if (!apiAktif()) return getCatalog();
  const [picked, latest] = await Promise.all([
    Promise.all(codes.map(backend.getTemplate)),
    backend.getTemplateTerbaru(),
  ]);
  const products = new Map([...picked, ...latest].flatMap((p) => (p ? [[p.code, p] as const] : [])));
  return { segments: [], categories: [], products: [...products.values()], barcodes: dummy.barcodes };
}
