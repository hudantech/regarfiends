"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircleQuestion, Route } from "lucide-react";
import CreatorTopBar from "@/components/nav/CreatorTopBar";
import FeedTopBar, { type FeedTab } from "@/components/nav/FeedTopBar";
import { FRONT_PAGE_MAX } from "@/lib/front-page";
import { titenTanyaUrl } from "@/lib/links";
import { toFeedItem } from "@/lib/my-posts/feed-item";
import { useMediaUrls } from "@/lib/my-posts/media-urls";
import { useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import type { Catalog } from "@/lib/unggah/rules";
import type { Creator, FeedItem } from "@/lib/types";
import FloatingBadge from "./FloatingBadge";
import GeserReferral from "./GeserReferral";
import PostItem from "./PostItem";
import { GuestOnly } from "./SignedInGate";

type ItemProps = { isActive: boolean; muted: boolean; onToggleMute: () => void; signedIn?: Promise<boolean> };
/** Di front page, tiap konten bisa digeser ke link referral. */
type FrontProps = { front: boolean; onReferralChange: (open: boolean) => void };

function Item({ item, me, front, onReferralChange, ...rest }: ItemProps & FrontProps & { item: FeedItem; me: Creator }) {
  return front ? <GeserReferral item={item} me={me} onReferralChange={onReferralChange} {...rest} /> : <PostItem item={item} {...rest} />;
}

/** Konten milik pengguna dari browser ini; media dimuat dari penyimpanan lokal. */
function MyPostItem({ post, me, catalog, ...rest }: ItemProps & FrontProps & { post: StoredPost; me: Creator; catalog: Catalog }) {
  const urls = useMediaUrls(post.id);
  if (!urls) return <div className="size-full bg-media-black" aria-busy />;
  return <Item item={toFeedItem(post, me, catalog, urls)} me={me} {...rest} />;
}

type Props = {
  items: FeedItem[];
  me: Creator;
  catalog: Catalog;
  signedIn?: Promise<boolean>;
  /** Front page kreator: `items` hanya konten kreator ini, dan geser ke samping membuka link referralnya. */
  creator?: Creator;
};

export default function Feed({ items, me, catalog, signedIn, creator }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  // Prototype: ketiga tab menampilkan feed dummy yang sama (PRD §7 Fase 1).
  const [tab, setTab] = useState<FeedTab>("Untukmu");
  const myPosts = useMyPosts();
  const mine = myPosts.filter((p) => p.status === "published" && p.media);
  const entries: (FeedItem | StoredPost)[] = !creator
    ? [...mine, ...items]
    : creator.username === me.username
      ? // Front page sendiri: konten yang dibuka tetap pertama, lalu unggahan baru yang berkeranjang.
        [...items.slice(0, 1), ...mine.filter((p) => p.withBasket), ...items.slice(1)].slice(0, FRONT_PAGE_MAX)
      : items;
  const total = entries.length;
  /** Konten yang sedang digeser ke link referral; badge disembunyikan di atasnya. */
  const [onReferral, setOnReferral] = useState<Record<string, boolean>>({});
  const activeId = entries[activeIndex]?.id;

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
      {creator ? <CreatorTopBar creator={creator} count={total} /> : <FeedTopBar tab={tab} onTabChange={changeTab} />}
      <div ref={containerRef} data-feed-scroller className="no-scrollbar min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain">
        {entries.map((entry, i) => {
          const props = {
            ...itemProps(i),
            me,
            front: Boolean(creator),
            onReferralChange: (open: boolean) => setOnReferral((prev) => ({ ...prev, [entry.id]: open })),
          };
          return (
            <section
              key={entry.id}
              id={entry.id}
              data-index={i}
              className={`h-full snap-start snap-always ${creator ? "" : "flex justify-center md:py-4 md:pr-20"}`}
            >
              {"status" in entry ? <MyPostItem post={entry} catalog={catalog} {...props} /> : <Item item={entry} {...props} />}
            </section>
          );
        })}
      </div>
      {creator ? (
        <GuestOnly signedIn={signedIn}>
          <div className={activeId && onReferral[activeId] ? "hidden" : "contents"}>
            <FloatingBadge href="/perjalanan-kreator" label="Peluang Kreator" Icon={Route} />
          </div>
        </GuestOnly>
      ) : (
        <FloatingBadge href={titenTanyaUrl()} label="Tanya TITEN" Icon={MessageCircleQuestion} external />
      )}
    </div>
  );
}
