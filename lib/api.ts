import { cookies } from "next/headers";

// Penghubung ke backend Express (repo api). Hanya dipakai di server: kuncinya tidak pernah sampai ke browser.
// Tanpa API_URL dan API_KEY, web memakai data dummy.

export const SESSION_COOKIE = "rf_sesi";

/** Token sesi dari cookie. */
export async function bacaToken(): Promise<string | null> {
  // Cek nilainya, bukan has(): setelah delete() di Server Action cookie masih ada dengan nilai kosong.
  return (await cookies()).get(SESSION_COOKIE)?.value || null;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export function apiAktif(): boolean {
  return Boolean(process.env.API_URL && process.env.API_KEY);
}

/** Login dengan username dan password, untuk akun dummy di lokal. Tanpa ini, tombol Masuk menuju TITEN. */
export function loginPasswordAktif(): boolean {
  return apiAktif() && process.env.LOGIN_PASSWORD === "1";
}

async function kirim(path: string, init: RequestInit & { duplex?: "half" }): Promise<Response> {
  // Cookie dibaca lebih dulu, jadi permintaan ini tidak pernah jalan saat prerender.
  const token = await bacaToken();
  const res = await fetch(new URL(path, process.env.API_URL), {
    ...init,
    cache: "no-store",
    headers: { ...init.headers, "x-api-key": process.env.API_KEY ?? "", ...(token ? { authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(res.status, data?.message ?? "Server sedang bermasalah.");
  }
  return res;
}

export async function api<T>(path: string, method: "GET" | "POST" | "PUT" | "DELETE" = "GET", body?: unknown): Promise<T> {
  const res = await kirim(path, {
    method,
    signal: AbortSignal.timeout(10_000),
    // FormData menentukan content-type-nya sendiri.
    ...(body === undefined ? {} : body instanceof FormData ? { body } : { body: JSON.stringify(body), headers: { "content-type": "application/json" } }),
  });
  return (res.status === 204 ? undefined : await res.json()) as T;
}

/** Teruskan unggahan dari browser ke backend sambil mengalir, tanpa menampung videonya di memori. */
export async function teruskanUnggahan(request: Request, path: string, method: "POST" | "PUT"): Promise<Response> {
  if (!apiAktif()) throw new ApiError(404, "Backend belum dihubungkan.");
  if (!(await api<{ username: string | null }>("/v1/sesi")).username) throw new ApiError(401, "Masuk dulu untuk melanjutkan.");
  const res = await kirim(path, {
    method,
    body: request.body,
    duplex: "half",
    signal: request.signal,
    headers: { "content-type": request.headers.get("content-type") ?? "" },
  });
  return Response.json(await res.json(), { status: res.status });
}
