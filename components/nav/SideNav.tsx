"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Route } from "lucide-react";
import { isActivePath, NAV_ITEMS } from "./nav-items";
import logo from "@/public/brand/RF_Logo_Primary_RGB.png";

/** Navigasi tablet (ikon) dan desktop (ikon + label). Di ponsel diganti BottomNav. */
export default function SideNav() {
  const pathname = usePathname();
  const item = "flex items-center rounded-xl font-medium transition-colors md:min-h-14 md:flex-col md:justify-center md:gap-0.5 xl:min-h-11 xl:flex-row xl:justify-start xl:gap-3 xl:px-3";

  return (
    <aside className="hidden shrink-0 flex-col gap-6 border-r border-hairline bg-canvas py-5 md:flex md:w-[88px] md:px-2 xl:w-64 xl:px-4">
      <Link href="/" aria-label="Regarfriends" className="flex items-center gap-2 md:justify-center xl:justify-start xl:px-3">
        <Image src={logo} alt="" aria-hidden width={36} height={36} loading="eager" className="size-9" />
        <span aria-hidden className="hidden text-lg font-semibold text-ink xl:inline">
          regarfriends
        </span>
      </Link>

      <nav aria-label="Menu utama" className="flex flex-col gap-1">
        {NAV_ITEMS.slice(0, 2).map(({ href, label, Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${item} ${active ? "text-regar-orange" : "text-ink hover:bg-surface-chip"}`}>
              <Icon size={24} aria-hidden />
              <span className="text-[11px] xl:text-base">{label}</span>
            </Link>
          );
        })}
        <Link
          href="/unggah"
          aria-label="Unggah konten"
          aria-current={isActivePath(pathname, "/unggah") ? "page" : undefined}
          className="my-1 flex min-h-11 items-center justify-center gap-2 rounded-full bg-regar-orange font-semibold text-on-media hover:bg-regar-orange-pressed"
        >
          <Plus size={22} strokeWidth={2.5} aria-hidden />
          <span className="hidden xl:inline">Unggah</span>
        </Link>
        {NAV_ITEMS.slice(2).map(({ href, label, Icon }) => {
          const active = isActivePath(pathname, href);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`${item} ${active ? "text-regar-orange" : "text-ink hover:bg-surface-chip"}`}>
              <Icon size={24} aria-hidden />
              <span className="text-[11px] xl:text-base">{label}</span>
            </Link>
          );
        })}
      </nav>

      <Link
        href="/perjalanan-kreator"
        className="mt-auto flex flex-col items-center gap-1 rounded-2xl p-2 text-center hover:bg-surface-chip xl:items-start xl:gap-2 xl:bg-regar-orange/10 xl:p-4 xl:text-left xl:hover:bg-regar-orange/15"
      >
        <Route size={22} className="text-regar-orange" aria-hidden />
        <span className="text-[11px] font-semibold text-ink xl:text-sm">Perjalanan kreator</span>
        <span className="hidden text-xs text-ink-muted xl:block">Ceritakan produk Regar-mu dan dapatkan komisi dari setiap pesanan.</span>
      </Link>
    </aside>
  );
}
