"use client";

import { useSearchParams } from "next/navigation";
import type { Catalog, CoveragePost } from "@/lib/unggah/rules";
import UnggahFlow from "./UnggahFlow";

/** Membaca ?draft=<id> (lanjutkan draft), ?barcode=<kode> (testimoni dari packing), dan ?produk=<kode> (dipilih di RegarMarket). */
export default function UnggahEntry({ catalog, ownPosts, favoriteCodes }: { catalog: Catalog; ownPosts: CoveragePost[]; favoriteCodes: string[] }) {
  const params = useSearchParams();
  return (
    <UnggahFlow
      catalog={catalog}
      ownPosts={ownPosts}
      favoriteCodes={favoriteCodes}
      draftId={params.get("draft")}
      barcode={params.get("barcode")}
      produk={params.get("produk")}
    />
  );
}
