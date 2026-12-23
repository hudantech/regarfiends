import { getUnreadNotificationCount } from "@/lib/data";

/** Jumlah notifikasi belum dibaca di ikon Notif. Server component: bungkus dengan <Suspense>. */
export default async function NotifBadge() {
  const count = await getUnreadNotificationCount();
  if (count === 0) return null;

  return (
    <>
      <span
        aria-hidden
        className="absolute -top-1 left-3.5 h-4 min-w-4 rounded-full bg-like-red px-1 text-center text-[10px] leading-4 font-semibold text-on-media ring-2 ring-canvas"
      >
        {count > 9 ? "9+" : count}
      </span>
      <span className="sr-only">, {count} belum dibaca</span>
    </>
  );
}
