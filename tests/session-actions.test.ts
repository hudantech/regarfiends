import { beforeEach, expect, test, vi } from "vitest";
import { gabungDiBawah, hubungkanRegarmarket, keluar, masuk } from "@/lib/session-actions";

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined),
    set: (n: string, v: string) => jar.set(n, v),
    delete: (n: string) => jar.set(n, ""),
  }),
}));
beforeEach(() => jar.clear());

test("signing up through a referral link records the referrer", async () => {
  await masuk("hp", "dimas.mancing");
  expect(jar.get("rf_sesi")).toBe("hp");
  expect(jar.get("rf_pengajak")).toBe("dimas.mancing");
});

test("unknown creators and your own link are not recorded; the first referrer stays", async () => {
  await masuk("google", "tidak.ada");
  await gabungDiBawah("sari.lari");
  expect(jar.get("rf_pengajak")).toBeUndefined();
  await gabungDiBawah("dimas.mancing");
  await gabungDiBawah("regarsport_official");
  expect(jar.get("rf_pengajak")).toBe("dimas.mancing");
});

test("guests can't connect Regarmarket or join a creator; signing out clears everything", async () => {
  await expect(hubungkanRegarmarket()).rejects.toThrow();
  await expect(gabungDiBawah("dimas.mancing")).rejects.toThrow();
  expect(jar.size).toBe(0);
  await masuk("tiktok");
  await hubungkanRegarmarket();
  expect(jar.get("rf_regarmarket")).toBe("1");
  await keluar();
  expect([...jar.values()].join("")).toBe("");
});
