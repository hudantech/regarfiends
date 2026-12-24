import Link from "next/link";
import { ArrowRight, BarChartSquare02, MessageHeartCircle, ShoppingCart01, Upload01 } from "@untitledui-pro/icons/line";
import Logo from "@/components/nav/Logo";
import { titenChatUrl } from "@/lib/links";

const STEPS = [
  {
    title: "Daftar lewat TITEN AI",
    desc: "Ngobrol singkat dengan TITEN untuk membuat akun kreator dan menautkan akun RegarMarket-mu.",
    Icon: MessageHeartCircle,
  },
  {
    title: "Unggah konten & sematkan keranjang",
    desc: "Pilih produk Regar, pilih segmennya, lalu ceritakan momenmu bersama produk itu.",
    Icon: Upload01,
  },
  {
    title: "Penonton pesan di RegarMarket",
    desc: "Penonton mengetuk keranjang kuning dan memesan dari template desain yang kamu sematkan.",
    Icon: ShoppingCart01,
  },
  {
    title: "Komisi masuk, pantau di TITEN AI",
    desc: "Lihat tayangan, klik keranjang, pesanan, dan komisimu di dashboard TITEN AI, lengkap dengan saran konten berikutnya.",
    Icon: BarChartSquare02,
  },
];

const BENEFITS = [
  { title: "Terbuka untuk semua", desc: "Pembeli, pemakai, komunitas, sampai tim olahraga bisa jadi kreator." },
  { title: "Satu cerita, satu produk", desc: "Penonton langsung tahu produk mana yang kamu ceritakan." },
  { title: "Laporan yang jelas", desc: "Semua angka kontenmu terkumpul di TITEN AI." },
];

const primary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-regar-orange px-6 text-base font-semibold text-on-media active:bg-regar-orange-pressed hover:bg-regar-orange-pressed";
const secondary = "inline-flex min-h-12 items-center justify-center rounded-full border border-hairline px-6 text-base font-semibold text-ink hover:bg-surface-chip";

function DaftarLink({ className, label = "Mau daftar kreator" }: { className: string; label?: string }) {
  return (
    <a href={titenChatUrl()} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
    </a>
  );
}

export default function PerjalananKreatorPage() {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-20 border-b border-hairline bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
          <Link href="/" aria-label="Beranda Regarfriends">
            <Logo />
          </Link>
          <Link href="/" className="min-h-11 content-center px-2 text-sm font-semibold text-ink">
            Tonton konten
          </Link>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-10 pb-14 md:grid-cols-[1.1fr_0.9fr] md:px-8 md:pt-20 md:pb-24">
          <div className="flex flex-col gap-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-regar-orange">KREATOR REGARFRIENDS</p>
            <h1 className="text-[40px] leading-[1.05] font-bold text-ink md:text-[64px]">
              Cerita kamu,
              <br />
              <span className="text-regar-orange">komisi kamu.</span>
            </h1>
            <p className="max-w-[34rem] text-base text-ink-muted md:text-lg">
              Bagikan pengalaman memakai produk Regar, sematkan keranjang, dan dapatkan komisi dari setiap pesanan lewat kontenmu.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <DaftarLink className={primary} />
              <Link href="/unggah" className={secondary}>
                Mulai unggah konten
              </Link>
            </div>
          </div>

          {/* Visual: tumpukan konten nyata dari Regarfriends */}
          <div aria-hidden className="relative mx-auto h-[360px] w-full max-w-[380px] md:h-[460px]">
            <div className="absolute top-6 left-0 h-[78%] w-[52%] -rotate-6 overflow-hidden rounded-3xl bg-surface-chip shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/nataru-2.jpeg" alt="" className="size-full object-cover" />
            </div>
            <div className="absolute top-0 right-0 h-[86%] w-[58%] rotate-3 overflow-hidden rounded-3xl bg-surface-chip shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/nataru-1.jpeg" alt="" className="size-full object-cover" />
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-xl bg-canvas p-2 shadow-lg">
                <span className="flex size-9 items-center justify-center rounded-lg bg-regar-orange/15 text-regar-orange">
                  <ShoppingCart01 size={18} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-xs text-ink">Kemeja Nataru Maroon</span>
                  <span className="text-sm font-bold text-ink">Keranjang RegarMarket</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Tahapan */}
        <section className="bg-surface-chip/60">
          <div className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
            <h2 className="text-[28px] leading-tight font-bold text-ink md:text-4xl">Empat langkah jadi kreator</h2>
            <p className="mt-2 max-w-xl text-sm text-ink-muted md:text-base">Dari daftar sampai komisi masuk, semuanya tersambung ke TITEN AI dan RegarMarket.</p>
            <ol className="mt-10 grid gap-0 md:grid-cols-4 md:gap-6">
              {STEPS.map(({ title, desc, Icon }, i) => (
                <li key={title} aria-label={`Tahap ${i + 1}: ${title}`} className="relative flex gap-4 pb-8 last:pb-0 md:flex-col md:pb-0">
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="absolute top-12 bottom-0 left-[23px] w-0.5 bg-regar-orange/30 md:top-[23px] md:right-[-24px] md:bottom-auto md:left-12 md:h-0.5 md:w-auto" />
                  )}
                  <span className="relative flex size-12 shrink-0 items-center justify-center rounded-full bg-regar-orange text-on-media shadow-md">
                    <Icon size={22} aria-hidden />
                  </span>
                  <div className="flex flex-col gap-1 pt-1 md:pt-0">
                    <span className="text-xs font-semibold tracking-wide text-regar-orange">TAHAP {i + 1}</span>
                    <span className="text-lg leading-snug font-semibold text-ink">{title}</span>
                    <span className="text-sm text-ink-muted">{desc}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Manfaat */}
        <section className="mx-auto max-w-6xl px-4 py-14 md:px-8 md:py-20">
          <h2 className="text-[28px] leading-tight font-bold text-ink md:text-4xl">Kenapa jadi kreator Regarfriends</h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {BENEFITS.map((b, i) => (
              <li key={b.title} className="flex flex-col gap-2 rounded-2xl border border-hairline p-6">
                <span className="text-sm font-semibold text-regar-orange">0{i + 1}</span>
                <span className="text-lg font-semibold text-ink">{b.title}</span>
                <span className="text-sm text-ink-muted">{b.desc}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Ajakan penutup */}
        <section className="px-4 pb-14 md:px-8 md:pb-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 rounded-3xl bg-regar-orange p-8 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="flex flex-col gap-2">
              <h2 className="text-[28px] leading-tight font-bold text-on-media md:text-4xl">Siap berbagi ceritamu?</h2>
              <p className="text-base text-on-media/90">Daftar lewat TITEN AI dalam beberapa menit.</p>
            </div>
            <a
              href={titenChatUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-canvas px-6 text-base font-semibold text-ink"
            >
              Daftar kreator sekarang
              <ArrowRight size={18} aria-hidden />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-ink-muted md:px-8">
          <span>Regarfriends · ekosistem Regar</span>
          <Link href="/" className="min-h-11 content-center font-semibold text-ink">
            Kembali ke beranda
          </Link>
        </div>
      </footer>
    </div>
  );
}
