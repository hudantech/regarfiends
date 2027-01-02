"use client";

import { CheckVerified01 } from "@untitledui-pro/icons/line";
import Avatar from "@/components/ui/Avatar";
import { useProfileEdit } from "@/lib/profile-edit";
import type { Creator } from "@/lib/types";

// Bagian profil sendiri yang bisa diubah di Edit profil; tanpa perubahan tersimpan, pakai data akun.
// `online`: data akun dari backend, yang sudah memuat perubahannya.

function useEdit(online: boolean) {
  const edit = useProfileEdit();
  return online ? null : edit;
}

export function MyUsername({ fallback, online = false }: { fallback: string; online?: boolean }) {
  return <>@{useEdit(online)?.username ?? fallback}</>;
}

export function MyIdentity({ creator, online = false }: { creator: Creator; online?: boolean }) {
  const edit = useEdit(online);
  const displayName = edit?.displayName ?? creator.displayName;
  return (
    <div className="flex flex-col items-center gap-2">
      <Avatar creator={{ displayName, avatar: creator.avatar }} size={88} photo={edit?.photo} />
      <p className="flex items-center gap-1 text-xl leading-tight font-bold text-ink">
        {displayName}
        {creator.verified && <CheckVerified01 size={18} className="fill-regar-orange text-on-media" role="img" aria-label="Terverifikasi" />}
      </p>
    </div>
  );
}

export function MyBio({ fallback, online = false }: { fallback: string; online?: boolean }) {
  const bio = useEdit(online)?.bio ?? fallback;
  return bio ? <p className="max-w-[300px] text-center text-sm text-ink">{bio}</p> : null;
}
