import { Suspense } from "react";
import JelajahiView from "@/components/jelajahi/JelajahiView";
import { getCatalog, getExploreFeed } from "@/lib/data";

export default function JelajahiPage() {
  return (
    <div className="page-scroll-wide">
      <Suspense>
        <JelajahiContent />
      </Suspense>
    </div>
  );
}

async function JelajahiContent() {
  const [posts, catalog] = await Promise.all([getExploreFeed(), getCatalog()]);
  return <JelajahiView posts={posts} segments={catalog.segments} />;
}
