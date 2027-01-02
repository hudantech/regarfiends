import Link from "next/link";
import { Image03, Play } from "@untitledui-pro/icons/line";
import CoverView from "@/components/ui/CoverView";
import { formatCount } from "@/lib/format";
import { coverFits, coverSource } from "@/lib/my-posts/cover";
import { postPath } from "@/lib/share";
import type { FeedItem } from "@/lib/types";

/** Satu konten di grid profil: sampul + jumlah suka. */
export default function Tile({ post }: { post: FeedItem }) {
  const urls = post.media.kind === "video" ? [post.media.src] : post.media.images;
  const source = post.cover ? coverSource(post.cover, post.media.kind, urls, post.cover.src ?? null) : null;
  return (
    <Link href={post.viewer ? postPath(post.id) : `/#${post.id}`} data-testid="profile-tile" className="relative aspect-[3/4] overflow-hidden bg-surface-chip">
      {post.cover && source ? (
        <CoverView {...source} x={post.cover.x} y={post.cover.y} fit={coverFits(post.cover, source)} />
      ) : post.media.kind === "video" ? (
        <video src={post.media.src} muted playsInline preload="metadata" className="size-full object-cover" aria-hidden />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.media.images[0]} alt="" className="size-full object-cover" />
      )}
      <span className="text-shadow-media absolute bottom-1 left-1 flex items-center gap-1 text-xs font-semibold text-on-media">
        {post.media.kind === "video" ? <Play size={12} className="fill-on-media" aria-hidden /> : <Image03 size={12} aria-hidden />}
        {formatCount(post.likes)}
      </span>
    </Link>
  );
}
