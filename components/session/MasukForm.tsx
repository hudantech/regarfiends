"use client";

import { useActionState } from "react";
import { LogIn01 } from "@untitledui-pro/icons/line";
import { useLoginPassword } from "@/lib/session-client";
import { masuk } from "@/lib/session-actions";

const INPUT =
  "h-12 w-full rounded-md border border-hairline bg-canvas px-3 text-base text-ink outline-none placeholder:text-ink-muted focus:border-regar-orange focus:ring-2 focus:ring-regar-orange/20";

/** Tombol Masuk: ke TITEN, atau langsung berhasil tanpa backend (prototipe). Kolom password hanya untuk lokal. */
export default function MasukForm({ next }: { next?: string }) {
  const denganPassword = useLoginPassword();
  const [hasil, action, pending] = useActionState(masuk, null);
  return (
    <form action={action} className="flex w-full flex-col gap-3 text-left">
      {next && <input type="hidden" name="next" value={next} />}
      {denganPassword && (
        <>
          <input
            name="username"
            aria-label="Username atau email"
            placeholder="Username atau email"
            defaultValue={hasil?.username}
            required
            maxLength={100}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            className={INPUT}
          />
          <input name="password" type="password" aria-label="Password" placeholder="Password" required maxLength={200} autoComplete="current-password" className={INPUT} />
        </>
      )}
      {hasil && !pending && (
        <p role="alert" className="text-sm text-like-red">
          {hasil.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
      >
        <LogIn01 size={18} aria-hidden />
        Masuk
      </button>
      {denganPassword && (
        // <a>, bukan <Link>: alur login tidak boleh di-prefetch.
        <a
          href={next ? `/sso/mulai?next=${encodeURIComponent(next)}` : "/sso/mulai"}
          className="flex min-h-12 w-full items-center justify-center rounded-md border border-hairline text-[15px] font-semibold text-ink active:bg-surface-chip"
        >
          Masuk dengan TITEN
        </a>
      )}
    </form>
  );
}
