import Link from "next/link";
import { SearchLg } from "@untitledui-pro/icons/line";
import BackButton from "./BackButton";

/** Header tontonan dari Jelajahi: kembali + kolom cari. Dengan `query` berisi kata kunci dan membuka hasilnya; tanpa itu membuka Jelajahi. */
export default function SearchFeedTopBar({ query, back }: { query?: string; back: string }) {
  const href = query ? `/jelajahi/cari?q=${encodeURIComponent(query)}` : "/jelajahi";
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex h-14 shrink-0 items-center gap-1 px-4 pt-[env(safe-area-inset-top)] md:static md:pr-20">
      <BackButton fallback={back} className="text-on-media md:text-ink [&_svg]:icon-shadow-media md:[&_svg]:filter-none" />
      <Link
        href={href}
        aria-label={query ? `Cari: ${query}` : "Cari konten"}
        className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl bg-black/30 px-3 text-on-media backdrop-blur-md md:max-w-xl md:bg-surface-chip md:text-ink"
      >
        <SearchLg size={18} className="shrink-0 opacity-80" aria-hidden />
        <span className={`truncate text-sm ${query ? "" : "opacity-70"}`}>{query || "Cari konten atau #tagar"}</span>
      </Link>
    </header>
  );
}
