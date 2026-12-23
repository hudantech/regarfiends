"use client";

import { useState, useTransition, type FormEvent } from "react";
import { parseKontak, type Kontak } from "@/lib/kontak";
import type { MetodeMasuk } from "@/lib/metode-masuk";
import { masuk } from "@/lib/session-actions";
import { FacebookIcon, GoogleIcon, InstagramIcon, TiktokIcon } from "./BrandIcons";
import OtpForm from "./OtpForm";

const SOSIAL = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
  { id: "instagram", label: "Instagram", Icon: InstagramIcon },
  { id: "tiktok", label: "TikTok", Icon: TiktokIcon },
] as const;

type Props = {
  /** Username kreator pengajak dari link referral. */
  referrer?: string;
  onDone?: () => void;
};

/** Masuk dan daftar jadi satu: nomor HP/email dengan OTP, atau akun sosial. */
export default function MasukOptions({ referrer, onDone }: Props) {
  const [text, setText] = useState("");
  const [kontak, setKontak] = useState<Kontak | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();

  function selesai(metode: MetodeMasuk) {
    setError(null);
    startTransition(async () => {
      try {
        await masuk(metode, referrer);
        onDone?.();
      } catch {
        setError("Belum berhasil masuk. Coba lagi.");
      }
    });
  }

  function lanjut(e: FormEvent) {
    e.preventDefault();
    const k = parseKontak(text);
    if (!k) return setError("Isi nomor HP (08…) atau alamat email yang benar.");
    setError(null);
    setKontak(k);
  }

  const alert = error && (
    <p role="alert" className="text-left text-sm text-like-red">
      {error}
    </p>
  );

  if (kontak) {
    return (
      <div className="flex flex-col gap-3">
        <OtpForm tujuan={kontak.value} submitLabel="Verifikasi dan masuk" busy={busy} onVerified={() => selesai(kontak.kind)} onBack={() => setKontak(null)} />
        {alert}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <form onSubmit={lanjut} noValidate className="flex flex-col gap-3">
        <input
          aria-label="Nomor HP atau email"
          aria-invalid={error !== null}
          autoComplete="username"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          placeholder="Nomor HP atau email"
          className="h-12 w-full rounded-lg bg-surface-chip px-4 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-regar-orange"
        />
        {alert}
        <button
          type="submit"
          disabled={busy}
          className="flex min-h-12 w-full items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:opacity-60"
        >
          Lanjut
        </button>
      </form>
      <p className="flex items-center gap-3 text-xs text-ink-muted before:h-px before:flex-1 before:bg-hairline after:h-px after:flex-1 after:bg-hairline">atau</p>
      <ul className="grid grid-cols-2 gap-2">
        {SOSIAL.map(({ id, label, Icon }) => (
          <li key={id}>
            <button
              type="button"
              disabled={busy}
              onClick={() => selesai(id)}
              aria-label={`Lanjut dengan ${label}`}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-hairline text-sm font-semibold text-ink active:bg-surface-chip disabled:opacity-60"
            >
              <Icon />
              {label}
            </button>
          </li>
        ))}
      </ul>
      <p className="text-center text-xs text-ink-muted">Belum punya akun? Akunmu dibuat otomatis saat pertama kali masuk.</p>
    </div>
  );
}
