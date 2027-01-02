import type { NextRequest } from "next/server";
import { apiAktif } from "@/lib/api";
import { getBalasan, getKomentar } from "@/lib/data/backend";
import { routeError } from "@/lib/route-error";

/** Komentar sebuah konten (`konten`) atau balasan sebuah komentar (`balasan`), dipanggil dari browser. Terbuka untuk tamu. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const [konten, balasan] = [searchParams.get("konten"), searchParams.get("balasan")];
  const cursor = searchParams.get("cursor") ?? undefined;
  if (!apiAktif() || (!konten && !balasan)) return Response.json({ message: "Komentar tidak ditemukan." }, { status: 404 });
  try {
    return Response.json(konten ? await getKomentar(konten, cursor) : await getBalasan(balasan!, cursor));
  } catch (error) {
    return routeError(error, "Komentar belum bisa dimuat.");
  }
}
