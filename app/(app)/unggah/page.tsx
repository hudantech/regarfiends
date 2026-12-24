import { Suspense } from "react";
import BelumMasuk from "@/components/unggah/BelumMasuk";
import UnggahEntry from "@/components/unggah/UnggahEntry";
import UnggahTopBar from "@/components/unggah/UnggahTopBar";
import { getCurrentUser, getFavoriteProductCodes } from "@/lib/data";
import { getUnggahCatalog } from "@/lib/data/halaman";
import { isSignedIn } from "@/lib/session";
import type { CoveragePost } from "@/lib/unggah/rules";

export default function UnggahPage({ searchParams }: PageProps<"/unggah">) {
  return (
    <div className="page-scroll-wide relative">
      <Suspense fallback={<UnggahTopBar />}>
        <UnggahContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function UnggahContent({ searchParams }: Pick<PageProps<"/unggah">, "searchParams">) {
  if (!(await isSignedIn())) {
    return (
      <>
        <UnggahTopBar />
        <BelumMasuk />
      </>
    );
  }

  const [{ produk, draft }, { posts, drafts }, favoriteCodes] = await Promise.all([searchParams, getCurrentUser(), getFavoriteProductCodes()]);
  const draftCode = drafts?.find((d) => d.id === draft)?.productCode;
  const catalog = await getUnggahCatalog([typeof produk === "string" ? produk.trim() : "", draftCode ?? ""].filter(Boolean));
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
  return <UnggahEntry catalog={catalog} ownPosts={ownPosts} favoriteCodes={favoriteCodes} drafts={drafts} />;
}
