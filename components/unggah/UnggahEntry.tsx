"use client";

import { useSearchParams } from "next/navigation";
import type { Catalog, CoveragePost } from "@/lib/unggah/rules";
import UnggahFlow from "./UnggahFlow";

type Props = { catalog: Catalog; ownPosts: CoveragePost[]; regarmarketConnected: boolean };

/** Membaca ?draft=<id> (lanjutkan draft) dan ?barcode=<kode> (testimoni dari packing). */
export default function UnggahEntry(props: Props) {
  const params = useSearchParams();
  return <UnggahFlow {...props} draftId={params.get("draft")} barcode={params.get("barcode")} />;
}
