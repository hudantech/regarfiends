import { teruskanUnggahan } from "@/lib/api";
import { routeError } from "@/lib/route-error";

/** Simpan konten baru (terbit atau draf). */
export async function POST(request: Request) {
  try {
    return await teruskanUnggahan(request, "/v1/posts", "POST");
  } catch (error) {
    return routeError(error, "Konten belum tersimpan. Coba lagi.");
  }
}
