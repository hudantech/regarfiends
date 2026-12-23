import { expect, test } from "vitest";
import { checkFiles } from "@/components/unggah/UnggahWizard";
import { MAX_PHOTOS, MEDIA_HINT } from "@/lib/unggah/media";

const photo = (n: number) => Array.from({ length: n }, (_, i) => new File(["x"], `f${i}.jpg`, { type: "image/jpeg" }));
const video = () => new File(["x"], "v.mp4", { type: "video/mp4" });

test("photos: up to five in one post", () => {
  expect(MAX_PHOTOS).toBe(5);
  expect(checkFiles(photo(1))).toEqual({ kind: "carousel" });
  expect(checkFiles(photo(5))).toEqual({ kind: "carousel" });
  expect(checkFiles(photo(6))).toEqual({ error: "Pilih hingga 5 foto." });
});

test("video: only one, with no photos alongside", () => {
  expect(checkFiles([video()])).toEqual({ kind: "video" });
  expect(checkFiles([video(), video()])).toEqual({ error: "Video cukup 1 saja, tanpa foto lain." });
  expect(checkFiles([video(), ...photo(1)])).toEqual({ error: "Video cukup 1 saja, tanpa foto lain." });
});

test("the hint tells the same limits", () => {
  expect(MEDIA_HINT).toBe("1 video atau hingga 5 foto");
});
