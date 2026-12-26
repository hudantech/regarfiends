"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import Link from "next/link";
import FeedTopBar, { FEED_TABS, type FeedTab } from "@/components/nav/FeedTopBar";
import { toFeedItem } from "@/lib/my-posts/feed-item";
import { useMediaUrls } from "@/lib/my-posts/media-urls";
import { useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import type { Catalog } from "@/lib/unggah/rules";
import type { Creator, FeedItem } from "@/lib/types";
import PeluangKreator from "./PeluangKreator";
import PostItem from "./PostItem";
import { useFeedPages } from "./useFeedPages";

type ItemProps = { isActive: boolean; muted: boolean; onToggleMute: () => void };

/** Konten milik pengguna dari browser ini; media dimuat dari penyimpanan lokal. */
function MyPostItem({ post, me, catalog, ...rest }: ItemProps & { post: StoredPost; me: Creator; catalog: Catalog }) {
  const urls = useMediaUrls(post.id);
  if (!urls) return <div className="size-full bg-media-black" aria-busy />;
  return <PostItem item={toFeedItem(post, me, catalog, urls)} {...rest} />;
}

const EMPTY: Record<FeedTab, { title: string; desc: string }> = {
  Teman: { title: "Belum ada konten dari teman", desc: "Teman adalah akun yang saling mengikuti denganmu." },
  Mengikuti: { title: "Belum ada konten dari akun yang kamu ikuti", desc: "Ikuti kreator yang kamu suka untuk melihat kontennya di sini." },
  Untukmu: { title: "Belum ada konten", desc: "Coba lagi nanti." },
};

/** Muat halaman berikutnya saat tersisa sekian konten. */
const LOAD_BEFORE = 3;

type PanelProps = {
  tab: FeedTab;
  items: FeedItem[];
  mine: StoredPost[];
  me: Creator;
  catalog: Catalog;
  visible: boolean;
  muted: boolean;
  onToggleMute: () => void;
  /** Konten terakhir hampir tercapai: muat halaman berikutnya. */
  onNearEnd?: () => void;
  scrollerRef: (el: HTMLDivElement | null) => void;
};

/** Satu feed vertikal per tab, dengan posisi scroll dan konten aktifnya sendiri. */
function FeedPanel({ tab, items, mine, me, catalog, visible, muted, onToggleMute, onNearEnd, scrollerRef }: PanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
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

  const nearEnd = visible && activeIndex >= total - LOAD_BEFORE;
  const loadMore = useEffectEvent(() => onNearEnd?.());
  // activeIndex ikut dipantau: bila gagal, dicoba lagi saat pengguna menggulir.
  useEffect(() => {
    if (nearEnd) loadMore();
  }, [nearEnd, activeIndex, total]);

  // Hanya tab yang terlihat yang memutar video. Anchor /#id selalu menuju tab Untukmu.
  const itemProps = (i: number): ItemProps => ({ isActive: visible && i === activeIndex, muted, onToggleMute });

  if (total === 0) {
    const { title, desc } = EMPTY[tab];
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
        <p className="text-base font-semibold text-on-media md:text-ink">{title}</p>
        <p className="text-sm text-on-media/70 md:text-ink-muted">{desc}</p>
        <Link href="/jelajahi" className="mt-3 flex min-h-11 items-center rounded-full bg-regar-orange px-5 text-sm font-semibold text-on-media">
          Jelajahi kreator
        </Link>
      </div>
    );
  }

  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        scrollerRef(el);
      }}
      data-feed-scroller={visible ? "" : undefined}
      className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto overscroll-contain"
    >
      {mine.map((post, i) => (
        <section key={post.id} id={post.id} data-index={i} className="flex h-full snap-start snap-always justify-center md:py-4 md:pr-20">
          <MyPostItem post={post} me={me} catalog={catalog} {...itemProps(i)} />
        </section>
      ))}
      {items.map((item, j) => {
        const i = mine.length + j;
        return (
          <section key={item.id} id={tab === "Untukmu" ? item.id : undefined} data-index={i} className="flex h-full snap-start snap-always justify-center md:py-4 md:pr-20">
            <PostItem item={item} {...itemProps(i)} />
          </section>
        );
      })}
    </div>
  );
}

type Props = {
  /** Feed Untukmu. */
  items: FeedItem[];
  following?: FeedItem[];
  friends?: FeedItem[];
  /** Hanya ada bila feed dari backend: penanda halaman berikutnya tiap tab (null = habis). */
  cursors?: Record<FeedTab, string | null>;
  me: Creator;
  catalog: Catalog;
};

const NONE: FeedItem[] = [];

export default function Feed({ items, following = NONE, friends = NONE, cursors, me, catalog }: Props) {
  const [tab, setTab] = useState<FeedTab>("Untukmu");
  // Tab dimuat saat pertama dibuka, lalu tetap terpasang agar posisi scroll-nya terjaga.
  const [opened, setOpened] = useState<ReadonlySet<FeedTab>>(() => new Set<FeedTab>(["Untukmu"]));
  const [muted, setMuted] = useState(true);
  const scrollers = useRef(new Map<FeedTab, HTMLDivElement>());
  const myPosts = useMyPosts();
  // Dengan backend, konten sendiri sudah ada di feed.
  const mine = cursors ? [] : myPosts.filter((p) => p.status === "published" && p.media);
  const { feeds, reload, loadNext } = useFeedPages({ Teman: friends, Mengikuti: following, Untukmu: items }, cursors);
  const index = FEED_TABS.indexOf(tab);

  function changeTab(t: FeedTab) {
    // Ketuk tab yang sedang dibuka: kembali ke konten teratas.
    if (t === tab) {
      scrollers.current.get(t)?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setOpened((prev) => (prev.has(t) ? prev : new Set(prev).add(t)));
    setTab(t);
    // Isi Teman dan Mengikuti berubah begitu pengguna mengikuti seseorang.
    if (t !== "Untukmu") reload(t);
  }

  return (
    <div className="relative flex h-full flex-col bg-media-black md:bg-canvas">
      <FeedTopBar tab={tab} onTabChange={changeTab} />
      <PeluangKreator />
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {FEED_TABS.map((t) => {
            const visible = t === tab;
            return (
              <div key={t} data-feed-tab={t} inert={!visible} className="h-full w-full shrink-0">
                {opened.has(t) && (
                  <FeedPanel
                    tab={t}
                    items={feeds[t]}
                    mine={t === "Untukmu" ? mine : []}
                    me={me}
                    catalog={catalog}
                    visible={visible}
                    muted={muted}
                    onToggleMute={() => setMuted((m) => !m)}
                    onNearEnd={() => loadNext(t)}
                    scrollerRef={(el) => {
                      if (el) scrollers.current.set(t, el);
                      else scrollers.current.delete(t);
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
