import { api, ApiError } from "@/lib/api";
import type { StoredPost } from "@/lib/my-posts/store";
import type { Creator, FeedItem, FeedPage, FeedTab, Product } from "@/lib/types";

// Data dari backend Express. Dipakai lewat lib/data/index.ts dan lib/data/halaman.ts, tidak langsung dari komponen.

/** Hasil dari backend, atau undefined bila datanya tidak ada. */
async function bilaAda<T>(permintaan: Promise<T>): Promise<T | undefined> {
  try {
    return await permintaan;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}

export async function getFeedPage(tab: FeedTab, cursor?: string): Promise<FeedPage> {
  return api<FeedPage>(`/v1/feed?${new URLSearchParams({ tab, ...(cursor ? { cursor } : {}) })}`);
}

export async function getFeed(): Promise<FeedItem[]> {
  return (await api<FeedPage>("/v1/feed?limit=30")).items;
}

export async function getPost(id: string): Promise<FeedItem | undefined> {
  return bilaAda(api<FeedItem>(`/v1/posts/${encodeURIComponent(id)}`));
}

export async function getCreators(): Promise<Creator[]> {
  return (await api<{ items: Creator[] }>("/v1/creators")).items;
}

export async function getTemplateTerbaru(): Promise<Product[]> {
  return (await api<{ items: Product[] }>("/v1/template-desain?limit=12")).items;
}

/** Satu produk dari kodenya; undefined bila tidak bisa ditautkan. */
export async function getTemplate(code: string): Promise<Product | undefined> {
  return bilaAda(api<Product>(`/v1/template-desain/${encodeURIComponent(code)}`));
}

export async function getFavoriteCodes(): Promise<string[]> {
  return (await api<{ items: string[] }>("/v1/template-desain/favorit")).items;
}

function toDraft({ id, media, cover, products: [product], title, caption }: FeedItem): StoredPost {
  const urls = media.kind === "video" ? [media.src] : media.images;
  return {
    id,
    status: "draft",
    createdAt: 0,
    route: "content",
    segmentId: "",
    categoryId: product?.categoryId ?? null,
    kind: product?.kind ?? "custom",
    sku: null,
    productCode: product?.code ?? null,
    withBasket: Boolean(product),
    po: null,
    barcode: null,
    title: title ?? "",
    caption,
    commission: product?.commission ?? null,
    media: urls.length > 0 ? { kind: media.kind, count: urls.length } : null,
    cover,
    urls,
    coverUrl: cover?.src,
  };
}

export async function getMe(): Promise<{ creator: Creator; posts: FeedItem[]; liked: FeedItem[]; drafts: StoredPost[] }> {
  const me = await api<{ creator: Creator; posts: FeedItem[]; liked: FeedItem[]; drafts: FeedItem[] }>("/v1/me");
  return { ...me, drafts: me.drafts.map(toDraft) };
}
