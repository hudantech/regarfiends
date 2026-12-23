import { LogIn01 } from "@untitledui-pro/icons/line";
import { masuk } from "@/lib/session-actions";
import { titenChatUrl } from "@/lib/links";

/** Tombol Masuk dan tautan daftar lewat TITEN AI; dipakai halaman BelumMasuk dan MasukSheet. */
export default function MasukActions() {
  return (
    <div className="flex w-full flex-col gap-2">
      <form action={masuk}>
        <button
          type="submit"
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed"
        >
          <LogIn01 size={18} aria-hidden />
          Masuk
        </button>
      </form>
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
