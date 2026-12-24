import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { pathAman, SSO_COOKIE, TITEN_LOGIN_URL } from "@/lib/sso";

/** Ingat halaman tujuan (bawaan: halaman asal), lalu kembalikan alamat login TITEN. Dari Server Action atau Route Handler. */
export async function mulaiSso(next: string | null): Promise<string> {
  const kepala = await headers();
  const host = kepala.get("host") ?? "";
  const referer = kepala.get("referer");
  const dari = referer && URL.canParse(referer) ? new URL(referer) : null;
  const tujuan = pathAman(next ?? (dari?.host === host ? dari.pathname + dari.search : null));

  const kode = randomBytes(24).toString("base64url");
  (await cookies()).set(SSO_COOKIE, `${kode}${tujuan}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/sso",
    maxAge: 15 * 60,
  });
  return `${TITEN_LOGIN_URL}?${new URLSearchParams({ redirect: host, pathquery: kode })}`;
}
