import JelajahiView from "@/components/jelajahi/JelajahiView";
import PageTopBar from "@/components/nav/PageTopBar";
import { getCreators, getFeed, getProducts } from "@/lib/data";

export default async function JelajahiPage() {
  const [posts, products, creators] = await Promise.all([getFeed(), getProducts(), getCreators()]);
  return (
    <div className="h-full overflow-y-auto">
      <PageTopBar title="Jelajahi" />
      <JelajahiView posts={posts} products={products} creators={creators} />
    </div>
  );
}
