import type { Product } from "@/lib/types";

export type Spec = { label: string; value: string };
export type SizeChart = { sizes: string[]; rows: { label: string; values: number[] }[] };

type Preset = "atasan" | "polo" | "kemeja" | "jaket" | "vest" | "bawahan";

const PRESET_BY_CATEGORY: Record<string, Preset> = {
  jersey: "atasan",
  "jersey-komunitas": "atasan",
  kaos: "atasan",
  "kaos-event": "atasan",
  "kaos-kegiatan": "atasan",
  "kaos-kerja": "atasan",
  "seragam-olahraga": "atasan",
  "polo-olahraga": "polo",
  polo: "polo",
  kemeja: "kemeja",
  "kemeja-kerja": "kemeja",
  "kemeja-panitia": "kemeja",
  "jaket-olahraga": "jaket",
  jaket: "jaket",
  "jaket-angkatan": "jaket",
  vest: "vest",
  "celana-olahraga": "bawahan",
  celana: "bawahan",
  "training-set": "bawahan",
};

const SPECS: Record<Preset, Spec[]> = {
  atasan: [
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Kerah", value: "Oblong Print" },
    { label: "Panjang Lengan", value: "Lengan Pendek" },
    { label: "Kantong Baju", value: "Tanpa Kantong" },
    { label: "Lis Lengan", value: "Tanpa Lis Lengan" },
    { label: "Skoder", value: "Tanpa Skoder" },
    { label: "Puring", value: "Tanpa Puring" },
    { label: "Belahan Samping Baju", value: "Tanpa Belahan Badan" },
  ],
  polo: [
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Kerah", value: "Kerah Polo Rajut" },
    { label: "Panjang Lengan", value: "Lengan Pendek" },
    { label: "Kantong Baju", value: "Tanpa Kantong" },
    { label: "Lis Lengan", value: "Lis Lengan Rajut" },
    { label: "Skoder", value: "Tanpa Skoder" },
    { label: "Puring", value: "Tanpa Puring" },
    { label: "Belahan Samping Baju", value: "Belahan Samping" },
  ],
  kemeja: [
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Kerah", value: "Kerah Kemeja" },
    { label: "Panjang Lengan", value: "Lengan Pendek" },
    { label: "Kantong Baju", value: "1 Kantong Dada" },
    { label: "Lis Lengan", value: "Tanpa Lis Lengan" },
    { label: "Skoder", value: "Dengan Skoder" },
    { label: "Puring", value: "Tanpa Puring" },
    { label: "Belahan Samping Baju", value: "Tanpa Belahan Badan" },
  ],
  jaket: [
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Kerah", value: "Kerah Berdiri" },
    { label: "Panjang Lengan", value: "Lengan Panjang" },
    { label: "Kantong Baju", value: "2 Kantong Samping" },
    { label: "Lis Lengan", value: "Manset Rib" },
    { label: "Skoder", value: "Tanpa Skoder" },
    { label: "Puring", value: "Dengan Puring" },
    { label: "Belahan Samping Baju", value: "Tanpa Belahan Badan" },
  ],
  vest: [
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Kerah", value: "Kerah V" },
    { label: "Panjang Lengan", value: "Tanpa Lengan" },
    { label: "Kantong Baju", value: "4 Kantong" },
    { label: "Puring", value: "Dengan Puring" },
    { label: "Belahan Samping Baju", value: "Tanpa Belahan Badan" },
  ],
  bawahan: [
    { label: "Pengguna", value: "Dewasa Pria" },
    { label: "Model Pinggang", value: "Karet + Tali Serut" },
    { label: "Panjang Celana", value: "Panjang" },
    { label: "Kantong", value: "2 Kantong Samping" },
    { label: "Puring", value: "Tanpa Puring" },
  ],
};

/** Penyesuaian per produk di atas preset kategorinya. */
const OVERRIDES: Record<string, Spec[]> = {
  DSSBLM184866: [{ label: "Model Kerah", value: "Hoodie" }],
  DSSBLM324915: [{ label: "Panjang Lengan", value: "Lengan Panjang" }],
};

const SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"];

const TOP_CHART: SizeChart = {
  sizes: SIZES,
  rows: [
    { label: "Lebar Badan", values: [47, 49, 51, 53, 55, 57, 59, 61, 63] },
    { label: "Panjang Badan", values: [65, 68, 70, 72, 74, 76, 78, 80, 82] },
    { label: "Panjang Lengan Panjang", values: [56, 57, 58, 59, 60, 61, 62, 63, 64] },
    { label: "Panjang Lengan Pendek", values: [19, 20, 21, 22, 23, 24, 25, 26, 27] },
    { label: "Panjang Lengan Panjang Thumbhole", values: [65, 66, 67, 68, 69, 70, 71, 72, 73] },
  ],
};

const BOTTOM_CHART: SizeChart = {
  sizes: SIZES,
  rows: [
    { label: "Lingkar Pinggang", values: [66, 70, 74, 78, 82, 86, 90, 94, 98] },
    { label: "Lingkar Paha", values: [52, 54, 56, 58, 60, 62, 64, 66, 68] },
    { label: "Panjang Celana", values: [92, 94, 96, 98, 100, 102, 104, 106, 108] },
  ],
};

function presetFor(p: Product): Preset {
  return PRESET_BY_CATEGORY[p.categoryId ?? ""] ?? "atasan";
}

export function productSpecs(p: Product): Spec[] {
  const overrides = OVERRIDES[p.code] ?? [];
  return SPECS[presetFor(p)].map((s) => overrides.find((o) => o.label === s.label) ?? s);
}

export function sizeChartFor(p: Product): SizeChart {
  return presetFor(p) === "bawahan" ? BOTTOM_CHART : TOP_CHART;
}
