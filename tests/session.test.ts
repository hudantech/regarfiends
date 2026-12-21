import { expect, test, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
const { safeNext } = await import("@/lib/session");

test("safeNext keeps internal paths only", () => {
  expect(safeNext("/profil")).toBe("/profil");
  expect(safeNext("/unggah")).toBe("/unggah");
  expect(safeNext("//evil.example")).toBe("/");
  expect(safeNext("/\\evil.example")).toBe("/");
  expect(safeNext("https://evil.example")).toBe("/");
  expect(safeNext(null)).toBe("/");
});
