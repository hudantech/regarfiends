import Link from "next/link";
import { Images, Play } from "lucide-react";
import PageTopBar from "@/components/nav/PageTopBar";
import EarningsCard from "@/components/profil/EarningsCard";
import Avatar from "@/components/ui/Avatar";
import { getCurrentUser } from "@/lib/data";
import { formatCount } from "@/lib/format";

export default async function ProfilPage() {
  const { creator, posts, earnings } = await getCurrentUser();
  const stats = [
    { label: "Mengikuti", value: creator.following },
    { label: "Pengikut", value: creator.followers },
    { label: "Suka", value: creator.likes },
  ];

  return (
    <div className="h-full overflow-y-auto">
      <PageTopBar title="Profil" />
      <div className="flex flex-col items-center gap-2 px-4 pt-2">
        <Avatar creator={creator} size={80} />
        <h2 className="text-base font-semibold text-ink">@{creator.username}</h2>
        <div className="flex gap-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center">
              <span className="text-base font-semibold text-ink">{formatCount(s.value)}</span>
              <span className="text-xs text-ink-muted">{s.label}</span>
            </div>
          ))}
        </div>
        <button type="button" className="min-h-9 rounded-full border border-hairline px-6 text-sm font-medium text-ink">
          Edit profil
        </button>
        <p className="text-center text-sm text-ink">{creator.bio}</p>
      </div>

      <div className="px-4 py-4">
        <EarningsCard earnings={earnings} />
      </div>

      <h2 className="px-4 pb-2 text-base font-semibold text-ink">Konten saya</h2>
      <div className="grid grid-cols-3 gap-0.5 pb-4">
        {posts.map((p) => (
          <Link key={p.id} href={`/#${p.id}`} className="relative aspect-[3/4] overflow-hidden bg-surface-chip">
            {p.media.kind === "video" ? (
              <video src={p.media.src} muted playsInline preload="metadata" className="size-full object-cover" aria-hidden />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.media.images[0]} alt="" className="size-full object-cover" />
            )}
            <span className="text-shadow-media absolute bottom-1 left-1 flex items-center gap-1 text-xs font-semibold text-on-media">
              {p.media.kind === "video" ? <Play size={12} className="fill-on-media" aria-hidden /> : <Images size={12} aria-hidden />}
              {formatCount(p.likes)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
