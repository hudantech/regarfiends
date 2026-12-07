import type { Creator, Earnings, FeedItem, Notification, Post, Product } from "@/lib/types";
import * as dummy from "./dummy";

// Satu-satunya pintu ke data. Ganti isi fungsi-fungsi ini ke API/database nanti.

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
      .map((code) => dummy.products.find((p) => p.code === code))
      .filter((p): p is Product => p !== undefined),
  };
}

export async function getFeed(): Promise<FeedItem[]> {
  return dummy.posts.map(toFeedItem);
}

export async function getProducts(): Promise<Product[]> {
  return dummy.products;
}

export async function getCurrentUser(): Promise<{ creator: Creator; posts: FeedItem[]; earnings: Earnings }> {
  return {
    creator: findCreator(dummy.currentUsername),
    posts: dummy.posts.filter((p) => p.creator === dummy.currentUsername).map(toFeedItem),
    earnings: dummy.earnings,
  };
}

export async function getNotifications(): Promise<Notification[]> {
  return dummy.notifications;
}
