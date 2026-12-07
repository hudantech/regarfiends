import { Bell, Compass, Home, User } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Beranda", Icon: Home },
  { href: "/jelajahi", label: "Jelajahi", Icon: Compass },
  { href: "/notif", label: "Notif", Icon: Bell },
  { href: "/profil", label: "Profil", Icon: User },
] as const;

export const isActivePath = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
