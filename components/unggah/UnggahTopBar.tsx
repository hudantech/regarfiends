"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "@untitledui-pro/icons/line";

type Props = { title?: string; /** Tanpa ini: keluar dari halaman Unggah. */ onBack?: () => void };

/** Bar atas halaman Unggah (tanpa bottom nav): panah kembali oranye dan judul rata kiri. */
export default function UnggahTopBar({ title = "Unggah konten", onBack }: Props) {
  const router = useRouter();

  function close() {
    // Kembali ke halaman sebelumnya; bila dibuka langsung (tanpa riwayat), ke Beranda.
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  return (
    // Selebar kolom isi + bar bawah (672px + 2×16px) agar panah, isi, dan tombol sejajar di desktop.
    <header className="sticky top-0 z-10 mx-auto flex h-14 w-full max-w-[704px] shrink-0 items-center gap-1 border-b border-hairline bg-canvas pr-4 pl-1 pt-[env(safe-area-inset-top)]">
      <button type="button" onClick={onBack ?? close} aria-label="Kembali" className="flex size-11 shrink-0 items-center justify-center text-regar-orange">
        <ArrowLeft size={24} aria-hidden />
      </button>
      <h1 className="truncate text-[15px] font-medium text-ink">{title}</h1>
    </header>
  );
}
