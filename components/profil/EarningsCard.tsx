import { ChevronRight, Wallet } from "lucide-react";
import TarikPenghasilan from "@/components/penarikan/TarikPenghasilan";
import { formatCount, formatRupiah } from "@/lib/format";
import { titenDashboardUrl } from "@/lib/links";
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
      <h2 id="penghasilan" className="flex items-center gap-2 text-base font-semibold text-ink">
        <Wallet size={20} className="text-regar-orange" aria-hidden />
        Penghasilan
      </h2>
      <div className="flex flex-col">
        <span className="text-xs text-ink-muted">Penghasilan bulan ini</span>
        <span className="text-2xl leading-[1.3] font-bold text-ink">{formatRupiah(earnings.monthTotal)}</span>
      </div>
      <TarikPenghasilan available={earnings.available} />
      <div className="flex gap-3 border-t border-hairline pt-3">
        <Stat label="Tertunda" value={formatRupiah(earnings.pending)} />
        <Stat label="Klik ke regarmarket" value={formatCount(earnings.clicks)} />
        <Stat label="Pesanan" value={String(earnings.orders)} />
      </div>
      <a
        href={titenDashboardUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="-mb-1 flex min-h-10 items-center justify-between border-t border-hairline pt-2 text-sm font-semibold text-ink"
      >
        Lihat laporan lengkap di TITEN AI
        <ChevronRight size={18} className="text-ink-muted" aria-hidden />
      </a>
    </section>
  );
}
