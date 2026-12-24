import { extractHashtags } from "@/lib/hashtags";
import type { Catalog } from "@/lib/unggah/rules";
import type { Creator, FeedItem, Product } from "@/lib/types";
import type { StoredPost } from "./store";

/** Hashtag otomatis dari label segmen, mis. "Bulu Tangkis" → "#BuluTangkis". */
export function segmentHashtag(label: string): string {
  return `#${label.replace(/[^\p{L}\p{N}]/gu, "")}`;
}

export function toFeedItem(post: StoredPost, creator: Creator, catalog: Catalog, urls: string[]): FeedItem {
  const segment = catalog.segments.find((s) => s.id === post.segmentId);
  const product = post.withBasket ? catalog.products.find((p) => p.code === post.productCode) : undefined;
  const tag = segment ? segmentHashtag(segment.label) : "";
  const hasTag = tag && extractHashtags(post.caption).includes(tag.toLowerCase());
  const caption = [post.caption.trim(), hasTag ? "" : tag].filter(Boolean).join(" ");
  return {
    id: post.id,
    creator,
    media: post.media?.kind === "carousel" ? { kind: "carousel", images: urls } : { kind: "video", src: urls[0] ?? "" },
    caption,
    title: post.title || undefined,
    route: post.route,
    segmentId: post.segmentId,
    categoryId: post.categoryId ?? undefined,
    // Harga untuk pembeli: harga produk + komisi pilihan kreator.
    products: product ? [{ ...product, price: product.price + (post.commission ?? 0) } satisfies Product] : [],
    likes: 0,
    comments: 0,
    saves: 0,
    shares: 0,
  };
}
