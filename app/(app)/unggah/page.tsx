import { Suspense } from "react";
import PageTopBar from "@/components/nav/PageTopBar";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import UnggahEntry from "@/components/unggah/UnggahEntry";
import { getCatalog, getCurrentUser } from "@/lib/data";
import { isRegarmarketConnected, isSignedIn } from "@/lib/session";
import type { CoveragePost } from "@/lib/unggah/rules";

export default function UnggahPage() {
  return (
    <div className="page-scroll-wide relative">
      <PageTopBar title="Unggah konten" />
      <Suspense>
        <UnggahContent />
      </Suspense>
    </div>
  );
}

async function UnggahContent() {
  if (!(await isSignedIn())) return <BelumMasuk />;

  const [catalog, { posts }, connected] = await Promise.all([getCatalog(), getCurrentUser(), isRegarmarketConnected()]);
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
  return <UnggahEntry catalog={catalog} ownPosts={ownPosts} regarmarketConnected={connected} />;
}
