import type { Cover } from "@/lib/my-posts/cover";

/** Nama tab feed di backend. */
export const FEED_TABS = ["teman", "mengikuti", "untukmu"] as const;
export type FeedTab = (typeof FEED_TABS)[number];

export type Product = {
  code: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  /** Thumbnail motif/desain RegarMarket; dipakai di luar feed. */
  motif?: string;
  kind?: KeranjangKind;
  categoryId?: string;
  segmentIds?: string[];
  sku?: string;
  /** Komisi kreator per pesanan, bila produknya disematkan di konten. */
  commission?: number;
};

export type KeranjangKind = "custom" | "ready";

export type Segment = { id: string; label: string; group: string; categoryIds: string[] };
export type Category = { id: string; label: string };

export type Creator = {
  username: string;
  displayName: string;
  bio: string;
  /** Alamat foto profil; tidak ada = tampil huruf pertama nama. */
  avatar?: string;
  followers: number;
  following: number;
  likes: number;
  verified?: boolean;
  /** Hanya ada bila datanya dari backend. */
  viewer?: { following: boolean };
};

/** Satu akun di daftar Mengikuti/Pengikut, beserta hubungan ikut-mengikuti dengan pengguna saat ini. */
export type FollowEntry = { creator: Creator; iFollow: boolean; followsMe: boolean };

export type Media = { kind: "video"; src: string } | { kind: "carousel"; images: string[] };

export type Post = {
  id: string;
  creator: string;
  media: Media;
  caption: string;
  productCodes: string[];
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  title?: string;
  route?: "content" | "testimonial";
  segmentId?: string;
  categoryId?: string;
};

export type FeedItem = Omit<Post, "creator" | "productCodes"> & {
  creator: Creator;
  products: Product[];
  /** Sampul pilihan kreator; `src` = gambar sampul sendiri. */
  cover?: Cover & { src?: string };
  /** Hanya ada bila kontennya dari backend: hubungan pengguna saat ini dengan konten ini. */
  viewer?: { liked: boolean; saved: boolean; following: boolean; own: boolean };
};

export type FeedPage = { items: FeedItem[]; /** Tidak ada = data dummy. */ nextCursor?: string | null };

export type Notification = {
  id: string;
  type: "like" | "comment" | "follow" | "sale";
  actor: string;
  /** Foto profil `actor`. */
  avatar?: string;
  text: string;
  time: string;
  read: boolean;
};

export type Earnings = {
  monthTotal: number;
  pending: number;
  /** Komisi valid yang sudah bisa ditarik kreator. */
  withdrawable: number;
  /** Komisi yang sedang dalam proses transfer ke rekening kreator. */
  inTransfer: number;
};
