"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Edit05, Grid01, Heart, Image03, Play, Trash01 } from "@untitledui-pro/icons/line";
import { Edit05 as Edit05Solid, Grid01 as Grid01Solid, Heart as HeartSolid } from "@untitledui-pro/icons/solid";
import { hapusKonten } from "@/lib/feed-actions";
import { formatCount } from "@/lib/format";
import { postPath } from "@/lib/share";
import CoverView from "@/components/ui/CoverView";
import { coverFits, coverKey, coverSource, DEFAULT_COVER } from "@/lib/my-posts/cover";
import { useMediaUrls } from "@/lib/my-posts/media-urls";
import { deleteMyPost, useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import type { FeedItem } from "@/lib/types";

const TABS = [
  { id: "konten", label: "Konten", Icon: Grid01, ActiveIcon: Grid01Solid },
  { id: "draft", label: "Draft", Icon: Edit05, ActiveIcon: Edit05Solid },
  { id: "disukai", label: "Disukai", Icon: Heart, ActiveIcon: HeartSolid },
] as const;

/** Sampul konten: sesuai Edit sampul (foto/frame/gambar sendiri + posisi potongan). */
function Thumb({ post }: { post: StoredPost }) {
  const cover = post.cover ?? DEFAULT_COVER;
  const local = useMediaUrls(post.id, !post.urls && Boolean(post.media));
  const custom = useMediaUrls(coverKey(post.id), !post.urls && cover.kind === "custom");
  const source = coverSource(cover, post.media?.kind ?? null, post.urls ?? local ?? [], post.coverUrl ?? custom?.[0] ?? null);
  if (!source) return <div className="size-full bg-surface-chip" />;
  return <CoverView {...source} x={cover.x} y={cover.y} fit={coverFits(cover, source)} />;
}

function MyTile({ post }: { post: StoredPost }) {
  return (
    <Link href={`/#${post.id}`} data-testid="profile-tile" className="relative aspect-[3/4] overflow-hidden bg-surface-chip">
      <Thumb post={post} />
      <span className="text-shadow-media absolute bottom-1 left-1 flex items-center gap-1 text-xs font-semibold text-on-media">
        {post.media?.kind === "video" ? <Play size={12} className="fill-on-media" aria-hidden /> : <Image03 size={12} aria-hidden />}
        0
      </span>
    </Link>
  );
}

function DraftRow({ post, online }: { post: StoredPost; online: boolean }) {
  const [deleting, startDelete] = useTransition();
  const name = post.title || post.caption;
  return (
    <li className="flex items-center gap-3 px-4 py-2">
      <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg">
        <Thumb post={post} />
      </div>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{name}</span>
      <Link
        href={`/unggah?draft=${post.id}`}
        className="flex min-h-10 items-center rounded-full bg-regar-orange px-4 text-sm font-semibold text-on-media active:bg-regar-orange-pressed"
      >
        Lanjutkan
      </Link>
      <button
        type="button"
        disabled={deleting}
        onClick={() => (online ? startDelete(async () => void (await hapusKonten(post.id))) : deleteMyPost(post.id))}
        aria-label={`Hapus draft ${name}`}
        className="flex size-11 items-center justify-center text-ink-muted"
      >
        <Trash01 size={20} aria-hidden />
      </button>
    </li>
  );
}

function Tile({ post }: { post: FeedItem }) {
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

type Props = {
  posts: FeedItem[];
  liked: FeedItem[];
  /** Draf dari backend; undefined = konten sendiri disimpan di browser. */
  drafts?: StoredPost[];
};

export default function ProfilTabs({ posts, liked, drafts: savedDrafts }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("konten");
  const mine = useMyPosts();
  const online = savedDrafts !== undefined;
  const published = online ? [] : mine.filter((p) => p.status === "published");
  const drafts = savedDrafts ?? mine.filter((p) => p.status === "draft");
  const shown = tab === "konten" ? posts : liked;

  return (
    <section>
      <div role="tablist" aria-label="Konten profil" className="flex border-b border-hairline">
        {TABS.map(({ id, label, Icon, ActiveIcon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`relative flex min-h-11 flex-1 items-center justify-center gap-1.5 text-sm font-semibold ${tab === id ? "text-ink" : "text-ink-muted"}`}
          >
            {tab === id ? <ActiveIcon size={18} aria-hidden /> : <Icon size={18} aria-hidden />}
            {label}
            {id === "draft" && drafts.length > 0 && <span className="text-xs">{drafts.length}</span>}
            {tab === id && <span aria-hidden className="absolute bottom-0 h-0.5 w-12 rounded-full bg-ink" />}
          </button>
        ))}
      </div>
      {tab === "draft" ? (
        <div role="tabpanel" className="pb-4">
          {drafts.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-muted">Belum ada draft.</p>
          ) : (
            <ul className="divide-y divide-hairline">
              {drafts.map((p) => (
                <DraftRow key={p.id} post={p} online={online} />
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div role="tabpanel" className="grid grid-cols-3 gap-0.5 pb-4 md:grid-cols-4 md:gap-1 lg:grid-cols-5">
          {tab === "konten" && published.map((p) => <MyTile key={p.id} post={p} />)}
          {shown.map((p) => (
            <Tile key={p.id} post={p} />
          ))}
        </div>
      )}
    </section>
  );
}
