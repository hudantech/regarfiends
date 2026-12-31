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
};

export type KeranjangKind = "custom" | "ready";

export type Segment = { id: string; label: string; group: string; categoryIds: string[] };
export type Category = { id: string; label: string };

export type Creator = {
  username: string;
  displayName: string;
  bio: string;
  followers: number;
  following: number;
  likes: number;
  verified?: boolean;
};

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

/** Komentar mentah di data: penulis berupa username. */
export type RawComment = { id: string; author: string; text: string; time: string; likes: number; replies?: RawComment[] };

export type CommentAuthor = Pick<Creator, "username" | "displayName" | "verified">;

/** Komentar siap tampil; balasan hanya satu tingkat. */
export type CommentItem = { id: string; author: CommentAuthor; text: string; time: string; likes: number; replies: CommentItem[] };

export type FeedItem = Omit<Post, "creator" | "productCodes"> & {
  creator: Creator;
  products: Product[];
  /** Komentar konten (contoh); komentar baru pengguna disimpan terpisah di perangkat. */
  thread?: CommentItem[];
};

export type Notification = {
  id: string;
  type: "like" | "comment" | "follow" | "sale";
  actor: string;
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

/**
 * Satu baris riwayat saldo. Masuk: komisi dari pesanan yang sudah valid. Keluar: penarikan ke rekening atau komisi yang batal.
 * Komisi yang masih tertahan belum menjadi saldo, jadi tidak tercatat di riwayat.
 * amount selalu positif; arah ditentukan `direction`.
 */
export type EarningEntry = {
  id: string;
  direction: "in" | "out";
  kind: "komisi" | "penarikan" | "batal";
  title: string;
  detail: string;
  amount: number;
  /** Tanggal ISO (YYYY-MM-DD) dan jam lokal (HH.MM). */
  date: string;
  time: string;
  status: "dapat-ditarik" | "ditransfer" | "berhasil" | "dibatalkan";
};
