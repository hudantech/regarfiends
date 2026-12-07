"use client";

import { useSearchParams } from "next/navigation";
import type { Catalog, CoveragePost } from "@/lib/unggah/rules";
import UnggahFlow from "./UnggahFlow";

/** Membaca ?draft=<id> (lanjutkan draft) dan ?barcode=<kode> (testimoni dari packing). */
export default function UnggahEntry({ catalog, ownPosts }: { catalog: Catalog; ownPosts: CoveragePost[] }) {
  const params = useSearchParams();
  return <UnggahFlow catalog={catalog} ownPosts={ownPosts} draftId={params.get("draft")} barcode={params.get("barcode")} />;
}
