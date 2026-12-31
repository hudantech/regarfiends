import type { Creator, EarningEntry, Earnings, FeedItem, Notification, Post, Product } from "@/lib/types";
import type { Catalog } from "@/lib/unggah/rules";
import { catalogProducts } from "./catalog-products";
import * as dummy from "./dummy";
import { productMotifs } from "./product-motifs";
import taxonomy from "./taxonomy.json";

// Satu-satunya pintu ke data. Ganti isi fungsi-fungsi ini ke API/database nanti.

const withMotif = (p: Product): Product => (productMotifs[p.code] ? { ...p, motif: productMotifs[p.code] } : p);
const feedProducts: Product[] = dummy.products.map(withMotif);
const allProducts: Product[] = [...feedProducts, ...catalogProducts.map(withMotif)];

function findCreator(username: string): Creator {
  const creator = dummy.creators.find((c) => c.username === username);
  if (!creator) throw new Error(`Kreator tidak ditemukan: ${username}`);
  return creator;
}

function toFeedItem(post: Post): FeedItem {
  const { creator, productCodes, ...rest } = post;
  return {
    ...rest,
    creator: findCreator(creator),
    products: productCodes
      .map((code) => allProducts.find((p) => p.code === code))
      .filter((p): p is Product => p !== undefined),
  };
}

export async function getFeed(): Promise<FeedItem[]> {
  return dummy.posts.map(toFeedItem);
}

/** Tab Mengikuti: konten dari akun yang diikuti pengguna saat ini. */
export async function getFollowingFeed(): Promise<FeedItem[]> {
  return dummy.posts.filter((p) => dummy.followingUsernames.includes(p.creator)).map(toFeedItem);
}

/** Tab Teman: konten dari akun yang saling mengikuti dengan pengguna saat ini. */
export async function getFriendsFeed(): Promise<FeedItem[]> {
  const friends = dummy.followingUsernames.filter((u) => dummy.followerUsernames.includes(u));
  return dummy.posts.filter((p) => friends.includes(p.creator)).map(toFeedItem);
}

/** Satu akun di daftar Mengikuti/Pengikut, beserta hubungan ikut-mengikuti dengan pengguna saat ini. */
export type FollowEntry = { creator: Creator; iFollow: boolean; followsMe: boolean };

/** Akun yang diikuti pengguna saat ini. */
export async function getFollowing(): Promise<FollowEntry[]> {
  return dummy.followingUsernames.map((u) => ({ creator: findCreator(u), iFollow: true, followsMe: dummy.followerUsernames.includes(u) }));
}

/** Akun yang mengikuti pengguna saat ini. */
export async function getFollowers(): Promise<FollowEntry[]> {
  return dummy.followerUsernames.map((u) => ({ creator: findCreator(u), iFollow: dummy.followingUsernames.includes(u), followsMe: true }));
}

/** Username akun yang sedang masuk (prototipe: satu akun demo). */
export async function getCurrentUsername(): Promise<string> {
  return dummy.currentUsername;
}

/** Profil publik kreator lain: data akun, kontennya, dan hubungan ikut-mengikuti dengan pengguna saat ini. */
export async function getCreatorProfile(
  username: string,
): Promise<{ creator: Creator; posts: FeedItem[]; iFollow: boolean; followsMe: boolean } | undefined> {
  const creator = dummy.creators.find((c) => c.username === username);
  if (!creator) return undefined;
  return {
    creator,
    posts: dummy.posts.filter((p) => p.creator === username).map(toFeedItem),
    iFollow: dummy.followingUsernames.includes(username),
    followsMe: dummy.followerUsernames.includes(username),
  };
}

/** Satu konten dari feed server; undefined bila tidak ada. */
export async function getPost(id: string): Promise<FeedItem | undefined> {
  const post = dummy.posts.find((p) => p.id === id);
  return post ? toFeedItem(post) : undefined;
}

export async function getProducts(): Promise<Product[]> {
  return feedProducts;
}

export async function getCurrentUser(): Promise<{
  creator: Creator;
  posts: FeedItem[];
  liked: FeedItem[];
  earnings: Earnings;
}> {
  return {
    creator: findCreator(dummy.currentUsername),
    posts: dummy.posts.filter((p) => p.creator === dummy.currentUsername).map(toFeedItem),
    liked: dummy.posts.filter((p) => dummy.likedPostIds.includes(p.id)).map(toFeedItem),
    earnings: dummy.earnings,
  };
}

/** Rincian saldo dan riwayat masuk/keluar milik pengguna saat ini (terbaru dulu). */
export async function getEarningsDetail(): Promise<{ earnings: Earnings; history: EarningEntry[] }> {
  return { earnings: dummy.earnings, history: dummy.earningHistory };
}

/** Kreator lain (bukan pengguna saat ini), paling banyak pengikut lebih dulu. */
export async function getCreators(): Promise<Creator[]> {
  return dummy.creators
    .filter((c) => c.username !== dummy.currentUsername)
    .sort((a, b) => b.followers - a.followers);
}

export async function getNotifications(): Promise<Notification[]> {
  return dummy.notifications;
}

export async function getUnreadNotificationCount(): Promise<number> {
  return dummy.notifications.filter((n) => !n.read).length;
}

/** Kode produk favorit pengguna di RegarMarket (daftar simpanan akun RegarMarket). */
export async function getFavoriteProductCodes(): Promise<string[]> {
  return dummy.regarmarketFavoriteCodes;
}

/** Taksonomi Almari Saya, seluruh produk yang bisa disematkan, dan barcode packing yang dikenali. */
export async function getCatalog(): Promise<Catalog> {
  return { segments: taxonomy.segments, categories: taxonomy.categories, products: allProducts, barcodes: dummy.barcodes };
}
