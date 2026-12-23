import Link from "next/link";
import { Home } from "lucide-react";
import type { Creator } from "@/lib/types";

/** Kepala front page: kreator pemilik konten, dan jalan ke Beranda. */
export default function CreatorTopBar({ creator, count }: { creator: Creator; count: number }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex h-14 shrink-0 items-center justify-center px-14 pt-[env(safe-area-inset-top)] md:static md:pr-20 md:pl-0">
      <Link href="/" aria-label="Ke Beranda" className="absolute left-1 flex size-11 items-center justify-center text-on-media md:hidden">
        <Home size={24} className="icon-shadow-media" aria-hidden />
      </Link>
      <p className="text-shadow-media flex min-w-0 flex-col items-center text-on-media md:text-ink md:[text-shadow:none]">
        <span className="max-w-full truncate text-base leading-tight font-semibold">@{creator.username}</span>
        <span className="text-xs">{count} konten</span>
      </p>
    </header>
  );
}
