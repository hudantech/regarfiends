import { Wallet } from "lucide-react";
import { formatCount, formatRupiah } from "@/lib/format";
import type { Earnings } from "@/lib/types";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-1 flex-col">
      <span className="text-sm font-semibold text-ink">{value}</span>
      <span className="text-xs text-ink-muted">{label}</span>
    </div>
  );
}

export default function EarningsCard({ earnings }: { earnings: Earnings }) {
  return (
    <section aria-labelledby="penghasilan" className="flex flex-col gap-3 rounded-2xl border border-hairline bg-canvas p-4">
      <div className="flex items-center justify-between">
        <h2 id="penghasilan" className="flex items-center gap-2 text-base font-semibold text-ink">
          <Wallet size={20} className="text-regar-orange" aria-hidden />
          Penghasilan
        </h2>
        <span className="rounded-full bg-surface-chip px-2 py-0.5 text-[11px] font-medium text-ink-muted">Data contoh</span>
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-ink-muted">Komisi bulan ini</span>
        <span className="text-2xl leading-[1.3] font-bold text-ink">{formatRupiah(earnings.monthTotal)}</span>
      </div>
      <div className="flex gap-3 border-t border-hairline pt-3">
        <Stat label="Tertunda" value={formatRupiah(earnings.pending)} />
        <Stat label="Klik ke regarmarket" value={formatCount(earnings.clicks)} />
        <Stat label="Pesanan" value={String(earnings.orders)} />
      </div>
    </section>
  );
}
