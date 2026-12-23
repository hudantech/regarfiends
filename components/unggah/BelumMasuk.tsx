import Link from "next/link";
import { Upload, type LucideIcon } from "lucide-react";
import MasukOptions from "@/components/akun/MasukOptions";
import { titenChatUrl } from "@/lib/links";

type Props = {
  title?: string;
  description?: string;
  Icon?: LucideIcon;
};

/** Ajakan masuk untuk halaman yang butuh sesi (default: /unggah). */
export default function BelumMasuk({
  title = "Masuk untuk mengunggah",
  description = "Sekali masuk, kamu langsung bisa mengunggah. Keranjang kuning bisa kamu sematkan setelah terhubung dengan Regarmarket.",
  Icon = Upload,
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
      <div className="flex w-full max-w-[320px] flex-col gap-2">
        <MasukOptions />
        <a
          href={titenChatUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center text-sm font-semibold text-ink"
        >
          Atau daftar lewat TITEN AI
        </a>
      </div>
      <Link href="/perjalanan-kreator" className="text-sm font-semibold text-regar-orange">
        Lihat cara jadi kreator
      </Link>
    </div>
  );
}
