import Link from "next/link";
import { ArrowLeft, CoinsStacked01, ShoppingCart01, Upload01, UserPlus01 } from "@untitledui-pro/icons/line";
import Logo from "@/components/nav/Logo";
import AjakanPenutup from "./AjakanPenutup";
import FloatingCta from "./FloatingCta";
import KreatorCta from "./KreatorCta";

/** Perjalanan kreator, dari daftar sampai komisi masuk. */
const STEPS = [
  {
    title: "Daftar & masuk",
    desc: "Belum punya akun? Daftar di RegarMarket, lalu masuk ke Regarfriends pakai akun yang sama.",
    Icon: UserPlus01,
  },
  {
    title: "Unggah konten",
    desc: "Tautkan produk RegarMarket ke foto atau videomu, atur komisimu, lalu ceritakan pengalamanmu.",
    Icon: Upload01,
  },
  {
    title: "Penonton memesan",
    desc: "Penonton mengetuk keranjang di kontenmu dan memesan produknya langsung di RegarMarket.",
    Icon: ShoppingCart01,
  },
  {
    title: "Komisi masuk",
    desc: "Setiap pesanan dari kontenmu yang dinyatakan valid menambah komisimu.",
    Icon: CoinsStacked01,
  },
];

const BENEFITS = [
  { title: "Terbuka untuk semua", desc: "Pembeli, pemakai, komunitas, sampai tim olahraga bisa jadi kreator." },
  { title: "Satu cerita, satu produk", desc: "Penonton langsung tahu produk mana yang kamu ceritakan." },
  { title: "Laporan yang jelas", desc: "Data kontenmu dan komisi yang masuk bisa kamu lacak langsung di Regarfriends." },
];

/** Satu lebar & jarak tepi untuk semua bagian, agar sisi kiri-kanan selalu sejajar. */
const wrap = "mx-auto w-full max-w-6xl px-5 md:px-10";
/** Jarak atas-bawah yang sama untuk tiap bagian. */
const band = "py-12 md:py-20";
const h2 = "text-2xl leading-tight font-bold text-ink md:text-4xl";

/** Tombol utama oranye; dipakai di pembuka dan tombol melayang. */
const primary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-regar-orange px-6 text-base font-semibold text-on-media active:bg-regar-orange-pressed hover:bg-regar-orange-pressed";

export default function PerjalananKreatorPage() {
  return (
    <div className="min-h-dvh bg-canvas pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-24">
      {/* Navbar kapsul melayang: kembali ke beranda, logo, lompat ke bagian (desktop), dan tombol ajakan. */}
      <header className="sticky top-0 z-20 pt-3">
        <div className={wrap}>
          <div className="flex h-14 items-center justify-between gap-2 rounded-xl border border-hairline bg-canvas/95 pr-2 pl-1 shadow-[0_6px_20px] shadow-black/10 backdrop-blur">
            <div className="flex min-w-0 items-center">
              <Link
                href="/"
                aria-label="Kembali ke beranda"
                className="flex size-11 shrink-0 items-center justify-center rounded-lg text-ink hover:bg-surface-chip active:bg-surface-chip"
              >
                <ArrowLeft size={20} aria-hidden />
              </Link>
              <Logo />
            </div>
            <nav aria-label="Bagian halaman" className="flex items-center gap-1">
              <a href="#perjalanan" className="hidden min-h-11 content-center rounded-md px-3 text-sm font-medium text-ink-muted hover:text-ink md:block">
                Perjalanan
              </a>
              <a href="#keuntungan" className="hidden min-h-11 content-center rounded-md px-3 text-sm font-medium text-ink-muted hover:text-ink md:block">
                Keuntungan
              </a>
              <KreatorCta label="Masuk" className="ml-1 inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-md bg-regar-orange px-3 text-sm font-semibold whitespace-nowrap text-on-media hover:bg-regar-orange-pressed active:bg-regar-orange-pressed [&_svg]:size-4" />
            </nav>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section id="pembuka" className={`${wrap} grid items-center gap-10 pt-8 pb-12 md:grid-cols-2 md:gap-16 md:py-16 lg:py-20`}>
          <div className="flex flex-col gap-4 md:gap-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-regar-orange">KREATOR REGARFRIENDS</p>
            <h1 className="text-4xl leading-[1.05] font-bold text-ink md:text-5xl lg:text-[56px]">
              Cerita kamu,
              <br />
              <span className="text-regar-orange">komisi kamu.</span>
            </h1>
            <p className="max-w-[34rem] text-base text-ink-muted md:text-lg">
              Bagikan pengalaman memakai produk Regar, sematkan keranjang, dan dapatkan komisi dari setiap pesanan lewat kontenmu.
            </p>
            <div className="mt-1 flex flex-col sm:flex-row">
              <KreatorCta className={primary} />
            </div>
          </div>

          {/* Visual: tumpukan konten nyata dari Regarfriends */}
          <div aria-hidden className="relative mx-auto aspect-[10/9] w-full max-w-[360px] md:max-w-[440px]">
            <div className="absolute top-[9%] left-[5%] h-[80%] w-[50%] -rotate-6 overflow-hidden rounded-2xl bg-surface-chip shadow-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/jersey-voli-2.jpeg" alt="" className="size-full object-cover" />
            </div>
            <div className="absolute top-[2%] right-[5%] h-[90%] w-[56%] rotate-3 overflow-hidden rounded-2xl bg-surface-chip shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/jersey-voli-1.jpeg" alt="" className="size-full object-cover" />
              <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-xl bg-canvas p-2 shadow-lg">
                {/* Foto produk di keranjang, seperti kartu Keranjang kuning di feed. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/media/jersey-devens-thumb.jpeg" alt="" className="size-9 shrink-0 rounded-lg object-cover md:size-11" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-xs text-ink">Jersey Custom</span>
                  <span className="text-sm font-bold text-ink">Keranjang RegarMarket</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Tahapan */}
        <section id="perjalanan" className="scroll-mt-20 bg-surface-chip/60">
          <div className={`${wrap} ${band}`}>
            <h2 className={h2}>Perjalanan kreator</h2>
            <p className="mt-2 max-w-xl text-sm text-ink-muted md:text-base">Dari daftar sampai komisi masuk, cukup pakai akun RegarMarket-mu.</p>
            <ol className="mt-8 grid gap-0 md:mt-10 md:grid-cols-4 md:gap-6">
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
                    <span className="text-base leading-snug font-semibold text-ink md:text-lg">{title}</span>
                    <span className="text-sm text-ink-muted">{desc}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Manfaat */}
        <section id="keuntungan" className={`${wrap} ${band} scroll-mt-20`}>
          <h2 className={h2}>Kenapa jadi kreator Regarfriends</h2>
          <ul className="mt-6 grid gap-3 md:mt-10 md:grid-cols-3 md:gap-6">
            {BENEFITS.map((b, i) => (
              <li key={b.title} className="flex flex-col gap-1.5 rounded-xl border border-hairline p-5 md:gap-2 md:p-6">
                <span className="text-sm font-semibold text-regar-orange">0{i + 1}</span>
                <span className="text-base font-semibold text-ink md:text-lg">{b.title}</span>
                <span className="text-sm text-ink-muted">{b.desc}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Ajakan penutup */}
        <section id="ajakan" className={`${wrap} pb-12 md:pb-20`}>
          <div className="flex flex-col items-start gap-5 rounded-2xl bg-regar-orange p-6 md:flex-row md:items-center md:justify-between md:p-10">
            <AjakanPenutup />
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className={`${wrap} flex items-center justify-between py-4 text-xs text-ink-muted`}>
          <span>Regarfriends · ekosistem Regar</span>
          <Link href="/" className="min-h-11 content-center font-semibold text-ink">
            Kembali ke beranda
          </Link>
        </div>
      </footer>

      <FloatingCta showAfter="pembuka" avoid="ajakan">
        <KreatorCta className={`${primary} w-full md:w-auto`} />
      </FloatingCta>
    </div>
  );
}
