"use client";

import { useRef, useState } from "react";
import type { Creator, FeedItem } from "@/lib/types";
import PostItem from "./PostItem";
import ReferralPanel from "./ReferralPanel";

type Props = { item: FeedItem; me: Creator; isActive: boolean; muted: boolean; onToggleMute: () => void; signedIn?: Promise<boolean>; onReferralChange?: (open: boolean) => void };

const slide = "flex size-full shrink-0 snap-start snap-always justify-center md:py-4 md:pr-20";

/**
 * Front page: geser konten ke samping untuk link referral kreatornya.
 * Di konten berisi beberapa foto, geseran berpindah foto dulu; setelah foto terakhir baru ke referral.
 */
export default function GeserReferral({ item, me, isActive, signedIn, onReferralChange, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [onReferral, setOnReferral] = useState(false);

  function goTo(page: 0 | 1) {
    const el = ref.current;
    el?.scrollTo({ left: page * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div
      ref={ref}
      data-testid="geser-referral"
      className="no-scrollbar flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
      onScroll={(e) => {
        // Scroll carousel foto di dalamnya tidak dihitung.
        if (e.target !== e.currentTarget) return;
        const el = e.currentTarget;
        if (!el.clientWidth) return;
        const next = el.scrollLeft > el.clientWidth / 2;
        if (next === onReferral) return;
        setOnReferral(next);
        onReferralChange?.(next);
      }}
    >
      <div className={slide}>
        <PostItem item={item} isActive={isActive && !onReferral} signedIn={signedIn} onGabung={() => goTo(1)} {...rest} />
      </div>
      <div className={slide}>
        <ReferralPanel creator={item.creator} me={me} signedIn={signedIn} onBack={() => goTo(0)} />
      </div>
    </div>
  );
}
