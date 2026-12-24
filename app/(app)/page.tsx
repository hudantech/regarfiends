import Feed from "@/components/feed/Feed";
import { getCatalog, getCurrentUser, getFeed, getFollowingFeed, getFriendsFeed } from "@/lib/data";

export default async function Home() {
  const [items, following, friends, { creator }, catalog] = await Promise.all([
    getFeed(),
    getFollowingFeed(),
    getFriendsFeed(),
    getCurrentUser(),
    getCatalog(),
  ]);
  return <Feed items={items} following={following} friends={friends} me={creator} catalog={catalog} />;
}
