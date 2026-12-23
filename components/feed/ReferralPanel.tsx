"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Check, Copy } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { formatCount } from "@/lib/format";
import { referralPath } from "@/lib/share";
import type { Creator } from "@/lib/types";
import { useSignedIn } from "./SignedInGate";

type Props = { creator: Creator; me: Creator; signedIn?: Promise<boolean>; onBack: () => void };

/** Link referral kreator: yang mendaftar dari sini menjadi kreator di bawahnya. */
export default function ReferralPanel({ creator, me, signedIn, onBack }: Props) {
  const [copied, setCopied] = useState<"ok" | "gagal" | null>(null);
  const isOwn = useSignedIn(signedIn) === true && creator.username === me.username;
  const path = referralPath(creator.username);

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, window.location.origin).toString());
      setCopied("ok");
    } catch {
      setCopied("gagal");
    }
  }

  return (
    <section
      aria-label={`Link referral @${creator.username}`}
      className="relative flex size-full flex-col items-center justify-center gap-5 overflow-y-auto border-t-[56px] border-media-black bg-canvas px-6 py-14 text-center md:aspect-[9/16] md:h-full md:w-auto md:max-w-full md:rounded-2xl md:border md:border-hairline"
    >
      <button type="button" onClick={onBack} className="absolute bottom-3 left-3 flex min-h-11 items-center gap-1 px-1 text-sm font-semibold text-ink">
        <ArrowLeft size={18} aria-hidden />
        Kembali ke konten
      </button>
      <Avatar creator={creator} size={88} />
      <div className="flex flex-col gap-1">
        <p className="flex items-center justify-center gap-1 text-base font-semibold text-ink">
          @{creator.username}
          {creator.verified && <BadgeCheck size={16} className="fill-regar-orange text-on-media" aria-label="Terverifikasi" />}
        </p>
        <p className="text-sm text-ink-muted">{formatCount(creator.followers)} pengikut</p>
      </div>
      <div className="flex max-w-[300px] flex-col gap-2">
        <h2 className="text-xl leading-snug font-semibold text-ink">
          {isOwn ? "Ajak kreator lain bergabung" : `Jadi kreator bareng ${creator.displayName}`}
        </h2>
        <p className="text-sm text-ink-muted">
          {isOwn
            ? "Bagikan link referral ini. Yang mendaftar dari sini tercatat sebagai kreator di bawahmu."
            : `Daftar dari link referral ini, dan kamu tercatat sebagai kreator di bawah @${creator.username}.`}
        </p>
      </div>
      <div className="flex w-full max-w-[300px] flex-col gap-2">
        {!isOwn && (
          <Link
            href={path}
            className="flex min-h-12 items-center justify-center rounded-full bg-regar-orange text-base font-semibold text-on-media active:bg-regar-orange-pressed"
          >
            Daftar jadi kreator
          </Link>
        )}
        <button
          type="button"
          onClick={copy}
          className="flex min-h-11 items-center justify-center gap-2 rounded-full border border-hairline text-sm font-semibold text-ink"
        >
          {copied === "ok" ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          {copied === "ok" ? "Link tersalin" : "Salin link referral"}
        </button>
        {copied === "gagal" && (
          <p role="alert" className="text-sm text-like-red">
            Link belum tersalin. Salin manual: {path}
          </p>
        )}
      </div>
    </section>
  );
}
