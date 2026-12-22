import Feed from "@/components/feed/Feed";
import { getCatalog, getCurrentUser, getFeed } from "@/lib/data";
import { isSignedIn } from "@/lib/session";

export default async function Home() {
  const [items, { creator }, catalog] = await Promise.all([getFeed(), getCurrentUser(), getCatalog()]);
  // Tidak di-await: status login di-stream ke tombol Gabung dan promo Peluang Kreator.
  return <Feed items={items} me={creator} catalog={catalog} signedIn={isSignedIn()} />;
}
