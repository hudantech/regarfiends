// Semua tujuan di luar Regarfriends dikumpulkan di sini supaya mudah diganti saat URL produksi tersedia.

export const TITEN_URL = process.env.NEXT_PUBLIC_TITEN_URL ?? "http://localhost:3001";
const REGARMARKET_URL = process.env.NEXT_PUBLIC_REGARMARKET_URL ?? "https://regarmarket.id";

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

/** Produk favorit pengguna di situs RegarMarket. `dari` memunculkan tombol untuk kembali ke /unggah?produk=<kode>. */
export function regarmarketFavoritesUrl(): string {
  return `${REGARMARKET_URL}/menu/favorit?dari=regarfriends`;
}

/** Pencarian seluruh produk di situs RegarMarket. */
export function regarmarketSearchUrl(): string {
  return `${REGARMARKET_URL}/search?dari=regarfriends`;
}

/** Detail template desain di RegarMarket (jalur yang sama dengan situsnya), membawa ref kreator untuk komisi. */
export function designTemplateUrl(code: string, ref: string): string {
  return `${REGARMARKET_URL}/input_desain/template_desain/detail?kode_desain=${encodeURIComponent(code)}&ref=${encodeURIComponent(ref)}`;
}
