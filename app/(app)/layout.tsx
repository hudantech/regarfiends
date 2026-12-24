import { Suspense } from "react";
import BottomNav from "@/components/nav/BottomNav";
import NotifBadge from "@/components/nav/NotifBadge";
import SideNav from "@/components/nav/SideNav";
import SessionState from "@/components/session/SessionState";

// Kerangka aplikasi. Ponsel: satu kolom 430px + BottomNav. Tablet/desktop: SideNav di kiri, konten selebar layar.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col overflow-hidden bg-canvas md:max-w-none md:flex-row">
      {/* Navigasi membaca alamat halaman, yang baru diketahui saat /p/<id> dibuka. */}
      <Suspense>
        <SideNav
          notifBadge={
            <Suspense fallback={null}>
              <NotifBadge />
            </Suspense>
          }
        />
      </Suspense>
      <main className="relative min-h-0 min-w-0 flex-1">{children}</main>
      <Suspense>
        <BottomNav
          notifBadge={
            <Suspense fallback={null}>
              <NotifBadge />
            </Suspense>
          }
        />
      </Suspense>
      <Suspense fallback={null}>
        <SessionState />
      </Suspense>
    </div>
  );
}
