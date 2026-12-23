import { Suspense } from "react";
import { LogOut, Settings, Share2, User } from "lucide-react";
import PageTopBar from "@/components/nav/PageTopBar";
import EarningsCard from "@/components/profil/EarningsCard";
import ProfilTabs from "@/components/profil/ProfilTabs";
import Avatar from "@/components/ui/Avatar";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import { getCurrentUser } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { getUpline, isSignedIn } from "@/lib/session";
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
          Icon={User}
          title="Masuk untuk melihat profilmu"
          description="Lihat konten yang sudah kamu unggah, konten yang kamu simpan, dan penghasilan dari setiap pesanan."
        />
      </>
    );
  }

  const [{ creator, posts, saved, earnings }, upline] = await Promise.all([getCurrentUser(), getUpline()]);
  const stats = [
    { label: "Mengikuti", value: creator.following },
    { label: "Pengikut", value: creator.followers },
    { label: "Suka", value: creator.likes },
  ];

  return (
    <>
      <PageTopBar
        title={creator.displayName}
        right={
          <div className="-mr-2 flex items-center">
            <button type="button" aria-label="Pengaturan" className="flex size-11 items-center justify-center text-ink">
              <Settings size={22} aria-hidden />
            </button>
            <form action={keluar}>
              <button type="submit" aria-label="Keluar" title="Keluar" className="flex size-11 items-center justify-center text-ink">
                <LogOut size={22} aria-hidden />
              </button>
            </form>
          </div>
        }
      />
      <div className="flex flex-col items-center gap-3 px-4 pt-2">
        <Avatar creator={creator} size={88} />
        <p className="text-base font-semibold text-ink">@{creator.username}</p>
        <div className="flex gap-8">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center">
              <span className="text-base font-semibold text-ink">{formatCount(s.value)}</span>
              <span className="text-xs text-ink-muted">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" className="min-h-10 rounded-full border border-hairline px-6 text-sm font-semibold text-ink">
            Edit profil
          </button>
          <button
            type="button"
            className="flex min-h-10 items-center gap-1.5 rounded-full border border-hairline px-4 text-sm font-semibold text-ink"
          >
            <Share2 size={16} aria-hidden />
            Bagikan profil
          </button>
        </div>
        <p className="max-w-[300px] text-center text-sm text-ink">{creator.bio}</p>
        {upline && <p className="text-xs text-ink-muted">Kreator di bawah @{upline}</p>}
      </div>

      <div className="px-4 py-4">
        <EarningsCard earnings={earnings} />
      </div>

      <ProfilTabs posts={posts} saved={saved} />
    </>
  );
}
