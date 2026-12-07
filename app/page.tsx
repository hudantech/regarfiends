import Feed from "@/components/feed/Feed";
import { getFeed } from "@/lib/data";

export default async function Home() {
  const items = await getFeed();
  return <Feed items={items} />;
}
