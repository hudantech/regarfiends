import { expect, test } from "vitest";
import { buildBuyUrl } from "@/lib/buy-url";

test("builds a regarmarket search URL carrying the creator ref", () => {
  expect(buildBuyUrl("DSBRDR324924", "sari.lari")).toBe(
    "https://regarmarket.id/search?q=DSBRDR324924&ref=sari.lari",
  );
});

test("encodes spaces as %20 and escapes ampersands", () => {
  expect(buildBuyUrl("A B", "x&y")).toBe("https://regarmarket.id/search?q=A%20B&ref=x%26y");
});
