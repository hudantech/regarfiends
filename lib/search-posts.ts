import type { FeedItem } from "@/lib/types";

/** Cocokkan kata kunci (tanpa membedakan huruf besar/kecil) ke caption, username, dan produk yang ditandai. */
export function searchPosts(posts: FeedItem[], query: string): FeedItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return posts.filter((p) => [p.caption, p.creator.username, ...p.products.flatMap((x) => [x.name, x.code])].some((f) => f.toLowerCase().includes(q)));
}
