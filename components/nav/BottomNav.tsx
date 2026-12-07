"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Compass, Home, Plus, User } from "lucide-react";

const items = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/jelajahi", label: "Jelajahi", Icon: Compass },
  { href: "/notif", label: "Notif", Icon: Bell },
  { href: "/profil", label: "Profil", Icon: User },
];

function NavItem({ href, label, Icon, active }: (typeof items)[number] & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-w-14 flex-col items-center justify-center gap-0.5 ${active ? "text-regar-orange" : "text-ink"}`}
    >
      <Icon size={24} strokeWidth={2} aria-hidden />
      <span className="text-[11px] leading-[1.2] font-medium">{label}</span>
    </Link>
  );
}

export default function BottomNav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const [beranda, jelajahi, notif, profil] = items;

  return (
    <nav className="shrink-0 border-t border-hairline bg-canvas pb-[env(safe-area-inset-bottom)]">
      <div className="flex h-16 items-center justify-around px-2">
        <NavItem {...beranda} active={isActive(beranda.href)} />
        <NavItem {...jelajahi} active={isActive(jelajahi.href)} />
        <Link
          href="/unggah"
          aria-label="Unggah konten"
          aria-current={isActive("/unggah") ? "page" : undefined}
          className="flex h-11 w-14 items-center justify-center"
        >
          <span className="flex h-8 w-11 items-center justify-center rounded-full bg-regar-orange text-on-media transition-transform active:scale-95 active:bg-regar-orange-pressed">
            <Plus size={22} strokeWidth={2.5} aria-hidden />
          </span>
        </Link>
        <NavItem {...notif} active={isActive(notif.href)} />
        <NavItem {...profil} active={isActive(profil.href)} />
      </div>
    </nav>
  );
}
