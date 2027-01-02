import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Feed from "@/components/feed/Feed";
import SearchFeedTopBar from "@/components/nav/SearchFeedTopBar";
import { getCatalog, getExploreFeed } from "@/lib/data";
import { getTontonanProps } from "@/lib/data/halaman";
import { findKategori, kategoriPosts } from "@/lib/jelajahi-kategori";

// Tontonan konten dari tab kategori Jelajahi: konten yang diketuk tampil pertama, lalu konten lain di kategori yang sama.

export const metadata: Metadata = { title: "Jelajahi · Regarfriends" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function LihatKategoriPage({ searchParams }: PageProps<"/jelajahi/lihat">) {
  return (
    <Suspense fallback={<div className="size-full bg-media-black md:bg-canvas" aria-busy />}>
      <KategoriFeed searchParams={searchParams} />
    </Suspense>
  );
}

async function KategoriFeed({ searchParams }: Pick<PageProps<"/jelajahi/lihat">, "searchParams">) {
  const sp = await searchParams;
  const kategori = findKategori(first(sp.kategori));
  if (!kategori) redirect("/jelajahi");
  const [feed, props, catalog] = await Promise.all([getExploreFeed(), getTontonanProps(), getCatalog()]);
  const posts = kategoriPosts(feed, kategori.id, catalog.segments, first(sp.segmen));
  if (posts.length === 0) redirect("/jelajahi");
  const id = first(sp.id);
  const picked = posts.find((p) => p.id === id);
  const items = picked ? [picked, ...posts.filter((p) => p !== picked)] : posts;
  return <Feed items={items} {...props} topBar={<SearchFeedTopBar back="/jelajahi" />} commentBar />;
}
