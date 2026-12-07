// Placeholder sampai logo resmi Regarfriends tersedia.
export default function Logo() {
  return (
    <span className="flex items-center gap-2" aria-label="Regarfriends">
      <span
        aria-hidden
        className="flex size-7 items-center justify-center rounded-lg bg-regar-orange text-xs font-semibold text-on-media"
      >
        RF
      </span>
      <span aria-hidden className="text-base font-semibold text-ink">
        regarfriends
      </span>
    </span>
  );
}
