import Link from "next/link";
import { LogIn, Upload, type LucideIcon } from "lucide-react";
import { masuk } from "@/lib/session-actions";
import { titenChatUrl } from "@/lib/links";

type Props = {
  /** Halaman tujuan setelah masuk. */
  next?: string;
  title?: string;
  description?: string;
  Icon?: LucideIcon;
};

/** Ajakan masuk untuk halaman yang butuh sesi (default: /unggah). */
export default function BelumMasuk({
  next = "/unggah",
  title = "Masuk untuk mengunggah",
  description = "Unggah cerita pakai produk Regar, sematkan keranjang, dan dapatkan komisi dari setiap pesanan. Masuk dulu supaya kontenmu tercatat atas namamu.",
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
        <form action={masuk}>
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed"
          >
            <LogIn size={18} aria-hidden />
            Masuk
          </button>
        </form>
        <a
          href={titenChatUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center rounded-full border border-hairline text-sm font-semibold text-ink"
        >
          Belum punya akun? Daftar lewat TITEN AI
        </a>
      </div>
      <Link href="/perjalanan-kreator" className="text-sm font-semibold text-regar-orange">
        Lihat cara jadi kreator
      </Link>
    </div>
  );
}
