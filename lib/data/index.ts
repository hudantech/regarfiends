import type { Creator, Earnings, FeedItem, Notification, Post, Product } from "@/lib/types";
import { FRONT_PAGE_MAX } from "@/lib/front-page";
import type { Catalog } from "@/lib/unggah/rules";
import { catalogProducts } from "./catalog-products";
import { creatorPosts } from "./creator-posts";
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

/** Semua konten di server, termasuk konten lama kreator yang tidak tampil di Beranda. */
const allPosts: Post[] = [...dummy.posts, ...creatorPosts];

/** Satu konten dari server; undefined bila tidak ada. */
export async function getPost(id: string): Promise<FeedItem | undefined> {
  const post = allPosts.find((p) => p.id === id);
  return post ? toFeedItem(post) : undefined;
}

/** Front page: konten yang dibuka, lalu konten keranjang kuning lain dari kreator yang sama. */
export async function getFrontPage(id: string): Promise<FeedItem[]> {
  const opened = await getPost(id);
  if (!opened) return [];
  const others = allPosts
    .filter((p) => p.creator === opened.creator.username && p.id !== id)
    .map(toFeedItem)
    .filter((p) => p.products.length > 0);
  return [opened, ...others].slice(0, FRONT_PAGE_MAX);
}

/** Kreator pemilik link referral; undefined bila username tidak dikenal. */
export async function getReferrer(username: string): Promise<Creator | undefined> {
  return dummy.creators.find((c) => c.username === username);
}

export async function getProducts(): Promise<Product[]> {
  return feedProducts;
}

export async function getCurrentUser(): Promise<{
  creator: Creator;
  posts: FeedItem[];
  saved: FeedItem[];
  earnings: Earnings;
}> {
  return {
    creator: findCreator(dummy.currentUsername),
    posts: dummy.posts.filter((p) => p.creator === dummy.currentUsername).map(toFeedItem),
    saved: dummy.posts.filter((p) => dummy.savedPostIds.includes(p.id)).map(toFeedItem),
    earnings: dummy.earnings,
  };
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

/** Taksonomi Almari Saya, seluruh produk yang bisa disematkan, dan barcode packing yang dikenali. */
export async function getCatalog(): Promise<Catalog> {
  return { segments: taxonomy.segments, categories: taxonomy.categories, products: allProducts, barcodes: dummy.barcodes };
}
