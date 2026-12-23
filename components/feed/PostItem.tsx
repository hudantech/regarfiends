"use client";

import { useState } from "react";
import { BadgeCheck } from "lucide-react";
import KeranjangCard from "@/components/keranjang/KeranjangCard";
import KeranjangSheet from "@/components/keranjang/KeranjangSheet";
import type { FeedItem } from "@/lib/types";
import ActionRail from "./ActionRail";
import CarouselMedia, { CarouselDots } from "./CarouselMedia";
import PostInfo from "./PostInfo";
import VideoMedia from "./VideoMedia";

type Props = { item: FeedItem; isActive: boolean; muted: boolean; onToggleMute: () => void; signedIn?: Promise<boolean>; onGabung?: () => void };

export default function PostItem({ item, isActive, muted, onToggleMute, signedIn, onGabung }: Props) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const hasProducts = item.products.length > 0;

  return (
    <article
      className="relative size-full md:aspect-[9/16] md:h-full md:w-auto md:max-w-full"
      aria-label={`Konten dari @${item.creator.username}`}
    >
      <div className="absolute inset-0 overflow-hidden bg-media-black md:rounded-2xl">
      {item.media.kind === "video" ? (
        <VideoMedia src={item.media.src} isActive={isActive} muted={muted} onToggleMute={onToggleMute} />
      ) : (
        <CarouselMedia images={item.media.images} alt={item.title ?? item.caption.split("!")[0]} onIndexChange={setSlide} />
      )}
      </div>

      <ActionRail item={item} signedIn={signedIn} onGabung={onGabung} />

      <div data-testid="post-info" className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col gap-2 pr-[72px] pl-3 [&>*]:pointer-events-auto">
        {item.media.kind === "carousel" && <CarouselDots count={item.media.images.length} index={slide} />}
        {hasProducts && (
          <KeranjangCard products={item.products} creator={item.creator.username} onOpenSheet={() => setSheetOpen(true)} />
        )}
        <p className="text-shadow-media flex items-center gap-1 text-base font-semibold text-on-media">
          @{item.creator.username}
          {item.creator.verified && <BadgeCheck size={16} className="icon-shadow-media fill-regar-orange text-on-media" aria-label="Terverifikasi" />}
          {item.route === "testimonial" && (
            <span className="ml-1 rounded-full bg-regar-orange px-2 py-0.5 text-[11px] font-semibold text-on-media [text-shadow:none]">
              Testimoni
            </span>
          )}
        </p>
        {item.title && <p className="text-shadow-media text-sm font-semibold text-on-media">{item.title}</p>}
        <PostInfo caption={item.caption} />
      </div>

      {hasProducts && (
        <KeranjangSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          products={item.products}
          creator={item.creator.username}
        />
      )}
    </article>
  );
}
