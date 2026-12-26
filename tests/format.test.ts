import { describe, expect, test } from "vitest";
import { formatCount, formatRupiah, formatSelang } from "@/lib/format";

describe("formatRupiah", () => {
  test("uses dot thousands separators without a space", () => {
    expect(formatRupiah(126999)).toBe("Rp126.999");
    expect(formatRupiah(1500000)).toBe("Rp1.500.000");
    expect(formatRupiah(500)).toBe("Rp500");
  });
});

describe("formatCount", () => {
  test("shortens counts the Indonesian way", () => {
    expect(formatCount(88)).toBe("88");
    expect(formatCount(1200)).toBe("1,2rb");
    expect(formatCount(15000)).toBe("15rb");
    expect(formatCount(1500000)).toBe("1,5jt");
  });
});

test("formatSelang: minutes, hours, days, then the date", () => {
  const now = new Date("2026-12-26T12:00:00+07:00");
  const lalu = (menit: number) => formatSelang(new Date(now.getTime() - menit * 60_000).toISOString(), now);
  expect([0, 5, 60, 23 * 60, 2 * 1440, 6 * 1440].map(lalu)).toEqual(["Baru saja", "5 mnt", "1 jam", "23 jam", "2 hari", "6 hari"]);
  expect(lalu(14 * 1440)).toBe("12 Des");
  expect(formatSelang("2025-12-12T05:00:00Z", now)).toBe("12 Des 2025");
});
