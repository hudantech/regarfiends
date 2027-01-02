"use client";

import { Download04, Eye, EyeOff } from "@untitledui-pro/icons/line";
import { formatRupiah } from "@/lib/format";
import { setBalanceHidden, useBalanceHidden } from "@/lib/hide-balance";
import { titenDashboardUrl } from "@/lib/links";
import type { Earnings } from "@/lib/types";

/** Warna tiap bagian saldo; dipakai juga oleh label status di riwayat. */
export const SALDO_COLOR = {
  tertahan: "bg-amber-400",
  "dapat-ditarik": "bg-emerald-500",
  ditransfer: "bg-sky-500",
} as const;

function Masked({ value, hidden, className = "" }: { value: number; hidden: boolean; className?: string }) {
  if (!hidden) return <span className={className}>{formatRupiah(value)}</span>;
  return (
    <span className={className}>
      Rp<span aria-hidden className="ml-1 text-[0.6em] tracking-[0.2em]">●●●●</span>
      <span className="sr-only">disembunyikan</span>
    </span>
  );
}

/** Ringkasan saldo: total, tiga bagiannya beserta artinya, dan tombol tarik saldo. */
export default function SaldoSummary({ earnings }: { earnings: Earnings }) {
  const hidden = useBalanceHidden();
  const Toggle = hidden ? EyeOff : Eye;
  const parts = [
    { key: "tertahan", label: "Tertahan", hint: "Menunggu pesanan selesai. Bisa berkurang jika pembeli membatalkan.", value: earnings.pending },
    { key: "dapat-ditarik", label: "Dapat ditarik", hint: "Pesanan sudah valid. Siap kamu tarik ke rekening.", value: earnings.withdrawable },
    { key: "ditransfer", label: "Sedang ditransfer", hint: "Dalam proses masuk ke rekeningmu.", value: earnings.inTransfer },
  ] as const;
  const total = parts.reduce((n, p) => n + p.value, 0);

  return (
    <section aria-labelledby="saldo-total" className="overflow-hidden rounded-2xl bg-canvas shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
      <div className="flex flex-col gap-4 bg-linear-to-br from-regar-orange/15 via-regar-orange/5 to-transparent px-4 pt-4 pb-5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1">
            <h2 id="saldo-total" className="text-sm font-semibold text-ink-muted">
              Saldo total
            </h2>
            <button
              type="button"
              onClick={() => setBalanceHidden(!hidden)}
              aria-label={hidden ? "Tampilkan saldo" : "Sembunyikan saldo"}
              title={hidden ? "Tampilkan saldo" : "Sembunyikan saldo"}
              className="-my-1 flex size-7 items-center justify-center rounded-md text-ink-muted"
            >
              <Toggle size={16} aria-hidden />
            </button>
          </div>
          <span className="flex h-10 items-center text-[32px] leading-none font-bold tracking-tight text-ink">
            <Masked value={total} hidden={hidden} />
          </span>
        </div>
        <div aria-hidden className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-canvas">
          {total > 0 &&
            parts
              .filter((p) => p.value > 0)
              .map((p) => <span key={p.key} className={SALDO_COLOR[p.key]} style={{ width: `${(p.value / total) * 100}%` }} />)}
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-hairline px-4">
        {parts.map((p) => (
          <li key={p.key} className="flex items-start gap-3 py-3">
            <span aria-hidden className={`mt-1.5 size-2.5 shrink-0 rounded-full ${SALDO_COLOR[p.key]}`} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-semibold text-ink">{p.label}</span>
              <span className="text-xs leading-snug text-ink-muted">{p.hint}</span>
            </div>
            <Masked value={p.value} hidden={hidden} className="shrink-0 text-sm font-semibold text-ink" />
          </li>
        ))}
      </ul>

      <div className="px-4 pt-1 pb-4">
        <a
          href={titenDashboardUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center justify-center gap-2 rounded-md bg-regar-orange text-sm font-semibold text-on-media active:bg-regar-orange-pressed"
        >
          Tarik saldo
          <Download04 size={18} aria-hidden />
        </a>
      </div>
    </section>
  );
}
