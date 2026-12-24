import { teruskanUnggahan } from "@/lib/api";
import { routeError } from "@/lib/route-error";

/** Perbarui draf, atau terbitkan. */
export async function PUT(request: Request, { params }: RouteContext<"/api/konten/[id]">) {
  try {
    return await teruskanUnggahan(request, `/v1/posts/${encodeURIComponent((await params).id)}`, "PUT");
  } catch (error) {
    return routeError(error, "Konten belum tersimpan. Coba lagi.");
  }
}
