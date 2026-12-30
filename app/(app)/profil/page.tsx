import Link from "next/link";
import { Suspense } from "react";
import { CheckVerified01, LogOut01, PencilLine, Share07, User01 } from "@untitledui-pro/icons/line";
import PageTopBar from "@/components/nav/PageTopBar";
import EarningsCard from "@/components/profil/EarningsCard";
import ProfilTabs from "@/components/profil/ProfilTabs";
import Avatar from "@/components/ui/Avatar";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import { getCurrentUser } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { isSignedIn } from "@/lib/session";
import { keluar } from "@/lib/session-actions";

export default function ProfilPage() {
  return (
    <div className="page-scroll-wide">
      <Suspense fallback={<PageTopBar title="Profil" />}>
        <ProfilContent />
      </Suspense>
    </div>
  );
}

async function ProfilContent() {
  if (!(await isSignedIn())) {
    return (
      <>
        <PageTopBar title="Profil" />
        <BelumMasuk
          Icon={User01}
          title="Masuk untuk melihat profilmu"
          description="Lihat konten yang sudah kamu unggah, konten yang kamu sukai, dan komisi dari setiap pesanan."
        />
      </>
    );
  }

  const { creator, posts, liked, drafts, earnings } = await getCurrentUser();
  const stats = [
    { label: "Mengikuti", value: creator.following, href: "/profil/mengikuti" },
    { label: "Pengikut", value: creator.followers, href: "/profil/pengikut" },
    { label: "Suka", value: creator.likes, href: undefined },
  ];

  return (
    <>
      <PageTopBar
        title={`@${creator.username}`}
        right={
          <div className="-mr-2 flex items-center">
            <button type="button" aria-label="Edit profil" title="Edit profil" className="flex size-11 items-center justify-center text-ink">
              <PencilLine size={22} aria-hidden />
            </button>
            <span aria-hidden className="mx-0.5 h-5 w-px bg-hairline" />
            <form action={keluar}>
              <button type="submit" aria-label="Keluar" title="Keluar" className="flex size-11 items-center justify-center text-ink">
                <LogOut01 size={22} aria-hidden />
              </button>
            </form>
          </div>
        }
      />
      <div className="flex flex-col items-center gap-3 px-4 pt-2">
        {/* Foto + nama tampilan sebagai satu kelompok; username sudah jadi judul header. */}
        <div className="flex flex-col items-center gap-2">
          <Avatar creator={creator} size={88} />
          <p className="flex items-center gap-1 text-xl leading-tight font-bold text-ink">
            {creator.displayName}
            {creator.verified && <CheckVerified01 size={18} className="fill-regar-orange text-on-media" role="img" aria-label="Terverifikasi" />}
          </p>
        </div>
        <div className="flex gap-8">
          {stats.map((s) => {
            const body = (
              <>
                <span className="text-base font-semibold text-ink">{formatCount(s.value)}</span>
                <span className="text-xs text-ink-muted">{s.label}</span>
              </>
            );
            return s.href ? (
              <Link key={s.label} href={s.href} className="flex flex-col items-center">
                {body}
              </Link>
            ) : (
              <div key={s.label} className="flex flex-col items-center">
                {body}
              </div>
            );
          })}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="flex min-h-10 items-center gap-1.5 rounded-full border border-hairline px-4 text-sm font-semibold text-ink"
          >
            <Share07 size={16} aria-hidden />
            Bagikan profil
          </button>
        </div>
        <p className="max-w-[300px] text-center text-sm text-ink">{creator.bio}</p>
      </div>

      <div className="px-4 py-4">
        <EarningsCard earnings={earnings} />
      </div>

      <ProfilTabs posts={posts} liked={liked} drafts={drafts} />
    </>
  );
}
