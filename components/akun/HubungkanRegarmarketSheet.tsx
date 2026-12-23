"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { Link2 } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import { parsePhone } from "@/lib/kontak";
import { hubungkanRegarmarket } from "@/lib/session-actions";
import OtpForm from "./OtpForm";

type Props = { open: boolean; onClose: () => void; onConnected: () => void };

const field =
  "h-12 w-full rounded-lg bg-surface-chip px-4 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-regar-orange";
const primary =
  "flex min-h-12 w-full items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:opacity-60";

/** Syarat menyematkan keranjang kuning: akun Regarmarket terhubung (SSO), atau daftar baru sampai OTP. */
export default function HubungkanRegarmarketSheet({ open, onClose, onConnected }: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Hubungkan akun Regarmarket">
      <Isi onConnected={onConnected} />
    </BottomSheet>
  );
}

function Isi({ onConnected }: { onConnected: () => void }) {
  const [step, setStep] = useState<"pilih" | "daftar" | "otp">("pilih");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();
  /** Sheet ditutup saat masih menghubungkan = batal: jangan lanjut membuka panel atau menerbitkan. */
  const open = useRef(false);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  function hubungkan() {
    setError(null);
    startTransition(async () => {
      try {
        await hubungkanRegarmarket();
        if (open.current) onConnected();
      } catch {
        setError("Akun Regarmarket belum berhasil dihubungkan. Coba lagi.");
      }
    });
  }

  function daftar(e: FormEvent) {
    e.preventDefault();
    if (name.trim().length < 3) return setError("Isi nama lengkapmu.");
    if (!parsePhone(phone)) return setError("Isi nomor HP yang aktif, mis. 081234567890.");
    setError(null);
    setStep("otp");
  }

  const alert = error && (
    <p role="alert" className="text-sm text-like-red">
      {error}
    </p>
  );

  if (step === "otp") {
    return (
      <div className="flex flex-col gap-3 pb-2">
        <OtpForm tujuan={parsePhone(phone) ?? phone} submitLabel="Verifikasi dan hubungkan" busy={busy} onVerified={hubungkan} onBack={() => setStep("daftar")} />
        {alert}
      </div>
    );
  }

  if (step === "daftar") {
    return (
      <form onSubmit={daftar} noValidate className="flex flex-col gap-3 pb-2">
        <p className="text-sm text-ink-muted">Buat akun Regarmarket. Pendaftaran selesai setelah kode OTP diverifikasi.</p>
        <input aria-label="Nama lengkap" autoComplete="name" placeholder="Nama lengkap" value={name} onChange={(e) => setName(e.target.value)} className={field} />
        <input
          aria-label="Nomor HP"
          type="tel"
          autoComplete="tel"
          placeholder="Nomor HP"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={field}
        />
        {alert}
        <button type="submit" className={primary}>
          Kirim kode OTP
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setStep("pilih");
          }}
          className="min-h-11 text-sm font-semibold text-ink"
        >
          Sudah punya akun Regarmarket
        </button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-3 pb-2">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-regar-orange/10 text-regar-orange">
          <Link2 size={22} aria-hidden />
        </span>
        <p className="text-sm text-ink-muted">
          Keranjang kuning butuh akun Regarmarket, supaya pesanan dan penghasilannya tercatat atas namamu. Cukup dihubungkan sekali.
        </p>
      </div>
      {alert}
      <button type="button" disabled={busy} onClick={hubungkan} className={primary}>
        {busy ? "Menghubungkan…" : "Masuk dengan Regarmarket"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => setStep("daftar")}
        className="flex min-h-11 items-center justify-center rounded-full border border-hairline text-sm font-semibold text-ink"
      >
        Daftar akun Regarmarket
      </button>
    </div>
  );
}
