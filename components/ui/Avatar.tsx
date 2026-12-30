import type { Creator } from "@/lib/types";

/** Foto profil dalam lingkaran; huruf pertama nama bila belum punya foto. */
export default function Avatar({ creator, size, className = "" }: { creator: Pick<Creator, "displayName" | "avatar">; size: number; className?: string }) {
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-chip font-semibold text-ink ${className}`}
    >
      {creator.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={creator.avatar} alt="" className="size-full object-cover" />
      ) : (
        creator.displayName.charAt(0).toUpperCase()
      )}
    </span>
  );
}
