// Semua tujuan di luar Regarfriends dikumpulkan di sini supaya mudah diganti saat URL produksi tersedia.

export const TITEN_URL = process.env.NEXT_PUBLIC_TITEN_URL ?? "http://localhost:3001";
const REGARMARKET_URL = "https://regarmarket.id";

/** Dashboard bisnis kreator di TITEN AI. */
export function titenDashboardUrl(): string {
  return `${TITEN_URL}/`;
}

/** Chat TITEN AI untuk mendaftar sebagai kreator. */
export function titenChatUrl(): string {
  return `${TITEN_URL}/chat?topik=daftar-kreator`;
}

/** Frontpage produk RegarMarket di TITEN AI: spesifikasi dan panduan ukuran. */
export function titenProductUrl(code: string): string {
  return `${TITEN_URL}/regarmarket/produk/${encodeURIComponent(code)}`;
}

/** Pendaftaran akun RegarMarket; akun yang sama dipakai untuk masuk ke Regarfriends. */
export function regarmarketRegisterUrl(): string {
  return `${REGARMARKET_URL}/auth/register`;
}

/**
 * Halaman ulasan pesanan di RegarMarket (tujuan "Tulis testimoni" setelah barcode packing dibaca).
 * Jalurnya perkiraan: ganti bila URL ulasan RegarMarket yang sebenarnya sudah tersedia.
 */
export function regarmarketReviewUrl(po: string, productCode: string): string {
  return `${REGARMARKET_URL}/pesanan/${encodeURIComponent(po)}/ulasan?produk=${encodeURIComponent(productCode)}`;
}

/** Produk favorit pengguna di situs RegarMarket. */
export function regarmarketFavoritesUrl(): string {
  return `${REGARMARKET_URL}/menu/favorit`;
}

/** Pencarian seluruh produk di situs RegarMarket. */
export function regarmarketSearchUrl(): string {
  return `${REGARMARKET_URL}/search`;
}

/** Detail template desain di RegarMarket, membawa ref kreator untuk komisi. */
export function designTemplateUrl(code: string, ref: string): string {
  return `${REGARMARKET_URL}/desain/${encodeURIComponent(code)}?ref=${encodeURIComponent(ref)}`;
}

/**
 * Detail template desain di RegarMarket, tujuan keranjang kuning di Beranda.
 * Prototipe: satu contoh template untuk semua produk; ganti per produk bila pola_id tiap produk tersedia.
 */
export const REGARMARKET_DESIGN_DETAIL_URL = `${REGARMARKET_URL}/input_desain/template_desain/detail?pola_id=100004946&kode_desain=DSSBLM266312`;
