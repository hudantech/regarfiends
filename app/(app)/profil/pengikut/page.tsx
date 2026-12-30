import { Suspense } from "react";
import FollowPage, { FollowPageFallback } from "@/components/profil/FollowPage";

export default function PengikutPage() {
  return (
    <div className="page-scroll">
      <Suspense fallback={<FollowPageFallback kind="pengikut" />}>
        <FollowPage kind="pengikut" />
      </Suspense>
    </div>
  );
}
