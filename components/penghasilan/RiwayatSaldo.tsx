"use client";

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, ReceiptCheck, XCircle } from "@untitledui-pro/icons/line";
import { formatRupiah } from "@/lib/format";
import type { EarningEntry } from "@/lib/types";

const FILTERS = [
  { id: "semua", label: "Semua" },
  { id: "in", label: "Masuk" },
  { id: "out", label: "Keluar" },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

const STATUS: Record<EarningEntry["status"], { label: string; className: string }> = {
  "dapat-ditarik": { label: "Dapat ditarik", className: "bg-emerald-50 text-emerald-700" },
  ditransfer: { label: "Sedang ditransfer", className: "bg-sky-50 text-sky-700" },
  berhasil: { label: "Berhasil", className: "bg-surface-chip text-ink-muted" },
  dibatalkan: { label: "Dibatalkan", className: "bg-red-50 text-red-600" },
};

const KIND = {
  komisi: { Icon: ArrowDownLeft, className: "bg-emerald-50 text-emerald-600" },
  penarikan: { Icon: ArrowUpRight, className: "bg-surface-chip text-ink" },
  batal: { Icon: XCircle, className: "bg-red-50 text-red-600" },
} as const;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** "2026-12-30" → "30 Des 2026" (tanpa zona waktu, sama di server dan browser). */
export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

function Row({ entry }: { entry: EarningEntry }) {
  const { Icon, className } = KIND[entry.kind];
  const status = STATUS[entry.status];
  const incoming = entry.direction === "in";
  return (
    <li className="flex items-start gap-3 py-3">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${className}`}>
        <Icon size={20} aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-sm leading-snug font-semibold text-ink">{entry.title}</span>
        <span className="text-xs leading-snug text-ink-muted">{entry.detail}</span>
        <span className={`mt-1 w-fit rounded px-1.5 py-0.5 text-[11px] font-semibold ${status.className}`}>{status.label}</span>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <span className={`text-sm font-semibold ${entry.status === "dibatalkan" ? "text-red-600" : incoming ? "text-emerald-600" : "text-ink"}`}>
          <span className="sr-only">{incoming ? "Masuk" : "Keluar"} </span>
          <span aria-hidden>{incoming ? "+" : "−"}</span>
          {formatRupiah(entry.amount)}
        </span>
        <span className="text-xs text-ink-muted">{entry.time}</span>
      </div>
    </li>
  );
}

/** Riwayat saldo masuk & keluar, dikelompokkan per tanggal. */
export default function RiwayatSaldo({ history }: { history: EarningEntry[] }) {
  const [filter, setFilter] = useState<Filter>("semua");
  const shown = filter === "semua" ? history : history.filter((e) => e.direction === filter);
  const groups = shown.reduce<{ date: string; entries: EarningEntry[] }[]>((acc, e) => {
    const last = acc.at(-1);
    if (last?.date === e.date) last.entries.push(e);
    else acc.push({ date: e.date, entries: [e] });
    return acc;
  }, []);

  return (
    <section aria-labelledby="riwayat-saldo" className="flex-1 bg-canvas pb-6">
      <h2 id="riwayat-saldo" className="px-4 pt-5 pb-2 text-base font-semibold text-ink">
        Riwayat saldo
      </h2>
      {/* Filter terkunci tepat di bawah header halaman (h-14) saat riwayat digulir. */}
      <div className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-[5] border-b border-hairline bg-canvas px-4 py-2">
        <div role="group" aria-label="Saring riwayat" className="grid grid-cols-3 gap-1 rounded-lg bg-surface-chip p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-8 rounded-md text-sm font-semibold ${
                filter === f.id ? "bg-canvas text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)]" : "text-ink-muted"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
          <ReceiptCheck size={28} className="text-ink-muted" aria-hidden />
          <p className="text-sm text-ink-muted">Belum ada riwayat {filter === "in" ? "saldo masuk" : filter === "out" ? "saldo keluar" : "saldo"}.</p>
        </div>
      ) : (
        <div>
          {groups.map((g) => (
            <div key={g.date} className="px-4">
              <h3 className="pt-4 pb-1 text-xs font-semibold text-ink-muted">{formatTanggal(g.date)}</h3>
              <ul className="divide-y divide-hairline">
                {g.entries.map((e) => (
                  <Row key={e.id} entry={e} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
