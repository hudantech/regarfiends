"use client";

import { useState, type FormEvent } from "react";

const LENGTH = 6;
/** Prototype: semua kode 6 angka diterima, kecuali yang ini, supaya pesan salahnya bisa dilihat. */
const KODE_SALAH = "000000";

type Props = { tujuan: string; submitLabel: string; busy: boolean; onVerified: () => void; onBack: () => void };

/** Verifikasi kode OTP 6 angka yang dikirim ke nomor HP atau email. */
export default function OtpForm({ tujuan, submitLabel, busy, onVerified, onBack }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resent, setResent] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (code.length !== LENGTH) return setError("Masukkan 6 angka kode OTP.");
    if (code === KODE_SALAH) return setError("Kode salah. Cek lagi atau kirim ulang kode.");
    onVerified();
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 text-left">
      <p className="text-sm text-ink-muted">
        Kode OTP dikirim ke <span className="font-semibold text-ink">{tujuan}</span>.{" "}
        <button type="button" onClick={onBack} className="min-h-8 font-semibold text-regar-orange">
          Ubah
        </button>
      </p>
      <input
        aria-label="Kode OTP"
        aria-invalid={error !== null}
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onChange={(e) => {
          setCode(e.target.value.replace(/\D/g, "").slice(0, LENGTH));
          setError(null);
        }}
        placeholder="••••••"
        className="h-14 w-full rounded-lg bg-surface-chip text-center text-2xl font-semibold tracking-[0.4em] text-ink outline-none focus:ring-2 focus:ring-regar-orange"
      />
      {error && (
        <p role="alert" className="text-sm text-like-red">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="flex min-h-12 w-full items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:opacity-60"
      >
        {busy ? "Memproses…" : submitLabel}
      </button>
      {resent && (
        <p role="status" className="text-center text-sm text-ink-muted">
          Kode baru sudah dikirim.
        </p>
      )}
      <button
        type="button"
        onClick={() => {
          setResent(true);
          setCode("");
          setError(null);
        }}
        className="min-h-11 text-sm font-semibold text-ink"
      >
        Kirim ulang kode
      </button>
    </form>
  );
}
