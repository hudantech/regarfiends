import { titenChatUrl } from "@/lib/links";
import MasukForm from "./MasukForm";

/** Tombol Masuk dan tautan daftar lewat TITEN AI; dipakai halaman BelumMasuk dan MasukSheet. */
export default function MasukActions() {
  return (
    <div className="flex w-full flex-col gap-2">
      <MasukForm />
      <a
        href={titenChatUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-12 items-center justify-center rounded-md border border-hairline text-sm font-semibold text-ink"
      >
        Belum punya akun? Daftar lewat TITEN AI
      </a>
    </div>
  );
}
