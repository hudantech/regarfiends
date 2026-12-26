"use client";

import { useEffect } from "react";
import { tandaiNotifDibaca } from "@/lib/feed-actions";

/** Begitu halaman Notif tampil: semua sampai notifikasi `sampai` ditandai dibaca, dan angka di menu ikut diperbarui. */
export default function TandaiDibaca({ sampai }: { sampai: string }) {
  useEffect(() => {
    void tandaiNotifDibaca(sampai).catch(() => {}); // Gagal: angkanya tetap ada dan dicoba lagi saat halaman dibuka.
  }, [sampai]);
  return null;
}
