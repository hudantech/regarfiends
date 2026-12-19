import BottomNav from "@/components/nav/BottomNav";
import SideNav from "@/components/nav/SideNav";

// Kerangka aplikasi. Ponsel: satu kolom 430px + BottomNav. Tablet/desktop: SideNav di kiri, konten selebar layar.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col overflow-hidden bg-canvas md:max-w-none md:flex-row">
      <SideNav />
      <main className="relative min-h-0 min-w-0 flex-1">{children}</main>
      <BottomNav />
    </div>
  );
}
