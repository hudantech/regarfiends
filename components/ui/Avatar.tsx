import type { Creator } from "@/lib/types";

type Props = { creator: Pick<Creator, "displayName" | "avatar">; size: number; className?: string; /** Foto yang baru dipilih; bawaannya foto profil `creator`. Tanpa foto tampil inisial. */ photo?: string | null };

export default function Avatar({ creator, size, className = "", photo }: Props) {
  const src = photo ?? creator.avatar;
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data URL dari perangkat atau berkas unggahan, bukan aset statis
      <img
        src={src}
        alt=""
        aria-hidden
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-full bg-surface-chip object-cover ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-surface-chip font-semibold text-ink ${className}`}
    >
      {creator.displayName.charAt(0).toUpperCase()}
    </span>
  );
}
