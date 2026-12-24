import { Suspense } from "react";
import Feed from "@/components/feed/Feed";
import { getFeedProps } from "@/lib/data/halaman";

export default function Home() {
  // Dengan backend, feed diambil per permintaan; kerangka hitam seperti reel tampil lebih dulu.
  return (
    <Suspense fallback={<div className="size-full bg-media-black md:bg-canvas" aria-busy />}>
      <HomeFeed />
    </Suspense>
  );
}

async function HomeFeed() {
  return <Feed {...await getFeedProps()} />;
}
