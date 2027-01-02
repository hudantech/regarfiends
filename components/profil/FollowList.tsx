"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckVerified01, SearchLg, Users01 } from "@untitledui-pro/icons/line";
import { useSakelar } from "@/components/feed/useSakelar";
import Avatar from "@/components/ui/Avatar";
import type { FollowEntry } from "@/lib/data";
import { aturIkuti } from "@/lib/feed-actions";
import { followButtonClass, followLabel } from "./FollowButton";

export type FollowKind = "mengikuti" | "pengikut";

const COPY: Record<FollowKind, { list: string; search: string; emptyTitle: string; emptyDesc: string }> = {
  mengikuti: {
    list: "Akun yang diikuti",
    search: "Cari akun yang diikuti",
    emptyTitle: "Belum mengikuti siapa pun",
    emptyDesc: "Ikuti kreator yang kamu suka untuk melihat kontennya di tab Mengikuti.",
  },
  pengikut: {
    list: "Pengikut",
    search: "Cari pengikut",
    emptyTitle: "Belum ada pengikut",
    emptyDesc: "Unggah konten pakai produk Regar supaya lebih banyak orang menemukan dan mengikutimu.",
  },
};

function Row({ creator, iFollow, followsMe }: FollowEntry) {
  // Daftar ini hanya tampil untuk yang sudah masuk. Tanpa `viewer` = data dummy, tidak ada yang disimpan.
  const { aktif: following, ganti } = useSakelar(`ikuti:${creator.username}`, iFollow, true, creator.viewer ? (a) => aturIkuti(creator.username, a) : null);
  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      <Link href={`/u/${creator.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar creator={creator} size={48} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-1 text-sm font-semibold text-ink">
            <span className="truncate">{creator.displayName}</span>
            {creator.verified && (
              <CheckVerified01 size={14} className="shrink-0 fill-regar-orange text-on-media" role="img" aria-hidden={false} aria-label="Terverifikasi" />
            )}
          </span>
          <span className="truncate text-xs text-ink-muted">@{creator.username}</span>
        </div>
      </Link>
      <button
        type="button"
        onClick={ganti}
        aria-pressed={following}
        aria-label={following ? `Berhenti mengikuti @${creator.username}` : `Ikuti @${creator.username}`}
        className={`min-h-9 w-24 shrink-0 rounded-md text-sm font-semibold ${followButtonClass(following)}`}
      >
        {followLabel(following, followsMe)}
      </button>
    </li>
  );
}

export default function FollowList({ kind, items }: { kind: FollowKind; items: FollowEntry[] }) {
  const copy = COPY[kind];
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q
    ? items.filter(({ creator }) => creator.username.toLowerCase().includes(q) || creator.displayName.toLowerCase().includes(q))
    : items;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-6 pt-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-surface-chip text-ink-muted">
          <Users01 size={24} aria-hidden />
        </span>
        <p className="text-base font-semibold text-ink">{copy.emptyTitle}</p>
        <p className="max-w-[280px] text-sm text-ink-muted">{copy.emptyDesc}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col pb-6">
      <div className="px-4 pt-3 pb-2">
        <label className="flex h-11 items-center gap-2 rounded-xl border border-hairline bg-canvas px-3 focus-within:border-regar-orange">
          <SearchLg size={20} className="text-ink-muted" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari akun…"
            aria-label={copy.search}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted"
          />
        </label>
      </div>
      {shown.length > 0 ? (
        <ul aria-label={copy.list}>
          {shown.map((item) => (
            <Row key={item.creator.username} {...item} />
          ))}
        </ul>
      ) : (
        <p className="px-4 pt-8 text-center text-sm text-ink-muted">Tidak ada akun yang cocok dengan “{query.trim()}”.</p>
      )}
    </div>
  );
}
