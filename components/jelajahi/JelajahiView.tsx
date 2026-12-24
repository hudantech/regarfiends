"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckVerified01, Image03, Play, SearchLg } from "@untitledui-pro/icons/line";
import PesanLink from "@/components/keranjang/PesanLink";
import Chip from "@/components/ui/Chip";
import Avatar from "@/components/ui/Avatar";
import ProductThumb from "@/components/ui/ProductThumb";
import MasukSheet from "@/components/session/MasukSheet";
import { useSakelar } from "@/components/feed/useSakelar";
import { aturIkuti } from "@/lib/feed-actions";
import { formatCount, formatRupiah } from "@/lib/format";
import { useSignedIn } from "@/lib/session-client";
import { postPath } from "@/lib/share";
import { trendingHashtags } from "@/lib/hashtags";
import type { Creator, FeedItem, Product } from "@/lib/types";

const FILTERS = ["Semua", "Video", "Foto"] as const;
type Filter = (typeof FILTERS)[number];

function matches(query: string, ...fields: string[]) {
  return fields.some((f) => f.toLowerCase().includes(query));
}

function PostTile({ post }: { post: FeedItem }) {
  const isVideo = post.media.kind === "video";
  return (
    <Link href={post.viewer ? postPath(post.id) : `/#${post.id}`} data-testid="post-tile" className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface-chip">
      {post.media.kind === "video" ? (
        <video src={post.media.src} muted playsInline preload="metadata" className="size-full object-cover" aria-hidden />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.media.images[0]} alt="" className="size-full object-cover" />
      )}
      <span className="text-shadow-media absolute top-2 right-2 text-on-media">
        {isVideo ? <Play size={18} className="icon-shadow-media fill-on-media" role="img" aria-hidden={false} aria-label="Video" /> : <Image03 size={18} className="icon-shadow-media" role="img" aria-hidden={false} aria-label="Foto" />}
      </span>
      <span className="text-shadow-media absolute inset-x-2 bottom-2 flex flex-col text-on-media">
        <span className="line-clamp-2 text-xs">{post.caption}</span>
        <span className="text-xs font-semibold">@{post.creator.username} · ♥ {formatCount(post.likes)}</span>
      </span>
    </Link>
  );
}

function ProductTile({ product }: { product: Product }) {
  return (
    <div data-testid="product-tile" className="flex flex-col gap-1">
      <div className="relative aspect-square overflow-hidden rounded-2xl">
        <ProductThumb product={product} rounded="rounded-2xl" />
      </div>
      <span className="line-clamp-2 text-sm text-ink">{product.name}</span>
      <span className="text-base leading-[1.3] font-bold text-ink">{formatRupiah(product.price)}</span>
      <span className="flex items-center justify-between gap-2">
        <span className="text-xs text-ink-muted">{product.category}</span>
        {/* Tanpa kreator di Jelajahi: ref "regarfriends" (tidak ada komisi kreator). */}
        <PesanLink product={product} creator="regarfriends" />
      </span>
    </div>
  );
}

function CreatorCard({ creator }: { creator: Creator }) {
  const live = creator.viewer !== undefined;
  const signedIn = useSignedIn();
  const [loginOpen, setLoginOpen] = useState(false);
  const ikuti = useSakelar(`ikuti:${creator.username}`, creator.viewer?.following ?? false, signedIn || !live, live ? (a) => aturIkuti(creator.username, a) : null);
  const following = ikuti.aktif;
  return (
    <div className="flex w-36 shrink-0 flex-col items-center gap-1 rounded-2xl border border-hairline p-3 text-center">
      <Avatar creator={creator} size={56} />
      <span className="flex max-w-full items-center gap-1 text-sm font-semibold text-ink">
        <span className="truncate">{creator.displayName}</span>
        {creator.verified && <CheckVerified01 size={14} className="shrink-0 fill-regar-orange text-on-media" role="img" aria-hidden={false} aria-label="Terverifikasi" />}
      </span>
      <span className="max-w-full truncate text-xs text-ink-muted">@{creator.username}</span>
      <span className="text-xs text-ink-muted">{formatCount(creator.followers)} pengikut</span>
      <button
        type="button"
        onClick={() => (live && !signedIn ? setLoginOpen(true) : ikuti.ganti())}
        aria-label={following ? `Berhenti mengikuti @${creator.username}` : `Ikuti @${creator.username}`}
        className={`mt-1 min-h-9 w-full rounded-full text-sm font-semibold ${
          following ? "border border-hairline text-ink" : "bg-regar-orange text-on-media active:bg-regar-orange-pressed"
        }`}
      >
        {following ? "Mengikuti" : "Ikuti"}
      </button>
      <MasukSheet reason={loginOpen && !signedIn ? "follow" : null} username={creator.username} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

export default function JelajahiView({ posts, products, creators }: { posts: FeedItem[]; products: Product[]; creators: Creator[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("Semua");
  const q = query.trim().toLowerCase();

  const shownPosts = useMemo(
    () =>
      posts.filter((p) => {
        if (filter === "Video" && p.media.kind !== "video") return false;
        if (filter === "Foto" && p.media.kind !== "carousel") return false;
        return !q || matches(q, p.caption, p.creator.username, ...p.products.flatMap((x) => [x.name, x.code]));
      }),
    [posts, filter, q],
  );
  const shownProducts = useMemo(() => products.filter((p) => !q || matches(q, p.name, p.code)), [products, q]);
  const empty = shownPosts.length === 0 && shownProducts.length === 0;
  const tags = useMemo(() => trendingHashtags(posts.map((p) => p.caption), 6), [posts]);

  return (
    <div className="flex flex-col gap-4 px-4 pb-6">
      <label className="flex h-11 items-center gap-2 rounded-xl border border-hairline bg-canvas px-3 focus-within:border-regar-orange">
        <SearchLg size={20} className="text-ink-muted" aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari konten atau produk…"
          aria-label="Cari konten atau produk"
          className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
        />
      </label>

      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <Chip key={f} label={f} selected={filter === f} onClick={() => setFilter(f)} />
        ))}
      </div>

      {!q && (
        <>
          <section className="flex flex-col gap-2">
            <h2 className="text-base font-semibold text-ink">Tagar populer</h2>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setQuery(t)}
                  className="min-h-9 rounded-full bg-surface-chip px-3 text-sm font-medium text-ink"
                >
                  {t}
                </button>
              ))}
            </div>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className="text-base font-semibold text-ink">Kreator populer</h2>
            <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4">
              {creators.map((c) => (
                <CreatorCard key={c.username} creator={c} />
              ))}
            </div>
          </section>
        </>
      )}

      {empty ? (
        <p className="py-12 text-center text-sm text-ink-muted">Tidak ada hasil untuk “{query.trim()}”</p>
      ) : (
        <>
          {shownPosts.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-ink">Konten</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {shownPosts.map((p) => (
                  <PostTile key={p.id} post={p} />
                ))}
              </div>
            </section>
          )}
          {shownProducts.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-base font-semibold text-ink">Produk Regar</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {shownProducts.map((p) => (
                  <ProductTile key={p.code} product={p} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
