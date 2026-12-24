import Link from "next/link";
import type { ComponentType, SVGProps } from "react";
import { Upload01 } from "@untitledui-pro/icons/line";
import MasukActions from "@/components/session/MasukActions";

type Props = {
  title?: string;
  description?: string;
  Icon?: ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;
};

/** Ajakan masuk untuk halaman yang butuh sesi (default: /unggah). */
export default function BelumMasuk({
  title = "Masuk untuk mengunggah",
  description = "Unggah cerita pakai produk Regar, sematkan keranjang, dan dapatkan komisi dari setiap pesanan. Masuk dulu supaya kontenmu tercatat atas namamu.",
  Icon = Upload01,
}: Props) {
  return (
    <div className="flex flex-col items-center gap-6 px-6 pt-10 pb-8 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-surface-chip text-regar-orange">
        <Icon size={28} aria-hidden />
      </span>
      <div className="flex max-w-[320px] flex-col gap-2">
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        <p className="text-sm text-ink-muted">{description}</p>
      </div>
      <div className="w-full max-w-[320px]">
        <MasukActions />
      </div>
      <Link href="/perjalanan-kreator" className="text-sm font-semibold text-regar-orange">
        Lihat cara jadi kreator
      </Link>
    </div>
  );
}
