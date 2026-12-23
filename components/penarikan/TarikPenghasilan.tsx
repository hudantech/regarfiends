"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { ChevronRight, CircleCheck, MessageCircleQuestion, Smartphone } from "lucide-react";
import BottomSheet from "@/components/ui/BottomSheet";
import { formatRupiah } from "@/lib/format";
import { titenPenarikanUrl } from "@/lib/links";
import {
  ajukanPenarikan,
  cekPenarikan,
  E_WALLETS,
  MIN_PENARIKAN,
  usePenarikan,
  type GalatPenarikan,
  type Penarikan,
} from "@/lib/penarikan";

const primary =
  "flex min-h-12 w-full items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted";
const input =
  "h-12 w-full rounded-lg bg-surface-chip px-4 text-base text-ink outline-none placeholder:text-ink-muted focus:ring-2 focus:ring-regar-orange";

/** Saldo yang bisa dicairkan, tombol Tarik, dan riwayat penarikan. */
export default function TarikPenghasilan({ available }: { available: number }) {
  const [open, setOpen] = useState(false);
  const riwayat = usePenarikan();
  const saldo = Math.max(0, available - riwayat.reduce((sum, p) => sum + p.amount, 0));

  return (
    <div className="flex flex-col gap-3 border-t border-hairline pt-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs text-ink-muted">Bisa dicairkan</span>
          <span className="text-lg leading-tight font-bold text-ink">{formatRupiah(saldo)}</span>
        </div>
        <button
          type="button"
          disabled={saldo < MIN_PENARIKAN}
          onClick={() => setOpen(true)}
          className="min-h-11 shrink-0 rounded-full bg-regar-orange px-5 text-sm font-semibold text-on-media active:bg-regar-orange-pressed disabled:bg-surface-chip disabled:text-ink-muted"
        >
          Tarik
        </button>
      </div>
      {saldo < MIN_PENARIKAN && <p className="text-xs text-ink-muted">Penarikan minimal {formatRupiah(MIN_PENARIKAN)}.</p>}
      {riwayat.length > 0 && (
        <ul aria-label="Riwayat penarikan" className="flex flex-col divide-y divide-hairline">
          {riwayat.slice(0, 3).map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="min-w-0 truncate text-ink">
                {p.wallet} · {p.phone}
              </span>
              <span className="shrink-0 text-right">
                <span className="font-semibold text-ink">{formatRupiah(p.amount)}</span> <span className="text-xs text-ink-muted">Diproses</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <BottomSheet open={open} onClose={() => setOpen(false)} title="Tarik penghasilan">
        <Isi saldo={saldo} onClose={() => setOpen(false)} />
      </BottomSheet>
    </div>
  );
}

function Isi({ saldo, onClose }: { saldo: number; onClose: () => void }) {
  const [step, setStep] = useState<"pilih" | "form">("pilih");
  const [done, setDone] = useState<Penarikan | null>(null);

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 pt-2 pb-2 text-center">
        <CircleCheck size={48} className="text-regar-orange" aria-hidden />
        <p role="status" className="text-base font-semibold text-ink">
          Penarikan {formatRupiah(done.amount)} sedang diproses
        </p>
        <p className="text-sm text-ink-muted">
          Dana dikirim ke {done.wallet} {done.phone} atas nama {done.name}.
        </p>
        <button type="button" onClick={onClose} className={primary}>
          Selesai
        </button>
      </div>
    );
  }

  if (step === "form") return <FormEWallet saldo={saldo} onBack={() => setStep("pilih")} onDone={setDone} />;

  const row = "flex min-h-16 w-full items-center gap-3 py-2 text-left";
  const text = (title: string, desc: string) => (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="text-base font-semibold text-ink">{title}</span>
      <span className="text-sm text-ink-muted">{desc}</span>
    </span>
  );
  return (
    <ul className="flex flex-col divide-y divide-hairline">
      <li>
        <button type="button" onClick={() => setStep("form")} className={row}>
          <Smartphone size={24} className="shrink-0 text-regar-orange" aria-hidden />
          {text("Cairkan ke e-wallet", "Isi formulir di sini")}
          <ChevronRight size={20} className="shrink-0 text-ink-muted" aria-hidden />
        </button>
      </li>
      <li>
        <a href={titenPenarikanUrl()} target="_blank" rel="noopener noreferrer" className={row}>
          <MessageCircleQuestion size={24} className="shrink-0 text-regar-orange" aria-hidden />
          {text("Cairkan lewat TITEN", "Dipandu lewat chat")}
          <ChevronRight size={20} className="shrink-0 text-ink-muted" aria-hidden />
        </a>
      </li>
    </ul>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-ink">{label}</span>
        {children}
      </label>
      {error && (
        <p role="alert" className="text-sm text-like-red">
          {error}
        </p>
      )}
    </div>
  );
}

function FormEWallet({ saldo, onBack, onDone }: { saldo: number; onBack: () => void; onDone: (p: Penarikan) => void }) {
  const [wallet, setWallet] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [errors, setErrors] = useState<GalatPenarikan>({});
  const [failed, setFailed] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const form = { wallet, phone, name, amount: Number(amount) };
    const found = cekPenarikan(form, saldo);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    try {
      onDone(ajukanPenarikan(form));
    } catch {
      setFailed(true);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 pb-2">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-ink">E-wallet</legend>
        <div className="flex flex-wrap gap-2">
          {E_WALLETS.map((w) => (
            <label
              key={w}
              className="flex min-h-11 cursor-pointer items-center rounded-full border border-hairline px-4 text-sm font-semibold text-ink has-checked:border-regar-orange has-checked:bg-regar-orange/10 has-focus-visible:ring-2 has-focus-visible:ring-regar-orange"
            >
              <input type="radio" name="wallet" value={w} checked={wallet === w} onChange={() => setWallet(w)} className="sr-only" />
              {w}
            </label>
          ))}
        </div>
        {errors.wallet && (
          <p role="alert" className="text-sm text-like-red">
            {errors.wallet}
          </p>
        )}
      </fieldset>
      <Field label="Nomor HP e-wallet" error={errors.phone}>
        <input type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="081234567890" className={input} />
      </Field>
      <Field label="Nama pemilik akun" error={errors.name}>
        <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
      </Field>
      <Field label="Jumlah penarikan" error={errors.amount}>
        <input
          inputMode="numeric"
          value={amount && formatRupiah(Number(amount))}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 9))}
          placeholder="Rp0"
          className={input}
        />
      </Field>
      <p className="-mt-2 flex items-center justify-between text-sm text-ink-muted">
        Saldo {formatRupiah(saldo)}
        <button type="button" onClick={() => setAmount(String(saldo))} className="min-h-11 px-2 font-semibold text-regar-orange">
          Tarik semua
        </button>
      </p>
      {failed && (
        <p role="alert" className="text-sm text-like-red">
          Penarikan belum berhasil diajukan. Coba lagi.
        </p>
      )}
      <button type="submit" className={primary}>
        Ajukan penarikan
      </button>
      <button type="button" onClick={onBack} className="min-h-11 text-sm font-semibold text-ink">
        Pilih cara lain
      </button>
    </form>
  );
}
