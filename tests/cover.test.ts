import { expect, test } from "vitest";
import { coverOverflow, coverSource, DEFAULT_COVER, shiftPosition } from "@/lib/my-posts/cover";

test("a 1:1 photo in a 3:4 frame can only slide sideways", () => {
  expect(coverOverflow({ w: 1000, h: 1000 }, { w: 300, h: 400 })).toEqual({ x: 100, y: 0 });
  // Seret 50px ke kanan dari tengah: gambar ikut ke kanan, potongan ke 0%.
  expect(shiftPosition(50, 50, 100)).toBe(0);
  expect(shiftPosition(50, -25, 100)).toBe(75);
  expect(shiftPosition(50, -500, 100)).toBe(100);
  expect(shiftPosition(50, 30, 0)).toBe(50);
});

test("the cover source follows the chosen photo, frame, or own image", () => {
  const urls = ["a", "b"];
  expect(coverSource(DEFAULT_COVER, "carousel", urls, null)).toEqual({ src: "a", video: false, time: 0 });
  expect(coverSource({ kind: "media", index: 5, time: 0, x: 50, y: 50 }, "carousel", urls, null)?.src).toBe("b");
  expect(coverSource({ kind: "media", index: 0, time: 2.5, x: 50, y: 50 }, "video", ["v"], null)).toEqual({ src: "v", video: true, time: 2.5 });
  expect(coverSource({ kind: "custom", x: 50, y: 50 }, "video", ["v"], "own")).toEqual({ src: "own", video: false, time: 0 });
  // Konten foto tidak memakai gambar sendiri.
  expect(coverSource({ kind: "custom", x: 50, y: 50 }, "carousel", urls, "own")?.src).toBe("a");
  // Gambar sendiri belum termuat: pakai media.
  expect(coverSource({ kind: "custom", x: 50, y: 50 }, "carousel", urls, null)?.src).toBe("a");
  expect(coverSource(DEFAULT_COVER, null, [], null)).toBeNull();
});
