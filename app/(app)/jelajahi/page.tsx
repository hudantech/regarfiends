import { Suspense } from "react";
import JelajahiView from "@/components/jelajahi/JelajahiView";
import PageTopBar from "@/components/nav/PageTopBar";
import { getCreators, getFeed, getProducts } from "@/lib/data";

export default function JelajahiPage() {
  return (
    <div className="page-scroll-wide">
      <PageTopBar title="Jelajahi" />
      <Suspense>
        <JelajahiContent />
      </Suspense>
    </div>
  );
}

async function JelajahiContent() {
  const [posts, products, creators] = await Promise.all([getFeed(), getProducts(), getCreators()]);
  return <JelajahiView posts={posts} products={products} creators={creators} />;
}
