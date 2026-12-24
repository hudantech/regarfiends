import { NextRequest } from "next/server";
import { beforeEach, expect, test, vi } from "vitest";
import { GET as kembali } from "@/app/sso/route";
import { GET as mulai } from "@/app/sso/mulai/route";
import { masuk } from "@/lib/session-actions";
import { pathAman } from "@/lib/sso";

const kue = vi.hoisted(() => new Map<string, string>());
const kepala = vi.hoisted(() => ({ isi: new Headers() }));
const redirect = vi.hoisted(() => vi.fn((url: string): never => { throw new Error(url); }));
vi.mock("next/navigation", () => ({ redirect, unstable_rethrow: vi.fn() }));
vi.mock("next/headers", () => ({
  headers: async () => kepala.isi,
  cookies: async () => ({
    get: (k: string) => (kue.has(k) ? { value: kue.get(k) } : undefined),
    set: (k: string, v: string, o?: { maxAge?: number }) => void (o?.maxAge === 0 ? kue.delete(k) : kue.set(k, v)),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();
const minta = (path: string, headers: Record<string, string> = {}) => new NextRequest(`http://localhost:3000${path}`, { headers: { host: "localhost:3000", ...headers } });
const lewat = (path: string, headers: Record<string, string> = {}) => {
  const request = minta(path, headers);
  kepala.isi = request.headers;
  return mulai(request);
};
const lokasi = (res: Response) => res.headers.get("location")!;
/** Mulai login dan kembalikan kode yang dititipkan ke TITEN. */
const kodeDari = async (path = "/sso/mulai?next=/unggah") => new URL(lokasi(await lewat(path))).searchParams.get("pathquery")!;

beforeEach(() => {
  kue.clear();
  vi.stubEnv("API_URL", "http://api.test");
  vi.stubEnv("API_KEY", "k");
  vi.stubEnv("LOGIN_PASSWORD", "");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset().mockImplementation(async () => Response.json({ username: "sari.lari", token: "t-baru", maxAge: 60 }, { status: 201 }));
});

test("signs in through TITEN and returns to the page it started from", async () => {
  const res = await lewat("/sso/mulai", { referer: "http://localhost:3000/p/k-1?x=1" });
  const url = new URL(lokasi(res));
  expect(url.origin + url.pathname).toBe("https://auth.titen.id/login");
  expect(url.searchParams.get("redirect")).toBe("localhost:3000");
  const kode = url.searchParams.get("pathquery")!;

  const balik = await kembali(minta(`/sso?token=tok&pathquery=${kode}`));
  expect(lokasi(balik)).toBe("/p/k-1?x=1");
  expect(balik.headers.get("referrer-policy")).toBe("no-referrer");
  expect(JSON.parse(fetchMock.mock.lastCall![1]!.body as string)).toEqual({ token: "tok" });
  expect(Object.fromEntries(kue)).toEqual({ rf_sesi: "t-baru" });

  // Tautan yang sama tidak bisa dipakai dua kali.
  expect(lokasi(await kembali(minta(`/sso?token=tok&pathquery=${kode}`)))).toBe("/masuk-gagal?alasan=sesi");
});

test("the Masuk button goes to TITEN unless local password login is on", async () => {
  kepala.isi = new Headers({ host: "localhost:3000", referer: "http://localhost:3000/profil" });
  await expect(masuk(null, new FormData())).rejects.toThrow("https://auth.titen.id/login?redirect=localhost%3A3000&pathquery=");
  expect(kue.get("rf_sso")!.slice(32)).toBe("/profil");
  expect(fetchMock).not.toHaveBeenCalled();
  vi.stubEnv("LOGIN_PASSWORD", "1");
  await masuk(null, new FormData());
  expect(kue.get("rf_sesi")).toBe("t-baru");
});

test("a /sso link that this browser did not start never signs anyone in", async () => {
  expect(lokasi(await kembali(minta("/sso?token=tok&pathquery=/profil")))).toBe("/masuk-gagal?alasan=sesi");
  expect(lokasi(await kembali(minta("/sso?token=tok&pathquery=")))).toBe("/masuk-gagal?alasan=sesi");
  await kodeDari();
  expect(lokasi(await kembali(minta(`/sso?token=tok&pathquery=${"a".repeat(32)}`)))).toBe("/masuk-gagal?alasan=sesi");
  expect(lokasi(await kembali(minta(`/sso?pathquery=${await kodeDari()}`)))).toBe("/masuk-gagal?alasan=sesi");
  expect(fetchMock).not.toHaveBeenCalled();
  expect(kue.has("rf_sesi")).toBe(false);
});

test.each([
  [401, "sesi"],
  [403, "akun"],
  [404, "akun"],
  [502, "server"],
])("backend status %i leads to the %s message", async (status, alasan) => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockImplementation(async () => Response.json({ message: "x" }, { status }));
  expect(lokasi(await kembali(minta(`/sso?token=tok&pathquery=${await kodeDari()}`)))).toBe(`/masuk-gagal?alasan=${alasan}`);
  expect(kue.has("rf_sesi")).toBe(false);
});

test("only pages of this site can be the destination", () => {
  for (const luar of ["https://jahat.test", "//jahat.test", "/\\jahat.test", "/.//jahat.test", "/\t/jahat.test", "/sso?token=x", "/masuk-gagal", "", null]) expect(pathAman(luar)).toBe("/");
  expect(pathAman("/unggah?produk=DS1")).toBe("/unggah?produk=DS1");
});
