import JelajahiView from "@/components/jelajahi/JelajahiView";
import { getCatalog, getExploreFeed } from "@/lib/data";

export default async function JelajahiPage() {
  const [posts, catalog] = await Promise.all([getExploreFeed(), getCatalog()]);
  return (
    <div className="page-scroll-wide">
      <JelajahiView posts={posts} segments={catalog.segments} />
    </div>
  );
}
