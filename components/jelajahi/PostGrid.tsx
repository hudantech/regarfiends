import Link from "next/link";
import { Heart, Image03, Play, ShoppingBag01 } from "@untitledui-pro/icons/line";
import { formatCount } from "@/lib/format";
import type { FeedItem } from "@/lib/types";

function PostTile({ post, href }: { post: FeedItem; href: string }) {
  const isVideo = post.media.kind === "video";
  return (
    <Link href={href} data-testid="post-tile" className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface-chip">
      {post.media.kind === "video" ? (
        <video src={post.media.src} muted playsInline preload="metadata" className="size-full object-cover" aria-hidden />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.media.images[0]} alt="" className="size-full object-cover" />
      )}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/70 to-transparent" />
      {post.products[0] && (
        <span className="absolute top-2 left-2 flex max-w-[70%] items-center gap-1 rounded-md bg-black/45 px-1.5 py-1 text-[11px] font-semibold text-on-media backdrop-blur-sm">
          <ShoppingBag01 size={12} className="shrink-0" aria-hidden />
          <span className="truncate">{post.products[0].name}</span>
        </span>
      )}
      <span className="text-shadow-media absolute top-2 right-2 text-on-media">
        {isVideo ? (
          <Play size={18} className="icon-shadow-media fill-on-media" role="img" aria-hidden={false} aria-label="Video" />
        ) : (
          <Image03 size={18} className="icon-shadow-media" role="img" aria-hidden={false} aria-label="Foto" />
        )}
      </span>
      <span className="text-shadow-media absolute inset-x-2.5 bottom-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-on-media">
        <span className="truncate">@{post.creator.username}</span>
        <span className="flex shrink-0 items-center gap-0.5">
          <Heart size={12} className="fill-on-media" aria-hidden />
          {formatCount(post.likes)}
        </span>
      </span>
    </Link>
  );
}

/** Grid konten; dipakai panel kategori dan hasil cari. */
/** `hrefOf` menentukan tujuan tiap konten (tontonan kategori atau hasil cari); tanpa itu, Beranda. */
export default function PostGrid({ posts, hrefOf = (id) => `/#${id}` }: { posts: FeedItem[]; hrefOf?: (id: string) => string }) {
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3 lg:grid-cols-4">
      {posts.map((p) => (
        <PostTile key={p.id} post={p} href={hrefOf(p.id)} />
      ))}
    </div>
  );
}
