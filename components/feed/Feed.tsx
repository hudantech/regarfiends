"use client";

import { useEffect, useRef, useState } from "react";
import FeedTopBar, { type FeedTab } from "@/components/nav/FeedTopBar";
import { toFeedItem } from "@/lib/my-posts/feed-item";
import { useMediaUrls } from "@/lib/my-posts/media-urls";
import { useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import type { Catalog } from "@/lib/unggah/rules";
import type { Creator, FeedItem } from "@/lib/types";
import PerjalananBubble from "./PerjalananBubble";
import PostItem from "./PostItem";
import { GuestOnly } from "./SignedInGate";

type ItemProps = { isActive: boolean; muted: boolean; onToggleMute: () => void; signedIn?: Promise<boolean> };

/** Konten milik pengguna dari browser ini; media dimuat dari penyimpanan lokal. */
function MyPostItem({ post, me, catalog, ...rest }: ItemProps & { post: StoredPost; me: Creator; catalog: Catalog }) {
  const urls = useMediaUrls(post.id);
  if (!urls) return <div className="size-full bg-media-black" aria-busy />;
  return <PostItem item={toFeedItem(post, me, catalog, urls)} {...rest} />;
}

type Props = { items: FeedItem[]; me: Creator; catalog: Catalog; signedIn?: Promise<boolean> };

export default function Feed({ items, me, catalog, signedIn }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  // Prototype: ketiga tab menampilkan feed dummy yang sama (PRD §7 Fase 1).
  const [tab, setTab] = useState<FeedTab>("Untukmu");
  const mine = useMyPosts().filter((p) => p.status === "published" && p.media);
  const total = mine.length + items.length;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIndex(Number((entry.target as HTMLElement).dataset.index));
        }
      },
      { root: container, threshold: 0.6 },
    );
    container.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [total]);

  const itemProps = (i: number): ItemProps => ({
    isActive: i === activeIndex,
    muted,
    onToggleMute: () => setMuted((m) => !m),
    signedIn,
  });

  function changeTab(t: FeedTab) {
    setTab(t);
    containerRef.current?.scrollTo({ top: 0 });
  }

  return (
    <div className="relative flex h-full flex-col bg-media-black md:bg-canvas">
      <FeedTopBar tab={tab} onTabChange={changeTab} />
      <div ref={containerRef} data-feed-scroller className="no-scrollbar min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain">
        {mine.map((post, i) => (
          <section key={post.id} id={post.id} data-index={i} className="flex h-full snap-start snap-always justify-center md:py-4 md:pr-20">
            <MyPostItem post={post} me={me} catalog={catalog} {...itemProps(i)} />
          </section>
        ))}
        {items.map((item, j) => {
          const i = mine.length + j;
          return (
            <section key={item.id} id={item.id} data-index={i} className="flex h-full snap-start snap-always justify-center md:py-4 md:pr-20">
              <PostItem item={item} {...itemProps(i)} />
            </section>
          );
        })}
      </div>
      <GuestOnly signedIn={signedIn}>
        <PerjalananBubble />
      </GuestOnly>
    </div>
  );
}
