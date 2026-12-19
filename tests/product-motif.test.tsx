import { render } from "@testing-library/react";
import { beforeAll, expect, test } from "vitest";
import ProductThumb from "@/components/ui/ProductThumb";
import { getCatalog, getFeed } from "@/lib/data";
import type { Product } from "@/lib/types";

let catalog: Product[];
let feedProduct: Product;
beforeAll(async () => {
  catalog = (await getCatalog()).products;
  feedProduct = (await getFeed())[1].products[0];
});

test("every product carries a RegarMarket motif thumbnail", () => {
  expect(catalog.every((p) => p.motif?.startsWith("https://"))).toBe(true);
  expect(new Set(catalog.map((p) => p.motif)).size).toBe(catalog.length);
});

test("outside the feed the motif is shown; inside the feed the content image stays", () => {
  const { container: outside } = render(<ProductThumb product={feedProduct} size={48} />);
  expect(outside.querySelector("img")).toHaveAttribute("src", feedProduct.motif);
  const { container: inFeed } = render(<ProductThumb feed product={feedProduct} size={48} />);
  expect(inFeed.querySelector("img")).toHaveAttribute("src", "/media/nataru-3.jpeg");
});
