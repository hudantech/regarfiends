import Link from "next/link";
import { ArrowLeft, Users01 } from "@untitledui-pro/icons/line";
import PageTopBar from "@/components/nav/PageTopBar";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import { getCurrentUser, getFollowers, getFollowing } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { isSignedIn } from "@/lib/session";
import FollowList, { type FollowKind } from "./FollowList";

const BACK = { href: "/profil", label: "Kembali ke profil" };
const TITLE: Record<FollowKind, string> = { mengikuti: "Mengikuti", pengikut: "Pengikut" };

/** Kerangka header saat sesi belum terbaca. */
export function FollowPageFallback({ kind }: { kind: FollowKind }) {
  return <PageTopBar title={TITLE[kind]} back={BACK} />;
}

/** Halaman Mengikuti/Pengikut milik akun yang sedang masuk: header @username + tab, lalu daftar akun. */
export default async function FollowPage({ kind }: { kind: FollowKind }) {
  if (!(await isSignedIn())) {
    return (
      <>
        <PageTopBar title={TITLE[kind]} back={BACK} />
        <BelumMasuk
          Icon={Users01}
          title={kind === "mengikuti" ? "Masuk untuk melihat akun yang kamu ikuti" : "Masuk untuk melihat pengikutmu"}
          description="Daftar mengikuti dan pengikut tersimpan di akunmu."
        />
      </>
    );
  }

  const [{ creator }, items] = await Promise.all([getCurrentUser(), kind === "mengikuti" ? getFollowing() : getFollowers()]);
  const tabs = [
    { kind: "mengikuti" as const, href: "/profil/mengikuti", count: creator.following },
    { kind: "pengikut" as const, href: "/profil/pengikut", count: creator.followers },
  ];

  return (
    <>
      <header className="sticky top-0 z-10 bg-canvas pt-[env(safe-area-inset-top)]">
        <div className="grid h-14 grid-cols-[40px_1fr_40px] items-center px-4">
          <Link href={BACK.href} aria-label={BACK.label} title={BACK.label} className="-ml-2 flex size-10 items-center justify-center text-ink">
            <ArrowLeft size={24} aria-hidden />
          </Link>
          <h1 className="truncate text-center text-base font-semibold text-ink">@{creator.username}</h1>
          <span />
        </div>
        <nav aria-label="Daftar ikuti" className="flex border-b border-hairline">
          {tabs.map((t) => {
            const active = t.kind === kind;
            return (
              <Link
                key={t.kind}
                href={t.href}
                replace
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-11 flex-1 items-center justify-center gap-1 text-sm font-semibold ${active ? "text-ink" : "text-ink-muted"}`}
              >
                {formatCount(t.count)} {TITLE[t.kind]}
                {active && <span aria-hidden className="absolute bottom-0 h-0.5 w-16 rounded-full bg-ink" />}
              </Link>
            );
          })}
        </nav>
      </header>
      <FollowList kind={kind} items={items} />
    </>
  );
}
