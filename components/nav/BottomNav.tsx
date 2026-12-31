"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogIn01, Plus } from "@untitledui-pro/icons/line";
import MasukSheet from "@/components/session/MasukSheet";
import { useSignedOut } from "@/lib/session-client";
import { isActivePath, NAV_ITEMS as items } from "./nav-items";
import UnggahLink from "./UnggahLink";

const HIDDEN_ON = ["/unggah", "/jelajahi/cari", "/jelajahi/lihat", "/profil/mengikuti", "/profil/pengikut", "/profil/penghasilan", "/profil/edit"];

type NavItemProps = (typeof items)[number] & { active: boolean; badge?: ReactNode };

function NavItem({ href, label, Icon, ActiveIcon, active, badge }: NavItemProps) {
  const Glyph = active ? ActiveIcon : Icon;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-full min-w-14 flex-col items-center justify-center gap-0.5 ${active ? "text-regar-orange" : "text-ink"}`}
    >
      <span className="relative">
        <Glyph size={24} aria-hidden />
        {badge}
      </span>
      <span className="text-[10px] leading-[1.2] font-medium">{label}</span>
    </Link>
  );
}

/** Pengganti tab Profil saat belum masuk: tombol Masuk yang membuka ajakan masuk ke Regarfriends. */
function MasukItem() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex h-full min-w-14 flex-col items-center justify-center gap-0.5 text-ink">
        <LogIn01 size={24} aria-hidden />
        <span className="text-[10px] leading-[1.2] font-medium">Masuk</span>
      </button>
      <MasukSheet reason={open ? "masuk" : null} onClose={() => setOpen(false)} />
    </>
  );
}

/** Navigasi ponsel. notifBadge: jumlah belum dibaca dari server (NotifBadge dalam Suspense), disembunyikan saat di /notif. */
export default function BottomNav({ notifBadge }: { notifBadge?: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => isActivePath(pathname, href);
  const [beranda, jelajahi, notif, profil] = items;
  const notifActive = isActive(notif.href);
  // Hanya bila sudah pasti belum masuk, agar tab Profil tidak berkedip bagi yang sudah masuk.
  const signedOut = useSignedOut();

  // Halaman layar penuh tanpa bottom nav: Unggah (tombol tutup) serta Mengikuti/Pengikut/Penghasilan/Edit profil (tombol kembali).
  if (HIDDEN_ON.some(isActive)) return null;

  return (
    <nav className="shrink-0 border-t border-hairline bg-canvas pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="flex h-14 items-center justify-around px-2">
        <NavItem {...beranda} active={isActive(beranda.href)} />
        <NavItem {...jelajahi} active={isActive(jelajahi.href)} />
        <UnggahLink active={isActive("/unggah")} className="flex h-full min-w-14 items-center justify-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-regar-orange text-on-media shadow-[0_2px_8px] shadow-regar-orange/40 transition-transform active:scale-95 active:bg-regar-orange-pressed">
            <Plus size={22} strokeWidth={2.5} aria-hidden />
          </span>
        </UnggahLink>
        <NavItem {...notif} active={notifActive} badge={notifActive ? null : notifBadge} />
        {signedOut ? <MasukItem /> : <NavItem {...profil} active={isActive(profil.href)} />}
      </div>
    </nav>
  );
}
