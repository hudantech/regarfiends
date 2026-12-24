// Login SSO lewat auth.titen.id. Alurnya: /sso/mulai -> auth.titen.id -> /sso?token=...&pathquery=<kode>.
// Alamat /sso sudah ditentukan TITEN dan sama di semua platform Regar.

export const TITEN_LOGIN_URL = "https://auth.titen.id/login";
/** Kode acak dan halaman tujuan selama pengguna berada di TITEN. */
export const SSO_COOKIE = "rf_sso";

export type SsoGagal = "sesi" | "akun" | "server";

/** Path di web ini saja; alamat luar dan alur login sendiri diganti Beranda. */
export function pathAman(tujuan: string | null | undefined): string {
  if (!tujuan?.startsWith("/")) return "/";
  const asal = "http://web";
  const url = URL.canParse(tujuan, asal) ? new URL(tujuan, asal) : null;
  if (!url || url.origin !== asal || /^\/(sso|masuk-gagal)(\/|$)/.test(url.pathname)) return "/";
  const path = url.pathname + url.search;
  return path.startsWith("//") ? "/" : path;
}

/** Redirect relatif, supaya tidak bergantung pada alamat internal server di belakang proxy. */
export function arahkan(lokasi: string): Response {
  return new Response(null, { status: 303, headers: { location: lokasi, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
