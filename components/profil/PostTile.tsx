import Link from "next/link";
import { Image03, Play } from "@untitledui-pro/icons/line";
import { formatCount } from "@/lib/format";
import type { FeedItem } from "@/lib/types";

/** Satu konten di grid profil: sampul + jumlah suka. */
export default function Tile({ post }: { post: FeedItem }) {
  return (
    <Link href={`/#${post.id}`} data-testid="profile-tile" className="relative aspect-[3/4] overflow-hidden bg-surface-chip">
      {post.media.kind === "video" ? (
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
