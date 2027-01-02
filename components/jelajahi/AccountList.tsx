import Link from "next/link";
import { CheckVerified01 } from "@untitledui-pro/icons/line";
import FollowButton from "@/components/profil/FollowButton";
import Avatar from "@/components/ui/Avatar";
import type { FollowEntry } from "@/lib/data";

/** Daftar akun hasil pencarian: avatar, nama, @username, tombol Ikuti. */
export default function AccountList({ items }: { items: FollowEntry[] }) {
  return (
    <ul aria-label="Akun" className="-mx-4">
      {items.map(({ creator, iFollow, followsMe }) => (
        <li key={creator.username} data-testid="account-row" className="flex items-center gap-3 px-4 py-2.5">
          <Link href={`/u/${creator.username}`} className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar creator={creator} size={48} />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="flex items-center gap-1 text-sm font-semibold text-ink">
                <span className="truncate">{creator.displayName}</span>
                {creator.verified && (
                  <CheckVerified01 size={14} className="shrink-0 fill-regar-orange text-on-media" role="img" aria-hidden={false} aria-label="Terverifikasi" />
                )}
              </span>
              <span className="truncate text-xs text-ink-muted">@{creator.username}</span>
            </div>
          </Link>
          <FollowButton username={creator.username} iFollow={iFollow} followsMe={followsMe} live={creator.viewer !== undefined} className="min-h-9 w-24 shrink-0" />
        </li>
      ))}
    </ul>
  );
}
