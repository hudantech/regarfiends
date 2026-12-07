import Link from "next/link";
import { BarChart3, MessageCircleHeart, ShoppingCart, Upload, Users } from "lucide-react";
import PageTopBar from "@/components/nav/PageTopBar";
import { titenChatUrl } from "@/lib/links";

const STEPS = [
  {
    title: "Daftar lewat TITEN AI",
    desc: "Ngobrol singkat dengan TITEN untuk membuat akun kreator dan menautkan akun RegarMarket-mu.",
    Icon: MessageCircleHeart,
  },
  {
    title: "Unggah konten & sematkan keranjang",
    desc: "Ceritakan momenmu bersama produk Regar, pilih segmennya, lalu sematkan satu produk yang tampil di konten.",
    Icon: Upload,
  },
  {
    title: "Penonton pesan di RegarMarket",
    desc: "Penonton mengetuk keranjang kuning dan memesan dari template desain yang kamu sematkan.",
    Icon: ShoppingCart,
  },
  {
    title: "Komisi masuk, pantau di TITEN AI",
    desc: "Lihat tayangan, klik keranjang, pesanan, dan komisimu di dashboard TITEN AI, lengkap dengan saran konten berikutnya.",
    Icon: BarChart3,
  },
];

const BENEFITS = [
  { title: "Terbuka untuk semua", desc: "Pembeli, pemakai, komunitas, sampai tim olahraga bisa jadi kreator." },
  { title: "Satu cerita, satu produk", desc: "Penonton langsung tahu produk mana yang kamu ceritakan." },
  { title: "Laporan yang jelas", desc: "Semua angka kontenmu terkumpul di TITEN AI." },
];

export default function PerjalananKreatorPage() {
  return (
    <div className="h-full overflow-y-auto">
      <PageTopBar title="Perjalanan kreator" />
      <div className="flex flex-col gap-6 px-4 pb-8">
        <header className="flex flex-col gap-2 pt-2">
          <p className="text-[11px] font-semibold tracking-wide text-regar-orange">KREATOR REGARFRIENDS</p>
          <h2 className="text-[28px] leading-[1.15] font-bold text-ink">Cerita kamu, komisi kamu.</h2>
          <p className="text-sm text-ink-muted">
            Bagikan pengalaman memakai produk Regar, sematkan keranjang, dan dapatkan komisi dari setiap pesanan lewat kontenmu.
          </p>
        </header>

        <ol className="flex flex-col">
          {STEPS.map(({ title, desc, Icon }, i) => (
            <li key={title} aria-label={`Tahap ${i + 1}: ${title}`} className="relative flex gap-3 pb-5 last:pb-0">
              {i < STEPS.length - 1 && <span aria-hidden className="absolute top-11 bottom-0 left-[21px] w-0.5 bg-hairline" />}
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-regar-orange text-on-media">
                <Icon size={20} aria-hidden />
              </span>
              <div className="flex flex-col gap-0.5 pt-1">
                <span className="text-xs font-semibold text-regar-orange">Tahap {i + 1}</span>
                <span className="text-base font-semibold text-ink">{title}</span>
                <span className="text-sm text-ink-muted">{desc}</span>
              </div>
            </li>
          ))}
        </ol>

        <section className="flex flex-col gap-2 rounded-2xl bg-surface-chip p-4">
          <h3 className="flex items-center gap-2 text-base font-semibold text-ink">
            <Users size={18} className="text-regar-orange" aria-hidden />
            Kenapa jadi kreator Regarfriends
          </h3>
          <ul className="flex flex-col gap-2">
            {BENEFITS.map((b) => (
              <li key={b.title} className="flex flex-col">
                <span className="text-sm font-semibold text-ink">{b.title}</span>
                <span className="text-sm text-ink-muted">{b.desc}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-2">
          <a
            href={titenChatUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed"
          >
            Mau daftar kreator
          </a>
          <Link href="/unggah" className="flex min-h-11 items-center justify-center rounded-full border border-hairline text-sm font-semibold text-ink">
            Mulai unggah konten
          </Link>
        </div>
      </div>
    </div>
  );
}
