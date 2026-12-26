import { expect, test } from "vitest";
import { designTemplateUrl, titenChatUrl, titenProductUrl } from "@/lib/links";
import { productSpecs, sizeChartFor } from "@/lib/data/specs";
import { getCatalog } from "@/lib/data";

test("Pesan opens the RegarMarket design template carrying the creator ref", () => {
  expect(designTemplateUrl("DSBRDR324924", "sari.lari")).toBe("https://regarmarket.id/input_desain/template_desain/detail?kode_desain=DSBRDR324924&ref=sari.lari");
  expect(designTemplateUrl("A B", "x&y")).toBe("https://regarmarket.id/input_desain/template_desain/detail?kode_desain=A%20B&ref=x%26y");
});

test("TITEN AI links point at the product frontpage and the creator sign-up chat", () => {
  expect(titenProductUrl("DSCSTM410101")).toBe("http://localhost:3001/regarmarket/produk/DSCSTM410101");
  expect(titenChatUrl()).toBe("http://localhost:3001/chat?topik=daftar-kreator");
});

test("every catalog product has specifications and a size guide", async () => {
  const { products } = await getCatalog();
  for (const p of products) {
    expect(productSpecs(p).length).toBeGreaterThanOrEqual(4);
    expect(sizeChartFor(p).sizes.length).toBeGreaterThan(0);
  }
  const jersey = products.find((p) => p.code === "DSCSTM410101")!;
  expect(productSpecs(jersey).slice(0, 2)).toEqual([
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Kerah", value: "Oblong Print" },
  ]);
  expect(sizeChartFor(jersey).sizes).toEqual(["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"]);
  expect(sizeChartFor(jersey).rows[0]).toEqual({ label: "Lebar Badan", values: [47, 49, 51, 53, 55, 57, 59, 61, 63] });
});
