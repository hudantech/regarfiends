import type { NextRequest } from "next/server";
import { apiAktif } from "@/lib/api";
import { arahkan } from "@/lib/sso";
import { mulaiSso } from "@/lib/sso-mulai";

/** Mulai login SSO dari tautan biasa. */
export async function GET(request: NextRequest) {
  return arahkan(apiAktif() ? await mulaiSso(request.nextUrl.searchParams.get("next")) : "/");
}
