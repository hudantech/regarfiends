"use client";

import { useEffect, useRef, useState } from "react";
import FeedTopBar, { type FeedTab } from "@/components/nav/FeedTopBar";
import type { FeedItem } from "@/lib/types";
import PostItem from "./PostItem";

export default function Feed({ items }: { items: FeedItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  // Prototype: ketiga tab menampilkan feed dummy yang sama (PRD §7 Fase 1).
  const [tab, setTab] = useState<FeedTab>("Untukmu");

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
  }, [items]);

  function changeTab(t: FeedTab) {
    setTab(t);
    containerRef.current?.scrollTo({ top: 0 });
  }

  return (
    <div className="relative h-full bg-media-black">
      <FeedTopBar tab={tab} onTabChange={changeTab} />
      <div ref={containerRef} className="no-scrollbar h-full snap-y snap-mandatory overflow-y-auto overscroll-contain">
        {items.map((item, i) => (
          <section key={item.id} id={item.id} data-index={i} className="h-full snap-start snap-always">
            <PostItem item={item} isActive={i === activeIndex} muted={muted} onToggleMute={() => setMuted((m) => !m)} />
          </section>
        ))}
      </div>
    </div>
  );
}
