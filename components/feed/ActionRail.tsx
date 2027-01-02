"use client";

import { useState } from "react";
import { Bookmark, Check, Heart, MessageCircle01, Plus, Share07, UsersPlus } from "@untitledui-pro/icons/line";
import MasukSheet, { type LoginReason } from "@/components/session/MasukSheet";
import Avatar from "@/components/ui/Avatar";
import { aturIkuti, aturSimpan, aturSuka, catatBagikan } from "@/lib/feed-actions";
import { formatCount } from "@/lib/format";
import { regarmarketRegisterUrl } from "@/lib/links";
import { useSignedIn, useSignedOut } from "@/lib/session-client";
import type { CommentAuthor, FeedItem } from "@/lib/types";
import CommentSheet, { useCommentCount } from "./CommentSheet";
import ShareSheet from "./ShareSheet";
import { useSakelar } from "./useSakelar";

/** Penulis komentar bila akun tidak diberikan (mis. di tes komponen). */
const GUEST: CommentAuthor = { username: "kamu", displayName: "Kamu" };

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

export default function ActionRail({ item, me = GUEST }: { item: FeedItem; me?: CommentAuthor }) {
  const signedIn = useSignedIn();
  // Gabung (ke pendaftaran RegarMarket) hanya untuk yang belum masuk.
  const signedOut = useSignedOut();
  const [loginFor, setLoginFor] = useState<LoginReason | null>(null);
  /** Konten dari backend disimpan; konten dummy dan yang tersimpan di browser hanya berubah di layar. */
  const live = item.viewer !== undefined;
  const { username } = item.creator;
  const suka = useSakelar(`suka:${item.id}`, item.viewer?.liked ?? false, signedIn, live ? (a) => aturSuka(item.id, a) : null);
  const simpan = useSakelar(`simpan:${item.id}`, item.viewer?.saved ?? false, signedIn, live ? (a) => aturSimpan(item.id, a) : null);
  const ikuti = useSakelar(`ikuti:${username}`, item.viewer?.following ?? false, signedIn, live ? (a) => aturIkuti(username, a) : null);
  const [liked, saved, following] = [suka.aktif, simpan.aktif, ikuti.aktif];
  const [shareOpen, setShareOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const commentCount = useCommentCount(item);

  /** Dihitung sekali per konten walaupun dibagikan ke beberapa aplikasi. */
  function onShared() {
    if (shared) return;
    setShared(true);
    if (live) void catatBagikan(item.id).catch(() => {});
  }

  // Ikuti, suka, simpan, dan menulis komentar butuh akun; membaca komentar dan Bagikan terbuka untuk semua.
  const needsLogin = (reason: LoginReason, action?: () => void) => () => (signedIn ? action?.() : setLoginFor(reason));

  return (
    <div className="absolute right-1 bottom-24 z-10 flex w-14 flex-col items-center gap-3 md:right-auto md:bottom-0 md:left-full md:ml-4">
      <div className="relative mb-3">
        <Avatar creator={item.creator} size={40} className="border-2 border-on-media" />
        <button
          type="button"
          onClick={needsLogin("follow", ikuti.ganti)}
          aria-label={following ? `Berhenti mengikuti ${item.creator.username}` : `Ikuti ${item.creator.username}`}
          className="absolute -bottom-[22px] left-1/2 flex size-11 -translate-x-1/2 items-center justify-center"
        >
          <span className={`flex size-5 items-center justify-center rounded-full text-on-media ${following ? "bg-on-media text-regar-orange" : "bg-regar-orange"}`}>
            {following ? <Check size={12} strokeWidth={3} aria-hidden /> : <Plus size={12} strokeWidth={3} aria-hidden />}
          </span>
        </button>
      </div>
      <RailButton label={liked ? "Batal suka" : "Suka"} count={item.likes + suka.selisih} onClick={needsLogin("like", suka.ganti)}>
        <Heart
          key={String(liked)}
          size={28}
          aria-hidden
          className={`icon-shadow-media ${liked ? "animate-like-pop fill-like-red text-like-red" : ""}`}
        />
      </RailButton>
      <RailButton label="Komentar" count={commentCount} onClick={() => setCommentsOpen(true)}>
        <MessageCircle01 size={28} aria-hidden className="icon-shadow-media" />
      </RailButton>
      <RailButton label={saved ? "Batal simpan" : "Simpan"} count={item.saves + simpan.selisih} onClick={needsLogin("save", simpan.ganti)}>
        <Bookmark size={28} aria-hidden className={`icon-shadow-media ${saved ? "fill-regar-orange text-regar-orange" : ""}`} />
      </RailButton>
      <RailButton label="Bagikan" count={item.shares + (shared ? 1 : 0)} onClick={() => setShareOpen(true)}>
        <Share07 size={28} aria-hidden className="icon-shadow-media" />
      </RailButton>
      {signedOut && (
        <div className="flex flex-col items-center">
          <a
            href={regarmarketRegisterUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Gabung"
            className="flex size-11 items-center justify-center"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-regar-orange text-on-media active:bg-regar-orange-pressed">
              <UsersPlus size={22} aria-hidden />
            </span>
          </a>
          <span className="text-shadow-media text-xs font-semibold text-on-media md:mt-1 md:text-ink md:[text-shadow:none]">Gabung</span>
        </div>
      )}
      <MasukSheet reason={signedIn ? null : loginFor} username={item.creator.username} onClose={() => setLoginFor(null)} />
      <CommentSheet open={commentsOpen} onClose={() => setCommentsOpen(false)} item={item} me={me} onNeedLogin={() => setLoginFor("comment")} />
      <ShareSheet open={shareOpen} onClose={() => setShareOpen(false)} item={item} onShared={onShared} />
    </div>
  );
}
