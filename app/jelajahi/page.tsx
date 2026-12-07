import PageTopBar from "@/components/nav/PageTopBar";

export default function JelajahiPage() {
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <PageTopBar title="Jelajahi" />
      <p className="px-4 text-sm text-ink-muted">Segera hadir</p>
    </div>
  );
}
