import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import BottomNav from "@/components/nav/BottomNav";
import SideNav from "@/components/nav/SideNav";
import "./globals.css";

// Poppins disimpan lokal (dari @fontsource/poppins) agar build tidak bergantung pada Google Fonts.
const poppins = localFont({
  variable: "--font-poppins",
  display: "swap",
  src: [
    { path: "./fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
});

export const metadata: Metadata = {
  title: "Regarfriends",
  description: "TikTok-nya ekosistem Regar: tonton, lihat keranjangnya, beli di regarmarket.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${poppins.variable} antialiased`}>
      <body className="font-sans">
        {/* Ponsel: satu kolom 430px + BottomNav. Tablet/desktop: SideNav di kiri, konten selebar layar. */}
        <div className="mx-auto flex h-dvh max-w-[430px] flex-col overflow-hidden bg-canvas md:max-w-none md:flex-row">
          <SideNav />
          <main className="relative min-h-0 flex-1">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
