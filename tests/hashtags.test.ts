import { expect, test } from "vitest";
import { extractHashtags, trendingHashtags } from "@/lib/hashtags";

test("extracts hashtags in lowercase, without duplicates", () => {
  expect(extractHashtags("Seru! #RegarSport #mancing dan #regarsport lagi")).toEqual(["#regarsport", "#mancing"]);
});

test("ranks hashtags by how many captions use them", () => {
  expect(trendingHashtags(["#a #b", "#b #c", "#b #a"], 2)).toEqual(["#b", "#a"]);
});
