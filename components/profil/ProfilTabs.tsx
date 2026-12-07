"use client";

import Link from "next/link";
import { useState } from "react";
import { Grid3x3, Heart, Images, Play } from "lucide-react";
import { formatCount } from "@/lib/format";
import type { FeedItem } from "@/lib/types";

const TABS = [
  { id: "konten", label: "Konten", Icon: Grid3x3 },
  { id: "disukai", label: "Disukai", Icon: Heart },
] as const;

function Tile({ post }: { post: FeedItem }) {
  return (
    <Link href={`/#${post.id}`} data-testid="profile-tile" className="relative aspect-[3/4] overflow-hidden bg-surface-chip">
      {post.media.kind === "video" ? (
        <video src={post.media.src} muted playsInline preload="metadata" className="size-full object-cover" aria-hidden />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.media.images[0]} alt="" className="size-full object-cover" />
      )}
      <span className="text-shadow-media absolute bottom-1 left-1 flex items-center gap-1 text-xs font-semibold text-on-media">
        {post.media.kind === "video" ? <Play size={12} className="fill-on-media" aria-hidden /> : <Images size={12} aria-hidden />}
        {formatCount(post.likes)}
      </span>
    </Link>
  );
}

export default function ProfilTabs({ posts, liked }: { posts: FeedItem[]; liked: FeedItem[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("konten");
  const shown = tab === "konten" ? posts : liked;

  return (
    <section>
      <div role="tablist" aria-label="Konten profil" className="flex border-b border-hairline">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative flex min-h-11 flex-1 items-center justify-center gap-1.5 text-sm font-semibold ${tab === id ? "text-ink" : "text-ink-muted"}`}
          >
            <Icon size={18} aria-hidden />
            {label}
            {tab === id && <span aria-hidden className="absolute bottom-0 h-0.5 w-12 rounded-full bg-ink" />}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="grid grid-cols-3 gap-0.5 pb-4">
        {shown.map((p) => (
          <Tile key={p.id} post={p} />
        ))}
      </div>
    </section>
  );
}
