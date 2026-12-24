"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { segarkanHalaman } from "@/lib/feed-actions";
import { useMyPosts, type StoredPost } from "@/lib/my-posts/store";
import type { Catalog, CoveragePost } from "@/lib/unggah/rules";
import UnggahWizard from "./UnggahWizard";

type Props = {
  catalog: Catalog;
  ownPosts: CoveragePost[];
  /** Produk favorit pengguna di RegarMarket. */
  favoriteCodes?: string[];
  /** Draf dari backend; undefined = konten disimpan di browser. */
  drafts?: StoredPost[];
  draftId?: string | null;
  barcode?: string | null;
  /** Kode produk yang dipilih di RegarMarket (?produk=). */
  produk?: string | null;
};

export default function UnggahFlow({ catalog, ownPosts, favoriteCodes = [], drafts, draftId, barcode, produk }: Props) {
  const router = useRouter();
  const myPosts = useMyPosts();
  const online = drafts !== undefined;
  const [round, setRound] = useState(0);
  const [done, setDone] = useState<{ message: string; href: string } | null>(null);
  const draft = draftId ? (drafts ?? myPosts).find((p) => p.id === draftId && p.status === "draft") : undefined;

  // Setelah terbit/draft: tampilkan konfirmasi sebentar, lalu form baru (remount) dan pindah halaman.
  // Route ini disembunyikan (bukan di-unmount) oleh Next, jadi reset harus eksplisit.
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(async () => {
      if (online) await segarkanHalaman().catch(() => {});
      setRound((r) => r + 1);
      setDone(null);
      router.push(done.href);
    }, 1200);
    return () => clearTimeout(t);
  }, [done, online, router]);

  return (
    <>
      <UnggahWizard
        key={`${round}-${draft?.id ?? barcode ?? produk ?? "baru"}`}
        catalog={catalog}
        ownPosts={ownPosts}
        favoriteCodes={favoriteCodes}
        draft={draft}
        barcode={draft ? null : barcode}
        produk={draft ? null : produk}
        online={online}
        busy={done !== null}
        onDone={(message, href) => setDone({ message, href })}
      />
      {done && (
        <p role="status" className="fixed inset-x-0 top-4 z-50 mx-auto w-fit max-w-[360px] rounded-full bg-ink px-4 py-2 text-center text-sm text-on-media">
          {done.message}
        </p>
      )}
    </>
  );
}
