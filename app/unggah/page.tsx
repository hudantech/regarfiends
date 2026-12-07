import PageTopBar from "@/components/nav/PageTopBar";
import UnggahForm from "@/components/unggah/UnggahForm";
import { getProducts } from "@/lib/data";

export default async function UnggahPage() {
  const products = await getProducts();
  return (
    <div className="relative h-full overflow-y-auto">
      <PageTopBar title="Unggah konten" />
      <UnggahForm products={products} />
    </div>
  );
}
