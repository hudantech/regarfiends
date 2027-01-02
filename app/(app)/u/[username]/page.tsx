import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CheckVerified01 } from "@untitledui-pro/icons/line";
import { Grid01 } from "@untitledui-pro/icons/solid";
import BackButton from "@/components/nav/BackButton";
import FollowButton from "@/components/profil/FollowButton";
import PostTile from "@/components/profil/PostTile";
import ShareProfileButton from "@/components/profil/ShareProfileButton";
import Avatar from "@/components/ui/Avatar";
import { getCreatorProfile } from "@/lib/data";
import { getStaticUsernames } from "@/lib/data/halaman";
import { formatCount } from "@/lib/format";

// Profil publik kreator lain. Terbuka untuk semua; tombol Ikuti meminta masuk bila belum.

export function generateStaticParams() {
  return getStaticUsernames().map((username) => ({ username }));
}

export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const profile = await getCreatorProfile(decodeURIComponent((await params).username));
  if (!profile) return {};
  const { creator } = profile;
  return { title: `${creator.displayName} (@${creator.username}) · Regarfriends`, description: creator.bio };
}

export default function CreatorPage({ params }: PageProps<"/u/[username]">) {
  return (
    <div className="page-scroll-wide">
      <Suspense fallback={<Header />}>
        <CreatorContent params={params} />
      </Suspense>
    </div>
  );
}

function Header({ username }: { username?: string }) {
  return (
    <header className="sticky top-0 z-10 grid h-14 grid-cols-[40px_1fr_40px] items-center bg-canvas px-4 pt-[env(safe-area-inset-top)]">
      <BackButton />
      <h1 className="truncate text-center text-base font-semibold text-ink">{username && `@${username}`}</h1>
      {username ? <ShareProfileButton path={`/u/${username}`} title={`@${username} di Regarfriends`} /> : <span />}
    </header>
  );
}

async function CreatorContent({ params }: Pick<PageProps<"/u/[username]">, "params">) {
  const profile = await getCreatorProfile(decodeURIComponent((await params).username));
  if (!profile) notFound();
  if (profile.own) redirect("/profil");
  const { creator, posts, iFollow, followsMe } = profile;
  const stats = [
    { label: "Mengikuti", value: creator.following },
    { label: "Pengikut", value: creator.followers },
    { label: "Suka", value: creator.likes },
  ];

  return (
    <>
      <Header username={creator.username} />
      <div className="flex flex-col items-center gap-3 px-4 pt-2">
        <div className="flex flex-col items-center gap-2">
          <Avatar creator={creator} size={88} />
          <p className="flex items-center gap-1 text-xl leading-tight font-bold text-ink">
            {creator.displayName}
            {creator.verified && <CheckVerified01 size={18} className="fill-regar-orange text-on-media" role="img" aria-label="Terverifikasi" />}
          </p>
        </div>
        <div className="flex gap-8">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center">
              <span className="text-base font-semibold text-ink">{formatCount(s.value)}</span>
              <span className="text-xs text-ink-muted">{s.label}</span>
            </div>
          ))}
        </div>
        <FollowButton username={creator.username} iFollow={iFollow} followsMe={followsMe} live={creator.viewer !== undefined} className="min-h-10 w-44" />
        {creator.bio && <p className="max-w-[300px] text-center text-sm text-ink">{creator.bio}</p>}
      </div>

      <section aria-label="Konten" className="mt-4">
        <div className="flex border-b border-hairline">
          <span className="relative flex min-h-11 flex-1 items-center justify-center gap-1.5 text-sm font-semibold text-ink">
            <Grid01 size={18} aria-hidden />
            Konten
            <span aria-hidden className="absolute bottom-0 h-0.5 w-12 rounded-full bg-ink" />
          </span>
        </div>
        {posts.length > 0 ? (
          <div className="grid grid-cols-3 gap-0.5 pb-4 md:grid-cols-4 md:gap-1 lg:grid-cols-5">
            {posts.map((p) => (
              <PostTile key={p.id} post={p} />
            ))}
          </div>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-ink-muted">@{creator.username} belum mengunggah konten.</p>
        )}
      </section>
    </>
  );
}
