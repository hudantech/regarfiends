"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckVerified01, Heart, MessageCircle01, Send01, XClose } from "@untitledui-pro/icons/line";
import BottomSheet from "@/components/ui/BottomSheet";
import Avatar from "@/components/ui/Avatar";
import { addComment, COMMENT_MAX, deleteComment, relativeTime, useMyComments, type MyComment } from "@/lib/comments";
import { formatCount } from "@/lib/format";
import { useProfileEdit } from "@/lib/profile-edit";
import { useSignedIn, useSignedOut } from "@/lib/session-client";
import type { CommentAuthor, CommentItem, FeedItem } from "@/lib/types";

/** Komentar tampil: contoh dari data atau milik pengguna (`mine`, bisa dihapus). */
type Row = Omit<CommentItem, "replies"> & { mine?: boolean; replies: Row[] };

type Props = {
  open: boolean;
  onClose: () => void;
  item: FeedItem;
  /** Akun yang sedang masuk (penulis komentar baru). */
  me: CommentAuthor;
  /** Belum masuk lalu mencoba menulis: minta masuk dulu. */
  onNeedLogin: () => void;
  /** Langsung fokus ke kolom tulis saat dibuka (dari bar komentar). */
  autoFocus?: boolean;
};

/** Jumlah komentar konten: angka dari data + komentar pengguna di perangkat ini. */
export function useCommentCount(item: FeedItem): number {
  return item.comments + useMyComments(item.id).length;
}

export default function CommentSheet({ open, onClose, item, me, onNeedLogin, autoFocus = false }: Props) {
  const count = useCommentCount(item);
  return (
    <BottomSheet open={open} onClose={onClose} title={`${formatCount(count)} komentar`} tall footer={open && <Composer item={item} me={me} onNeedLogin={onNeedLogin} autoFocus={autoFocus} />}>
      <CommentList item={item} me={me} />
    </BottomSheet>
  );
}

// Kolom tulis dan daftar berbagi status "membalas" lewat event sederhana di dalam sheet.
const REPLY_EVENT = "rf:balas-komentar";
type ReplyTarget = { id: string; username: string };
const startReply = (target: ReplyTarget) => window.dispatchEvent(new CustomEvent<ReplyTarget>(REPLY_EVENT, { detail: target }));

function useMe(me: CommentAuthor) {
  const edit = useProfileEdit();
  return { author: edit ? { ...me, username: edit.username, displayName: edit.displayName } : me, photo: edit?.photo ?? null };
}

function CommentList({ item, me }: { item: FeedItem; me: CommentAuthor }) {
  const mine = useMyComments(item.id);
  const { author, photo } = useMe(me);
  const [now] = useState(() => Date.now());
  const [liked, setLiked] = useState<ReadonlySet<string>>(new Set());
  // Balasan yang dibuka; balasan milik pengguna selalu terlihat.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const lastMine = mine.at(-1)?.id;
  const signedIn = useSignedIn();

  const rows = useMemo(() => {
    const toRow = (c: MyComment): Row => ({ id: c.id, author, text: c.text, time: relativeTime(c.at, now), likes: 0, replies: [], mine: true });
    const myReplies = (parentId: string) => mine.filter((c) => c.parentId === parentId).map(toRow);
    // Komentar baru pengguna di atas (terbaru dulu), lalu komentar contoh.
    const myTop = mine.filter((c) => !c.parentId).reverse().map((c) => ({ ...toRow(c), replies: myReplies(c.id) }));
    const sample = (item.thread ?? []).map((c): Row => ({ ...c, replies: [...c.replies, ...myReplies(c.id)] }));
    return [...myTop, ...sample];
  }, [mine, item.thread, author, now]);

  // Gulir ke komentar yang baru dikirim.
  useEffect(() => {
    if (lastMine) document.getElementById(`komentar-${lastMine}`)?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  }, [lastMine]);

  const toggleLike = (id: string) =>
    setLiked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  if (rows.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 py-10 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface-chip text-ink-muted">
          <MessageCircle01 size={22} aria-hidden />
        </span>
        <p className="text-sm font-semibold text-ink">Belum ada komentar</p>
        <p className="text-xs text-ink-muted">Jadi yang pertama berkomentar.</p>
      </div>
    );
  }

  const renderRow = (c: Row, parent?: Row) => (
    <CommentRow
      key={c.id}
      comment={c}
      isCreator={c.author.username === item.creator.username}
      small={!!parent}
      photo={c.mine ? photo : null}
      liked={liked.has(c.id)}
      onLike={() => toggleLike(c.id)}
      // Balasan untuk balasan tetap masuk ke utas komentar induknya.
      onReply={signedIn ? () => startReply({ id: (parent ?? c).id, username: c.author.username }) : undefined}
    />
  );

  return (
    <ul aria-label="Daftar komentar" className="flex flex-col gap-4 pt-1">
      {rows.map((c) => {
        const sampleReplies = c.replies.filter((r) => !r.mine);
        const open = expanded.has(c.id);
        const shown = open ? c.replies : c.replies.filter((r) => r.mine);
        return (
          <li key={c.id} className="flex flex-col gap-3">
            {renderRow(c)}
            {(shown.length > 0 || sampleReplies.length > 0) && (
              <div className="flex flex-col gap-3 pl-11">
                {shown.length > 0 && <ul aria-label={`Balasan untuk @${c.author.username}`} className="flex flex-col gap-3">{shown.map((r) => <li key={r.id}>{renderRow(r, c)}</li>)}</ul>}
                {sampleReplies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => {
                      const next = new Set(prev);
                      if (open) next.delete(c.id);
                      else next.add(c.id);
                      return next;
                    })}
                    className="flex min-h-8 items-center gap-2 self-start text-xs font-semibold text-ink-muted"
                  >
                    <span aria-hidden className="h-px w-6 bg-hairline" />
                    {open ? "Sembunyikan balasan" : `Lihat ${sampleReplies.length} balasan`}
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

type RowProps = { comment: Row; isCreator: boolean; small: boolean; photo: string | null; liked: boolean; onLike: () => void; onReply?: () => void };

function CommentRow({ comment: c, isCreator, small, photo, liked, onLike, onReply }: RowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const likes = c.likes + (liked ? 1 : 0);
  return (
    <div id={`komentar-${c.id}`} data-testid="comment" className="flex gap-3">
      <Link href={`/u/${c.author.username}`} aria-label={`Profil @${c.author.username}`} className="shrink-0">
        <Avatar creator={c.author} size={small ? 28 : 36} photo={photo} />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="flex items-center gap-1 text-xs font-semibold text-ink-muted">
          <Link href={`/u/${c.author.username}`} className="truncate">
            {c.author.username}
          </Link>
          {c.author.verified && <CheckVerified01 size={12} className="shrink-0 fill-regar-orange text-on-media" role="img" aria-hidden={false} aria-label="Terverifikasi" />}
          {isCreator && <span className="shrink-0 rounded bg-regar-orange/10 px-1 py-px text-[10px] font-semibold text-regar-orange">Kreator</span>}
        </p>
        <p className="text-sm break-words whitespace-pre-line text-ink">{c.text}</p>
        <div className="flex items-center gap-4 text-xs text-ink-muted">
          <span>{c.time}</span>
          {onReply && (
            <button type="button" onClick={onReply} aria-label={`Balas @${c.author.username}`} className="min-h-6 font-semibold">
              Balas
            </button>
          )}
          {c.mine &&
            (confirmDelete ? (
              <span className="flex items-center gap-3">
                <button type="button" onClick={() => deleteComment(c.id)} className="min-h-6 font-semibold text-like-red">
                  Hapus komentar
                </button>
                <button type="button" onClick={() => setConfirmDelete(false)} className="min-h-6 font-semibold">
                  Batal
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => setConfirmDelete(true)} className="min-h-6 font-semibold">
                Hapus
              </button>
            ))}
        </div>
      </div>
      <button type="button" onClick={onLike} aria-pressed={liked} aria-label={liked ? "Batal suka komentar" : "Suka komentar"} className="flex w-8 shrink-0 flex-col items-center gap-0.5 self-start pt-1 text-ink-muted">
        <Heart size={16} aria-hidden className={liked ? "fill-like-red text-like-red" : ""} />
        {likes > 0 && <span className="text-[11px]">{formatCount(likes)}</span>}
      </button>
    </div>
  );
}

function Composer({ item, me, onNeedLogin, autoFocus }: { item: FeedItem; me: CommentAuthor; onNeedLogin: () => void; autoFocus: boolean }) {
  const signedIn = useSignedIn();
  const signedOut = useSignedOut();
  const { author, photo } = useMe(me);
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState<ReplyTarget | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const value = text.trim();

  useEffect(() => {
    const onReply = (e: Event) => {
      setReplyTo((e as CustomEvent<ReplyTarget>).detail);
      inputRef.current?.focus();
    };
    window.addEventListener(REPLY_EVENT, onReply);
    return () => window.removeEventListener(REPLY_EVENT, onReply);
  }, []);

  // Setelah sheet memindahkan fokus ke dirinya sendiri, baru fokus ke kolom tulis.
  useEffect(() => {
    if (!autoFocus || !signedIn) return;
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [autoFocus, signedIn]);

  function send() {
    if (!value) return;
    addComment(item.id, value, replyTo?.id);
    setText("");
    setReplyTo(null);
  }

  const shell = "border-t border-hairline bg-canvas px-4 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))]";

  // Status masuk belum terbaca: jaga tinggi tanpa isi agar tidak berkedip.
  if (!signedIn && !signedOut) return <div className={`${shell} h-[60px]`} aria-hidden />;

  if (signedOut) {
    return (
      <div className={shell}>
        <button type="button" onClick={onNeedLogin} className="flex min-h-11 w-full items-center gap-3 rounded-full bg-surface-chip px-4 text-left text-sm text-ink-muted">
          <MessageCircle01 size={18} aria-hidden />
          Masuk untuk berkomentar
        </button>
      </div>
    );
  }

  return (
    <div className={shell}>
      {replyTo && (
        <div className="flex items-center justify-between pb-1.5 text-xs text-ink-muted">
          <span>
            Membalas <span className="font-semibold text-ink">@{replyTo.username}</span>
          </span>
          <button type="button" onClick={() => setReplyTo(null)} aria-label="Batal membalas" className="-mr-2 flex size-8 items-center justify-center">
            <XClose size={16} aria-hidden />
          </button>
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="flex items-end gap-2"
      >
        <Avatar creator={author} size={32} photo={photo} className="mb-1.5" />
        <div className="flex min-h-11 min-w-0 flex-1 items-end rounded-3xl bg-surface-chip py-1 pr-1 pl-4 ring-regar-orange focus-within:ring-1">
          <textarea
            ref={inputRef}
            rows={1}
            value={text}
            maxLength={COMMENT_MAX}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // Enter mengirim; Shift+Enter baris baru.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={replyTo ? `Balas @${replyTo.username}…` : "Tambahkan komentar…"}
            aria-label="Tulis komentar"
            className="field-sizing-content max-h-24 min-w-0 flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={!value}
            aria-label="Kirim komentar"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-regar-orange text-on-media disabled:bg-transparent disabled:text-ink-muted"
          >
            <Send01 size={18} aria-hidden />
          </button>
        </div>
      </form>
    </div>
  );
}
