"use client";

import { CheckVerified01 } from "@untitledui-pro/icons/line";
import Avatar from "@/components/ui/Avatar";
import { useProfileEdit } from "@/lib/profile-edit";
import type { Creator } from "@/lib/types";

// Bagian profil sendiri yang bisa diubah di Edit profil; tanpa perubahan tersimpan, pakai data akun.

export function MyUsername({ fallback }: { fallback: string }) {
  return <>@{useProfileEdit()?.username ?? fallback}</>;
}

export function MyIdentity({ creator }: { creator: Creator }) {
  const edit = useProfileEdit();
  const displayName = edit?.displayName ?? creator.displayName;
  return (
    <div className="flex flex-col items-center gap-2">
      <Avatar creator={{ displayName }} size={88} photo={edit?.photo} />
      <p className="flex items-center gap-1 text-xl leading-tight font-bold text-ink">
        {displayName}
        {creator.verified && <CheckVerified01 size={18} className="fill-regar-orange text-on-media" role="img" aria-label="Terverifikasi" />}
      </p>
    </div>
  );
}

export function MyBio({ fallback }: { fallback: string }) {
  const bio = useProfileEdit()?.bio ?? fallback;
  return bio ? <p className="max-w-[300px] text-center text-sm text-ink">{bio}</p> : null;
}
