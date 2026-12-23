"use client";

import { useState } from "react";
import { Bookmark, Check, Heart, MessageCircle, Plus, Share2, Sparkles } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { formatCount } from "@/lib/format";
import type { FeedItem } from "@/lib/types";
import MasukSheet from "./MasukSheet";
import { GuestOnly, useSignedIn } from "./SignedInGate";
import ShareSheet from "./ShareSheet";

function RailButton({ label, count, onClick, children }: { label: string; count: number; onClick?: () => void; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center">
      <button type="button" aria-label={label} onClick={onClick} className="flex size-11 items-center justify-center text-on-media md:size-12 md:rounded-full md:bg-surface-chip md:text-ink md:hover:bg-hairline md:[&_svg]:filter-none">
        {children}
      </button>
      <span className="text-shadow-media text-xs text-on-media md:mt-1 md:font-semibold md:text-ink md:[text-shadow:none]">{formatCount(count)}</span>
    </div>
  );
}

function GabungButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="Gabung jadi kreator" className="flex flex-col items-center">
      <span className="flex size-11 items-center justify-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-regar-orange text-on-media active:bg-regar-orange-pressed">
          <Sparkles size={22} aria-hidden />
        </span>
      </span>
      <span aria-hidden className="text-shadow-media text-xs font-semibold text-on-media md:mt-1 md:text-ink md:[text-shadow:none]">
        Gabung
      </span>
    </button>
  );
}

type Props = {
  item: FeedItem;
  signedIn?: Promise<boolean>;
  /** Front page: Gabung membuka link referral kreator, untuk semua orang. Tanpa ini, Gabung = daftar (tamu saja). */
  onGabung?: () => void;
};

export default function ActionRail({ item, signedIn, onGabung }: Props) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [following, setFollowing] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [masukOpen, setMasukOpen] = useState(false);
  const [gabungOpen, setGabungOpen] = useState(false);
  const isSignedIn = useSignedIn(signedIn);
  /** Interaksi butuh akun: tamu (atau status belum diketahui) diminta masuk dulu. */
  const needsAccount = (action: () => void) => () => (isSignedIn ? action() : setMasukOpen(true));

  return (
    <div className="absolute right-1 bottom-24 z-10 flex w-14 flex-col items-center gap-3 md:right-auto md:bottom-0 md:left-full md:ml-4">
      <div className="relative mb-2">
        <Avatar creator={item.creator} size={40} className="border-2 border-on-media" />
        <button
          type="button"
          onClick={needsAccount(() => setFollowing((f) => !f))}
          aria-label={following ? `Berhenti mengikuti ${item.creator.username}` : `Ikuti ${item.creator.username}`}
          className="absolute -bottom-3 left-1/2 flex size-11 -translate-x-1/2 items-center justify-center"
        >
          <span className={`flex size-5 items-center justify-center rounded-full text-on-media ${following ? "bg-on-media text-regar-orange" : "bg-regar-orange"}`}>
            {following ? <Check size={12} strokeWidth={3} aria-hidden /> : <Plus size={12} strokeWidth={3} aria-hidden />}
          </span>
        </button>
      </div>
      <RailButton label={liked ? "Batal suka" : "Suka"} count={item.likes + (liked ? 1 : 0)} onClick={needsAccount(() => setLiked((l) => !l))}>
        <Heart
          key={String(liked)}
          size={28}
          aria-hidden
          className={`icon-shadow-media ${liked ? "animate-like-pop fill-like-red text-like-red" : ""}`}
        />
      </RailButton>
      <RailButton label="Komentar" count={item.comments} onClick={needsAccount(() => {})}>
        <MessageCircle size={28} aria-hidden className="icon-shadow-media" />
      </RailButton>
      <RailButton label={saved ? "Batal simpan" : "Simpan"} count={item.saves + (saved ? 1 : 0)} onClick={needsAccount(() => setSaved((s) => !s))}>
        <Bookmark size={28} aria-hidden className={`icon-shadow-media ${saved ? "fill-regar-orange text-regar-orange" : ""}`} />
      </RailButton>
      <RailButton label="Bagikan" count={item.shares + (shared ? 1 : 0)} onClick={() => setShareOpen(true)}>
        <Share2 size={28} aria-hidden className="icon-shadow-media" />
      </RailButton>
      {onGabung ? (
        <GabungButton onClick={onGabung} />
      ) : (
        <GuestOnly signedIn={signedIn}>
          <GabungButton onClick={() => setGabungOpen(true)} />
        </GuestOnly>
      )}
      <MasukSheet open={masukOpen} onClose={() => setMasukOpen(false)} />
      <MasukSheet
        open={gabungOpen}
        onClose={() => setGabungOpen(false)}
        title="Gabung Regarfriends"
        description="Sekali daftar, kamu langsung bisa berinteraksi dan mengunggah konten."
      />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} item={item} onShared={() => setShared(true)} />
    </div>
  );
}
