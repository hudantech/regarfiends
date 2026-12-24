"use client";

import Image from "next/image";
import type { ComponentType, SVGProps } from "react";
import { ArrowUpRight, LogIn01 } from "@untitledui-pro/icons/line";
import { Bookmark, Coins01, Heart, LogIn01 as LogIn01Solid, MessageCircle01, UserPlus01, VideoRecorder } from "@untitledui-pro/icons/solid";
import BottomSheet from "@/components/ui/BottomSheet";
import { regarmarketRegisterUrl } from "@/lib/links";
import { masuk } from "@/lib/session-actions";
import logo from "@/public/brand/RF_Logo_Primary_RGB.png";

export type LoginReason = "follow" | "like" | "comment" | "save" | "upload" | "masuk";

type Icon = ComponentType<SVGProps<SVGSVGElement> & { size?: number }>;

const COPY: Record<LoginReason, { title: string; description: (username: string) => string; Icon: Icon }> = {
  follow: { title: "Masuk untuk mengikuti kreator", description: (u) => `Ikuti @${u} supaya kontennya muncul di tab Mengikuti.`, Icon: UserPlus01 },
  like: { title: "Masuk untuk menyukai konten", description: () => "Konten yang kamu sukai tersimpan di profilmu.", Icon: Heart },
  comment: { title: "Masuk untuk berkomentar", description: () => "Ikut ngobrol bareng kreator dan penonton lain.", Icon: MessageCircle01 },
  save: { title: "Masuk untuk menyimpan konten", description: () => "Simpan konten supaya mudah ditemukan lagi nanti.", Icon: Bookmark },
  upload: {
    title: "Masuk untuk membuat konten",
    description: () => "Unggah cerita pakai produk Regar, sematkan keranjang, dan dapatkan komisi dari setiap pesanan.",
    Icon: VideoRecorder,
  },
  masuk: {
    title: "Masuk ke Regarfriends",
    description: () => "Ikuti kreator favorit, simpan konten, dan dapatkan komisi dari kontenmu.",
    Icon: LogIn01Solid,
  },
};

const BENEFITS: { label: string; Icon: Icon }[] = [
  { label: "Ikuti kreator favorit", Icon: UserPlus01 },
  { label: "Sukai & simpan konten", Icon: Heart },
  { label: "Komisi dari kontenmu", Icon: Coins01 },
];

type Props = {
  reason: LoginReason | null;
  username?: string;
  /** Halaman tujuan setelah masuk; tanpa ini pengguna tetap di halaman yang sama. */
  next?: string;
  onClose: () => void;
};

/** Ajakan masuk untuk aksi yang butuh akun (ikuti, suka, komentar, simpan, buat konten). Daftar lewat RegarMarket. */
export default function MasukSheet({ reason, username = "", next, onClose }: Props) {
  if (!reason) return null;
  const { title, description, Icon } = COPY[reason];

  return (
    <BottomSheet open onClose={onClose} title={title} hideTitle>
      <div className="flex flex-col items-center pt-4 text-center">
        <div aria-hidden className="relative mb-5">
          <span className="absolute -inset-4 rounded-full bg-regar-orange/20 blur-2xl" />
          <span className="relative flex size-16 -rotate-6 items-center justify-center rounded-[20px] bg-linear-to-br from-[#ffb04d] to-regar-orange text-on-media shadow-lg shadow-regar-orange/30">
            <Icon size={30} />
          </span>
          <Image src={logo} alt="" width={28} height={28} className="absolute -right-2.5 -bottom-2 size-7 rounded-full bg-canvas ring-2 ring-canvas" />
        </div>
        <p aria-hidden className="text-xl leading-tight font-semibold text-ink">
          {title}
        </p>
        <p className="mt-1.5 max-w-[300px] text-sm text-ink-muted">{description(username)}</p>
      </div>

      <ul className="mt-5 grid grid-cols-3 gap-2">
        {BENEFITS.map(({ label, Icon: BenefitIcon }) => (
          <li key={label} className="flex flex-col items-center gap-1.5 rounded-2xl bg-regar-orange/[0.07] px-2 py-3 text-center">
            <BenefitIcon size={18} aria-hidden className="text-regar-orange" />
            <span className="text-[11px] leading-tight font-medium text-ink">{label}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex flex-col gap-3 pb-1">
        {/* Prototipe: Masuk langsung dianggap berhasil (sesi tiruan). */}
        <form action={masuk}>
          {next && <input type="hidden" name="next" value={next} />}
          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-regar-orange text-[15px] font-semibold text-on-media active:bg-regar-orange-pressed"
          >
            <LogIn01 size={18} aria-hidden />
            Masuk
          </button>
        </form>
        <p className="text-center text-sm text-ink-muted">
          Belum punya akun?{" "}
          <a
            href={regarmarketRegisterUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 py-1 font-semibold text-regar-orange underline-offset-2 hover:underline active:text-regar-orange-pressed"
          >
            Daftar
            <ArrowUpRight size={16} aria-hidden />
          </a>
        </p>
        <span aria-hidden className="mx-auto h-px w-16 bg-hairline" />
        <p className="text-center text-xs text-ink-muted">Masuk pakai akun RegarMarket-mu.</p>
      </div>
    </BottomSheet>
  );
}
