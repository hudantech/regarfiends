"use client";

import { useMemo, useState } from "react";
import PostGrid from "./PostGrid";
import SearchBox from "./SearchBox";
import { KATEGORI, kategoriPosts, kategoriSegments, type KategoriId } from "@/lib/jelajahi-kategori";
import type { FeedItem, Segment } from "@/lib/types";

const subChip = (on: boolean) => `min-h-8 shrink-0 rounded-full px-3 text-[13px] font-semibold ${on ? "bg-ink text-on-media" : "bg-surface-chip text-ink"}`;

type Props = { posts: FeedItem[]; segments: Segment[] };

export default function JelajahiView({ posts, segments }: Props) {
  const [tab, setTab] = useState<KategoriId>("olahraga");
  const [segment, setSegment] = useState<string | null>(null);

  const kategori = KATEGORI.find((k) => k.id === tab)!;
  const tabSegments = useMemo(() => kategoriSegments(tab, segments), [tab, segments]);
  const tabPosts = useMemo(() => kategoriPosts(posts, tab, segments, segment), [posts, tab, segments, segment]);
  // Konten dibuka di tontonan kategori: kategori & sub-kategori yang sama, mulai dari konten yang diketuk.
  const hrefOf = (id: string) => `/jelajahi/lihat?kategori=${tab}${segment ? `&segmen=${segment}` : ""}&id=${id}`;

  function pickTab(id: KategoriId) {
    setTab(id);
    setSegment(null);
  }

  return (
    <div className="flex flex-col pb-8">
      <h1 className="sr-only">Jelajahi</h1>
      {/* Header: kolom cari + tab kategori, menempel bersama di atas saat digulir. */}
      <div className="sticky top-0 z-10 bg-canvas pt-[calc(env(safe-area-inset-top)+0.75rem)]">
        <div className="px-4 pb-1">
          <SearchBox />
        </div>
        <div role="tablist" aria-label="Kategori" className="no-scrollbar flex overflow-x-auto border-b border-hairline px-2">
          {KATEGORI.map((k) => {
            const on = k.id === tab;
            return (
              <button
                key={k.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => pickTab(k.id)}
                className={`relative min-h-11 shrink-0 px-3 text-sm font-semibold whitespace-nowrap ${on ? "text-ink" : "text-ink-muted"}`}
              >
                {k.label}
                {on && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-ink" />}
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" aria-label={kategori.label} className="flex flex-col gap-4 px-4 pt-3">
        <div role="group" aria-label={`Sub-kategori ${kategori.label}`} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
          <button type="button" aria-pressed={segment === null} onClick={() => setSegment(null)} className={subChip(segment === null)}>
            Semua
          </button>
          {tabSegments.map((s) => (
            <button key={s.id} type="button" aria-pressed={segment === s.id} onClick={() => setSegment(s.id)} className={subChip(segment === s.id)}>
              {s.label}
            </button>
          ))}
        </div>
        {tabPosts.length === 0 ? (
          <div className="flex flex-col items-center gap-1 py-10 text-center">
            <p className="text-sm font-semibold text-ink">Belum ada konten di sini</p>
            <p className="max-w-[260px] text-xs text-ink-muted">Coba sub-kategori lain, atau jadi yang pertama mengunggah cerita di kategori ini.</p>
          </div>
        ) : (
          <PostGrid posts={tabPosts} hrefOf={hrefOf} />
        )}
      </div>
    </div>
  );
}
