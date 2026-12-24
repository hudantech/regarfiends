import { beforeAll, expect, test } from "vitest";
import { getCatalog, getProducts } from "@/lib/data";
import { categoryCoverage, pickSegment, readBarcode, validateBinding, type Catalog } from "@/lib/unggah/rules";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await getCatalog();
});

test("the catalog carries the full taxonomy and both keranjang kinds", () => {
  expect(catalog.segments).toHaveLength(38);
  expect(catalog.categories).toHaveLength(19);
  expect(catalog.products.some((p) => p.kind === "ready" && p.sku === "RS-JERSEY-TEAL-L")).toBe(true);
  expect(catalog.products.some((p) => p.code === "DSSBLM184866" && p.categoryId === "jaket-olahraga")).toBe(true);
  expect(JSON.stringify(catalog)).not.toMatch(/demo|contoh|dummy/i);
});

test("Jelajahi keeps showing only the featured Regar products", async () => {
  expect(await getProducts()).toHaveLength(8);
});

const lari = { segmentId: "olahraga--lari", categoryId: "jaket-olahraga", kind: "custom" as const };

test("a matching custom product binds", () => {
  const r = validateBinding(catalog, lari, "DSSBLM184866");
  expect(r).toEqual({
    ok: true,
    binding: { productCode: "DSSBLM184866", kind: "custom", categoryId: "jaket-olahraga", sku: null, segmentId: "olahraga--lari" },
  });
});

test.each([
  [{ ...lari, segmentId: "x" }, "DSSBLM184866", "Pilih segmen Almari Saya yang valid."],
  [lari, "TIDAKADA", "Produk tidak memiliki rujukan RegarMarket yang valid."],
  [{ ...lari, segmentId: "hobi--memancing" }, "DSSBLM184866", "Produk tidak sesuai segmen dan kategori konten."],
  [{ ...lari, categoryId: "jersey" }, "DSSBLM184866", "Kategori produk berbeda dari kategori konten."],
  [{ ...lari, kind: "ready" as const }, "DSSBLM184866", "Jenis keranjang tidak sesuai konten."],
])("rejects a binding: %#", (content, code, reason) => {
  expect(validateBinding(catalog, content, code)).toEqual({ ok: false, reason });
});

test("ready stok needs the same SKU", () => {
  const ready = catalog.products.find((p) => p.sku === "RS-JERSEY-TEAL-L")!;
  const content = { segmentId: "olahraga--bersepeda", categoryId: "jersey", kind: "ready" as const };
  expect(validateBinding(catalog, { ...content, sku: "RS-JERSEY-TEAL-XL" }, ready.code)).toEqual({
    ok: false,
    reason: "Ready stok wajib sama dengan SKU produk konten.",
  });
  expect(validateBinding(catalog, { ...content, sku: "RS-JERSEY-TEAL-L" }, ready.code).ok).toBe(true);
});

test("coverage counts only published posts with a valid keranjang, least covered first", () => {
  const cov = categoryCoverage(catalog, [
    { ...lari, status: "published", productCode: "DSSBLM184866", withBasket: true },
    { ...lari, categoryId: "jersey", status: "draft", productCode: null, withBasket: false },
    { ...lari, categoryId: "training-set", status: "published", productCode: null, withBasket: false },
  ]);
  const lariCov = cov.find((s) => s.id === "olahraga--lari")!;
  expect(lariCov.filled).toBe(1);
  expect(lariCov.total).toBe(5);
  expect(lariCov.missing).not.toContain("jaket-olahraga");
  expect(cov.at(-1)!.id).toBe("olahraga--lari");
  expect(cov[0].filled).toBe(0);
});

test("barcodes resolve to a product reference and PO", () => {
  expect(readBarcode(catalog, " rgr-po-261002 ")).toMatchObject({
    po: "PO-261002",
    segmentId: "olahraga--bersepeda",
    categoryId: "jersey",
    kind: "ready",
    sku: "RS-JERSEY-TEAL-L",
  });
  expect(readBarcode(catalog, "RGR-PO-261001")).toMatchObject({ po: "PO-261001", segmentId: "olahraga--lari", kind: "custom" });
  expect(readBarcode(catalog, "ABC")).toBeNull();
});

test("the segment is picked automatically: an uncovered one first, otherwise the first that fits", () => {
  const verywell = catalog.products.find((p) => p.code === "DSSBLM281588")!;
  const empty = categoryCoverage(catalog, []);
  const first = pickSegment(empty, verywell);
  expect(verywell.segmentIds).toContain(first);
  expect(validateBinding(catalog, { segmentId: first, categoryId: "jersey", kind: "custom" }, verywell.code).ok).toBe(true);

  // Sudah ada konten jersey di segmen itu: pilih segmen Verywell yang lain.
  const covered = categoryCoverage(catalog, [{ segmentId: first, categoryId: "jersey", kind: "custom", status: "published", productCode: verywell.code, withBasket: true }]);
  const next = pickSegment(covered, verywell);
  expect(next).not.toBe(first);
  expect(verywell.segmentIds).toContain(next);

  expect(pickSegment(empty, { ...verywell, segmentIds: [] })).toBe("");
});
