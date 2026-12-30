import { Suspense } from "react";
import { ShoppingBag02 } from "@untitledui-pro/icons/line";
import PageTopBar from "@/components/nav/PageTopBar";
import Avatar from "@/components/ui/Avatar";
import TandaiDibaca from "@/components/notif/TandaiDibaca";
import { getNotifPage } from "@/lib/data/halaman";

export default function NotifPage() {
  return (
    <div className="page-scroll">
      <PageTopBar title="Notifikasi" />
      <Suspense>
        <NotifList />
      </Suspense>
    </div>
  );
}

async function NotifList() {
  const { items, sampai } = await getNotifPage();
  return (
    <>
      {sampai && <TandaiDibaca sampai={sampai} />}
      <ul className="flex flex-col">
        {items.map((n) => (
          <li key={n.id} className="flex items-center gap-3 px-4 py-3">
            {n.type === "sale" ? (
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-chip text-regar-orange">
                <ShoppingBag02 size={22} aria-hidden />
              </span>
            ) : (
              <Avatar creator={{ displayName: n.actor, avatar: n.avatar }} size={44} />
            )}
            <p className="min-w-0 flex-1 text-sm text-ink">
              {n.type === "sale" ? (
                <span className="font-semibold">Penjualan baru · </span>
              ) : (
                <span className="font-semibold">@{n.actor} </span>
              )}
              {n.text}
            </p>
            <span className="shrink-0 text-xs text-ink-muted">{n.time}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
