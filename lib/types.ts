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

export type FeedItem = Omit<Post, "creator" | "productCodes"> & {
  creator: Creator;
  products: Product[];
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
