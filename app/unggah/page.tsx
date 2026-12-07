import PageTopBar from "@/components/nav/PageTopBar";

export default function UnggahPage() {
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <PageTopBar title="Unggah konten" />
      <p className="px-4 text-sm text-ink-muted">Segera hadir</p>
    </div>
  );
}
