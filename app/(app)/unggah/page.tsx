import { Suspense } from "react";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import UnggahEntry from "@/components/unggah/UnggahEntry";
import UnggahTopBar from "@/components/unggah/UnggahTopBar";
import { getCatalog, getCurrentUser, getFavoriteProductCodes } from "@/lib/data";
import { isSignedIn } from "@/lib/session";
import type { CoveragePost } from "@/lib/unggah/rules";

export default function UnggahPage() {
  return (
    <div className="page-scroll-wide relative">
      <Suspense fallback={<UnggahTopBar />}>
        <UnggahContent />
      </Suspense>
    </div>
  );
}

async function UnggahContent() {
  if (!(await isSignedIn())) {
    return (
      <>
        <UnggahTopBar />
        <BelumMasuk />
      </>
    );
  }

  const [catalog, { posts }, favoriteCodes] = await Promise.all([getCatalog(), getCurrentUser(), getFavoriteProductCodes()]);
  // Konten milik pengguna yang sudah terbit di server ikut dihitung cakupannya.
  const ownPosts: CoveragePost[] = posts
    .filter((p) => p.segmentId && p.products.length > 0)
    .map((p) => ({
      segmentId: p.segmentId!,
      categoryId: p.categoryId,
      kind: p.products[0].kind,
      status: "published",
      productCode: p.products[0].code,
      withBasket: true,
    }));
  return <UnggahEntry catalog={catalog} ownPosts={ownPosts} favoriteCodes={favoriteCodes} />;
}
