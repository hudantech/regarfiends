import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Feed from "@/components/feed/Feed";
import SearchFeedTopBar from "@/components/nav/SearchFeedTopBar";
import { cariKonten } from "@/lib/data";
import { getTontonanProps } from "@/lib/data/halaman";

// Tontonan konten dari hasil pencarian: konten yang diketuk tampil pertama, lalu hasil lainnya.

export const metadata: Metadata = { title: "Hasil pencarian · Regarfriends" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function LihatHasilPage({ searchParams }: PageProps<"/jelajahi/cari/lihat">) {
  return (
    <Suspense fallback={<div className="size-full bg-media-black md:bg-canvas" aria-busy />}>
      <SearchFeed searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchFeed({ searchParams }: Pick<PageProps<"/jelajahi/cari/lihat">, "searchParams">) {
  const sp = await searchParams;
  const query = first(sp.q)?.trim() ?? "";
  const id = first(sp.id);
  if (!query) redirect("/jelajahi");
  const [results, props] = await Promise.all([cariKonten(query), getTontonanProps()]);
  if (results.length === 0) redirect(`/jelajahi/cari?q=${encodeURIComponent(query)}`);
  const picked = results.find((p) => p.id === id);
  const items = picked ? [picked, ...results.filter((p) => p !== picked)] : results;
  return <Feed items={items} {...props} topBar={<SearchFeedTopBar query={query} back={`/jelajahi/cari?q=${encodeURIComponent(query)}`} />} commentBar />;
}
