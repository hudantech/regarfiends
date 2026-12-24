"use client";

import { useSearchParams } from "next/navigation";
import type { Catalog, CoveragePost } from "@/lib/unggah/rules";
import type { StoredPost } from "@/lib/my-posts/store";
import UnggahFlow from "./UnggahFlow";

type Props = { catalog: Catalog; ownPosts: CoveragePost[]; favoriteCodes: string[]; drafts?: StoredPost[] };

/** Membaca ?draft=<id> (lanjutkan draft), ?barcode=<kode> (testimoni dari packing), dan ?produk=<kode> (dipilih di RegarMarket). */
export default function UnggahEntry({ catalog, ownPosts, favoriteCodes, drafts }: Props) {
  const params = useSearchParams();
  return (
    <UnggahFlow
      catalog={catalog}
      ownPosts={ownPosts}
      favoriteCodes={favoriteCodes}
      drafts={drafts}
      draftId={params.get("draft")}
      barcode={params.get("barcode")}
      produk={params.get("produk")}
    />
  );
}
