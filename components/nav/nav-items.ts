import { Bell02, Compass03, Home05, User01 } from "@untitledui-pro/icons/line";
import { Bell02 as Bell02Solid, Compass03 as Compass03Solid, Home05 as Home05Solid, User01 as User01Solid } from "@untitledui-pro/icons/solid";

// Icon untuk tab biasa, ActiveIcon (gaya solid) untuk tab yang sedang dibuka.
export const NAV_ITEMS = [
  { href: "/", label: "Beranda", Icon: Home05, ActiveIcon: Home05Solid },
  { href: "/jelajahi", label: "Jelajahi", Icon: Compass03, ActiveIcon: Compass03Solid },
  { href: "/notif", label: "Notif", Icon: Bell02, ActiveIcon: Bell02Solid },
  { href: "/profil", label: "Profil", Icon: User01, ActiveIcon: User01Solid },
] as const;

export const isActivePath = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
