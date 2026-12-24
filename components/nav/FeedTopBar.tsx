"use client";

import Link from "next/link";
import { SearchLg } from "@untitledui-pro/icons/line";

export const FEED_TABS = ["Friends", "Following", "Untukmu"] as const;
export type FeedTab = (typeof FEED_TABS)[number];

export default function FeedTopBar({ tab, onTabChange }: { tab: FeedTab; onTabChange: (t: FeedTab) => void }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex h-14 shrink-0 items-center justify-center px-12 pt-[env(safe-area-inset-top)] md:static md:pr-20">
      <nav aria-label="Pilih feed" className="flex gap-5">
        {FEED_TABS.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => onTabChange(t)}
            className={`text-shadow-media relative min-h-11 text-base font-semibold text-on-media md:text-ink md:[text-shadow:none] ${tab === t ? "" : "opacity-70 md:opacity-50"}`}
          >
            {t}
            {tab === t && <span aria-hidden className="absolute bottom-1.5 left-1/2 h-0.5 w-5 -translate-x-1/2 rounded-full bg-on-media md:bg-ink" />}
          </button>
        ))}
      </nav>
      <Link href="/jelajahi" aria-label="Cari" className="absolute right-1 flex size-11 items-center justify-center text-on-media md:hidden">
        <SearchLg size={24} className="icon-shadow-media" aria-hidden />
      </Link>
    </header>
  );
}
