import type { Creator, Earnings, FeedItem, Notification, Post, Product } from "@/lib/types";
import type { Catalog } from "@/lib/unggah/rules";
import { catalogProducts } from "./catalog-products";
import * as dummy from "./dummy";
import taxonomy from "./taxonomy.json";

// Satu-satunya pintu ke data. Ganti isi fungsi-fungsi ini ke API/database nanti.

const allProducts: Product[] = [...dummy.products, ...catalogProducts];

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

export async function getProducts(): Promise<Product[]> {
  return dummy.products;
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
