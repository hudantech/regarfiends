"use client";

import { Download04, Eye, EyeOff, Wallet02 } from "@untitledui-pro/icons/line";
import { formatRupiah } from "@/lib/format";
import { setBalanceHidden, useBalanceHidden } from "@/lib/hide-balance";
import { titenDashboardUrl } from "@/lib/links";
import type { Earnings } from "@/lib/types";

export default function EarningsCard({ earnings }: { earnings: Earnings }) {
  const hidden = useBalanceHidden();
  const Toggle = hidden ? EyeOff : Eye;
  return (
    <section
      aria-labelledby="penghasilan"
      className="flex items-start justify-between gap-3 rounded-2xl border border-hairline bg-canvas p-4"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex items-center gap-1">
          <h2 id="penghasilan" className="flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Wallet02 size={18} className="text-regar-orange" aria-hidden />
            Penghasilan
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
        {/* Tinggi baris sama saat tampil/tersembunyi supaya kartu tidak bergeser. */}
        <span className="flex h-9 items-center text-[28px] leading-none font-bold tracking-tight text-ink">
          {hidden ? (
            <>
              Rp
              <span aria-hidden className="ml-1.5 text-base tracking-[0.25em]">
                ●●●●●●
              </span>
              <span className="sr-only">Saldo disembunyikan</span>
            </>
          ) : (
            formatRupiah(earnings.monthTotal)
          )}
        </span>
      </div>
      <a
        href={titenDashboardUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Tarik saldo"
        title="Tarik saldo"
        className="flex size-10 shrink-0 items-center justify-center rounded-md border border-hairline text-ink"
      >
        <Download04 size={20} aria-hidden />
      </a>
    </section>
  );
}
