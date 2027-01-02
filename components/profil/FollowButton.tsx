"use client";

import { useState } from "react";
import { useSakelar } from "@/components/feed/useSakelar";
import MasukSheet from "@/components/session/MasukSheet";
import { aturIkuti } from "@/lib/feed-actions";
import { useSignedIn, useSignedOut } from "@/lib/session-client";

/** Label tombol ikuti menurut hubungan dua arah. */
export function followLabel(following: boolean, followsMe: boolean): string {
  if (following) return followsMe ? "Teman" : "Mengikuti";
  return followsMe ? "Ikuti balik" : "Ikuti";
}

export function followButtonClass(following: boolean): string {
  return following
    ? "border border-hairline bg-surface-chip text-ink"
    : "bg-regar-orange text-on-media active:bg-regar-orange-pressed";
}

type Props = { username: string; iFollow: boolean; followsMe: boolean; /** Data dari backend: pilihannya disimpan. */ live?: boolean; className?: string };

/** Tombol Ikuti di profil kreator. Belum masuk: membuka ajakan masuk. */
export default function FollowButton({ username, iFollow, followsMe, live = false, className = "" }: Props) {
  const signedIn = useSignedIn();
  const signedOut = useSignedOut();
  // Status masuk belum terbaca: sembunyikan isi tombol agar "Ikuti" tidak berkedip jadi "Teman".
  const unknown = !signedIn && !signedOut;
  // Hubungan hanya berlaku untuk akun yang sedang masuk.
  const { aktif: on, ganti } = useSakelar(`ikuti:${username}`, iFollow, signedIn, live ? (a) => aturIkuti(username, a) : null);
  const [askLogin, setAskLogin] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => (signedIn ? ganti() : setAskLogin(true))}
        aria-pressed={on}
        aria-label={on ? `Berhenti mengikuti @${username}` : `Ikuti @${username}`}
        aria-hidden={unknown || undefined}
        className={`rounded-md text-sm font-semibold ${followButtonClass(on)} ${unknown ? "invisible" : ""} ${className}`}
      >
        {followLabel(on, signedIn && followsMe)}
      </button>
      <MasukSheet reason={askLogin ? "follow" : null} username={username} onClose={() => setAskLogin(false)} />
    </>
  );
}
