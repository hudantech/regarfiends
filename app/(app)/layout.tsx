import { Suspense } from "react";
import BottomNav from "@/components/nav/BottomNav";
import SideNav from "@/components/nav/SideNav";

// Kerangka aplikasi. Ponsel: satu kolom 430px + BottomNav. Tablet/desktop: SideNav di kiri, konten selebar layar.
// Navigasi membaca usePathname(); di rute dinamis (/p/[id]) nilainya baru ada saat request, jadi butuh Suspense.
// Fallback-nya seukuran navigasi supaya konten tidak bergeser.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col overflow-hidden bg-canvas md:max-w-none md:flex-row">
      <Suspense fallback={<div aria-hidden className="hidden shrink-0 border-r border-hairline md:block md:w-[88px] xl:w-64" />}>
        <SideNav />
      </Suspense>
      <main className="relative min-h-0 min-w-0 flex-1">{children}</main>
      <Suspense fallback={<div aria-hidden className="h-[calc(65px+env(safe-area-inset-bottom))] shrink-0 border-t border-hairline md:hidden" />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
