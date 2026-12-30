import { Suspense } from "react";
import FollowPage, { FollowPageFallback } from "@/components/profil/FollowPage";

export default function MengikutiPage() {
  return (
    <div className="page-scroll">
      <Suspense fallback={<FollowPageFallback kind="mengikuti" />}>
        <FollowPage kind="mengikuti" />
      </Suspense>
    </div>
  );
}
