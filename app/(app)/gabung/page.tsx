import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import GabungDiBawah from "@/components/akun/GabungDiBawah";
import MasukOptions from "@/components/akun/MasukOptions";
import PageTopBar from "@/components/nav/PageTopBar";
import Avatar from "@/components/ui/Avatar";
import { getCurrentUser, getReferrer } from "@/lib/data";
import { getUpline, isSignedIn } from "@/lib/session";

export const metadata: Metadata = { title: "Gabung jadi kreator · Regarfriends" };

// Tujuan link referral (/gabung?ref=<kreator>): pendaftar tercatat di bawah kreator tersebut.
export default function GabungPage({ searchParams }: PageProps<"/gabung">) {
  return (
    <div className="page-scroll">
      <PageTopBar title="Gabung jadi kreator" />
      <Suspense>
        <GabungContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function GabungContent({ searchParams }: Pick<PageProps<"/gabung">, "searchParams">) {
  const { ref } = await searchParams;
  const [referrer, signedIn, upline, me] = await Promise.all([
    typeof ref === "string" ? getReferrer(ref) : undefined,
    isSignedIn(),
    getUpline(),
    getCurrentUser(),
  ]);
  const isOwn = signedIn && referrer?.username === me.creator.username;
  const canJoin = signedIn && referrer && !upline && !isOwn;

  let title = "Daftar jadi kreator";
  let description = "Sekali daftar, kamu langsung bisa berinteraksi dan mengunggah konten.";
  if (!signedIn && referrer) {
    title = `${referrer.displayName} mengajakmu jadi kreator`;
    description = `Setelah daftar, kamu tercatat sebagai kreator di bawah @${referrer.username}.`;
  } else if (canJoin) {
    title = `${referrer.displayName} mengajakmu jadi kreator`;
    description = `Kamu akan tercatat sebagai kreator di bawah @${referrer.username}.`;
  } else if (isOwn) {
    title = "Ini link referralmu";
    description = "Bagikan link ini ke orang lain untuk mengajak mereka jadi kreator di bawahmu.";
  } else if (signedIn) {
    title = "Kamu sudah jadi kreator";
    description = upline ? `Kamu terdaftar di bawah @${upline}. Sekarang, unggah konten pertamamu.` : "Sekarang, unggah konten pertamamu.";
  }

  return (
    <div className="mx-auto flex max-w-[360px] flex-col items-center gap-5 px-4 pt-6 pb-10 text-center">
      {referrer && <Avatar creator={referrer} size={72} />}
      <div className="flex flex-col gap-2">
        <h2 className="text-xl leading-snug font-semibold text-ink">{title}</h2>
        <p className="text-sm text-ink-muted">{description}</p>
      </div>
      <div className="flex w-full flex-col gap-3">
        {!signedIn && <MasukOptions referrer={referrer?.username} />}
        {canJoin && <GabungDiBawah username={referrer.username} />}
        {signedIn && !canJoin && (
          <Link
            href="/unggah"
            className="flex min-h-12 items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed"
          >
            Unggah konten
          </Link>
        )}
      </div>
      <Link href="/perjalanan-kreator" className="min-h-11 content-center text-sm font-semibold text-regar-orange">
        Lihat cara jadi kreator
      </Link>
    </div>
  );
}
