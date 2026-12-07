import JelajahiView from "@/components/jelajahi/JelajahiView";
import PageTopBar from "@/components/nav/PageTopBar";
import { getFeed, getProducts } from "@/lib/data";

export default async function JelajahiPage() {
  const [posts, products] = await Promise.all([getFeed(), getProducts()]);
  return (
    <div className="h-full overflow-y-auto">
      <PageTopBar title="Jelajahi" />
      <JelajahiView posts={posts} products={products} />
    </div>
  );
}
