import { currentUsername } from "@/lib/data/dummy";
import { isSignedIn } from "@/lib/session";

// Penghubung ke backend Express (repo api). Hanya dipakai di server: kuncinya tidak pernah sampai ke browser.
// Tanpa API_URL dan API_KEY, web memakai data dummy.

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

async function kirim(path: string, init: RequestInit & { duplex?: "half" }): Promise<Response> {
  // Sesi dibaca lebih dulu, jadi permintaan ini tidak pernah jalan saat prerender.
  const username = (await isSignedIn()) ? currentUsername : null;
  const res = await fetch(new URL(path, process.env.API_URL), {
    ...init,
    cache: "no-store",
    headers: { ...init.headers, "x-api-key": process.env.API_KEY ?? "", ...(username ? { "x-user": username } : {}) },
  });
  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(res.status, data?.message ?? "Server sedang bermasalah.");
  }
  return res;
}

export async function api<T>(path: string, method: "GET" | "POST" | "PUT" | "DELETE" = "GET"): Promise<T> {
  const res = await kirim(path, { method, signal: AbortSignal.timeout(10_000) });
  return (res.status === 204 ? undefined : await res.json()) as T;
}

/** Teruskan unggahan dari browser ke backend sambil mengalir, tanpa menampung videonya di memori. */
export async function teruskanUnggahan(request: Request, path: string, method: "POST" | "PUT"): Promise<Response> {
  if (!apiAktif()) throw new ApiError(404, "Backend belum dihubungkan.");
  if (!(await isSignedIn())) throw new ApiError(401, "Masuk dulu untuk melanjutkan.");
  const res = await kirim(path, {
    method,
    body: request.body,
    duplex: "half",
    signal: request.signal,
    headers: { "content-type": request.headers.get("content-type") ?? "" },
  });
  return Response.json(await res.json(), { status: res.status });
}
