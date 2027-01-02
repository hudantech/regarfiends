import { unstable_rethrow } from "next/navigation";
import { apiAktif } from "@/lib/api";
import type { StoredPost } from "@/lib/my-posts/store";
import type { CommentAuthor, CommentItem, Creator, EarningEntry, Earnings, FeedItem, FollowEntry, Notification, Post, Product, RawComment } from "@/lib/types";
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

/** Penulis komentar: kreator terdaftar, atau penonton biasa (nama dari username). */
function commentAuthor(username: string): CommentAuthor {
  const c = dummy.creators.find((x) => x.username === username);
  return c ? { username, displayName: c.displayName, verified: c.verified } : { username, displayName: username };
}

const toComment = (c: RawComment): CommentItem => ({ ...c, author: commentAuthor(c.author), replies: (c.replies ?? []).map(toComment) });

function toFeedItem(post: Post): FeedItem {
  const { creator, productCodes, ...rest } = post;
  return {
    ...rest,
    thread: (dummy.commentThreads[post.id] ?? dummy.genericComments).map(toComment),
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

/** Konten untuk Jelajahi: feed Beranda ditambah konten khusus Jelajahi. */
export async function getExploreFeed(): Promise<FeedItem[]> {
  return [...dummy.posts, ...dummy.explorePosts].map(toFeedItem);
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

export type { FollowEntry };

/** Akun yang diikuti pengguna saat ini. */
export async function getFollowing(): Promise<FollowEntry[]> {
  if (apiAktif()) return backend.getFollows("mengikuti");
  return dummy.followingUsernames.map((u) => ({ creator: findCreator(u), iFollow: true, followsMe: dummy.followerUsernames.includes(u) }));
}

/** Akun yang mengikuti pengguna saat ini. */
export async function getFollowers(): Promise<FollowEntry[]> {
  if (apiAktif()) return backend.getFollows("pengikut");
  return dummy.followerUsernames.map((u) => ({ creator: findCreator(u), iFollow: dummy.followingUsernames.includes(u), followsMe: true }));
}

/** Cari akun lain berdasarkan username atau nama tampilan; pengikut terbanyak dulu. */
export async function searchCreators(query: string): Promise<FollowEntry[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return (await getCreators())
    .filter((c) => c.username.toLowerCase().includes(q) || c.displayName.toLowerCase().includes(q))
    .map((c) => ({ creator: c, iFollow: dummy.followingUsernames.includes(c.username), followsMe: dummy.followerUsernames.includes(c.username) }));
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

/** Rincian saldo dan riwayat masuk/keluar milik pengguna saat ini (terbaru dulu). */
export async function getEarningsDetail(): Promise<{ earnings: Earnings; history: EarningEntry[] }> {
  return { earnings: dummy.earnings, history: dummy.earningHistory };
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
