import { Suspense } from "react";
import PageTopBar from "@/components/nav/PageTopBar";
import UnggahEntry from "@/components/unggah/UnggahEntry";
import { getCatalog, getCurrentUser } from "@/lib/data";
import type { CoveragePost } from "@/lib/unggah/rules";

export default async function UnggahPage() {
  const [catalog, { posts }] = await Promise.all([getCatalog(), getCurrentUser()]);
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
  return (
    <div className="relative h-full overflow-y-auto">
      <PageTopBar title="Unggah konten" />
      <Suspense>
        <UnggahEntry catalog={catalog} ownPosts={ownPosts} />
      </Suspense>
    </div>
  );
}
