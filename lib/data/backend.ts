import { api, ApiError } from "@/lib/api";
import type { StoredPost } from "@/lib/my-posts/store";
import { formatSelang } from "@/lib/format";
import type { Creator, FeedItem, FeedPage, FeedTab, FollowEntry, KomentarPage, Notification, Product } from "@/lib/types";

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

const lanjutan = (cursor?: string) => (cursor ? `?${new URLSearchParams({ cursor })}` : "");

export async function getKomentar(postId: string, cursor?: string): Promise<KomentarPage> {
  return api<KomentarPage>(`/v1/posts/${encodeURIComponent(postId)}/comments${lanjutan(cursor)}`);
}

export async function getBalasan(komentarId: string, cursor?: string): Promise<KomentarPage> {
  return api<KomentarPage>(`/v1/comments/${encodeURIComponent(komentarId)}/replies${lanjutan(cursor)}`);
}

/** Konten yang punya segmen, untuk tab kategori di Jelajahi. */
export async function getJelajah(): Promise<FeedItem[]> {
  return (await api<{ items: FeedItem[] }>("/v1/jelajah")).items;
}

export async function cariKonten(q: string): Promise<FeedItem[]> {
  return (await api<{ items: FeedItem[] }>(`/v1/cari?${new URLSearchParams({ q })}`)).items;
}

export async function cariAkun(q: string): Promise<FollowEntry[]> {
  return (await api<{ items: FollowEntry[] }>(`/v1/cari?${new URLSearchParams({ q, jenis: "akun" })}`)).items;
}

export type ProfilKreator = FollowEntry & { posts: FeedItem[]; /** Profil pengguna saat ini sendiri. */ own: boolean };

export async function getProfil(username: string): Promise<ProfilKreator | undefined> {
  return bilaAda(api<ProfilKreator>(`/v1/users/${encodeURIComponent(username)}`));
}

export async function getCreators(): Promise<Creator[]> {
  return (await api<{ items: Creator[] }>("/v1/creators")).items;
}

export async function getFollows(daftar: "mengikuti" | "pengikut"): Promise<FollowEntry[]> {
  return (await api<{ items: FollowEntry[] }>(`/v1/me/${daftar}`)).items;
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

type NotifApi = {
  id: string;
  type: "suka" | "komentar" | "balasan" | "suka_komentar" | "ikuti";
  actor: string;
  avatar?: string;
  media: "video" | "foto" | null;
  body: string | null;
  createdAt: string;
  read: boolean;
};

const kutip = (body: string | null) => {
  const chars = [...(body ?? "")];
  return `"${chars.length > 80 ? `${chars.slice(0, 80).join("").trimEnd()}…` : chars.join("")}"`;
};

const NOTIF: Record<NotifApi["type"], { type: Notification["type"]; text: (n: NotifApi) => string }> = {
  suka: { type: "like", text: (n) => `menyukai ${n.media === "foto" ? "foto" : "video"}mu` },
  komentar: { type: "comment", text: (n) => `berkomentar: ${kutip(n.body)}` },
  balasan: { type: "comment", text: (n) => `membalas komentarmu: ${kutip(n.body)}` },
  suka_komentar: { type: "like", text: (n) => `menyukai komentarmu: ${kutip(n.body)}` },
  ikuti: { type: "follow", text: () => "mulai mengikutimu" },
};

/** Notifikasi terbaru, paling banyak 30. */
export async function getNotifications(): Promise<Notification[]> {
  const { items } = await api<{ items: NotifApi[] }>("/v1/notifikasi");
  return items.map((n) => ({ id: n.id, type: NOTIF[n.type].type, actor: n.actor, avatar: n.avatar, text: NOTIF[n.type].text(n), time: formatSelang(n.createdAt), read: n.read }));
}

export async function getUnreadCount(): Promise<number> {
  return (await api<{ unread: number }>("/v1/notifikasi/jumlah")).unread;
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
