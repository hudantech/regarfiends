"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "@untitledui-pro/icons/line";

/** Kembali ke halaman sebelumnya; bila dibuka langsung (tanpa riwayat), ke `fallback`. */
export default function BackButton({ fallback = "/", label = "Kembali", className = "text-ink" }: { fallback?: string; label?: string; className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      aria-label={label}
      title={label}
      className={`-ml-2 flex size-10 shrink-0 items-center justify-center ${className}`}
    >
      <ArrowLeft size={24} aria-hidden />
    </button>
  );
}
