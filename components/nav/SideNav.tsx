"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Route } from "@untitledui-pro/icons/line";
import { isActivePath, NAV_ITEMS } from "./nav-items";
import UnggahLink from "./UnggahLink";
import logo from "@/public/brand/RF_Logo_Primary_RGB.png";

type Item = (typeof NAV_ITEMS)[number];

const ITEM =
  "flex items-center rounded-xl font-medium transition-colors md:min-h-14 md:flex-col md:justify-center md:gap-0.5 xl:min-h-11 xl:flex-row xl:justify-start xl:gap-3 xl:px-3";

/** Sama dengan BottomNav: ikon solid saat aktif, badge (jumlah notifikasi) di pojok ikon. */
function NavLink({ href, label, Icon, ActiveIcon, active, badge }: Item & { active: boolean; badge?: ReactNode }) {
  const Glyph = active ? ActiveIcon : Icon;
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`${ITEM} ${active ? "text-regar-orange" : "text-ink hover:bg-surface-chip"}`}>
      <span className="relative">
        <Glyph size={24} aria-hidden />
        {badge}
      </span>
      <span className="text-[11px] xl:text-base">{label}</span>
    </Link>
  );
}

/** Navigasi tablet (ikon) dan desktop (ikon + label). Di ponsel diganti BottomNav. notifBadge: lihat BottomNav. */
export default function SideNav({ notifBadge }: { notifBadge?: ReactNode }) {
  const pathname = usePathname();
  const [beranda, jelajahi, notif, profil] = NAV_ITEMS;
  const notifActive = isActivePath(pathname, notif.href);
  const unggahActive = isActivePath(pathname, "/unggah");

  return (
    <aside className="hidden shrink-0 flex-col gap-6 border-r border-hairline bg-canvas py-5 md:flex md:w-[88px] md:px-2 xl:w-64 xl:px-4">
      <Link href="/" aria-label="Regarfriends" className="flex items-center gap-2 md:justify-center xl:justify-start xl:px-3">
        <Image src={logo} alt="" aria-hidden width={36} height={36} loading="eager" className="size-9" />
        <span aria-hidden className="hidden text-lg font-semibold text-ink xl:inline">
          regarfriends
        </span>
      </Link>

      <nav aria-label="Menu utama" className="flex flex-col gap-1">
        <NavLink {...beranda} active={isActivePath(pathname, beranda.href)} />
        <NavLink {...jelajahi} active={isActivePath(pathname, jelajahi.href)} />
        {/* Tombol + lingkaran oranye seperti di BottomNav; di desktop lebar diberi label. */}
        <UnggahLink active={unggahActive} className={`${ITEM} group ${unggahActive ? "text-regar-orange" : "text-ink hover:bg-surface-chip"}`}>
          <span className="flex size-10 items-center justify-center rounded-full bg-regar-orange text-on-media shadow-[0_2px_8px] shadow-regar-orange/40 transition-transform group-hover:bg-regar-orange-pressed group-active:scale-95 xl:-mx-1.5 xl:size-9">
            <Plus size={22} strokeWidth={2.5} aria-hidden />
          </span>
          <span className="hidden xl:inline xl:text-base">Unggah</span>
        </UnggahLink>
        <NavLink {...notif} active={notifActive} badge={notifActive ? null : notifBadge} />
        <NavLink {...profil} active={isActivePath(pathname, profil.href)} />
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
