export default function Chip({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`min-h-9 shrink-0 rounded-full px-4 text-sm text-ink ${
        selected ? "bg-surface-chip font-semibold" : "border border-hairline bg-canvas font-medium"
      }`}
    >
      {label}
    </button>
  );
}
