import Feed from "@/components/feed/Feed";
import { getCatalog, getCurrentUser, getFeed } from "@/lib/data";

export default async function Home() {
  const [items, { creator }, catalog] = await Promise.all([getFeed(), getCurrentUser(), getCatalog()]);
  return <Feed items={items} me={creator} catalog={catalog} />;
}
