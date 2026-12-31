import Link from "next/link";
import { UserX01 } from "@untitledui-pro/icons/line";
import BackButton from "@/components/nav/BackButton";

export default function AkunTidakDitemukan() {
  return (
    <div className="page-scroll-wide">
      <header className="sticky top-0 z-10 flex h-14 items-center bg-canvas px-4 pt-[env(safe-area-inset-top)]">
        <BackButton />
      </header>
      <div className="flex flex-col items-center gap-3 px-6 pt-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-surface-chip text-ink-muted">
          <UserX01 size={24} aria-hidden />
        </span>
        <h1 className="text-base font-semibold text-ink">Akun tidak ditemukan</h1>
        <p className="max-w-[280px] text-sm text-ink-muted">Akun ini mungkin sudah berganti username atau tidak ada.</p>
        <Link href="/jelajahi" className="mt-2 flex min-h-10 items-center rounded-md bg-regar-orange px-4 text-sm font-semibold text-on-media active:bg-regar-orange-pressed">
          Jelajahi kreator lain
        </Link>
      </div>
    </div>
  );
}
