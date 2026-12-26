import { apiAktif } from "@/lib/api";
import { isSignedIn } from "@/lib/session";
import type { FeedPage, FeedTab, Notification } from "@/lib/types";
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

/** Isi awal <Feed>: halaman pertama ketiga tab. `cursors` hanya ada bila datanya dari backend. */
export async function getFeedProps() {
  const [friends, following, untukmu] = await Promise.all([getFeedPage("teman"), getFeedPage("mengikuti"), getFeedPage("untukmu")]);
  const lists = { items: untukmu.items, following: following.items, friends: friends.items, me: dummy.creators.find((c) => c.username === dummy.currentUsername)! };
  // `me` dan katalog hanya untuk konten yang tersimpan di browser (data dummy).
  if (!apiAktif()) return { ...lists, catalog: await getCatalog() };
  const cursors = { Teman: friends.nextCursor ?? null, Mengikuti: following.nextCursor ?? null, Untukmu: untukmu.nextCursor ?? null };
  return { ...lists, cursors, catalog: { segments: [], categories: [], products: [], barcodes: [] } };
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
