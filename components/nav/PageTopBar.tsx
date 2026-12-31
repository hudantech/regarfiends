import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "@untitledui-pro/icons/line";
import Logo from "./Logo";

type Props = {
  title?: ReactNode;
  right?: ReactNode;
  /** Tampilkan tombol kembali ke alamat ini di kiri judul. */
  back?: { href: string; label: string };
};

export default function PageTopBar({ title, right, back }: Props) {
  return (
    <header
      className={`sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between bg-canvas px-4 pt-[env(safe-area-inset-top)] ${back ? "border-b border-hairline" : ""}`}
    >
      <div className="flex min-w-0 items-center gap-1">
        {back && (
          <Link href={back.href} aria-label={back.label} title={back.label} className="-ml-2 flex size-10 shrink-0 items-center justify-center text-ink">
            <ArrowLeft size={22} aria-hidden />
          </Link>
        )}
        {/* Dengan tombol kembali (halaman turunan) judul lebih kecil, seimbang dengan ikon panah. */}
        {title ? (
          <h1 className={`truncate leading-[1.3] font-semibold text-ink ${back ? "text-[17px]" : "text-xl"}`}>{title}</h1>
        ) : (
          <Logo />
        )}
      </div>
      {right}
    </header>
  );
}
