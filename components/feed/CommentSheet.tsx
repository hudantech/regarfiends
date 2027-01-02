"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CheckVerified01, Heart, MessageCircle01, Send01, XClose } from "@untitledui-pro/icons/line";
import BottomSheet from "@/components/ui/BottomSheet";
import Avatar from "@/components/ui/Avatar";
import { aturSukaKomentar } from "@/lib/feed-actions";
import { addComment, COMMENT_MAX, deleteComment, relativeTime, useMyComments, type MyComment } from "@/lib/comments";
import { formatCount } from "@/lib/format";
import { buangKomentar, kirimKomentar, muatBalasan, muatKomentar, useUtas, type Komentar } from "@/lib/komentar-store";
import { useProfileEdit } from "@/lib/profile-edit";
import { setSignedIn, useSignedIn, useSignedOut } from "@/lib/session-client";
import type { CommentAuthor, FeedItem } from "@/lib/types";
import { useSakelar } from "./useSakelar";

/** Komentar tampil: dari data atau milik pengguna (`mine`, bisa dihapus). */
type Row = Komentar;

/** Konten dari backend: komentarnya juga disimpan di sana. Selain itu contoh + yang ditulis di perangkat ini. */
const isLive = (item: FeedItem) => item.viewer !== undefined;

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

/** Jumlah komentar konten: terbaru dari backend, atau angka dari data + komentar pengguna di perangkat ini. */
export function useCommentCount(item: FeedItem): number {
  const { total } = useUtas(item.id);
  const mine = useMyComments(item.id).length;
  return isLive(item) ? (total ?? item.comments) : item.comments + mine;
}

export default function CommentSheet({ open, onClose, item, me, onNeedLogin, autoFocus = false }: Props) {
  const count = useCommentCount(item);
  return (
    <BottomSheet open={open} onClose={onClose} title={`${formatCount(count)} komentar`} tall footer={open && <Composer item={item} me={me} onNeedLogin={onNeedLogin} autoFocus={autoFocus} />}>
      <CommentList item={item} me={me} onNeedLogin={onNeedLogin} />
    </BottomSheet>
  );
}

/** Sesinya sudah tidak berlaku di backend: tampilkan sebagai tamu, lalu ajak masuk lagi. */
function sesiBerakhir(onNeedLogin: () => void) {
  setSignedIn(false);
  onNeedLogin();
}

// Kolom tulis dan daftar berbagi status "membalas" lewat event sederhana di dalam sheet.
const REPLY_EVENT = "rf:balas-komentar";
type ReplyTarget = { id: string; username: string };
const startReply = (target: ReplyTarget) => window.dispatchEvent(new CustomEvent<ReplyTarget>(REPLY_EVENT, { detail: target }));

function useMe(me: CommentAuthor, live: boolean) {
  const saved = useProfileEdit();
  const edit = live ? null : saved;
  return { author: edit ? { ...me, username: edit.username, displayName: edit.displayName } : me, photo: edit?.photo ?? null };
}

function CommentList({ item, me, onNeedLogin }: Pick<Props, "item" | "me" | "onNeedLogin">) {
  const live = isLive(item);
  const utas = useUtas(item.id);
  const mine = useMyComments(item.id);
  const { author, photo } = useMe(me, live);
  const [now] = useState(() => Date.now());
  const [liked, setLiked] = useState<ReadonlySet<string>>(new Set());
  // Balasan yang dibuka; balasan milik pengguna selalu terlihat.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const lastMine = live ? utas.terbaru : mine.at(-1)?.id;
  const signedIn = useSignedIn();

  useEffect(() => {
    if (live) void muatKomentar(item.id);
  }, [live, item.id, signedIn]);

  // Ujung daftar mulai terlihat: muat komentar berikutnya.
  const endRef = useRef<HTMLLIElement>(null);
  const more = live && utas.cursor !== null;
  useEffect(() => {
    if (!more || !endRef.current) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && void muatKomentar(item.id, true), { rootMargin: "200px" });
    observer.observe(endRef.current);
    return () => observer.disconnect();
  }, [more, item.id, utas.cursor]);

  const sampleRows = useMemo(() => {
    const toRow = (c: MyComment): Row => ({ id: c.id, author, text: c.text, time: relativeTime(c.at, now), likes: 0, replies: [], mine: true });
    const myReplies = (parentId: string) => mine.filter((c) => c.parentId === parentId).map(toRow);
    // Komentar baru pengguna di atas (terbaru dulu), lalu komentar contoh.
    const myTop = mine.filter((c) => !c.parentId).reverse().map((c) => ({ ...toRow(c), replies: myReplies(c.id) }));
    const sample = (item.thread ?? []).map((c): Row => ({ ...c, replies: [...c.replies, ...myReplies(c.id)] }));
    return [...myTop, ...sample];
  }, [mine, item.thread, author, now]);
  const rows = live ? utas.items : sampleRows;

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

  if (live && !utas.siap && rows.length === 0) return null;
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
      live={live}
      onNeedLogin={onNeedLogin}
      onDelete={async () => {
        if (!live) deleteComment(c.id);
        else if ((await buangKomentar(item.id, c.id)) === "masuk") sesiBerakhir(onNeedLogin);
      }}
      // Balasan untuk balasan tetap masuk ke utas komentar induknya.
      onReply={signedIn ? () => startReply({ id: (parent ?? c).id, username: c.author.username }) : undefined}
    />
  );

  return (
    <ul aria-label="Daftar komentar" className="flex flex-col gap-4 pt-1">
      {rows.map((c) => {
        const ownReplies = c.replies.filter((r) => r.mine);
        // Balasan dari backend baru dimuat saat dibuka; sebelum itu hanya jumlahnya yang diketahui.
        const others = (live ? (c.replyCount ?? 0) : c.replies.length) - ownReplies.length;
        const open = expanded.has(c.id);
        const shown = open ? c.replies : ownReplies;
        return (
          <li key={c.id} className="flex flex-col gap-3">
            {renderRow(c)}
            {(shown.length > 0 || others > 0) && (
              <div className="flex flex-col gap-3 pl-11">
                {shown.length > 0 && <ul aria-label={`Balasan untuk @${c.author.username}`} className="flex flex-col gap-3">{shown.map((r) => <li key={r.id}>{renderRow(r, c)}</li>)}</ul>}
                {others > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (live && !open) void muatBalasan(item.id, c.id);
                      setExpanded((prev) => {
                        const next = new Set(prev);
                        if (open) next.delete(c.id);
                        else next.add(c.id);
                        return next;
                      });
                    }}
                    className="flex min-h-8 items-center gap-2 self-start text-xs font-semibold text-ink-muted"
                  >
                    <span aria-hidden className="h-px w-6 bg-hairline" />
                    {open ? "Sembunyikan balasan" : `Lihat ${others} balasan`}
                  </button>
                )}
              </div>
            )}
          </li>
        );
      })}
      {more && <li ref={endRef} aria-hidden />}
    </ul>
  );
}

type RowProps = { comment: Row; isCreator: boolean; small: boolean; photo: string | null; liked: boolean; onLike: () => void; onReply?: () => void; onDelete: () => void; live: boolean; onNeedLogin: () => void };

function CommentRow({ comment: c, isCreator, small, photo, liked: likedHere, onLike, onReply, onDelete, live, onNeedLogin }: RowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const signedIn = useSignedIn();
  const suka = useSakelar(`suka-komentar:${c.id}`, c.liked ?? false, signedIn, live ? (a) => aturSukaKomentar(c.id, a) : null);
  const liked = live ? suka.aktif : likedHere;
  const likes = c.likes + (live ? suka.selisih : Number(likedHere));
  const like = live ? (signedIn ? suka.ganti : onNeedLogin) : onLike;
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
                <button type="button" onClick={onDelete} className="min-h-6 font-semibold text-like-red">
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
      <button type="button" onClick={like} aria-pressed={liked} aria-label={liked ? "Batal suka komentar" : "Suka komentar"} className="flex w-8 shrink-0 flex-col items-center gap-0.5 self-start pt-1 text-ink-muted">
        <Heart size={16} aria-hidden className={liked ? "fill-like-red text-like-red" : ""} />
        {likes > 0 && <span className="text-[11px]">{formatCount(likes)}</span>}
      </button>
    </div>
  );
}

function Composer({ item, me, onNeedLogin, autoFocus }: { item: FeedItem; me: CommentAuthor; onNeedLogin: () => void; autoFocus: boolean }) {
  const signedIn = useSignedIn();
  const signedOut = useSignedOut();
  const live = isLive(item);
  const { author, photo } = useMe(me, live);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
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

  async function send() {
    if (!value || sending) return;
    if (live) {
      setSending(true);
      const hasil = await kirimKomentar(item.id, value, replyTo?.id);
      setSending(false);
      if (hasil === "masuk") sesiBerakhir(onNeedLogin);
      if (hasil !== "ok") return; // Tulisannya tetap di kolom, bisa dikirim lagi.
    } else {
      addComment(item.id, value, replyTo?.id);
    }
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
          void send();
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
                void send();
              }
            }}
            placeholder={replyTo ? `Balas @${replyTo.username}…` : "Tambahkan komentar…"}
            aria-label="Tulis komentar"
            className="field-sizing-content max-h-24 min-w-0 flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={!value || sending}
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
