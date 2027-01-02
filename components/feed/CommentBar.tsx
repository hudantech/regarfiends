"use client";

import { useState } from "react";
import MasukSheet from "@/components/session/MasukSheet";
import Avatar from "@/components/ui/Avatar";
import { useProfileEdit } from "@/lib/profile-edit";
import { useSignedOut } from "@/lib/session-client";
import type { CommentAuthor, FeedItem } from "@/lib/types";
import CommentSheet from "./CommentSheet";

/** Bar "Tambahkan komentar…" di bawah tontonan; membuka sheet komentar dengan kolom tulis aktif. */
export default function CommentBar({ item, me }: { item: FeedItem; me: CommentAuthor }) {
  const signedOut = useSignedOut();
  const saved = useProfileEdit();
  const edit = item.viewer ? null : saved;
  const [open, setOpen] = useState(false);
  const [askLogin, setAskLogin] = useState(false);
  const author = edit ? { ...me, displayName: edit.displayName } : me;

  return (
    <div className="shrink-0 border-t border-on-media/10 bg-media-black px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] md:border-hairline md:bg-canvas md:pr-20">
      <button
        type="button"
        onClick={() => (signedOut ? setAskLogin(true) : setOpen(true))}
        aria-label={`Tambahkan komentar untuk konten @${item.creator.username}`}
        className="mx-auto flex min-h-11 w-full max-w-[560px] items-center gap-3 text-left"
      >
        {!signedOut && <Avatar creator={author} size={32} photo={edit?.photo ?? null} />}
        <span className="flex min-h-10 flex-1 items-center rounded-full bg-on-media/10 px-4 text-sm text-on-media/60 md:bg-surface-chip md:text-ink-muted">
          {signedOut ? "Masuk untuk berkomentar" : "Tambahkan komentar…"}
        </span>
      </button>
      <CommentSheet open={open} onClose={() => setOpen(false)} item={item} me={me} autoFocus onNeedLogin={() => setAskLogin(true)} />
      <MasukSheet reason={askLogin ? "comment" : null} username={item.creator.username} onClose={() => setAskLogin(false)} />
    </div>
  );
}
