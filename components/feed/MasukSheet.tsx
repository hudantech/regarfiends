"use client";

import MasukOptions from "@/components/akun/MasukOptions";
import BottomSheet from "@/components/ui/BottomSheet";

type Props = { open: boolean; onClose: () => void; title?: string; description?: string };

/** Tamu menekan Suka/Komentar/Simpan/Ikuti atau Gabung: minta masuk dulu. Menonton tetap bebas tanpa akun. */
export default function MasukSheet({
  open,
  onClose,
  title = "Masuk untuk melanjutkan",
  description = "Suka, simpan, komentar, dan ikuti kreator butuh akun Regarfriends.",
}: Props) {
  return (
    <BottomSheet open={open} onClose={onClose} title={title}>
      <div className="flex flex-col gap-3 pb-2">
        <p className="text-sm text-ink-muted">{description}</p>
        <MasukOptions onDone={onClose} />
      </div>
    </BottomSheet>
  );
}
