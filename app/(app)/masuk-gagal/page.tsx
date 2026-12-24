import Link from "next/link";
import { Suspense } from "react";
import PageTopBar from "@/components/nav/PageTopBar";
import type { SsoGagal } from "@/lib/sso";

const PESAN: Record<SsoGagal, string> = {
  sesi: "Login TITEN tidak selesai atau sudah kedaluwarsa. Coba masuk lagi.",
  akun: "Akun TITEN ini belum bisa dipakai di Regarfriends. Hubungi RegarMarket, atau coba akun lain.",
  server: "Server sedang bermasalah. Coba lagi sebentar lagi.",
};

/** Tujuan saat login lewat TITEN tidak berhasil. */
export default function MasukGagalPage({ searchParams }: PageProps<"/masuk-gagal">) {
  return (
    <div className="page-scroll">
      <PageTopBar title="Masuk" />
      <div role="alert" className="flex flex-col items-center gap-4 px-6 pt-16 text-center">
        <p className="text-base font-semibold text-ink">Belum bisa masuk</p>
        <p className="max-w-[320px] text-sm text-ink-muted">
          <Suspense>
            <Pesan searchParams={searchParams} />
          </Suspense>
        </p>
        <a href="/sso/mulai" className="flex min-h-11 items-center rounded-full bg-regar-orange px-6 text-sm font-semibold text-on-media active:bg-regar-orange-pressed">
          Coba lagi
        </a>
        <Link href="/" className="flex min-h-11 items-center text-sm font-semibold text-ink">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}

async function Pesan({ searchParams }: Pick<PageProps<"/masuk-gagal">, "searchParams">) {
  const { alasan } = await searchParams;
  return PESAN[alasan === "akun" || alasan === "server" ? alasan : "sesi"];
}
