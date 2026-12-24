import type { Category, KeranjangKind, Product, Segment } from "@/lib/types";

// Port dari rules.js RegarFriends v0.3. Di produksi, server tetap wajib memverifikasi.

export type Barcode = {
  code: string;
  po: string;
  productCode: string;
  segmentId: string;
  categoryId: string;
  kind: KeranjangKind;
  sku: string | null;
  sourceDesignId: string;
};

export type Catalog = { segments: Segment[]; categories: Category[]; products: Product[]; barcodes: Barcode[] };

export type BindingContent = { segmentId: string; categoryId?: string | null; kind?: KeranjangKind; sku?: string | null };

export type Binding = { productCode: string; kind: KeranjangKind; categoryId: string; sku: string | null; segmentId: string };

export type BindingResult = { ok: true; binding: Binding } | { ok: false; reason: string };

export function validateBinding(catalog: Catalog, content: BindingContent, productCode: string): BindingResult {
  const segment = catalog.segments.find((s) => s.id === content.segmentId);
  const product = catalog.products.find((p) => p.code === productCode);
  if (!segment) return { ok: false, reason: "Pilih segmen Almari Saya yang valid." };
  if (!product) return { ok: false, reason: "Produk tidak memiliki rujukan RegarMarket yang valid." };
  const categoryId = product.categoryId;
  if (
    !categoryId ||
    !catalog.categories.some((c) => c.id === categoryId) ||
    !segment.categoryIds.includes(categoryId) ||
    !product.segmentIds?.includes(segment.id)
  ) {
    return { ok: false, reason: "Produk tidak sesuai segmen dan kategori konten." };
  }
  if (content.categoryId && categoryId !== content.categoryId) {
    return { ok: false, reason: "Kategori produk berbeda dari kategori konten." };
  }
  if (product.kind !== "custom" && product.kind !== "ready") {
    return { ok: false, reason: "Jenis Keranjang RegarMarket tidak valid." };
  }
  if (content.kind && content.kind !== product.kind) return { ok: false, reason: "Jenis keranjang tidak sesuai konten." };
  if (product.kind === "ready" && (!content.sku || content.sku !== product.sku)) {
    return { ok: false, reason: "Ready stok wajib sama dengan SKU produk konten." };
  }
  return {
    ok: true,
    binding: { productCode: product.code, kind: product.kind, categoryId, sku: product.sku ?? null, segmentId: segment.id },
  };
}

export type CoveragePost = BindingContent & {
  status: "published" | "draft";
  productCode: string | null;
  withBasket: boolean;
};

export type SegmentCoverage = Segment & { filled: number; total: number; missing: string[] };

/** Cakupan kategori per segmen, dari konten sendiri yang terbit dengan keranjang valid. Paling kosong lebih dulu. */
export function categoryCoverage(catalog: Catalog, posts: CoveragePost[]): SegmentCoverage[] {
  const covered = new Set<string>();
  for (const p of posts) {
    if (p.status !== "published" || !p.withBasket || !p.productCode) continue;
    const r = validateBinding(catalog, p, p.productCode);
    if (r.ok) covered.add(`${p.segmentId}|${r.binding.categoryId}`);
  }
  return catalog.segments
    .map((s) => {
      const missing = s.categoryIds.filter((c) => !covered.has(`${s.id}|${c}`));
      return { ...s, filled: s.categoryIds.length - missing.length, total: s.categoryIds.length, missing };
    })
    .sort(
      (a, b) =>
        Number(a.filled > 0) - Number(b.filled > 0) ||
        a.filled / a.total - b.filled / b.total ||
        a.label.localeCompare(b.label, "id"),
    );
}

/**
 * Segmen otomatis untuk produk yang ditautkan (tanpa langkah pilih segmen): segmen produk yang belum
 * punya konten kategori ini didahulukan (urutan `coverage`: paling kosong dulu), selain itu yang pertama.
 */
export function pickSegment(coverage: SegmentCoverage[], product: Product): string {
  const categoryId = product.categoryId ?? "";
  const options = coverage.filter((s) => product.segmentIds?.includes(s.id) && s.categoryIds.includes(categoryId));
  return (options.find((s) => s.missing.includes(categoryId)) ?? options[0])?.id ?? "";
}

/** Produk yang bisa disematkan: custom pakaian yang punya segmen (katalog backend tidak memakai segmen). Ready stok tidak lagi ditawarkan. */
export function pickableProducts(catalog: Catalog): Product[] {
  return catalog.products.filter((p) => p.kind !== "ready" && (catalog.segments.length === 0 || (p.segmentIds?.length ?? 0) > 0));
}

export function readBarcode(catalog: Catalog, input: string): Barcode | null {
  const code = input.trim().toUpperCase();
  return catalog.barcodes.find((b) => b.code === code) ?? null;
}
