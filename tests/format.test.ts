import { describe, expect, test } from "vitest";
import { formatCount, formatRupiah } from "@/lib/format";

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
