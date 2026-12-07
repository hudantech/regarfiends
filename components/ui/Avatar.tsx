import type { Creator } from "@/lib/types";

export default function Avatar({ creator, size, className = "" }: { creator: Pick<Creator, "displayName">; size: number; className?: string }) {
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
