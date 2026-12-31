import type { Creator } from "@/lib/types";

type Props = { creator: Pick<Creator, "displayName">; size: number; className?: string; /** Foto profil; tanpa ini tampil inisial. */ photo?: string | null };

export default function Avatar({ creator, size, className = "", photo }: Props) {
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- data URL dari perangkat, bukan aset statis
      <img
        src={photo}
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
