import { ApiError } from "@/lib/api";

/** Jawaban galat untuk route handler: pesan dari backend diteruskan, galat server hanya dicatat. */
export function routeError(error: unknown, message: string): Response {
  if (error instanceof ApiError && error.status < 500) return Response.json({ message: error.message }, { status: error.status });
  console.error(error);
  return Response.json({ message }, { status: 502 });
}
