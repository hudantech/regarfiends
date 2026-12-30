import { unstable_rethrow } from "next/navigation";
import { apiAktif } from "@/lib/api";
import type { StoredPost } from "@/lib/my-posts/store";
import type { Creator, Earnings, FeedItem, Notification, Post, Product } from "@/lib/types";
import type { Catalog } from "@/lib/unggah/rules";
import * as backend from "./backend";
import { catalogProducts } from "./catalog-products";
import * as dummy from "./dummy";
import { productMotifs } from "./product-motifs";
import taxonomy from "./taxonomy.json";

// Satu-satunya pintu ke data. Dengan API_URL dan API_KEY datanya dari backend (backend.ts), tanpa itu dummy.
// Yang masih selalu dummy: penghasilan dan barcode packing.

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
  if (apiAktif()) return backend.getFeed();
  return dummy.posts.map(toFeedItem);
}

/** Data dummy untuk tab Mengikuti: konten dari akun yang diikuti pengguna saat ini. */
export async function getFollowingFeed(): Promise<FeedItem[]> {
  return dummy.posts.filter((p) => dummy.followingUsernames.includes(p.creator)).map(toFeedItem);
}

/** Data dummy untuk tab Teman: konten dari akun yang saling mengikuti dengan pengguna saat ini. */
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

/** Satu konten dari feed server; undefined bila tidak ada. */
export async function getPost(id: string): Promise<FeedItem | undefined> {
  if (apiAktif()) return backend.getPost(id);
  const post = dummy.posts.find((p) => p.id === id);
  return post ? toFeedItem(post) : undefined;
}

export async function getProducts(): Promise<Product[]> {
  if (apiAktif()) return backend.getTemplateTerbaru();
  return feedProducts;
}

export async function getCurrentUser(): Promise<{
  creator: Creator;
  posts: FeedItem[];
  liked: FeedItem[];
  earnings: Earnings;
  /** Draf di backend; undefined = draf disimpan di browser (data dummy). */
  drafts?: StoredPost[];
}> {
  if (apiAktif()) return { ...(await backend.getMe()), earnings: dummy.earnings };
  return {
    creator: findCreator(dummy.currentUsername),
    posts: dummy.posts.filter((p) => p.creator === dummy.currentUsername).map(toFeedItem),
    liked: dummy.posts.filter((p) => dummy.likedPostIds.includes(p.id)).map(toFeedItem),
    earnings: dummy.earnings,
  };
}

/** Kreator lain (bukan pengguna saat ini), paling banyak pengikut lebih dulu. */
export async function getCreators(): Promise<Creator[]> {
  if (apiAktif()) return backend.getCreators();
  return dummy.creators
    .filter((c) => c.username !== dummy.currentUsername)
    .sort((a, b) => b.followers - a.followers);
}

export async function getNotifications(): Promise<Notification[]> {
  if (apiAktif()) return backend.getNotifications();
  return dummy.notifications;
}

export async function getUnreadNotificationCount(): Promise<number> {
  if (!apiAktif()) return dummy.notifications.filter((n) => !n.read).length;
  try {
    return await backend.getUnreadCount();
  } catch (error) {
    unstable_rethrow(error); // Sinyal prerender milik Next, bukan galat.
    console.error(error); // Angka di menu tidak boleh menggagalkan halamannya.
    return 0;
  }
}

/** Kode produk favorit pengguna di RegarMarket (daftar simpanan akun RegarMarket). */
export async function getFavoriteProductCodes(): Promise<string[]> {
  if (apiAktif()) return backend.getFavoriteCodes();
  return dummy.regarmarketFavoriteCodes;
}

/** Taksonomi Almari Saya, seluruh produk yang bisa disematkan, dan barcode packing yang dikenali. */
export async function getCatalog(): Promise<Catalog> {
  return { segments: taxonomy.segments, categories: taxonomy.categories, products: allProducts, barcodes: dummy.barcodes };
}
