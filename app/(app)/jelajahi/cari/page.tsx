import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SearchLg, Users01 } from "@untitledui-pro/icons/line";
import AccountList from "@/components/jelajahi/AccountList";
import PostGrid from "@/components/jelajahi/PostGrid";
import SearchBox from "@/components/jelajahi/SearchBox";
import BackButton from "@/components/nav/BackButton";
import { getExploreFeed, searchCreators } from "@/lib/data";
import { searchPosts } from "@/lib/search-posts";

export const metadata: Metadata = { title: "Hasil pencarian · Regarfriends" };

type Tab = "konten" | "akun";
type SP = PageProps<"/jelajahi/cari">["searchParams"];

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function CariPage({ searchParams }: PageProps<"/jelajahi/cari">) {
  return (
    <div className="page-scroll-wide">
      <Suspense fallback={<Header />}>
        <Results searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function Header({ query = "", tab }: { query?: string; tab?: Tab }) {
  const tabs: { id: Tab; label: string; href: string }[] = [
    { id: "konten", label: "Konten", href: `/jelajahi/cari?q=${encodeURIComponent(query)}` },
    { id: "akun", label: "Akun", href: `/jelajahi/cari?q=${encodeURIComponent(query)}&tab=akun` },
  ];
  return (
    <header className="sticky top-0 z-10 bg-canvas pt-[calc(env(safe-area-inset-top)+0.75rem)]">
      <div className="flex items-center gap-1 px-4 pb-1">
        <BackButton fallback="/jelajahi" />
        <div className="min-w-0 flex-1">
          {/* key: isi kolom ikut berganti saat kata kunci baru dicari. */}
          <SearchBox key={query} defaultValue={query} tab={tab === "akun" ? "akun" : undefined} />
        </div>
      </div>
      <nav aria-label="Jenis hasil" className="flex border-b border-hairline">
        {tabs.map((t) => {
          const active = t.id === tab;
          return (
            <Link
              key={t.id}
              href={t.href}
              replace
              aria-current={active ? "page" : undefined}
              className={`relative flex min-h-11 flex-1 items-center justify-center text-sm font-semibold ${active ? "text-ink" : "text-ink-muted"}`}
            >
              {t.label}
              {active && <span aria-hidden className="absolute bottom-0 h-0.5 w-16 rounded-full bg-ink" />}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}

function Empty({ Icon, query, hint }: { Icon: typeof SearchLg; query: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-chip text-ink-muted">
        <Icon size={22} aria-hidden />
      </span>
      <p className="text-sm font-semibold text-ink">Tidak ada hasil untuk “{query}”</p>
      <p className="max-w-[260px] text-xs text-ink-muted">{hint}</p>
    </div>
  );
}

async function Results({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const query = first(sp.q)?.trim() ?? "";
  if (!query) redirect("/jelajahi");
  const tab: Tab = first(sp.tab) === "akun" ? "akun" : "konten";

  return (
    <>
      <Header query={query} tab={tab} />
      <h1 className="sr-only">Hasil pencarian “{query}”</h1>
      <section aria-label={tab === "akun" ? "Hasil akun" : "Hasil konten"} className="flex flex-col gap-3 px-4 pt-3 pb-8">
        {tab === "akun" ? <AccountResults query={query} /> : <ContentResults query={query} />}
      </section>
    </>
  );
}

async function ContentResults({ query }: { query: string }) {
  const posts = searchPosts(await getExploreFeed(), query);
  if (posts.length === 0) return <Empty Icon={SearchLg} query={query} hint="Coba kata kunci lain, nama produk, atau #tagar." />;
  return (
    <>
      <p className="text-xs text-ink-muted">{posts.length} konten</p>
      <PostGrid posts={posts} hrefOf={(id) => `/jelajahi/cari/lihat?q=${encodeURIComponent(query)}&id=${id}`} />
    </>
  );
}

async function AccountResults({ query }: { query: string }) {
  const accounts = await searchCreators(query);
  if (accounts.length === 0) return <Empty Icon={Users01} query={query} hint="Coba cari dengan nama atau username lain." />;
  return (
    <>
      <p className="text-xs text-ink-muted">{accounts.length} akun</p>
      <AccountList items={accounts} />
    </>
  );
}
