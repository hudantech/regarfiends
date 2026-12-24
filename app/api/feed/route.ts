import type { NextRequest } from "next/server";
import { getFeedPage } from "@/lib/data/halaman";
import { routeError } from "@/lib/route-error";
import { FEED_TABS, type FeedTab } from "@/lib/types";

/** Halaman feed berikutnya dan isi terbaru sebuah tab, dipanggil dari browser. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tab = searchParams.get("tab") as FeedTab;
  if (!FEED_TABS.includes(tab)) return Response.json({ message: "Tab tidak dikenal." }, { status: 400 });
  try {
    return Response.json(await getFeedPage(tab, searchParams.get("cursor") ?? undefined));
  } catch (error) {
    return routeError(error, "Feed belum bisa dimuat.");
  }
}
